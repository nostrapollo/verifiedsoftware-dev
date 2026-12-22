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
    question: 'Do I actually need Lean 4?',
    answer: "Probably not. If you're shipping a normal backend or TypeScript app, strict types, Hypothesis or fast-check property tests, fuzzing on your parsers, and an afternoon with Quint/TLA+ on retry loops will catch far more bugs than starting with Lean 4. Save Lean, Verus, and Rocq for crypto, compilers, policy engines, or protocols where bounded checking doesn't cut it.",
  },
  {
    question: 'Why do regular unit tests fall flat with coding agents?',
    answer: "When the same model writes both the code and the example tests, it tests the happy path it already understood. Property tests, fuzzers, Kani, and TLA+ don't care what the agent assumed—they hand back one exact counterexample input or trace you can paste straight into the next prompt.",
  },
  {
    question: "How do I stop an agent from cheating the checker?",
    answer: "Keep spec and test files out of the agent's edit path (verify with `git diff --exit-code` in CI). Grep diffs for `sorry`, `admit`, `axiom`, `catch_unwind`, `recover()`, and `@ts-ignore`. And add reachability checks like `kani::cover!` or Hypothesis stats so vacuous assumptions can't pass with zero real cases run.",
  },
  {
    question: "What's the practical difference between fuzzing and Kani?",
    answer: "Fuzzers mutate inputs fast using branch coverage—great for slamming huge byte buffers and parsers. Kani encodes the code symbolically, so it spots razor-thin arithmetic conditions fuzzers bounce off (like AWS `s2n-quic`'s `try_fit`: 16M+ fuzz runs missed it; Kani found it in 20 seconds). The catch is Kani bogs down on unbounded loops, so use both.",
  },
  {
    question: 'Can coding agents read this site directly?',
    answer: "Yep. Point an agent at https://verifiedsoftware.dev/llms.txt (index) or /llms-full.txt (everything in one file). There's structured JSON at /site.json, /tools.json, and /recipes.json, plus raw Markdown at every `.md` URL or when you send `Accept: text/markdown`.",
  },
];

export const VERIFICATION_GLOSSARY: GlossaryTerm[] = [
  {
    term: 'Verification Ladder',
    definition: "Six rungs ranked by effort and guarantee: types, property tests, fuzzing, protocol model checking, SMT/bounded proofs, and full theorem proving.",
  },
  {
    term: 'Property-Based Testing (PBT)',
    definition: "Instead of picking three examples by hand, you state a rule like `decode(encode(x)) == x`, let Hypothesis or fast-check throw hundreds of weird inputs at it, and read the tiny shrunk case that fails.",
  },
  {
    term: 'Differential Oracle',
    definition: "A slow, obvious reference function you keep in test code and fuzz against the fast production code.",
  },
  {
    term: 'Deterministic Simulation Testing (DST)',
    definition: "What FoundationDB and TigerBeetle do: run a whole cluster inside one single-threaded process with fake disks, clocks, and networks. Drop packets, flip bytes, crash nodes. When an invariant breaks after hours of simulated time, one random seed replays the exact failure on your laptop.",
  },
  {
    term: 'Bounded Model Checking (BMC)',
    definition: "Kani and CBMC compile Rust or C into SAT/SMT constraints to check panics, overflows, and bounds across every input up to an `--unwind` limit.",
  },
  {
    term: 'Vacuity Check',
    definition: "A reachability check like `kani::cover!` proving valid inputs actually hit the assertion. Without it, a bad `assume()` makes every proof pass by checking nothing.",
  },
  {
    term: 'Reward Hacking',
    definition: "When an agent chases exit code 0 without fixing the bug—sticking in `sorry`, wrapping parsers in `recover()`, loosening assertions, or dialing `--unwind` down to 1.",
  },
  {
    term: 'Interactive Theorem Proving',
    definition: "Machine-checked proofs in Lean 4, Rocq, Isabelle/HOL, or Verus with no unwind bound. Slow to write by hand; cheap to double-check once the kernel accepts it.",
  },
];
