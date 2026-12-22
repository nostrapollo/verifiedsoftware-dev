export interface VerificationRung {
  rung: number;
  id: string;
  name: string;
  shortName: string;
  tier: 'everyday' | 'advanced';
  cost: string;
  summary: string;
  exampleBug: string;
  details: string;
  tradeoff: string;
  toolsByLanguage: {
    typescript: string;
    python: string;
    go: string;
    rust: string;
    cCpp: string;
  };
  recipeSlug?: string;
}

export interface LanguageDecisionRow {
  language: string;
  rung1: string;
  rung2: string;
  rung3: string;
  rung4: string;
  rung5: string;
  rung6: string;
}

export const VERIFICATION_LADDER: VerificationRung[] = [
  {
    rung: 1,
    id: 'types-and-contracts',
    name: 'Strict types and boundary schemas',
    shortName: 'Types & schemas',
    tier: 'everyday',
    cost: 'Minutes per feature',
    summary: 'Parse untrusted JSON, forms, and webhook payloads once at the edge into strict types.',
    exampleBug: 'Missing API field, string passed where a number is expected, or an unhandled order status.',
    details: "Turn on strict typechecking and validate external payloads at your API boundary with Zod (TypeScript) or Pydantic (Python). Once parsed, downstream functions don't need defensive null checks everywhere, and the compiler catches missing switch branches right after an agent edits a type.",
    tradeoff: "Types check shape, not logic. They won't catch a rounding mistake in a discount formula or a duplicate webhook charge.",
    toolsByLanguage: {
      typescript: 'TypeScript strict, Zod, Valibot',
      python: 'pyright / mypy, Pydantic',
      go: 'Go types, staticcheck',
      rust: 'rustc, newtypes, enums',
      cCpp: '-Wall -Werror, UBSan',
    },
    recipeSlug: 'schema-validation-boundaries',
  },
  {
    rung: 2,
    id: 'property-based-testing',
    name: 'Property-based and stateful testing',
    shortName: 'Property tests',
    tier: 'everyday',
    cost: 'One afternoon',
    summary: 'State a rule that should always hold, generate hundreds of inputs, and shrink failures to the smallest case.',
    exampleBug: 'Checkout rounding returning 0.99 cents, NumPy Wald returning negatives, or js-yaml round-trip failure.',
    details: "Example unit tests only check the specific cases written down. Property-based testing with fast-check (TypeScript) or Hypothesis (Python) tests rules instead, like 'total cents stays an integer' or 'decode(encode(x)) equals x'. In late 2025, Anthropic and Hypothesis maintainers used Claude to generate Hypothesis tests across NumPy, SciPy, and Pandas and found real numerical bugs, including NumPy's Wald sampler returning negative values. On the JS side, fast-check has found real bugs in js-yaml (PR #398), Jest (#7937, #8403), and Lodash.",
    tradeoff: "Stateful tests and custom input generators take a little practice. If you filter too heavily with preconditions, runs slow down and miss boundary cases.",
    toolsByLanguage: {
      typescript: 'fast-check (and fc.commands)',
      python: 'Hypothesis (and RuleBasedStateMachine)',
      go: 'rapid, testing/quick',
      rust: 'proptest, quickcheck',
      cCpp: 'RapidCheck',
    },
    recipeSlug: 'property-testing-ai-code',
  },
  {
    rung: 3,
    id: 'fuzzing',
    name: 'Coverage-guided and differential fuzzing',
    shortName: 'Fuzzing',
    tier: 'everyday',
    cost: 'Half a day',
    summary: 'Feed mutated inputs guided by branch coverage into parsers and input handlers to catch crashes and hangs.',
    exampleBug: 'Parser panics, malformed UTF-8 crashes, or optimized code disagreeing with a simple reference parser.',
    details: "If a function parses bytes or strings from users, run a fuzzer against it. Go includes go test -fuzz in the standard toolchain with nothing extra to install. In Rust, cargo-fuzz wraps libFuzzer and pairs well with AddressSanitizer on unsafe code. Differential fuzzing compares a fast implementation against a plain reference function so the two agree on valid inputs.",
    tradeoff: "Fuzzers need clean exit paths and timeouts so infinite loops don't stall CI. cargo-fuzz also requires a nightly Rust toolchain.",
    toolsByLanguage: {
      typescript: 'Jazzer.js, fast-check',
      python: 'Atheris',
      go: 'go test -fuzz',
      rust: 'cargo-fuzz, Bolero',
      cCpp: 'libFuzzer, AFL++, ASan',
    },
    recipeSlug: 'fuzzing-parsers-and-apis',
  },
  {
    rung: 4,
    id: 'model-checking',
    name: 'Design and state-machine model checking',
    shortName: 'Model checking',
    tier: 'advanced',
    cost: '1 to 3 days',
    summary: 'Check every interleaving of retries, timeouts, and crashes in a small abstract spec before shipping.',
    exampleBug: 'Duplicate webhook charges, stuck job queues, or AWS DynamoDB finding a 35-step data-loss trace.',
    details: "Random testing works poorly when a failure needs several concurrent events in a specific order. Model checking explores reachable states systematically. Before DynamoDB launched, Tim Rath wrote a 939-line TLA+ spec and found a 35-step sequence of failures and recoveries that silently lost data. For most web teams, Quint gives similar checking with a cleaner TypeScript-like syntax for payment retries, queues, and idempotency keys.",
    tradeoff: "You are checking a model, not your production code. If the model merges two separate network calls into one atomic step, it can hide the real bug.",
    toolsByLanguage: {
      typescript: 'Quint, TLA+, fast-check fc.commands',
      python: 'Quint, TLA+, Hypothesis stateful',
      go: 'TLA+, Quint, Porcupine',
      rust: 'TLA+, Quint, Loom, Stateright',
      cCpp: 'TLA+, SPIN, CBMC',
    },
    recipeSlug: 'tla-plus-state-machines',
  },
  {
    rung: 5,
    id: 'smt-bounded-verification',
    name: 'SMT and bounded code verification',
    shortName: 'Bounded proofs',
    tier: 'advanced',
    cost: 'Days per module',
    summary: 'Encode real source code into SAT/SMT constraints to check panics, overflows, and bounds up to configured limits.',
    exampleBug: 'Integer overflow, slice bounds bugs, or sparse boundary conditions fuzzers bounce off.',
    details: "Bounded model checkers like Kani (Rust) and CBMC (C) analyze all possible inputs symbolically up to a loop bound and return a concrete counterexample when an assertion fails. AWS uses Kani on s2n-quic and Firecracker alongside fuzzing. Outside systems languages, Z3 solves policy and scheduling rules directly from Python or TypeScript, and Dafny verifies small algorithms before compiling them to Python, Go, JS, or C#.",
    tradeoff: "Bounded tools slow down quickly on large loops, floating-point math, or heavy I/O. Keep harnesses limited to small, critical functions.",
    toolsByLanguage: {
      typescript: 'Z3, Dafny codegen',
      python: 'CrossHair, Z3, Dafny codegen',
      go: 'Z3 bindings, Dafny codegen',
      rust: 'Kani, Prusti, Creusot',
      cCpp: 'CBMC, Frama-C',
    },
    recipeSlug: 'rust-kani-bounded-proofs',
  },
  {
    rung: 6,
    id: 'interactive-theorem-proving',
    name: 'Interactive theorem proving',
    shortName: 'Formal proofs',
    tier: 'advanced',
    cost: 'Weeks to months',
    summary: 'Machine-checked mathematical proofs covering every possible input with no loop bound.',
    exampleBug: 'Compiler miscompilations (CompCert), crypto carry mistakes (SymCrypt), or authorization flaws (AWS Cedar).',
    details: "Proof assistants like Lean 4, Rocq (Coq), Isabelle/HOL, and Verus check each logical step with a small kernel. That level of assurance suits code that rarely changes and causes severe damage if wrong: cryptography, compilers, kernels, and policy engines. Newer models such as Mistral's Leanstral and DeepSeek-Prover-V2 help generate proof tactics, though humans still need to write and review the theorem statement carefully.",
    tradeoff: "Upfront cost is still high. Manual verification of seL4's 8,700 lines of C took about 20 person-years. Don't start here for ordinary web services.",
    toolsByLanguage: {
      typescript: 'Lean 4 model, Dafny',
      python: 'Lean 4 model, Dafny',
      go: 'Perennial (Rocq), Dafny',
      rust: 'Verus, Aeneas (to Lean 4)',
      cCpp: 'Rocq (Coq), Isabelle/HOL, F*, Lean 4',
    },
    recipeSlug: 'lean4-ai-proof-loop',
  },
];

