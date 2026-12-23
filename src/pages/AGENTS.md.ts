import type { APIRoute } from 'astro';
import { SITE_ORIGIN } from '../data/pages-md';

export const GET: APIRoute = () => {
  const md = `# Verification Rules for Coding Agents

Drop-in verification instructions from ${SITE_ORIGIN}. Keep these rules short and commit them at your repo root as \`AGENTS.md\` (Codex, OpenCode, Cursor, Windsurf, Copilot, Antigravity) or append them to an existing file.

## Where to Focus First

Spend verification effort on code where silent bugs cost money or corrupt data:
- External API, form, and webhook payload boundaries
- Pricing, rounding, tax, ledger, and unit-conversion math
- Parsers, decoders, and untrusted file/string handling
- Retry flows, idempotency keys, and state transitions

Skip formal proofs for ordinary CRUD UI and copy changes. Start at the lowest rung that catches the bug class.

## Workflow (5 Steps)

1. Detect the repo's primary language and test runner.
2. Fetch only the matching recipe from the table below (WebFetch clients often skip \`Accept: text/markdown\`, so use the explicit \`.md\` URL).
3. Write schemas, property tests, stateful tests, or a simple reference oracle in a dedicated test file before editing production code.
4. Run the language's verify command. Fix root causes from concrete counterexamples. Do not weaken or delete the locked check.
5. Before finishing, scan your diff for escape hatches (\`@ts-ignore\`, \`as any\`, \`type: ignore\`, \`pytest.mark.skip\`, \`it.skip\`, \`catch_unwind\`, \`recover()\`, \`sorry\`, \`admit\`, \`assume!\`).

## Verify Commands & Recipes

| Language | Bug class | Verify command | Recipe (.md) |
| --- | --- | --- | --- |
| TypeScript / JS | Bad JSON / enums (Zod) | \`npx vitest run\` | ${SITE_ORIGIN}/recipes/schema-validation-boundaries.md |
| TypeScript / JS | Math / rounding / refactors (fast-check) | \`npx vitest run\` | ${SITE_ORIGIN}/recipes/property-testing-ai-code.md |
| TypeScript / JS | Webhook retries (fc.commands) | \`npx vitest run\` | ${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md |
| Python | Bad JSON / enums (Pydantic) | \`pytest\` | ${SITE_ORIGIN}/recipes/schema-validation-boundaries.md |
| Python | Math / rounding / refactors (Hypothesis) | \`pytest\` | ${SITE_ORIGIN}/recipes/property-testing-ai-code.md |
| Python | Webhook retries (RuleBasedStateMachine) | \`pytest\` | ${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md |
| Go | Parsers & untrusted bytes | \`go test -fuzz=. -fuzztime=30s ./...\` | ${SITE_ORIGIN}/recipes/fuzzing-parsers-and-apis.md |
| Rust | Parsers & unsafe decoders | \`cargo +nightly fuzz run <target> -- -max_total_time=60\` | ${SITE_ORIGIN}/recipes/fuzzing-parsers-and-apis.md |
| Rust | Arithmetic / unsafe bounds (Kani) | \`cargo kani\` | ${SITE_ORIGIN}/recipes/rust-kani-bounded-proofs.md |
| Distributed | Multi-service races (Quint / TLA+) | \`quint verify spec.qnt --invariant=Inv\` | ${SITE_ORIGIN}/recipes/tla-plus-state-machines.md |
| Verified core | Compiled core algorithms (Dafny) | \`dafny verify src/core.dfy\` | ${SITE_ORIGIN}/recipes/dafny-verified-algorithms.md |
| Proofs | Unbounded invariants (Lean 4) | \`lake build\` | ${SITE_ORIGIN}/recipes/lean4-ai-proof-loop.md |

## Reference Index

- Router: ${SITE_ORIGIN}/llms.txt
- Structured recipes: ${SITE_ORIGIN}/recipes.json
- Tool catalog: ${SITE_ORIGIN}/tools.json
- Workflows & anti-cheat checks: ${SITE_ORIGIN}/workflows.md
`;

  return new Response(md, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
