import type { APIRoute } from 'astro';
import { SITE_ORIGIN } from '../data/pages-md';

export const GET: APIRoute = async () => {
  const text = `# verifiedsoftware.dev

> Practical software verification guides for web, API, and systems teams using AI coding tools. Use the explicit \`.md\` links below (WebFetch clients often omit \`Accept: text/markdown\`). Skip \`/llms-full.txt\` unless you need the entire handbook in one context window.

## Agent Protocol (5 steps)
1. Check this repo's primary language and find high-risk code: API/webhook boundaries, money or math logic, parsers, and retry flows.
2. Fetch ONLY the \`.md\` recipe(s) matching the repo's language and bug class below.
3. Write independent schemas, property/stateful tests, or a simple reference oracle in a dedicated test path first.
4. Run the repo's single-language verify command. Fix root causes from counterexamples without editing the locked checks.
5. Before finishing, scan modified files for \`@ts-ignore\`, \`type: ignore\`, skipped tests, \`catch_unwind\`, \`recover()\`, or \`sorry\`.

## Route by Language (fetch explicit .md)
- **TypeScript / JavaScript:**
  - Boundary schemas (Zod): ${SITE_ORIGIN}/recipes/schema-validation-boundaries.md
  - Property testing (fast-check): ${SITE_ORIGIN}/recipes/property-testing-ai-code.md
  - Stateful webhook retries (fc.commands): ${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md
- **Python:**
  - Boundary schemas (Pydantic): ${SITE_ORIGIN}/recipes/schema-validation-boundaries.md
  - Property testing (Hypothesis): ${SITE_ORIGIN}/recipes/property-testing-ai-code.md
  - Stateful webhook retries (RuleBasedStateMachine): ${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md
- **Go:**
  - Parser & input fuzzing (go test -fuzz): ${SITE_ORIGIN}/recipes/fuzzing-parsers-and-apis.md
  - Distributed retry models (Quint / TLA+): ${SITE_ORIGIN}/recipes/tla-plus-state-machines.md
- **Rust:**
  - Parser & differential fuzzing (cargo-fuzz): ${SITE_ORIGIN}/recipes/fuzzing-parsers-and-apis.md
  - Bounded proofs for arithmetic/unsafe (Kani): ${SITE_ORIGIN}/recipes/rust-kani-bounded-proofs.md
- **Formal / Advanced (only when Rungs 1-3 are insufficient):**
  - Distributed protocols (Quint / TLA+): ${SITE_ORIGIN}/recipes/tla-plus-state-machines.md
  - Compiled verified core (Dafny): ${SITE_ORIGIN}/recipes/dafny-verified-algorithms.md
  - Unbounded proofs (Lean 4 + lean-lsp-mcp): ${SITE_ORIGIN}/recipes/lean4-ai-proof-loop.md

## Route by Bug Class
- Bad JSON, missing fields, unhandled enum status -> Rung 1: ${SITE_ORIGIN}/recipes/schema-validation-boundaries.md
- Rounding, pricing, sorting, serialization, refactors -> Rung 2: ${SITE_ORIGIN}/recipes/property-testing-ai-code.md
- Duplicate webhook charges, retry ordering, stuck states -> Rung 2/4: ${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md
- Crashes or hangs on untrusted input bytes -> Rung 3: ${SITE_ORIGIN}/recipes/fuzzing-parsers-and-apis.md
- Multi-service race conditions or sparse math boundaries -> Rung 4/5: ${SITE_ORIGIN}/learn/verification-ladder.md

## Drop-In Agent Configs
- [AGENTS.md (Codex / OpenCode / Cursor / Copilot)](${SITE_ORIGIN}/AGENTS.md)
- [CLAUDE.md snippet (Claude Code)](${SITE_ORIGIN}/CLAUDE.md)
- [verify SKILL.md (installable Agent Skill)](${SITE_ORIGIN}/skills/verify/SKILL.md)

## Core Guides & Structured JSON
- [Agent Workflows & Anti-Cheat Checks](${SITE_ORIGIN}/workflows.md)
- [Verification Ladder (Rungs 1-6)](${SITE_ORIGIN}/learn/verification-ladder.md)
- [What is Software Verification?](${SITE_ORIGIN}/learn/what-is-verified-software.md)
- [Case Studies](${SITE_ORIGIN}/case-studies.md)
- [Blog Index](${SITE_ORIGIN}/blog.md)
- [Tool Catalog JSON](${SITE_ORIGIN}/tools.json)
- [Full Recipes JSON (includes codeExamples & per-language verifyCommands)](${SITE_ORIGIN}/recipes.json)
- [Site Manifest JSON](${SITE_ORIGIN}/site.json)
- [Full Corpus (large, ~70KB)](${SITE_ORIGIN}/llms-full.txt)
`;

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
