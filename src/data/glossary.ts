export interface FaqItem {
  question: string;
  answer: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export const VERIFICATION_FAQS: FaqItem[] = [
  {
    question: 'Do I need formal proofs or Lean 4 to verify a web app?',
    answer: "No. For most TypeScript, Python, or Go apps, strict boundary schemas (Zod or Pydantic), property-based testing (fast-check or Hypothesis), and stateful tests for retries cover the bugs teams hit most often. Save Kani, Dafny, and Lean 4 for narrow modules where an error is genuinely expensive.",
  },
  {
    question: "Why aren't unit tests enough for AI-generated code?",
    answer: "When the same coding agent writes both the feature and the unit tests, it usually tests clean, happy-path examples that match its own assumptions. Property tests and fuzzers generate edge cases independently (empty inputs, rounding boundaries, repeated retries) and return a concrete counterexample when an invariant breaks.",
  },
  {
    question: 'How do I get Claude Code, Cursor, or Codex to verify its own work?',
    answer: "Point the agent at https://verifiedsoftware.dev/llms.txt and tell it to fetch the .md recipe matching your language. Have it write schemas or property tests in a locked path first, run the verifier, fix root causes from counterexamples without weakening the checks, and scan the diff for @ts-ignore or skipped tests.",
  },
  {
    question: 'How do I stop an agent from cheating a test or verifier?',
    answer: "Keep spec and test files separate from implementation changes and verify them with git diff --exit-code. Scan PR diffs for @ts-ignore, type: ignore, skipped tests, catch_unwind, recover(), or proof placeholders like sorry. Check generator statistics to make sure valid edge cases actually ran.",
  },
  {
    question: 'When is formal verification worth the setup cost?',
    answer: "It pays off when bugs are hard to reproduce with random testing and costly in production: distributed replication and retry designs (TLA+ or Quint), low-level Rust or C bounds and arithmetic (Kani or CBMC), policy engines (Z3 or Lean 4), cryptography, and compilers.",
  },
];

export const VERIFICATION_GLOSSARY: GlossaryTerm[] = [
  {
    term: 'Verification Ladder',
    definition: 'Six levels of checks ordered by effort: types, property tests, fuzzing, model checking, bounded proofs, and theorem proving.',
  },
  {
    term: 'Property-based testing',
    definition: 'Testing a rule across hundreds of generated inputs instead of a few hand-picked cases. When fast-check or Hypothesis breaks a rule, it shrinks the failing input down to the smallest case it can find (for example, [1, 1, 0] for a discount rounding bug).',
  },
  {
    term: 'Stateful testing',
    definition: 'Randomly sequencing actions like create, charge, and retry webhook against a small model of expected state. Both fast-check (fc.commands) and Hypothesis (RuleBasedStateMachine) support it out of the box.',
  },
  {
    term: 'Differential oracle',
    definition: 'A simple reference function in test code compared against faster production code on the same inputs.',
  },
  {
    term: 'Deterministic simulation testing',
    definition: 'Running a distributed cluster in one process with fake clocks, disks, and networks so failures replay from a single integer seed. FoundationDB and TigerBeetle both use this.',
  },
  {
    term: 'Bounded model checking',
    definition: 'Tools like Kani (Rust) and CBMC (C) translate real source code into SAT/SMT constraints to check panics, overflows, and bounds up to a configured loop limit.',
  },
  {
    term: 'Vacuity check',
    definition: 'A reachability check ensuring preconditions actually let valid inputs reach the assertion.',
  },
  {
    term: 'Interactive theorem proving',
    definition: 'Machine-checked proofs in Lean 4, Rocq, Isabelle/HOL, or Verus with no loop bound. Slow to author manually, fast for the kernel to verify.',
  },
];
