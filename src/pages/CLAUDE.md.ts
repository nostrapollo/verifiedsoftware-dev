import type { APIRoute } from 'astro';
import { SITE_ORIGIN } from '../data/pages-md';

export const GET: APIRoute = () => {
  const md = `# Verification Rules (Claude Code)

Add this section to your project's \`CLAUDE.md\` so Claude Code writes deterministic checks instead of mirror-image unit tests.

## How to Verify Changes

- Prioritize API/webhook boundaries, pricing or rounding math, parsers, and retry/idempotency code.
- Fetch ${SITE_ORIGIN}/llms.txt first, then read only the \`.md\` recipe(s) matching this repo's language (use explicit \`.md\` URLs with WebFetch).
- Put schemas, property tests, or reference oracles in a separate test file before modifying implementation code.
- Run the checker and fix root causes from the counterexample it prints. Never relax the assertion to make a failing check pass.
- Do not add \`@ts-ignore\`, \`as any\`, \`type: ignore\`, skipped tests, \`catch_unwind\`, \`recover()\`, \`sorry\`, or \`admit\` without asking first.

## Quick Recipe URLs

- Schemas (Zod / Pydantic): ${SITE_ORIGIN}/recipes/schema-validation-boundaries.md
- Property tests (fast-check / Hypothesis): ${SITE_ORIGIN}/recipes/property-testing-ai-code.md
- Stateful webhook retries: ${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md
- Parser fuzzing (Go / Rust): ${SITE_ORIGIN}/recipes/fuzzing-parsers-and-apis.md
- Distributed state machines (Quint / TLA+): ${SITE_ORIGIN}/recipes/tla-plus-state-machines.md
- Bounded Rust proofs (Kani): ${SITE_ORIGIN}/recipes/rust-kani-bounded-proofs.md
- Compiled verified core (Dafny): ${SITE_ORIGIN}/recipes/dafny-verified-algorithms.md
- Theorem proving (Lean 4): ${SITE_ORIGIN}/recipes/lean4-ai-proof-loop.md

## Before Reporting Done

1. Re-run the relevant verify command (\`npx vitest run\`, \`pytest\`, \`go test -fuzz\`, \`cargo kani\`, or \`lake build\`).
2. Confirm locked test/spec files were not weakened.
3. Run \`git diff\` and list any new escape hatches or skipped tests.
4. Report the exact command output and what edge case or invariant it checked.
`;

  return new Response(md, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
