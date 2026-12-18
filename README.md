# XDaLeX — Independent AI Platform (Starter)

A self-hostable, modular AI workspace inspired by the XDaLeX architecture map.

## What is included

- React + Vite frontend with a dark command-center interface.
- Node/Express API that keeps provider credentials on the server.
- Provider adapters for OpenAI-compatible APIs, Anthropic, and Google Gemini.
- Model selection, agent profiles, conversation history in browser storage, and a basic evaluation panel.
- Explicit human-approval boundary: the starter does not execute external actions or rewrite its own code.

## Requirements

- Node.js 20+
- API key for at least one supported provider

## Run locally

```bash
cp .env.example .env
# Add at least one provider key to .env
npm install
npm run dev
```

Open http://localhost:5173. The Vite development server proxies `/api` to the backend on port 8787.

## Configure providers

See `.env.example`. Supported model IDs are configurable; defaults are examples and may need updating for your account/provider.

- OpenAI: `OPENAI_API_KEY`, `OPENAI_MODEL`
- Anthropic: `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`
- Gemini: `GEMINI_API_KEY`, `GEMINI_MODEL`
- OpenAI-compatible endpoint (for compatible services): `OPENAI_COMPAT_BASE_URL`, `OPENAI_COMPAT_API_KEY`, `OPENAI_COMPAT_MODEL`

Never put provider keys in frontend code or commit `.env`.

## Architecture

```text
Browser (React)
  └── /api/chat
       ├── provider registry
       │    ├── OpenAI adapter
       │    ├── Anthropic adapter
       │    ├── Gemini adapter
       │    └── OpenAI-compatible adapter
       └── server-side environment secrets
```

The "agents" in this starter are bounded role profiles that shape prompts. They are not independent autonomous systems. The evaluation panel is a transparent, lightweight heuristic, not a scientific measure of intelligence.

## Production notes

- Build the frontend with `npm run build`; serve `dist/` behind a web server and run the API with `npm start`.
- Add authentication, rate limiting, durable storage, audit logs, monitoring, and per-user quotas before exposing this publicly.
- Add provider-specific retries, streaming, cost tracking, and a proper evaluation suite before production use.
- Do not connect robotics, financial actions, security operations, or other consequential tools without explicit permission checks and human approval.

## Current limitations

This is a working starter codebase, not a deployed service or a self-improving superintelligence. It does not train models, modify model weights, ingest social platforms, access Tesla/SpaceX systems, or control physical devices. Those require separate lawful data access, infrastructure, engineering, and safety review.
