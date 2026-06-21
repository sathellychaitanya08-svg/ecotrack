import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataFile = join(__dirname, "data", "db.json");
const port = Number(process.env.PORT || 4000);

const defaultData = {
  activities: [],
  goals: [],
  insights: [
    {
      id: "welcome-insight",
      user_id: "local-user",
      type: "tip",
      title: "Start with one habit",
      description: "Log a few normal activities first. Your dashboard gets more useful once it has real data.",
      read: false,
      created_at: new Date().toISOString(),
    },
  ],
};

async function readDb() {
  try {
    return JSON.parse(await readFile(dataFile, "utf8"));
  } catch {
    await mkdir(dirname(dataFile), { recursive: true });
    await writeFile(dataFile, JSON.stringify(defaultData, null, 2));
    return structuredClone(defaultData);
  }
}

async function writeDb(db) {
  await mkdir(dirname(dataFile), { recursive: true });
  await writeFile(dataFile, JSON.stringify(db, null, 2));
}

function send(res, status, body) {
  res.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function createRecord(body) {
  return {
    id: crypto.randomUUID(),
    user_id: body.user_id || "local-user",
    ...body,
    created_at: new Date().toISOString(),
  };
}

function getTopCategory(activities) {
  const totals = activities.reduce((acc, activity) => {
    acc[activity.category] = (acc[activity.category] || 0) + (activity.co2_kg || 0);
    return acc;
  }, {});

  return Object.entries(totals).sort((a, b) => b[1] - a[1])[0]?.[0] || "your biggest activity";
}

function buildLocalAiReply({ activities, goals, question, messages }) {
  const totalCO2 = activities.reduce((sum, activity) => sum + (activity.co2_kg || 0), 0);
  const activeGoals = goals.filter((goal) => !goal.completed).length;
  const lowerQuestion = question.toLowerCase();
  const isFollowUp = /\b(how|steps?|do that|that|explain|example|more|next)\b/.test(lowerQuestion);
  const topCategory = getTopCategory(activities);
  const previousAssistant = [...messages].reverse().find((message) => message.role === "assistant")?.content || "";

  if (isFollowUp && previousAssistant) {
    return [
      "Here is a simple way to do it:",
      "1. Pick one daily habit to change this week, such as shorter car trips, lower AC use, or less packaged food.",
      "2. Log it in Activities so your dashboard shows the impact.",
      "3. Create one small goal, for example reducing 5 kg CO2 this week.",
      "4. Review Analytics after a few days and keep the habit that saves the most.",
    ].join("\n");
  }

  if (/\b(pollution|pollute|reduce|environment|clean)\b/.test(lowerQuestion)) {
    return [
      "To reduce pollution, start with the actions that repeat every day:",
      "1. Use walking, cycling, carpooling, or public transport for short trips.",
      "2. Save electricity by switching off idle appliances and using efficient lighting.",
      "3. Cut single-use packaging and carry a reusable bottle or bag.",
      "4. Eat more local, seasonal, plant-forward meals when you can.",
      "5. Log these changes here so you can see which one lowers your CO2 most.",
    ].join("\n");
  }

  if (activities.length === 0) {
    return [
      "Start with these practical steps:",
      "1. Log today\'s travel, electricity use, and food choices.",
      "2. Replace one short vehicle trip with walking, cycling, or public transport.",
      "3. Switch off idle lights, fans, chargers, and appliances.",
      "4. Set a small weekly goal so you can track progress.",
    ].join("\n");
  }

  return [
    `You have logged ${totalCO2.toFixed(1)} kg CO2 and have ${activeGoals} active goals.`,
    `Your best first target is ${topCategory}.`,
    "Try one focused action this week: reduce that activity by 10%, log the change, and compare your weekly total.",
  ].join(" ");
}

async function handleAiHelper(req, res) {
  const { activities = [], goals = [], question = "", messages = [] } = await readJson(req);

  if (!process.env.OPENAI_API_KEY) {
    return send(res, 200, { reply: buildLocalAiReply({ activities, goals, question, messages }) });
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are EcoBot, a practical carbon footprint advisor. Use the user's recent chat history and avoid repeating yourself. Current activities: ${JSON.stringify(activities)}. Current goals: ${JSON.stringify(goals)}.`,
        },
        ...messages,
      ],
      max_tokens: 500,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const data = await response.json();
  send(res, 200, { reply: data.choices?.[0]?.message?.content || "I could not generate a response." });
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const parts = url.pathname.split("/").filter(Boolean);

    if (req.method === "OPTIONS") return send(res, 200, {});
    if (url.pathname === "/api/health") return send(res, 200, { ok: true });
    if (url.pathname === "/api/ai-helper" && req.method === "POST") return handleAiHelper(req, res);

    if (parts[0] !== "api" || !["activities", "goals", "insights"].includes(parts[1])) {
      return send(res, 404, { error: "Not found" });
    }

    const collection = parts[1];
    const id = parts[2];
    const db = await readDb();

    if (req.method === "GET" && !id) {
      const rows = [...db[collection]].sort((a, b) => {
        const left = collection === "activities" ? a.date : a.created_at;
        const right = collection === "activities" ? b.date : b.created_at;
        return String(right).localeCompare(String(left));
      });
      return send(res, 200, rows);
    }

    if (req.method === "POST" && !id) {
      const body = await readJson(req);
      const record = createRecord(body);
      if (collection === "goals") record.completed = false;
      db[collection].push(record);
      await writeDb(db);
      return send(res, 201, record);
    }

    if (req.method === "PATCH" && id) {
      const body = await readJson(req);
      const index = db[collection].findIndex((item) => item.id === id);
      if (index === -1) return send(res, 404, { error: "Not found" });
      db[collection][index] = { ...db[collection][index], ...body };
      await writeDb(db);
      return send(res, 200, db[collection][index]);
    }

    if (req.method === "DELETE" && id) {
      db[collection] = db[collection].filter((item) => item.id !== id);
      await writeDb(db);
      return send(res, 200, { ok: true });
    }

    send(res, 405, { error: "Method not allowed" });
  } catch (error) {
    send(res, 500, { error: error instanceof Error ? error.message : "Server error" });
  }
}).listen(port, () => {
  console.log(`Backend API running at http://localhost:${port}`);
});
