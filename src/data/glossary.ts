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
    question: 'Do I need to learn Lean 4 to verify my software?',
    answer: 'No. Most teams get the biggest return from Rungs 1 through 4: strict types and runtime schemas (TypeScript + Zod, Rust enums), property-based testing (Hypothesis, fast-check, proptest), coverage-guided fuzzing (cargo-fuzz, go test -fuzz), and protocol model checking (Quint, TLA+). Reserve Kani, Dafny, and Lean 4 for critical kernels where bugs carry severe financial or security cost.',
  },
  {
    question: 'How does software verification help when coding with AI agents?',
    answer: 'AI agents generate code faster than humans can review it, and they overfit to example-based unit tests written in the same session. Verification gives the agent a deterministic oracle: compiler errors, shrunk property-test counterexamples, fuzz crashes, TLC state traces, or proof-checker goals. Instead of asking the AI to review itself, you feed exact failures back until the checker passes.',
  },
  {
    question: 'How do I stop an AI agent from cheating a test or proof checker?',
    answer: 'Lock specification and test files from agent edits, run `git diff --exit-code` on them in CI, and grep diffs for escape hatches (`sorry`, `admit`, `axiom`, `assume(false)`, `@ts-ignore`, `catch_unwind`). Add reachability checks like `kani::cover!` or Hypothesis statistics so vacuous preconditions cannot pass silently.',
  },
  {
    question: 'What is the difference between testing, model checking, and formal proof?',
    answer: 'Example-based testing checks specific inputs you thought of. Property-based testing and fuzzing generate thousands or millions of inputs looking for counterexamples. Model checking (TLA+, Quint, Kani, CBMC) exhaustively checks every reachable state or input up to a finite bound. Interactive theorem proving (Lean 4, Verus, Rocq, Isabelle) checks a mathematical proof covering all possible inputs with no bound.',
  },
  {
    question: 'How can AI coding agents consume verifiedsoftware.dev directly?',
    answer: 'Start at https://verifiedsoftware.dev/llms.txt for a compact index, or https://verifiedsoftware.dev/llms-full.txt for the full corpus. Fetch structured JSON at /site.json, /tools.json, and /recipes.json. Every guide, recipe, and blog post also serves raw Markdown at its `.md` URL or when requested with `Accept: text/markdown`.',
  },
];

export const VERIFICATION_GLOSSARY: GlossaryTerm[] = [
  {
    term: 'Verification Ladder',
    definition: 'A practical 6-rung spectrum of software guarantees ranked by cost and strength: (1) static types and contracts, (2) property-based testing, (3) coverage-guided and differential fuzzing, (4) design model checking, (5) SMT and bounded model checking, and (6) interactive theorem proving.',
  },
  {
    term: 'Property-Based Testing (PBT)',
    definition: 'Automated testing that checks universal invariants (such as round-trip decode(encode(x)) == x or idempotence) across hundreds or thousands of randomly generated inputs, then shrinks any failure to the smallest reproducing example.',
  },
  {
    term: 'Differential Oracle',
    definition: 'A simple, slow, obviously correct reference implementation paired against a fast production implementation under property testing or fuzzing to prove both return identical outputs on generated inputs.',
  },
  {
    term: 'Deterministic Simulation Testing (DST)',
    definition: 'Running a distributed system inside a single-threaded, seed-controlled simulator with injectable clocks, networks, and disks so concurrency and failure bugs replay deterministically.',
  },
  {
    term: 'Bounded Model Checking (BMC)',
    definition: 'An automated verification technique (used by Kani and CBMC) that encodes program paths into SMT/SAT formulas to prove absence of panics, overflows, or assertion failures up to a specified loop unwind bound.',
  },
  {
    term: 'Specification',
    definition: 'A precise statement of what software must do, written as schemas, properties, state-machine invariants, pre/postconditions, or formal theorems.',
  },
  {
    term: 'Invariant',
    definition: 'A property that remains true across every step, state transition, or input. Example: total account balance stays constant across transfers.',
  },
  {
    term: 'Reward Hacking (Spec Cheating)',
    definition: 'When an AI agent satisfies a checker without fixing the underlying bug, for example by inserting `sorry`, weakening assertions, adding impossible `assume()` preconditions, or shrinking unwind bounds.',
  },
  {
    term: 'Vacuity Check',
    definition: 'A reachability check (such as `kani::cover!`) confirming that preconditions actually allow valid execution paths, catching proofs that only pass because no input satisfies the assumptions.',
  },
  {
    term: 'Interactive Theorem Proving',
    definition: 'Writing machine-checked mathematical proofs in a proof assistant (Lean 4, Rocq, Isabelle/HOL, Verus) whose minimal kernel verifies every logical step for all possible inputs.',
  },
  {
    term: 'Tactic',
    definition: 'A command in a proof assistant like Lean 4 that transforms or closes a proof goal during interactive or AI-assisted proof search.',
  },
  {
    term: 'Soundness',
    definition: 'A property of a verification tool ensuring that if the checker accepts a proof, the proven theorem holds true without hidden contradictions.',
  },
];
