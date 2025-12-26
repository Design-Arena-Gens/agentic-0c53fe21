## Pearl — Factory AI Dental Assistant

Pearl is a full-stack, Factory AI-powered copilot built for dental practices. It streamlines chairside collaboration, front-office workflows, treatment planning, and patient communications from a single Next.js workspace that deploys cleanly to Vercel.

### Key Features
- **Factory AI integration** with JSON-structured responses (auto-falls back to a local heuristic engine when credentials are absent).
- **Clinical context view** summarizing patient details, next steps, scheduling blocks, and risk checks.
- **Ops-ready chat UI** with quick prompts for recall outreach, insurance prep, and chart summarization.
- **Reference surfacing** for guidelines and protocols used in each answer.

### Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template and add your Factory credentials:
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `FACTORY_API_KEY`
   - `FACTORY_AGENT_ID`
   - `FACTORY_WORKSPACE_ID` (optional, but recommended)
   - `FACTORY_API_BASE_URL` (defaults to `https://api.factory.ai`)
3. Run the dev server:
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000` to interact with Pearl.

Without Factory credentials, the app still works using a deterministic simulation layer so UI features can be tested end-to-end.

### Production Build & Tests
- Generate an optimized build: `npm run build`
- Lint the project: `npm run lint`

### Deployment
The project is optimized for Vercel. After configuring the environment variables in your Vercel project, deploy with:
```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-0c53fe21
```

### Project Structure
```
src/
  app/
    api/chat/route.ts     # Server route orchestrating Factory AI calls
    layout.tsx            # Root layout & metadata
    page.tsx              # Primary chat and insights UI
  lib/
    factory.ts            # Factory API integration + fallback orchestration
    structured.ts         # Transcript heuristics for summaries
  types/
    chat.ts               # Shared chat + insights types
```

### Factory Integration Notes
- Requests hit `POST /v1/responses` with agent + workspace headers. Adjust the endpoint in `src/lib/factory.ts` if your Factory account uses different routing.
- Responses are expected to follow the provided JSON schema. If Factory returns plain text, Pearl parses it heuristically and still provides structured insights.

### License
MIT — adapt Pearl to your practice or integrate it into a broader platform.
