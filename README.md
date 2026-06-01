# Wardrobe AI

Your personal AI stylist powered by your own closet. Photograph clothing and accessories, let Gemini categorize them, and get outfit recommendations tailored to occasion, weather, and your style preferences.

## Features

- **Digital wardrobe** — Add items via camera or photo upload; AI detects name, category, color, and pattern.
- **Outfit planner** — Generate cohesive outfits from what you already own using occasion, time, weather, skin tone, and vibe.
- **Dashboard & history** — Track what you wear and revisit past looks.
- **Privacy** — Optional passcode lock; wardrobe data stays in your browser (IndexedDB).
- **PWA-ready** — Installable on mobile with camera and location support for weather-aware styling.

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS
- **Backend:** Express (dev server + API routes)
- **AI:** Google Gemini (`@google/genai`)
- **Storage:** `idb-keyval` (client-side)

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- A [Gemini API key](https://aistudio.google.com/apikey)

## Getting started

1. **Clone and install**

   ```bash
   git clone https://github.com/Vishwas-Chakilam/Wardrobe-AI.git
   cd Wardrobe-AI
   npm install
   ```

2. **Configure environment**

   Copy the example file and add your API key:

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local`:

   ```env
   GEMINI_API_KEY=your_api_key_here
   APP_URL=http://localhost:3000
   ```

   Never commit `.env.local` or paste real keys into tracked files.

3. **Run locally**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start dev server (Vite + Express)    |
| `npm run build`   | Build client and bundle server       |
| `npm start`       | Run production build                 |
| `npm run lint`    | Type-check with TypeScript           |
| `npm run preview` | Preview production client build      |

## API routes

| Endpoint                         | Method | Purpose                          |
| -------------------------------- | ------ | -------------------------------- |
| `/api/wardrobe/analyze-image`    | POST   | Analyze a clothing photo (JSON body: `{ imageBase64 }`) |
| `/api/wardrobe/generate-outfit`  | POST   | Suggest an outfit from wardrobe items |

Both routes require a valid `GEMINI_API_KEY`. If the key is missing, the server returns `503` with a clear error message.

## Project structure

```
├── server.ts              # Express API + Vite middleware (dev)
├── src/
│   ├── components/        # UI (Wardrobe, OutfitPlanner, etc.)
│   ├── lib/               # Storage, weather, utilities
│   └── types.ts
├── public/                # PWA manifest, service worker, icons
└── .env.example           # Template only — no real secrets
```

## Troubleshooting

| Issue | Fix |
| ----- | --- |
| `500` / "Analysis failed" on upload | Ensure `GEMINI_API_KEY` is set in `.env.local` and restart `npm run dev`. |
| `503` / "GEMINI_API_KEY is not configured" | Create `.env.local` from `.env.example` and add your key. |
| Git push blocked for secrets | Remove keys from tracked files; use placeholders in `.env.example`; rotate exposed keys. |

## Security

- Keep API keys in `.env.local` only (gitignored).
- Do not commit files like `Untitled` or copy-paste env contents into the repo.
- If a key was ever pushed or scanned, [rotate it](https://aistudio.google.com/apikey) immediately.

## License

Apache-2.0 (see SPDX headers in source files).
