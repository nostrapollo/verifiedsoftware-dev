export interface VerificationRung {
  rung: number;
  id: string;
  name: string;
  shortName: string;
  cost: string;
  guarantee: string;
  realBug: string;
  notes: string;
  toolsByLanguage: {
    rust: string;
    typescript: string;
    python: string;
    go: string;
    cCpp: string;
  };
  caveat?: string;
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
    name: 'Types, Schemas & Constraints',
    shortName: 'Types & Schemas',
    cost: 'Minutes. Runs on every save.',
    guarantee: 'Rules out bad shapes, missing enum branches, and unparsed boundary payloads before tests run.',
    realBug: 'Discriminated unions + strict runtime parsing catch mismatched API payloads and forgotten status branches at compile time.',
    notes: "Turn on strict mode and parse untrusted JSON once at the edge. It won't catch broken math or race conditions, and that's fine—it's the cheapest way to stop an agent from inventing object fields or forgetting an error branch.",
    toolsByLanguage: {
      rust: 'rustc, newtypes, enums',
      typescript: 'TS strict, Zod, Valibot',
      python: 'mypy / pyright, Pydantic',
      go: 'Go types, staticcheck',
      cCpp: '-Wall -Werror, UBSan',
    },
  },
  {
    rung: 2,
    id: 'property-based-testing',
    name: 'Property-Based Testing',
    shortName: 'Property Testing',
    cost: 'About an afternoon to add. Seconds in CI.',
    guarantee: 'Runs hundreds of generated inputs against invariants you state once, then shrinks failures to a tiny reproducer.',
    realBug: "Hypothesis + Claude found NumPy's Wald sampler returning negative values; fast-check caught js-yaml PR #398 and Lodash prototype-pollution cases.",
    notes: "This is where most teams get the biggest return when coding with agents. In late 2025, Anthropic and Hypothesis maintainers presented NeurIPS work where Claude wrote Hypothesis tests across NumPy, SciPy, and Pandas and surfaced real numerical and caching bugs—like NumPy's Wald sampler occasionally producing negative numbers for a strictly positive distribution. Over in TypeScript, fast-check's trophy case includes round-trip failures in js-yaml (PR #398), assertion bugs in Jest (#7937, #8403), and historical prototype-pollution bugs in Lodash.",
    caveat: "Writing good generators can feel annoying at first. If you over-filter with assume(), the test slows to a crawl and quietly stops hitting interesting edge cases.",
    toolsByLanguage: {
      rust: 'proptest, quickcheck',
      typescript: 'fast-check',
      python: 'Hypothesis',
      go: 'rapid, testing/quick',
      cCpp: 'RapidCheck',
    },
    recipeSlug: 'property-testing-ai-code',
  },
  {
    rung: 3,
    id: 'fuzzing',
    name: 'Coverage-Guided & Differential Fuzzing',
    shortName: 'Fuzzing',
    cost: 'Half a day to wire up.',
    guarantee: 'Mutates byte inputs using branch coverage feedback to trigger panics, hangs, OOMs, or divergence from a reference parser.',
    realBug: 'cargo-fuzz and libFuzzer routinely uncover panic DoS paths and ASan memory bugs inside Rust unsafe blocks, URL/TOML parsers, and C decoders.',
    notes: "Whenever your code parses bytes from strangers, fuzz it. Go makes this painless because `go test -fuzz` ships in the standard toolchain—no extra packages, no special compiler. Rust's `cargo-fuzz` works well too, paired with AddressSanitizer when you have `unsafe` code. One nice trick with AI coding: write a slow, dead-simple reference function, let the agent optimize the real one, and fuzz them side by side so they can't silently disagree on weird inputs.",
    caveat: "cargo-fuzz still expects a nightly Rust toolchain. Also check diffs for `catch_unwind` or `recover()`—agents sometimes silence panics instead of fixing the parser.",
    toolsByLanguage: {
      rust: 'cargo-fuzz, Bolero',
      typescript: 'Jazzer.js, fast-check',
      python: 'Atheris',
      go: 'go test -fuzz',
      cCpp: 'libFuzzer, AFL++, ASan',
    },
    recipeSlug: 'fuzzing-parsers-and-apis',
  },
  {
    rung: 4,
    id: 'model-checking',
    name: 'Protocol & State-Machine Model Checking',
    shortName: 'Model Checking',
    cost: '1 to 3 days for a hairy workflow.',
    guarantee: 'Exhaustively explores every interleaving of retries, crashes, partitions, and concurrent steps in a small abstract model.',
    realBug: "Tim Rath's 939-line TLA+ spec for AWS DynamoDB caught a 35-step silent data-loss bug that passed design reviews and fault injection.",
    notes: "Some bugs only show up when three bad things happen in the exact wrong order. That's what happened before DynamoDB launched: a 939-line TLA+ spec ran on EC2 with TLC and found a 35-step interleaving of failures and recovery steps that silently lost data. Random tests don't hit 35-step sequences reliably. You don't need DynamoDB scale either—a 60-line model of webhook retries or idempotency keys catches double-charges before you write the handler.",
    caveat: "TLA+'s syntax looks dated, TLC error traces take practice to read, and you'll spend your first afternoon fighting Java flags. Quint trades some legacy TLA+ features for a cleaner TypeScript-like syntax.",
    toolsByLanguage: {
      rust: 'TLA+, Quint, Loom, Stateright',
      typescript: 'TLA+, Quint',
      python: 'TLA+, Quint',
      go: 'TLA+, Quint, Porcupine',
      cCpp: 'TLA+, SPIN, CBMC',
    },
    recipeSlug: 'tla-plus-state-machines',
  },
  {
    rung: 5,
    id: 'smt-bounded-verification',
    name: 'SMT & Bounded Code Verification',
    shortName: 'SMT & Bounded Proofs',
    cost: 'Days per module. Runs in CI.',
    guarantee: 'Encodes actual source code into SAT/SMT constraints to check panics, overflows, bounds, and assertions up to configured loop bounds.',
    realBug: "In AWS's s2n-quic, libFuzzer ran 16M+ iterations on `try_fit` and missed a variable-length integer boundary bug. Kani found it in 20 seconds.",
    notes: "Fuzzing struggles when a bug hides behind a razor-thin arithmetic condition with no coverage gradient pointing toward it. That's literally why AWS runs Kani alongside fuzzing on `s2n-quic` and Firecracker: symbolic checks look at all bit patterns at once and spit out a concrete failing input (`--concrete-playback=inplace`) you can commit as a normal regression test. If you aren't writing Rust or C, Z3 works directly from Python or TypeScript for policy rules and constraints, and Dafny compiles verified kernels out to Go, Python, JS, or C#.",
    caveat: "Point Kani at a messy parser with unbounded loops or floating-point math and you'll burn hours tuning `--unwind`. Keep harnesses scoped to small, hot functions.",
    toolsByLanguage: {
      rust: 'Kani, Prusti, Creusot',
      typescript: 'Z3, Dafny codegen',
      python: 'CrossHair, Z3, Dafny codegen',
      go: 'Z3 bindings, Dafny codegen',
      cCpp: 'CBMC, Frama-C',
    },
    recipeSlug: 'rust-kani-bounded-proofs',
  },
  {
    rung: 6,
    id: 'interactive-theorem-proving',
    name: 'Interactive Theorem Proving',
    shortName: 'Formal Proofs',
    cost: 'Weeks to months (dropping with AI provers).',
    guarantee: 'Machine-checked mathematical proof over every possible input and execution, with no unwind limit.',
    realBug: 'CompCert produced zero wrong-code bugs in the 2011 Csmith compiler study while GCC and LLVM each hit hundreds. AWS Cedar runs Lean 4 + SMT at 1B+ checks/day.',
    notes: "Don't start here unless Rungs 1 through 5 genuinely can't cover the risk—crypto primitives, compiler passes, microkernels, consensus proofs, or authorization engines like AWS Cedar. Manually verifying seL4's 8,700 lines of C took roughly 20 person-years and 200,000 lines of Isabelle proof code. Models like Mistral's Apache 2.0 Leanstral and DeepSeek-Prover-V2 are bringing proof-tactic cost down fast, and Lean's tiny kernel still rejects bad proofs even when the model hallucinates.",
    caveat: "You still have to write and audit the theorem statement yourself. A valid proof of the wrong spec buys you nothing—and watch out for `sorry`, `admit`, and custom axioms.",
    toolsByLanguage: {
      rust: 'Verus, Aeneas (to Lean 4)',
      typescript: 'Lean 4 model / Dafny',
      python: 'Lean 4 model / Dafny',
      go: 'Perennial (Rocq) / Dafny',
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
    rung1: 'mypy + Pydantic',
    rung2: 'Hypothesis',
    rung3: 'Atheris',
    rung4: 'Quint / TLA+',
    rung5: 'CrossHair / Z3',
    rung6: 'Dafny / Lean 4 model',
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
    language: 'Go',
    rung1: 'Go types + staticcheck',
    rung2: 'rapid',
    rung3: 'go test -fuzz',
    rung4: 'TLA+ / Quint / Porcupine',
    rung5: 'Z3 policy checks',
    rung6: 'Perennial / Dafny codegen',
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
