# verifiedsoftware.dev

Practical software verification handbook for TypeScript, Python, Go, and Rust teams using AI coding tools. Live at [https://verifiedsoftware.dev](https://verifiedsoftware.dev).

Covers the 6-rung Verification Ladder from everyday checks (Zod, Pydantic, fast-check, Hypothesis, stateful webhook tests, fuzzing) through formal methods (Quint/TLA+, Kani, Dafny, Lean 4). Built with Astro 5, Tailwind CSS v4, and Cloudflare Pages.

## For AI Coding Agents & Answer Engines

- Router: [`/llms.txt`](https://verifiedsoftware.dev/llms.txt) (also served at `/.well-known/llms.txt`)
- Full corpus: [`/llms-full.txt`](https://verifiedsoftware.dev/llms-full.txt)
- Drop-in configs: [`/AGENTS.md`](https://verifiedsoftware.dev/AGENTS.md), [`/CLAUDE.md`](https://verifiedsoftware.dev/CLAUDE.md), [`/skills/verify/SKILL.md`](https://verifiedsoftware.dev/skills/verify/SKILL.md)
- Structured JSON: [`/site.json`](https://verifiedsoftware.dev/site.json), [`/recipes.json`](https://verifiedsoftware.dev/recipes.json), [`/tools.json`](https://verifiedsoftware.dev/tools.json), [`/.well-known/agent-card.json`](https://verifiedsoftware.dev/.well-known/agent-card.json)
- Markdown negotiation: send `Accept: text/markdown` on core routes, `/recipes/*`, `/blog`, and `/blog/*`, or fetch explicit `.md` mirrors directly.

## Local Development

```bash
npm install
npm run dev
```

Runs at `http://localhost:4321`.

## Build & Type Check

```bash
npm run build
npx tsc --noEmit
```

## Adding a Blog Post

Create a `.md` file in `src/content/blog/`:

```yaml
---
title: "Your Post Title"
description: "A one-line description."
date: 2026-12-23
author: "Brendan"
tags: ["verification", "property-testing"]
draft: false
---
```

The build automatically generates `/blog/<id>/`, `/blog/<id>.md`, updates `/blog.md`, `/rss.xml`, `/site.json`, and `/llms-full.txt`.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds `dist/`, deploys to Cloudflare Pages (`verifiedsoftware-dev`), and pings IndexNow.

- `functions/_middleware.ts` handles `www` -> apex 301s, `OPTIONS` CORS preflight, `/.well-known/llms.txt`, `Accept: text/markdown` negotiation, `Vary: Accept`, `X-Content-Signal`, `X-Markdown-Tokens`, and optional D1 telemetry (no-op when unbound).
- `functions/api/subscribe.js` proxies newsletter signups to Buttondown using `BUTTONDOWN_API_KEY`.
