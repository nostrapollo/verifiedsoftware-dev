# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

verifiedsoftware.dev — a practical software verification handbook and newsletter built for both engineers and AI coding agents. Covers the 6-rung Verification Ladder (static types, property-based testing, fuzzing, model checking, SMT/bounded verification, and interactive theorem proving). Built with Astro 5, Tailwind CSS 4, and deployed to Cloudflare Pages with D1.

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Dev server at http://localhost:4321
npm run build        # Production build to dist/
npm run preview      # Preview production build locally
```

## Architecture

Single-source-of-truth data layer in `src/data/` drives HTML pages, `.md` mirrors, `/llms.txt`, `/llms-full.txt`, `/site.json`, `/tools.json`, `/recipes.json`, `/rss.xml`, and Schema.org JSON-LD:

- `src/data/ladder.ts` — 6-rung Verification Ladder + language-by-rung decision matrix
- `src/data/tools.ts` — 17-tool structured verification matrix (install/verify commands, AI-agent fit, when to use/skip)
- `src/data/workflows.ts` — 4 AI coding + verification loops + anti-reward-hacking checklist
- `src/data/recipes.ts` — 6 runnable playbooks with code examples, agent prompt templates, and anti-cheat checks
- `src/data/caseStudies.ts` — Production case studies (FoundationDB/TigerBeetle, AWS Cedar, Firecracker/Kani, seL4, CompCert, SymCrypt, Veil)
- `src/data/glossary.ts` — FAQ items (`FAQPage` JSON-LD) and glossary definitions (`DefinedTermSet` JSON-LD)
- `src/data/resources.ts` — Curated resources across all 6 rungs
- `src/data/pages-md.ts` — Pure TypeScript Markdown renderers for every core route and recipe

### Pages & Endpoints

- HTML routes: `/`, `/learn/verification-ladder/`, `/learn/what-is-verified-software/`, `/workflows/`, `/tools/`, `/recipes/`, `/recipes/<slug>/`, `/case-studies/`, `/resources/`, `/blog/`, `/blog/<slug>/`, `/about/`, `/subscribe/`, `/404.html`
- Agent & AEO endpoints: `/llms.txt`, `/llms-full.txt`, `/site.json`, `/tools.json`, `/recipes.json`, `/rss.xml`, `/.well-known/agent-card.json`, `/robots.txt`, and `*.md` mirrors for every core route, recipe, and blog post
- Note (Astro 5 content collections): `src/content.config.ts` uses `glob()`, so blog entries expose `post.id` (not `post.slug`).

### Cloudflare Pages Functions & D1

- `functions/api/subscribe.js` — Email subscription endpoint storing to D1 (`subscribers`, `rate_limits`)
- `functions/_middleware.ts` — Canonical `www` 301 redirect, `Accept: text/markdown` content negotiation, `Link` discovery headers, `X-Content-Signal` header, and optional fail-open D1 `pageviews` hit logging (classifies `ai-bot`, `search-bot`, `bot`, `human` + `format`)
- `migrations/0001_pageviews.sql` — DDL for private `pageviews` table (never expose publicly)

## Deployment Notes

- Push to `main` triggers GitHub Actions (`.github/workflows/deploy.yml`).
- Never bind production D1 to preview deployments.
- Ensure Cloudflare zone `verifiedsoftware.dev` has Managed `robots.txt` / AI-bot blocking disabled so `public/robots.txt` serves `Allow: /` and `Content-Signal: ai-train=yes, ai-input=yes, search=yes`.
