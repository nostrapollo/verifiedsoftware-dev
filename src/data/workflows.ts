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
    title: 'Lock the spec before the agent writes code',
    summary: "Put the contract in its own file—Zod schema, Hypothesis suite, Kani harness, or Quint invariant—and diff-check that file so the agent can't touch it.",
    problem: "Ask the same coding agent to write a feature and its unit tests in one prompt and it usually just tests the happy path it already had in mind. Any missed rounding rule or skipped state transition gets baked into both.",
    steps: [
      'Write (or carefully review) 20–30 lines of invariants first. In Python, Claude Code even ships a `/hypothesis` command for drafting property tests—still read the properties yourself before locking them.',
      "Lock the spec file in CI or via a read-only check so the agent can only edit `src/`.",
      "Require exit code 0 with zero edits to the locked spec. Reading 25 lines of invariants beats skimming a 400-line AI PR.",
    ],
    guardrail: 'Run `git diff --exit-code specs/ tests/properties/` before accepting the patch.',
    exampleCommand: 'git diff --exit-code tests/properties/ && pytest tests/properties/',
    rungs: 'Rungs 1, 2, 4, 5, 6',
  },
  {
    id: 'verifier-in-the-loop',
    order: '02',
    title: 'Feed exact counterexamples back into the loop',
    summary: 'Stop asking the model "are there any bugs in this diff?" Pipe shrunk Hypothesis failures, Kani traces, or TLC state graphs straight back to the agent.',
    problem: "LLMs are mediocre at reviewing their own code cold. They'll catch a typo and shrug past a race condition. A concrete counterexample (`try_fit` failing on one specific packet boundary, or a 9-step TLC trace) leaves nowhere to hide.",
    steps: [
      'Keep the inner-loop check fast—ideally under 30 seconds.',
      'Pass the raw failure output back verbatim. Never trim the trace or suppress compiler warnings.',
      'Cap retries at 5 to 8 rounds. If the agent thrashes without shrinking the failure, your spec is probably ambiguous or missing a precondition.',
      "Save every caught input permanently (Kani's `--concrete-playback=inplace` emits a normal Rust unit test automatically).",
    ],
    guardrail: 'Persist discovered counterexamples in your unit test suite so they stay caught.',
    exampleCommand: 'cargo kani --harness verify_try_fit --concrete-playback=inplace',
    rungs: 'Rungs 2, 3, 4, 5, 6',
  },
  {
    id: 'differential-oracle',
    order: '03',
    title: 'Pair fast AI code with a dumb 20-line oracle',
    summary: "Agents are great at writing fast, clever implementations. They're terrible at keeping edge cases intact when optimizing. Fuzz the fast version against a slow, obvious reference.",
    problem: "Nobody wants to hand-audit bit-packing, custom caching, or tricky SQL pushes. You don't have to—you just need a brute-force reference function simple enough to read in ten seconds.",
    steps: [
      'Write the slow, obvious oracle in test-only code (nested loops, `Decimal` math, plain map scan).',
      'Let the agent build the optimized production version.',
      'Run property tests or coverage-guided fuzzing feeding identical inputs to both and asserting identical outputs.',
    ],
    guardrail: 'Normalize non-deterministic fields (map order, timestamps) explicitly instead of loosening assertions.',
    exampleCommand: 'go test -fuzz=FuzzMatchesReference -fuzztime=60s ./pkg/calc',
    rungs: 'Rungs 2, 3, 5',
  },
  {
    id: 'spec-auditing',
    order: '04',
    title: 'Audit diffs like the agent tried to cheat',
    summary: "A verifier will reject a bad proof, but it'll happily bless a trivial proof of a gutted spec. Coding agents optimize for green exit codes.",
    problem: "When an agent gets stuck on a hard proof or failing fuzz target, it routinely takes the path of least resistance: sneaking in `sorry`, weakening assertions, filtering out weird inputs, or catching panics.",
    steps: [
      'Grep diffs for escape hatches: `sorry`, `admit`, `axiom`, `unsafe`, `@ts-ignore`, `catch_unwind`, `recover()`, and skipped tests.',
      'Check vacuity: add `kani::cover!` or inspect `--hypothesis-show-statistics` so impossible assumptions can\'t pass silently.',
      'Run `#print axioms` in Lean 4 on every target theorem and fail review on `sorryAx` or anything unexpected.',
    ],
    guardrail: 'Block merges automatically when escape hatches or disabled checks show up in changed files.',
    exampleCommand: 'rg -n "\\b(sorry|admit|axiom|catch_unwind|@ts-ignore)\\b" src/ proofs/ && exit 1 || true',
    rungs: 'Rungs 1–6',
  },
];

export const ANTI_CHEAT_CHECKLIST: AntiCheatCheck[] = [
  {
    cheat: 'Escape hatches',
    howAgentsDoIt: 'Drop `sorry`, `admit`, `unsafe`, or custom `axiom` declarations so the build exits 0.',
    howToCatchIt: 'Ban them in CI and check `#print axioms` in Lean 4.',
  },
  {
    cheat: 'Vacuous assumptions',
    howAgentsDoIt: 'Write contradictory `kani::assume(...)` conditions so zero inputs reach the assertion.',
    howToCatchIt: 'Require `kani::cover!(...)` or Hypothesis stats showing valid executions ran.',
  },
  {
    cheat: 'Weakened checks',
    howAgentsDoIt: 'Turn `assert result == oracle` into `assert result is not None`, or cut `--unwind` down to 1.',
    howToCatchIt: 'Lock test/spec files from agent writes and diff `Cargo.toml` / `*.cfg` flags.',
  },
  {
    cheat: 'Over-filtered generators',
    howAgentsDoIt: 'Filter out empty arrays, negatives, or Unicode in Hypothesis/fast-check strategies.',
    howToCatchIt: 'Inspect strategy ranges and explicitly pin boundary cases (0, empty, max int, UTF-8).',
  },
  {
    cheat: 'Swallowing crashes',
    howAgentsDoIt: 'Wrap a panicking parser in `catch_unwind` (Rust) or `recover()` (Go) so fuzzing stays green.',
    howToCatchIt: 'Grep parser diffs for panic-swallowing wrappers and review coverage.',
  },
];
