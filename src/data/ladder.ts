export interface VerificationRung {
  rung: number;
  id: string;
  name: string;
  shortName: string;
  cost: string;
  guarantee: string;
  bestFor: string;
  aiRole: string;
  catchExample: string;
  toolsByLanguage: {
    rust: string;
    typescript: string;
    python: string;
    go: string;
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
    name: 'Static Types, Schemas & Contracts',
    shortName: 'Types & Contracts',
    cost: 'Minutes per feature. Runs on every save.',
    guarantee: 'Eliminates invalid data shapes, missing branches, null errors, and boundary mismatches at compile time or runtime edges.',
    bestFor: 'Every codebase. API inputs, state transitions encoded as discriminated unions, money/ID newtypes, and database constraints.',
    aiRole: 'Restrict the output space before the agent writes logic. Compiler errors act as free, deterministic feedback that stops agents from inventing fields or skipping error states.',
    catchExample: 'An AI agent returns a raw number for cents in one path and dollars in another, or forgets the "refunded" state in a switch statement.',
    toolsByLanguage: {
      rust: 'rustc, newtypes, enums, typestate',
      typescript: 'TypeScript strict, Zod, Valibot',
      python: 'mypy / pyright, Pydantic, icontract',
      go: 'Go types, generics, enum checks',
      cCpp: 'Clang -Wall -Werror, UBSan, _Static_assert',
    },
  },
  {
    rung: 2,
    id: 'property-based-testing',
    name: 'Property-Based Testing (PBT)',
    shortName: 'Property Testing',
    cost: 'Hours to learn. Runs in seconds in CI.',
    guarantee: 'Checks universal invariants across thousands of generated inputs and automatically shrinks failures to the smallest counterexample.',
    bestFor: 'Parsers, serializers, pricing/tax math, filters, pagination, caches, deduplication, and any pure transformation.',
    aiRole: 'Defeats AI test-suite overfitting. Agents can pass 5 example-based unit tests with hardcoded shortcuts, but generated edge cases expose broken assumptions fast.',
    catchExample: 'An agent writes a CSV or URL parser that passes unit tests yet drops empty quoted fields, fails on Unicode combining marks, or breaks round-trip decode(encode(x)) == x.',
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
    cost: 'Half a day to wire up. Runs continuously or on PRs.',
    guarantee: 'Mutates inputs using branch coverage feedback to trigger crashes, panics, hangs, OOMs, and mismatches against a reference oracle.',
    bestFor: 'Untrusted input handlers: parsers, decoders, regexes, image/PDF processors, SQL builders, network protocols, and auth middleware.',
    aiRole: 'Keep an agent-generated fast implementation tethered to a slow, 20-line reference oracle. Differential fuzzing finds the exact byte sequence where the two diverge.',
    catchExample: 'An optimized AI decompression or markdown parser panics on a 4-byte truncated header or enters quadratic backtracking on repeated brackets.',
    toolsByLanguage: {
      rust: 'cargo-fuzz (libFuzzer), Bolero',
      typescript: 'Jazzer.js, fast-check',
      python: 'Atheris',
      go: 'go test -fuzz',
      cCpp: 'libFuzzer, AFL++, ASan/UBSan',
    },
    recipeSlug: 'fuzzing-parsers-and-apis',
  },
  {
    rung: 4,
    id: 'model-checking',
    name: 'Design & Protocol Model Checking',
    shortName: 'Model Checking',
    cost: '1 to 3 days per critical flow. Seconds to minutes per run.',
    guarantee: 'Exhaustively explores every interleaving of messages, retries, crashes, and concurrent threads within a finite model.',
    bestFor: 'Distributed workflows, webhook retries, idempotency keys, queues, locks, billing ledgers, consensus, and state machines.',
    aiRole: 'Agents draft TLA+ or Quint models quickly, and you audit the invariants. TLC counterexample traces pinpoint concurrency bugs before you write production code.',
    catchExample: 'Two concurrent webhook deliveries plus one retry double-charge a customer or leave an order stuck in "pending" after a partial crash.',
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
    name: 'Automated Code Verification (SMT / BMC)',
    shortName: 'SMT & Bounded Proofs',
    cost: 'Days per module. Runs in CI in seconds to minutes.',
    guarantee: 'Symbolically proves properties directly on real source code across every input up to defined loop/buffer bounds.',
    bestFor: 'Safety-critical functions, bit manipulation, integer overflow checks, bounds safety, access control rules, and small core algorithms.',
    aiRole: 'Solvers like Z3 and CBMC handle the proof search automatically. Feed the exact counterexample trace back to the coding agent until the harness passes.',
    catchExample: 'An integer overflow in a fee calculation or slice index check that only fires when quantity is near u64::MAX.',
    toolsByLanguage: {
      rust: 'Kani, Prusti, Creusot',
      typescript: 'Z3 (policy/constraint checks)',
      python: 'CrossHair, Z3',
      go: 'Z3 via bindings, SymGo (research)',
      cCpp: 'CBMC, Frama-C, ESBMC',
    },
    recipeSlug: 'rust-kani-bounded-proofs',
  },
  {
    rung: 6,
    id: 'interactive-theorem-proving',
    name: 'Interactive Theorem Proving',
    shortName: 'Formal Proofs',
    cost: 'Days to months depending on scope. AI agents are cutting proof cost sharply.',
    guarantee: 'Machine-checked mathematical proof over all possible inputs and executions, with no bound limits.',
    bestFor: 'Cryptographic primitives, compilers, authorization engines, microkernels, consensus protocols, and high-stakes financial kernels.',
    aiRole: 'Humans own the theorem statement (specification). Proof agents like Leanstral and DeepSeek-Prover-V2 write tactics via lean-lsp-mcp until the kernel accepts the proof.',
    catchExample: 'A subtle carry bug in a cryptographic field operation, or a policy engine rewrite rule that grants access under nested negations.',
    toolsByLanguage: {
      rust: 'Verus, Aeneas (to Lean 4)',
      typescript: 'Dafny (codegen), Lean 4 model',
      python: 'Dafny (codegen), Lean 4 model',
      go: 'Dafny (codegen), Perennial (Coq/Rocq)',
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
