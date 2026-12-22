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
    title: 'Property testing & fuzzing (start here)',
    rung: 'Rungs 2–3',
    resources: [
      {
        name: 'Hypothesis (Python)',
        description: "The standard Python property-testing library. Shrinking works out of the box, and stateful tests are surprisingly practical once they click.",
        link: 'https://hypothesis.readthedocs.io',
      },
      {
        name: 'Agentic Property-Based Testing (Anthropic / Hypothesis, NeurIPS 2025)',
        description: 'Write-up on pairing Claude with Hypothesis to find real bugs in NumPy, SciPy, and Pandas—plus the `/hypothesis` Claude Code command.',
        link: 'https://hypothesis.works',
      },
      {
        name: 'fast-check Trophy Case',
        description: 'Real bugs found in js-yaml, Jest, Jasmine, Lodash, and dozens of npm libraries.',
        link: 'https://fast-check.dev/docs/introduction/why-property-based/',
      },
      {
        name: 'The Rust Fuzz Book',
        description: 'Short, practical guide to cargo-fuzz, libFuzzer, and keeping seed corpora small.',
        link: 'https://rust-fuzz.github.io/book/',
      },
      {
        name: 'Go Native Fuzzing Docs',
        description: 'No extra installs—how `go test -fuzz` works inside the Go toolchain.',
        link: 'https://go.dev/doc/security/fuzz/',
      },
      {
        name: 'TigerBeetle Simulation Testing',
        description: 'How they deterministically inject disk, network, and clock faults using a single seed.',
        link: 'https://tigerbeetle.com/blog/2023-07-06-simulation-testing-for-liveness/',
      },
    ],
  },
  {
    title: 'Model checking & SMT',
    rung: 'Rungs 4–5',
    resources: [
      {
        name: 'Use of Formal Methods at AWS (Newcombe et al.)',
        description: "The classic paper behind DynamoDB's 35-step TLA+ bug and how AWS sold skeptical engineers on formal specs.",
        link: 'https://www.amazon.science/publications/use-of-formal-methods-at-amazon-web-services',
      },
      {
        name: 'Learn TLA+ (Hillel Wayne)',
        description: "Skip the academic textbooks and start here. Best engineer-friendly intro to modeling real retries, queues, and races.",
        link: 'https://learntla.com/',
      },
      {
        name: 'Quint',
        description: "TLA+ semantics with syntax you won't hate reading.",
        link: 'https://quint-lang.org/',
      },
      {
        name: 'Kani Rust Verifier',
        description: 'Docs and tutorials for AWS’s Rust bounded model checker (`s2n-quic`, Firecracker, `verify-rust-std`).',
        link: 'https://model-checking.github.io/kani/',
      },
      {
        name: 'Dafny',
        description: 'Write a small verified kernel once and compile it to Python, Go, JS, or C#.',
        link: 'https://dafny.org/',
      },
      {
        name: 'Z3 Guide (Microsoft Research)',
        description: 'Interactive browser guide for encoding policies and constraints in SMT.',
        link: 'https://microsoft.github.io/z3guide/',
      },
    ],
  },
  {
    title: 'Lean 4 & AI theorem proving',
    rung: 'Rung 6',
    resources: [
      {
        name: 'Functional Programming in Lean',
        description: 'Start here if you’re a programmer rather than a mathematician.',
        link: 'https://lean-lang.org/functional_programming_in_lean/',
      },
      {
        name: 'Theorem Proving in Lean 4',
        description: 'Official manual covering logic, tactics, and dependent types.',
        link: 'https://lean-lang.org/theorem_proving_in_lean4/',
      },
      {
        name: 'Lean 4 Web Playground',
        description: 'Try proofs in the browser before installing `elan`.',
        link: 'https://live.lean-lang.org/',
      },
      {
        name: 'AI Will Make Formal Verification Mainstream — Martin Kleppmann',
        description: 'Clear December 2025 essay laying out why cheaper proof search changes the math on formal methods.',
        link: 'https://martin.kleppmann.com/2025/12/08/ai-formal-verification.html',
      },
      {
        name: 'Leanstral (Mistral)',
        description: 'Apache 2.0 Lean 4 agent (120B total, 6B active) with `lean-lsp-mcp` support.',
        link: 'https://mistral.ai/news/leanstral',
      },
      {
        name: 'DeepSeek-Prover-V2',
        description: 'Open-weight Lean 4 theorem prover (7B and 671B).',
        link: 'https://github.com/deepseek-ai/DeepSeek-Prover-V2',
      },
      {
        name: 'Lean Zulip',
        description: 'Where core maintainers and tool builders actually answer questions.',
        link: 'https://leanprover.zulipchat.com/',
      },
    ],
  },
];
