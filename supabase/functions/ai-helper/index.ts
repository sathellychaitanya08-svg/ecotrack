import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CarbonActivity {
  category: string;
  co2_kg?: number;
}

interface CarbonGoal {
  completed: boolean;
}

interface AiHelperRequest {
  activities?: CarbonActivity[];
  goals?: CarbonGoal[];
  question?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { activities = [], goals = [], question }: AiHelperRequest = await req.json();

    // Build context from user's data
    const totalCO2 = activities.reduce((sum, a) => sum + (a.co2_kg || 0), 0);
    const categoryBreakdown = activities.reduce((acc: Record<string, number>, a) => {
      acc[a.category] = (acc[a.category] || 0) + (a.co2_kg || 0);
      return acc;
    }, {});
    const activeGoals = goals.filter((g) => !g.completed).length;

    const topCategory = Object.entries(categoryBreakdown)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || "none";

    const systemPrompt = `You are EcoBot, a friendly and knowledgeable carbon footprint advisor. You help users understand their environmental impact and suggest practical ways to reduce it. Be encouraging, specific, and actionable. Use the user's data to personalize advice.`;

    const userContext = `User's carbon data:
- Total CO2 logged: ${totalCO2.toFixed(1)} kg
- Top emission category: ${topCategory}
- Active reduction goals: ${activeGoals}
- Category breakdown: ${JSON.stringify(categoryBreakdown)}

${question ? `User question: ${question}` : "Please analyze my carbon footprint and give me personalized recommendations."}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Deno.env.get("OPENAI_API_KEY")}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContext },
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "I'm sorry, I couldn't generate a response.";

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
