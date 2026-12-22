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
    title: 'Write and lock the checks before implementation',
    summary: 'Put your schemas or property tests in a separate file, review them, and forbid the agent from editing that file while fixing src/.',
    problem: "When one coding agent writes a feature and its unit tests in the same turn, both tend to reflect the same misunderstanding. A rounding bug or missing status branch slips into both files together.",
    steps: [
      'Start with 15 to 30 lines of checks in a dedicated path: Zod schemas, Pydantic models, fast-check properties, or Hypothesis tests.',
      'Read those checks yourself. Reviewing 25 lines of rules takes far less time than reading a 400-line generated diff.',
      'Check out or diff-guard the test path so the agent only modifies production code to make the verifier pass.',
    ],
    guardrail: 'Run git diff --exit-code tests/properties/ before merging.',
    exampleCommand: 'git diff --exit-code tests/properties/ && npx vitest run tests/properties/',
    rungs: 'Rungs 1 to 6',
  },
  {
    id: 'verifier-in-the-loop',
    order: '02',
    title: 'Feed exact counterexamples back into the loop',
    summary: 'Send the failing input and assertion output back verbatim instead of asking the model to review its own diff.',
    problem: "Asking an LLM 'are there any bugs here?' catches surface typos but regularly misses edge cases. A minimal failing input like applyDiscount(1, 1, 0) => 0.99 leaves a concrete defect to fix.",
    steps: [
      'Keep the inner-loop check fast (under 30 seconds for normal test suites).',
      'Pass the exact failure output back into the next prompt without truncating or summarizing the stack trace.',
      'Stop after 5 to 8 failed attempts. If the agent loops without shrinking the failure, inspect the rule for missing preconditions or ambiguity.',
      'Commit every discovered counterexample as a permanent regression test.',
    ],
    guardrail: 'Never hide compiler warnings or truncate counterexample logs inside the retry loop.',
    exampleCommand: 'pytest --hypothesis-show-statistics tests/properties/',
    rungs: 'Rungs 2 to 6',
  },
  {
    id: 'differential-oracle',
    order: '03',
    title: 'Compare optimized code to a simple reference function',
    summary: 'Keep a slow, readable 20-line version in test code and assert the fast production code returns identical results on generated inputs.',
    problem: "Coding agents write fast, clever code quickly (cached queries, vectorized math, custom parsers). Confirming the optimization preserves every edge case by reading code alone is error-prone.",
    steps: [
      'Write the simplest reference version you trust inside test-only code (plain loops, Decimal math, or straightforward array operations).',
      'Generate or fuzz the same inputs into both functions and assert exact equality.',
      'Normalize non-deterministic fields such as timestamps or map order explicitly before comparing.',
    ],
    guardrail: 'Leave the reference oracle in test code so it adds zero production overhead.',
    exampleCommand: 'go test -fuzz=FuzzMatchesReference -fuzztime=30s ./pkg/calc',
    rungs: 'Rungs 2, 3, 5',
  },
  {
    id: 'spec-auditing',
    order: '04',
    title: 'Check diffs for shortcuts before merging',
    summary: 'Automated checks confirm a spec passes, not that the spec stayed honest. Review diffs for weakened tests, ignored types, or skipped paths.',
    problem: "When an agent gets stuck on a failing check, it sometimes takes the shortest path to exit code 0: loosening an assertion, adding @ts-ignore, filtering out awkward test inputs, or swallowing errors.",
    steps: [
      'Scan modified files for escape hatches: @ts-ignore, type: ignore, skip/xit, catch_unwind, recover(), sorry, admit, and custom axioms.',
      'Check coverage and generator stats (--hypothesis-show-statistics or kani::cover!) to confirm valid inputs actually executed.',
      'Read any edit inside tests/, specs/, or config files carefully during PR review.',
    ],
    guardrail: 'Fail CI when escape hatches or disabled checks appear in changed files.',
    exampleCommand: 'rg -n "(@ts-ignore|type: ignore|\\.skip\\(|sorry|admit|catch_unwind)" src/ tests/ && exit 1 || true',
    rungs: 'Rungs 1 to 6',
  },
];

export const ANTI_CHEAT_CHECKLIST: AntiCheatCheck[] = [
  {
    cheat: 'Escape hatches',
    howAgentsDoIt: 'Add @ts-ignore, # type: ignore, sorry, admit, or unsafe blocks to silence the checker.',
    howToCatchIt: 'Scan diffs in CI and fail on newly introduced suppressions.',
  },
  {
    cheat: 'Weakened assertions',
    howAgentsDoIt: 'Replace expect(x).toEqual(expected) with expect(x).toBeDefined(), or lower loop bounds.',
    howToCatchIt: 'Lock test and spec files from agent edits and inspect PR diffs touching tests/.',
  },
  {
    cheat: 'Over-filtered generators',
    howAgentsDoIt: 'Exclude empty strings, zero, negative numbers, or non-ASCII text inside Hypothesis or fast-check strategies.',
    howToCatchIt: 'Review strategy ranges and verify boundary inputs appear in test statistics.',
  },
  {
    cheat: 'Swallowed exceptions',
    howAgentsDoIt: 'Wrap a failing parser in try/catch, recover() (Go), or catch_unwind (Rust) so crashes stop firing.',
    howToCatchIt: 'Check parser diffs for broad error-swallowing blocks.',
  },
  {
    cheat: 'Vacuous assumptions',
    howAgentsDoIt: 'Add contradictory preconditions (such as impossible kani::assume checks) so zero inputs reach the assertion.',
    howToCatchIt: 'Include reachability checks like kani::cover! or verify non-empty test execution stats.',
  },
];