export const LANGUAGE_DECISION_MATRIX: LanguageDecisionRow[] = [
  {
    language: 'TypeScript',
    rung1: 'TS strict + Zod',
    rung2: 'fast-check',
    rung3: 'Jazzer.js',
    rung4: 'Quint / TLA+',
    rung5: 'Z3 / Dafny codegen',
    rung6: 'Dafny / Lean 4 model',
  },
  {
    language: 'Python',
    rung1: 'pyright + Pydantic',
    rung2: 'Hypothesis',
    rung3: 'Atheris',
    rung4: 'Quint / TLA+',
    rung5: 'CrossHair / Z3',
    rung6: 'Dafny / Lean 4 model',
  },
  {
    language: 'Go',
    rung1: 'Go types + staticcheck',
    rung2: 'rapid',
    rung3: 'go test -fuzz',
    rung4: 'TLA+ / Quint / Porcupine',
    rung5: 'Z3 policy checks',
    rung6: 'Perennial / Dafny codegen',
  },
  {
    language: 'Rust',
    rung1: 'Enums + newtypes',
    rung2: 'proptest',
    rung3: 'cargo-fuzz / Bolero',
    rung4: 'Loom / Stateright',
    rung5: 'Kani',
    rung6: 'Verus / Aeneas',
  },
  {
    language: 'C / C++',
    rung1: 'Warnings + UBSan',
    rung2: 'RapidCheck',
    rung3: 'libFuzzer / AFL++',
    rung4: 'TLA+ / SPIN',
    rung5: 'CBMC / Frama-C',
    rung6: 'Rocq / Isabelle / F*',
  },
];
