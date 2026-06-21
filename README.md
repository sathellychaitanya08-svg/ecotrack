# EcoTrack

EcoTrack is a React + Vite carbon footprint tracker with a local Node backend.

## Run Locally

Install dependencies:

```powershell
npm.cmd install
```

Start the backend API:

```powershell
npm.cmd run server
```

Start the frontend in another terminal:

```powershell
npm.cmd run dev
```

Open the app:

```txt
http://127.0.0.1:5173
```

Backend API:

```txt
http://localhost:4000
```

## Notes

- The local backend stores data in `server/data/db.json`.
- EcoBot uses a local fallback response unless `OPENAI_API_KEY` is set before starting the backend.
