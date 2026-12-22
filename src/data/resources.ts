export interface ResourceItem {
  name: string;
  description: string;
  link: string;
}

export interface ResourceCategory {
  title: string;
  rung?: string;
  resources: ResourceItem[];
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  {
    title: 'Property-Based Testing & Fuzzing (Rungs 2–3)',
    rung: 'Start here',
    resources: [
      {
        name: 'Hypothesis (Python)',
        description: 'Mature property-based testing with automatic shrinking and stateful rule-based tests.',
        link: 'https://hypothesis.readthedocs.io',
      },
      {
        name: 'fast-check (TypeScript / JS)',
        description: 'Property-based testing built for Vitest, Jest, and Node. Strong async and model-checking helpers.',
        link: 'https://fast-check.dev',
      },
      {
        name: 'The Rust Fuzz Book',
        description: 'Practical walkthrough of cargo-fuzz, libFuzzer, corpus minimization, and fuzzing tips.',
        link: 'https://rust-fuzz.github.io/book/',
      },
      {
        name: 'Go Native Fuzzing Docs',
        description: 'Official guide to built-in `go test -fuzz` for catching crashes and round-trip mismatches.',
        link: 'https://go.dev/doc/security/fuzz/',
      },
      {
        name: 'Deterministic Simulation Testing (TigerBeetle)',
        description: 'How TigerBeetle tests distributed consensus and storage deterministically with a single random seed.',
        link: 'https://tigerbeetle.com/blog/2023-07-06-simulation-testing-for-liveness/',
      },
    ],
  },
  {
    title: 'Model Checking & Automated Code Verification (Rungs 4–5)',
    rung: 'Systems & workflows',
    resources: [
      {
        name: 'Learn TLA+ (Hillel Wayne)',
        description: 'Engineer-first guide to specifying and model-checking real distributed workflows and race conditions.',
        link: 'https://learntla.com/',
      },
      {
        name: 'Quint',
        description: 'Executable specification language built on TLA+ semantics with modern syntax and CLI verification.',
        link: 'https://quint-lang.org/',
      },
      {
        name: 'Kani Rust Verifier Guide',
        description: 'Official tutorials for bounded model checking of Rust crates, panics, and unsafe invariants.',
        link: 'https://model-checking.github.io/kani/',
      },
      {
        name: 'Dafny Reference & Tutorials',
        description: 'Verification-aware language compiling proven algorithms to Python, Go, C#, Java, and JavaScript.',
        link: 'https://dafny.org/',
      },
      {
        name: 'Z3 Guide (Microsoft Research)',
        description: 'Interactive guide to encoding policies, constraints, and rules inside the Z3 SMT solver.',
        link: 'https://microsoft.github.io/z3guide/',
      },
    ],
  },
  {
    title: 'Getting Started with Lean 4 (Rung 6)',
    rung: 'Formal proofs',
    resources: [
      {
        name: 'Theorem Proving in Lean 4',
        description: 'Official textbook covering logic, tactics, and dependent types from scratch.',
        link: 'https://lean-lang.org/theorem_proving_in_lean4/',
      },
      {
        name: 'Functional Programming in Lean',
        description: 'David Christiansen\'s guide to Lean as a working programming language.',
        link: 'https://lean-lang.org/functional_programming_in_lean/',
      },
      {
        name: 'Mathematics in Lean',
        description: 'Tutorial on formalizing mathematics using Lean and Mathlib.',
        link: 'https://leanprover-community.github.io/mathematics_in_lean/',
      },
      {
        name: 'The Mechanics of Proof',
        description: 'Heather Macbeth\'s textbook teaching proof techniques through Lean 4.',
        link: 'https://hrmacbeth.github.io/math2001/',
      },
      {
        name: 'Lean 4 Web Playground',
        description: 'Run Lean 4 directly in your browser with zero local setup.',
        link: 'https://live.lean-lang.org/',
      },
    ],
  },
  {
    title: 'Courses & Lectures',
    resources: [
      {
        name: 'Proving TCS and Math Theorems in Lean (UC Berkeley, Spring 2026)',
        description: 'Graduate course on formalizing theoretical computer science results in Lean 4.',
        link: 'https://ucb-lean-course-sp26.github.io/',
      },
      {
        name: 'The Hitchhiker\'s Guide to Logical Verification',
        description: 'Free lecture notes from ETH Zurich covering Lean and logical verification.',
        link: 'https://raw.githubusercontent.com/blanchette/logical_verification_2023/main/hitchhikers_guide.pdf',
      },
    ],
  },
  {
    title: 'Key Articles on AI + Verification',
    resources: [
      {
        name: 'AI Will Make Formal Verification Mainstream — Martin Kleppmann',
        description: 'Clear breakdown of why AI changes the economics of formal verification (December 2025).',
        link: 'https://martin.kleppmann.com/2025/12/08/ai-formal-verification.html',
      },
      {
        name: 'Lean 4: How the Theorem Prover Works — VentureBeat',
        description: 'Accessible overview of why Lean 4 matters for AI-generated software.',
        link: 'https://venturebeat.com/ai/lean4-how-the-theorem-prover-works-and-why-its-the-new-competitive-edge-in',
      },
      {
        name: 'Formal Verification, Casually Explained — Andrew Helwer',
        description: 'Gentle introduction to formal methods written for practicing engineers.',
        link: 'https://medium.com/@ahelwer/formal-verification-casually-explained-3fb4fef2e69a',
      },
      {
        name: 'Formally Verified Software in the Real World — CACM',
        description: 'Survey of deployed verified software systems including seL4 and CompCert.',
        link: 'https://cacm.acm.org/research/formally-verified-software-in-the-real-world/',
      },
    ],
  },
  {
    title: 'AI Proof Infrastructure & Communities',
    resources: [
      {
        name: 'Mathlib Documentation',
        description: 'API reference for Lean 4\'s community library (210K+ formalized theorems).',
        link: 'https://leanprover-community.github.io/mathlib4_docs/',
      },
      {
        name: 'LeanDojo',
        description: 'Datasets, benchmarks, and tooling for training AI proof agents in Lean.',
        link: 'https://leandojo.org',
      },
      {
        name: 'Leanstral (Mistral)',
        description: 'Open-source Apache 2.0 Lean 4 code agent (120B total, 6B active params) with MCP support.',
        link: 'https://mistral.ai/news/leanstral',
      },
      {
        name: 'DeepSeek-Prover-V2',
        description: 'Open-weight theorem prover scoring 88.9% on MiniF2F-test (7B and 671B variants).',
        link: 'https://github.com/deepseek-ai/DeepSeek-Prover-V2',
      },
      {
        name: 'Lean Zulip',
        description: 'Primary community chat for Lean users, researchers, and tooling maintainers.',
        link: 'https://leanprover.zulipchat.com/',
      },
    ],
  },
];
