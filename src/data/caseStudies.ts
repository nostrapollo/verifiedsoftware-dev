export interface CaseStudyStat {
  label: string;
  value: string;
}

export interface CaseStudy {
  id: string;
  name: string;
  subtitle: string;
  rungLabel: string;
  tool: string;
  stats: CaseStudyStat[];
  paragraphs: string[];
  lesson: string;
  link: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'fast-check-ecosystem',
    name: 'js-yaml, Jest & Lodash',
    subtitle: 'Property-based testing across everyday JS/TS packages',
    rungLabel: 'Rung 2 · Property-Based Testing',
    tool: 'fast-check',
    stats: [
      { label: 'Target', value: 'Popular npm packages' },
      { label: 'Bug class', value: 'Round-trips & pollution' },
      { label: 'Language', value: 'TypeScript / JS' },
    ],
    paragraphs: [
      "fast-check maintains a public trophy case of real bugs found in widely used JavaScript packages without any formal-methods infrastructure. Examples include round-trip serialization bugs in js-yaml (PR #398), matcher and runner edge cases in Jest (#7937, #8403), and reproductions of historical prototype-pollution bugs in Lodash.",
      "Most of these bugs lived in plain utility code with large existing unit test suites. Generated inputs found combinations of strings, nested objects, and numeric formats that hand-written examples missed.",
    ],
    lesson: 'Start with round-trip and crash-freedom properties on parsers, formatters, and deep-merge helpers in normal web repos.',
    link: 'https://fast-check.dev/docs/introduction/why-property-based/',
  },
  {
    id: 'hypothesis-numpy-pandas',
    name: 'NumPy, SciPy & Pandas',
    subtitle: 'AI-authored property tests finding scientific library bugs',
    rungLabel: 'Rung 2 · Property-Based Testing + AI',
    tool: 'Hypothesis + Claude',
    stats: [
      { label: 'Venue', value: 'NeurIPS 2025 workshop' },
      { label: 'Example catch', value: 'NumPy Wald sampler' },
      { label: 'Language', value: 'Python' },
    ],
    paragraphs: [
      "Anthropic and Hypothesis maintainers published work showing how Claude could read docstrings, types, and implementations to generate Hypothesis tests across Python packages including NumPy, SciPy, and Pandas.",
      "One concrete catch was a bug in NumPy's Wald sampler where valid inputs could produce negative values for a distribution defined strictly over positive numbers. The same workflow now ships as an open-source /hypothesis command for Claude Code.",
    ],
    lesson: 'Having an agent write property tests from docstrings and invariants catches real numerical bugs that unit tests overlook.',
    link: 'https://hypothesis.works',
  },
  {
    id: 'aws-dynamodb-tla',
    name: 'AWS DynamoDB',
    subtitle: 'A 35-step silent data-loss trace caught before launch',
    rungLabel: 'Rung 4 · Model Checking',
    tool: 'TLA+ (TLC)',
    stats: [
      { label: 'Spec size', value: '939 lines of TLA+' },
      { label: 'Error trace length', value: '35 steps' },
      { label: 'Design bugs found', value: '3 pre-launch' },
    ],
    paragraphs: [
      "Before DynamoDB launched, Tim Rath wrote a 939-line TLA+ specification covering its replication and group-membership protocol. Design reviews and fault-injection tests had not caught the issue.",
      "Running TLC on EC2 uncovered a silent data-loss bug whose shortest failing sequence of node crashes, network partitions, and recovery steps was 35 steps long. Random tests rarely reach that exact ordering, yet compound failures occur at cloud scale.",
    ],
    lesson: 'Model stateful distributed protocols before coding. Even a 50-line retry spec catches subtle ordering bugs early.',
    link: 'https://www.amazon.science/publications/use-of-formal-methods-at-amazon-web-services',
  },
  {
    id: 'aws-kani',
    name: 'AWS s2n-quic & Firecracker',
    subtitle: 'Symbolic checking for sparse arithmetic boundaries',
    rungLabel: 'Rung 5 · Bounded Model Checking',
    tool: 'Kani + CBMC',
    stats: [
      { label: 'libFuzzer runs', value: '16M+ (missed try_fit)' },
      { label: 'Kani find time', value: '20 seconds' },
      { label: 'Output', value: 'Concrete unit test' },
    ],
    paragraphs: [
      "In s2n-quic, try_fit computes how many bytes fit into a QUIC stream frame when variable-length integer encoding shifts size at exact capacity boundaries. Differential fuzzing ran more than 16 million iterations without hitting the failing assertion.",
      "Kani checked the code symbolically and found the boundary failure in 20 seconds. AWS also applies Kani to Firecracker's VirtIO device emulation and rate limiters, alongside the verify-rust-std effort checking unsafe code in the Rust standard library.",
    ],
    lesson: 'Fuzz wide for parsers, then use bounded model checking on small arithmetic or unsafe functions with narrow boundary conditions.',
    link: 'https://model-checking.github.io/kani/',
  },
  {
    id: 'tigerbeetle-foundationdb',
    name: 'FoundationDB & TigerBeetle',
    subtitle: 'Deterministic simulation testing for storage systems',
    rungLabel: 'Rungs 2 to 4 · Simulation',
    tool: 'Seeded DST',
    stats: [
      { label: 'Faults injected', value: 'Disk, net, clock, crashes' },
      { label: 'Replay input', value: '1 random seed' },
    ],
    paragraphs: [
      "Both FoundationDB and TigerBeetle run multi-node clusters inside a single deterministic process with simulated disks, networks, and clocks. The simulator drops packets, reorders messages, corrupts sectors, and crashes nodes while checking strict invariants.",
      "When a failure surfaces after hours of simulated time, engineers pass the same random seed back in to replay the bug deterministically on a local machine.",
    ],
    lesson: 'Inject clocks, randomness, and I/O behind interfaces so distributed failures replay reliably.',
    link: 'https://tigerbeetle.com/blog/2023-07-06-simulation-testing-for-liveness/',
  },
  {
    id: 'aws-cedar',
    name: 'AWS Cedar',
    subtitle: 'Layered verification for authorization',
    rungLabel: 'Rungs 2, 5 & 6 · Layered',
    tool: 'Lean 4 + SMT + differential testing',
    stats: [
      { label: 'Daily checks', value: '1B+' },
      { label: 'Used in', value: 'Amazon Verified Permissions' },
      { label: 'License', value: 'Apache 2.0' },
    ],
    paragraphs: [
      "Cedar models its authorization policy semantics in Lean 4, uses SMT solvers for policy analysis, and runs differential random testing between the Lean model and the Rust production engine.",
    ],
    lesson: 'Formal proofs work well alongside random testing to keep the specification and production code aligned.',
    link: 'https://www.cedarpolicy.com',
  },
  {
    id: 'compcert',
    name: 'CompCert',
    subtitle: 'Verified C compiler under random testing',
    rungLabel: 'Rung 6 · Theorem Proving',
    tool: 'Rocq (Coq)',
    stats: [
      { label: 'Property', value: 'Semantic preservation' },
      { label: 'Csmith bugs found', value: '0 in verified subset' },
      { label: 'User', value: 'Airbus (DO-178C)' },
    ],
    paragraphs: [
      "In the 2011 Csmith compiler study (Yang et al.), randomly generated C programs triggered hundreds of wrong-code bugs in GCC and LLVM. CompCert had zero miscompilations in the tested verified subset.",
    ],
    lesson: 'Fuzzing provided the clearest practical validation of formal compiler verification.',
    link: 'https://compcert.org',
  },
  {
    id: 'sel4',
    name: 'seL4',
    subtitle: 'Microkernel proof cost benchmark',
    rungLabel: 'Rung 6 · Theorem Proving',
    tool: 'Isabelle/HOL',
    stats: [
      { label: 'Implementation', value: '8,700 lines of C' },
      { label: 'Proof size', value: '200,000 lines' },
      { label: 'Manual effort', value: '~20 person-years' },
    ],
    paragraphs: [
      "seL4 proved its C implementation matches its abstract specification with no buffer overflows, null dereferences, or memory leaks. It also illustrates the cost of manual full proofs: roughly 23 lines of proof per line of C.",
    ],
    lesson: 'Full manual C-to-spec proofs make sense for critical kernels and avionics, not everyday product code.',
    link: 'https://sel4.systems',
  },
  {
    id: 'symcrypt',
    name: 'Microsoft SymCrypt',
    subtitle: 'Verified cryptographic primitives',
    rungLabel: 'Rung 6 · Theorem Proving',
    tool: 'Lean 4',
    stats: [
      { label: 'Scope', value: 'Crypto primitives' },
      { label: 'Used in', value: 'Windows & Azure' },
    ],
    paragraphs: [
      "Microsoft progressively verifies SymCrypt primitives in Lean 4 because cryptographic code changes infrequently and small arithmetic errors compromise security silently.",
    ],
    lesson: 'Low-churn, high-impact primitives offer the best return on formal proof.',
    link: 'https://github.com/microsoft/SymCrypt',
  },
  {
    id: 'veil',
    name: 'Veil',
    subtitle: 'Distributed protocol verification in Lean 4',
    rungLabel: 'Rung 6 · Theorem Proving',
    tool: 'Lean 4',
    stats: [
      { label: 'Built at', value: 'NUS (Verse Lab)' },
      { label: 'Result', value: 'Caught bugs missed by 2 tools' },
    ],
    paragraphs: [
      "Veil found subtle bugs in distributed protocols that had previously passed two other verification tools, showing that modeling assumptions matter as much as the checker itself.",
    ],
    lesson: 'Always check what a proof assumes about the network, memory, or environment.',
    link: 'https://github.com/verse-lab/veil',
  },
];
