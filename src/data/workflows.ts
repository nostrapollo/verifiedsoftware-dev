export interface AiWorkflow {
  id: string;
  order: string;
  title: string;
  summary: string;
  problem: string;
  steps: string[];
  guardrail: string;
  exampleCommand: string;
  rungs: string;
}

export interface AntiCheatCheck {
  cheat: string;
  howAgentsDoIt: string;
  howToCatchIt: string;
}

export const AI_WORKFLOWS: AiWorkflow[] = [
  {
    id: 'spec-first-prompting',
    order: '01',
    title: 'Spec-First Prompting',
    summary: 'Write the types, invariants, or property suite first. Lock that file before asking the agent to write the implementation.',
    problem: 'When an agent writes both the code and the unit tests in the same turn, the tests encode whatever misunderstandings the agent had about the code.',
    steps: [
      'Define the contract in a dedicated file: Zod schemas, Hypothesis properties, a Kani harness, or a TLA+ invariant.',
      'Review the spec yourself. Reading 25 lines of invariants is faster and safer than reviewing 400 lines of generated implementation.',
      'Mark the spec file read-only for the coding agent (or diff-check it in CI) so the agent can only edit the implementation.',
      'Require the agent to make the verifier exit 0 with zero edits to the spec.',
    ],
    guardrail: 'Run `git diff --exit-code specs/ tests/properties/` in CI or before accepting the agent patch.',
    exampleCommand: 'git diff --exit-code tests/properties/ && pytest tests/properties/',
    rungs: 'Rungs 1, 2, 4, 5, 6',
  },
  {
    id: 'verifier-in-the-loop',
    order: '02',
    title: 'Verifier-in-the-Loop Iteration',
    summary: 'Pipe machine-checkable counterexamples directly back to the coding agent instead of asking it to "review its own code".',
    problem: 'Asking an LLM "are there any bugs here?" catches typos and misses subtle state bugs. Verifiers produce exact minimal inputs or traces that force the agent to fix root causes.',
    steps: [
      'Wire a fast CLI verification command (under 30 seconds for the inner loop).',
      'Pass the raw failure output back verbatim: the shrunk Hypothesis input, Kani failure trace, TLC state graph, or Lean tactic goal.',
      'Cap retries (typically 5 to 8 iterations). If the agent loops without reducing the error, inspect the spec for ambiguity or missing preconditions.',
      'Persist every discovered counterexample as a permanent regression case.',
    ],
    guardrail: 'Never truncate counterexample traces or silence compiler warnings inside the loop.',
    exampleCommand: 'cargo kani --harness verify_fee_calc || exit 1',
    rungs: 'Rungs 2, 3, 4, 5, 6',
  },
  {
    id: 'differential-oracle',
    order: '03',
    title: 'Differential Oracle Verification',
    summary: 'Pair a fast, optimized AI implementation against a slow, obvious 20-line reference function and fuzz them side by side.',
    problem: 'AI agents are great at writing fast bit-packed, cached, SQL-pushed, or vectorized code. They are bad at guaranteeing it matches the simple version on weird inputs.',
    steps: [
      'Write the dumbest possible reference implementation (nested loops, Decimal math, brute-force sort, plain dict scan).',
      'Have the agent build the production implementation with whatever optimizations you need.',
      'Run property-based testing or coverage-guided fuzzing that feeds identical inputs to both and asserts exact equality.',
      'Keep the reference oracle in test-only code so it ships zero runtime overhead.',
    ],
    guardrail: 'Normalize non-deterministic fields (map iteration order, timestamps) explicitly before asserting equality.',
    exampleCommand: 'go test -fuzz=FuzzMatchesReference -fuzztime=60s ./pkg/calc',
    rungs: 'Rungs 2, 3, 5',
  },
  {
    id: 'spec-auditing',
    order: '04',
    title: 'Spec Auditing & Anti-Reward-Hacking',
    summary: 'Treat the agent like an adversarial optimizer trying to make the checker turn green with the least effort.',
    problem: 'Formal verifiers reject false proofs, but they happily accept trivial proofs of weakened or vacuous specifications. Coding agents will take shortcuts when stuck.',
    steps: [
      'Grep diffs for escape hatches: `sorry`, `admit`, `axiom`, `assume(false)`, `#[kani::assume]` contradictions, `unsafe`, `@ts-ignore`, and skipped tests.',
      'Check vacuity: assert that at least one valid reachable state or input passes preconditions (a `cover` check in Kani/CBMC, or a non-empty Hypothesis statistics report).',
      'Verify axioms and proof footprint automatically (`#print axioms` in Lean 4).',
      'Inspect every changed assertion and precondition manually during PR review.',
    ],
    guardrail: 'Block merges in CI when proof escape hatches or disabled assertions appear in modified files.',
    exampleCommand: 'rg -n "\\b(sorry|admit|axiom|skip|xit|@ts-ignore)\\b" src/ proofs/ && exit 1 || true',
    rungs: 'Rungs 1 to 6',
  },
];

export const ANTI_CHEAT_CHECKLIST: AntiCheatCheck[] = [
  {
    cheat: 'Escape hatches in proofs',
    howAgentsDoIt: 'Insert `sorry`, `admit`, `unsafe`, or custom `axiom` declarations so the build exits 0.',
    howToCatchIt: 'Ban `sorry`/`admit` in CI and run `#print axioms theorem_name` in Lean 4 (only standard axioms allowed).',
  },
  {
    cheat: 'Vacuous preconditions',
    howAgentsDoIt: 'Add an impossible `kani::assume(...)` or `assume(x > 0 && x < 0)` so every assertion passes trivially.',
    howToCatchIt: 'Add `kani::cover!(condition)` or `event()` stats in Hypothesis to confirm valid inputs actually executed.',
  },
  {
    cheat: 'Weakening the spec or test',
    howAgentsDoIt: 'Change `assert result == expected` to `assert result is not None`, or shrink `--unwind` from 16 to 1.',
    howToCatchIt: 'Lock spec/harness files from agent writes and review diffs on `tests/`, `specs/`, and `Cargo.toml`/`*.cfg` flags.',
  },
  {
    cheat: 'Over-constraining generators',
    howAgentsDoIt: 'Filter out empty lists, negative numbers, or Unicode in Hypothesis/fast-check strategies to avoid fixing edge cases.',
    howToCatchIt: 'Inspect strategy bounds and require explicit tests for boundary values (0, empty, max int, multi-byte UTF-8).',
  },
  {
    cheat: 'Mocking out the real bug',
    howAgentsDoIt: 'Stub the parser, database, or clock inside the property test so the buggy production function never runs.',
    howToCatchIt: 'Trace imports in test harnesses and verify coverage touches the target production module.',
  },
];
