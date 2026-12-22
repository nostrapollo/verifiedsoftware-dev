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
    id: 'aws-dynamodb-tla',
    name: 'AWS DynamoDB',
    subtitle: 'The 35-step silent data-loss trace',
    rungLabel: 'Rung 4 · Model Checking',
    tool: 'TLA+ (TLC)',
    stats: [
      { label: 'Spec size', value: '939 lines of TLA+' },
      { label: 'Shortest error trace', value: '35 steps' },
      { label: 'Bugs caught pre-launch', value: '3 serious design flaws' },
    ],
    paragraphs: [
      "Before DynamoDB launched, Tim Rath wrote a 939-line TLA+ spec covering its replication and group-membership protocol. Human design reviews and fault-injection tests hadn't flagged anything wrong.",
      "TLC ran on EC2 and hit a silent data-loss bug—except the shortest sequence of node crashes, network partitions, and recoveries that triggered it was 35 steps long. Nobody writes a unit test for a 35-step interleaving. At AWS scale, though, compound failures that weird eventually happen in production.",
    ],
    lesson: "Model the state machine before you write the replication or retry code. You don't need 939 lines; 60 lines around a payment or webhook retry loop still catches bugs unit tests won't reach.",
    link: 'https://www.amazon.science/publications/use-of-formal-methods-at-amazon-web-services',
  },
  {
    id: 'aws-kani',
    name: 'AWS s2n-quic & Firecracker',
    subtitle: '20 seconds beats 16 million fuzz iterations',
    rungLabel: 'Rung 5 · Bounded Model Checking',
    tool: 'Kani + CBMC',
    stats: [
      { label: 'libFuzzer runs on try_fit', value: '16M+ (missed)' },
      { label: 'Kani time to find bug', value: '20 seconds' },
      { label: 'Regression output', value: 'Concrete unit test' },
    ],
    paragraphs: [
      "In `s2n-quic`, `try_fit` decides how many bytes fit in a QUIC stream frame when variable-length integer encoding shifts size at exact capacity boundaries. Differential fuzzing ran over 16 million iterations and didn't trip the assertion because there's no smooth coverage gradient leading to that exact boundary.",
      "Kani checked the path symbolically and surfaced the failing input in 20 seconds. AWS also runs Kani on Firecracker's VirtIO devices and rate limiters, plus the crowdsourced `verify-rust-std` campaign auditing `unsafe` code inside Rust's standard library.",
      "It's not a replacement for fuzzing—point Kani at big unbounded loops and you'll spend all afternoon fighting `--unwind`. Use both: fuzz wide, then aim Kani at the narrow boundary math.",
    ],
    lesson: 'Pair fuzzing with Kani on Rust/C hotspots. Turn every counterexample straight into a permanent regression test with `--concrete-playback=inplace`.',
    link: 'https://model-checking.github.io/kani/',
  },
  {
    id: 'tigerbeetle-foundationdb',
    name: 'FoundationDB & TigerBeetle',
    subtitle: 'Deterministic simulation testing',
    rungLabel: 'Rungs 2–4 · Simulation & Fault Injection',
    tool: 'Seeded DST',
    stats: [
      { label: 'Faults injected', value: 'Disk, net, clock, crashes' },
      { label: 'Replay input', value: '1 random seed' },
    ],
    paragraphs: [
      "Neither FoundationDB nor TigerBeetle leaned on a theorem prover to harden their storage engines. Both run whole multi-node clusters inside a single deterministic process with simulated disks, networks, and clocks. Drop packets, reorder messages, kill processes, check invariants, repeat.",
      "When something breaks hours into simulated time, you don't stare at flaky CI logs—you pass one integer seed back in and replay the exact crash on your laptop.",
    ],
    lesson: 'Make time, randomness, and I/O injectable from day one. Deterministic simulation turns flaky cluster bugs into reproducible local debug runs.',
    link: 'https://tigerbeetle.com/blog/2023-07-06-simulation-testing-for-liveness/',
  },
  {
    id: 'aws-cedar',
    name: 'AWS Cedar',
    subtitle: 'Authorization layered across 3 rungs',
    rungLabel: 'Rungs 2, 5 & 6 · Differential, SMT & Lean 4',
    tool: 'Lean 4 + SMT + differential testing',
    stats: [
      { label: 'Automated checks', value: '1B+ daily' },
      { label: 'Used in', value: 'Amazon Verified Permissions' },
      { label: 'License', value: 'Apache 2.0' },
    ],
    paragraphs: [
      "Cedar is an authorization engine, which is about as friendly a target as formal methods gets: policy plus request returns permit or deny. AWS models the semantics in Lean 4, proves key properties there, runs differential random testing between the Lean model and the fast Rust engine, and uses SMT solvers for policy analysis.",
      "Even at Amazon's budget, they didn't bet on a single proof alone. Layered random testing catches drift between the model and the shipping Rust code.",
    ],
    lesson: 'Verify the tiny spec in Lean or Dafny, then differentially test your production engine against it continuously.',
    link: 'https://www.cedarpolicy.com',
  },
  {
    id: 'compcert',
    name: 'CompCert',
    subtitle: 'Zero wrong-code bugs under Csmith fuzzing',
    rungLabel: 'Rung 6 · Interactive Theorem Proving',
    tool: 'Rocq (Coq)',
    stats: [
      { label: 'Proven property', value: 'Semantic preservation' },
      { label: 'Csmith wrong-code bugs', value: '0 found' },
      { label: 'Commercial user', value: 'Airbus (DO-178C)' },
    ],
    paragraphs: [
      "In Yang et al.'s 2011 Csmith study, random C programs tripped hundreds of silent wrong-code bugs in GCC and LLVM. CompCert was the only compiler tested with zero miscompilations found in its verified subset.",
    ],
    lesson: 'Notice the irony: a fuzzer (Csmith) gave the clearest real-world evidence for formal proof (CompCert).',
    link: 'https://compcert.org',
  },
  {
    id: 'sel4',
    name: 'seL4',
    subtitle: 'The cost benchmark AI provers are attacking',
    rungLabel: 'Rung 6 · Interactive Theorem Proving',
    tool: 'Isabelle/HOL',
    stats: [
      { label: 'Implementation', value: '8,700 lines of C' },
      { label: 'Proof size', value: '200,000 lines of Isabelle' },
      { label: 'Manual effort', value: '~20 person-years' },
    ],
    paragraphs: [
      "seL4 proved its C microkernel implementation matches its abstract spec—no buffer overflows, null dereferences, or memory leaks across every path. It runs in DARPA's HACMS autonomous helicopter and defense/aerospace stacks.",
      "It's also the honest warning label for manual theorem proving: 23 lines of proof per line of C and 20 person-years is out of reach for normal companies. Most teams simply won't pay that.",
    ],
    lesson: 'Full C-to-spec proofs only make sense manually for ultra-high-stakes infrastructure, unless AI proof search keeps driving that cost down.',
    link: 'https://sel4.systems',
  },
  {
    id: 'symcrypt',
    name: 'Microsoft SymCrypt',
    subtitle: 'Crypto primitives for Windows and Azure',
    rungLabel: 'Rung 6 · Interactive Theorem Proving',
    tool: 'Lean 4',
    stats: [
      { label: 'Scope', value: 'Core crypto primitives' },
      { label: 'Proof assistant', value: 'Lean 4' },
    ],
    paragraphs: [
      "Crypto bugs rarely crash; one bad carry bit silently ruins security. Microsoft is progressively verifying SymCrypt's low-churn primitives in Lean 4 because the payoff compounds across Windows and Azure.",
    ],
    lesson: "Save full formal proofs for code that barely changes and hurts badly if it's wrong.",
    link: 'https://github.com/microsoft/SymCrypt',
  },
  {
    id: 'veil',
    name: 'Veil',
    subtitle: 'Found bugs missed by two earlier verifiers',
    rungLabel: 'Rung 6 · Interactive Theorem Proving',
    tool: 'Lean 4',
    stats: [
      { label: 'Built at', value: 'NUS (Verse Lab)' },
      { label: 'Result', value: 'Caught bugs missed by 2 tools' },
    ],
    paragraphs: [
      "NUS's Veil verifies distributed consensus and replication protocols inside Lean 4—and caught bugs in protocols that had already passed two earlier verification tools.",
    ],
    lesson: "Verification isn't magic. A sloppy assumption in your model still lets real production bugs slip straight through.",
    link: 'https://github.com/verse-lab/veil',
  },
];
