import type { APIRoute } from 'astro';
import { SITE_ORIGIN } from '../../../data/pages-md';

export const GET: APIRoute = () => {
  const md = `---
name: verify
description: Select and run practical software verification checks (Zod, Pydantic, fast-check, Hypothesis, fuzzing, Quint/TLA+, Kani, Dafny, Lean 4) for the current repo using verifiedsoftware.dev recipes.
---

# Verify Skill

Use this skill whenever adding, refactoring, or auditing high-risk code: API/webhook boundaries, money or math logic, parsers, and retry/state-machine flows.

## Install

\`\`\`bash
mkdir -p ~/.claude/skills/verify
curl -fsSL ${SITE_ORIGIN}/skills/verify/SKILL.md -o ~/.claude/skills/verify/SKILL.md
\`\`\`

## Procedure

1. **Classify the risk.** Find the boundary, calculation, parser, or retry flow changed by the task. Skip heavy verification for static copy or layout tweaks.
2. **Pick the lowest sufficient rung.** Fetch only the matching \`.md\` recipe from the table below (explicit \`.md\` URLs avoid HTML overhead when a client omits \`Accept: text/markdown\`).
3. **Lock the check first.** Write the schema, property test, stateful model, or reference oracle in a dedicated test file before editing the implementation.
4. **Run and fix root causes.** Execute the verify command for the repo's language. When it shrinks a counterexample, fix the implementation and keep the check unchanged.
5. **Audit the diff.** Search modified files for \`@ts-ignore\`, \`as any\`, \`type: ignore\`, \`it.skip\`, \`pytest.mark.skip\`, \`catch_unwind\`, \`recover()\`, \`sorry\`, \`admit\`, or \`assume!\`.

## Recipe Router

- **TypeScript / JS:**
  - Boundary schemas (Zod): ${SITE_ORIGIN}/recipes/schema-validation-boundaries.md
  - Property tests (fast-check): ${SITE_ORIGIN}/recipes/property-testing-ai-code.md
  - Stateful webhook retries (\`fc.commands\`): ${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md
- **Python:**
  - Boundary schemas (Pydantic): ${SITE_ORIGIN}/recipes/schema-validation-boundaries.md
  - Property tests (Hypothesis): ${SITE_ORIGIN}/recipes/property-testing-ai-code.md
  - Stateful webhook retries (\`RuleBasedStateMachine\`): ${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md
- **Go / Rust:**
  - Parser & byte fuzzing: ${SITE_ORIGIN}/recipes/fuzzing-parsers-and-apis.md
  - Bounded proofs in Rust (Kani): ${SITE_ORIGIN}/recipes/rust-kani-bounded-proofs.md
- **Going deeper (Rungs 4 to 6):**
  - Distributed retries (Quint / TLA+): ${SITE_ORIGIN}/recipes/tla-plus-state-machines.md
  - Compiled core (Dafny): ${SITE_ORIGIN}/recipes/dafny-verified-algorithms.md
  - Unbounded proofs (Lean 4): ${SITE_ORIGIN}/recipes/lean4-ai-proof-loop.md

## Structured Catalogs

- Full router: ${SITE_ORIGIN}/llms.txt
- Recipes JSON: ${SITE_ORIGIN}/recipes.json
- Tools JSON: ${SITE_ORIGIN}/tools.json
`;

  return new Response(md, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
