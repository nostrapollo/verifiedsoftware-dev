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
    id: 'tigerbeetle-foundationdb',
    name: 'FoundationDB & TigerBeetle',
    subtitle: 'Deterministic simulation testing for databases',
    rungLabel: 'Rungs 2–4 · Simulation & Property Testing',
    tool: 'Custom DST + fault injection',
    stats: [
      { label: 'Core method', value: 'Seeded simulation' },
      { label: 'Fault types', value: 'Disk, net, clock, crashes' },
      { label: 'Reproducibility', value: '1 seed replays bugs' },
    ],
    paragraphs: [
      'FoundationDB and TigerBeetle prove you do not need a theorem prover to catch brutal distributed bugs. Both run entire multi-node clusters inside a single deterministic process with simulated networks, clocks, and disks.',
      'Every run takes a single random seed. The simulator drops packets, reorders messages, flips disk sectors, kills processes, and checks strict safety invariants across the entire execution.',
      'When an invariant fails after hours of simulated uptime, developers pass the exact seed back into the simulator and replay the failure deterministically on a laptop.',
    ],
    lesson: 'Make time, randomness, and I/O injectable. You get reproducible chaos testing that scales straight into AI coding loops.',
    link: 'https://tigerbeetle.com/blog/2023-07-06-simulation-testing-for-liveness/',
  },
  {
    id: 'aws-cedar',
    name: 'AWS Cedar',
    subtitle: 'Verified authorization at scale',
    rungLabel: 'Rungs 2, 5 & 6 · Differential, SMT & Lean 4',
    tool: 'Lean 4 + SMT + differential testing',
    stats: [
      { label: 'Scale', value: '1B+ checks daily' },
      { label: 'Used in', value: 'Amazon Verified Permissions' },
      { label: 'License', value: 'Apache 2.0' },
    ],
    paragraphs: [
      'Cedar is Amazon\'s open-source authorization policy language and engine. It powers Amazon Verified Permissions and handles over one billion automated-reasoning checks daily across AWS services.',
      'Authorization maps cleanly to verification: policy plus request returns permit or deny. Cedar combines Lean 4 proofs of its model, differential random testing between the Lean model and the Rust engine, and SMT solvers for policy analysis.',
      'Teams do not pick one verification technique. Cedar layers fast random testing directly beneath formal proof so both model and production code stay honest.',
    ],
    lesson: 'Verify the core decision function in Lean 4, then differentially fuzz your fast Rust/Go/TS implementation against it.',
    link: 'https://www.cedarpolicy.com',
  },
  {
    id: 'aws-kani',
    name: 'AWS Firecracker & s2n-quic',
    subtitle: 'Bounded model checking in production Rust',
    rungLabel: 'Rung 5 · Automated Code Verification',
    tool: 'Kani + CBMC',
    stats: [
      { label: 'Target', value: 'Rust & C infrastructure' },
      { label: 'Checks', value: 'Panics, bounds, UB' },
      { label: 'Workflow', value: 'Proof harnesses in CI' },
    ],
    paragraphs: [
      'AWS uses CBMC on C libraries like s2n-tls and Kani on Rust infrastructure including Firecracker and s2n-quic. Developers write proof harnesses that look like unit tests, except inputs are symbolic rather than single concrete examples.',
      'Kani compiles Rust functions down to a solver representation and checks whether any input up to the configured bound can trigger a panic, integer overflow, out-of-bounds read, or violated assertion.',
      'Because proofs live alongside the repository code and run in CI, teams get regression guarantees on every pull request without maintaining a separate math specification.',
    ],
    lesson: 'Start bounded verification on your riskiest 30-line functions (parsers, math, unsafe wrappers) before touching the rest of the repo.',
    link: 'https://model-checking.github.io/kani/',
  },
  {
    id: 'sel4',
    name: 'seL4',
    subtitle: 'The verified microkernel',
    rungLabel: 'Rung 6 · Interactive Theorem Proving',
    tool: 'Isabelle/HOL',
    stats: [
      { label: 'Implementation', value: '8,700 lines of C' },
      { label: 'Proof effort', value: '200,000 lines of Isabelle' },
      { label: 'Original verification', value: '~20 person-years' },
    ],
    paragraphs: [
      'seL4 is the most thoroughly verified operating system kernel deployed in real hardware. Built at NICTA (now Data61/CSIRO), it carries a machine-checked proof that its C code matches its abstract specification.',
      'The proof rules out buffer overflows, null pointer dereferences, and memory leaks across every possible execution path.',
      'seL4 runs in DARPA\'s autonomous helicopter program (HACMS), defense systems, and aerospace workloads. Once the proof infrastructure exists, subsequent kernel updates are cheaper to re-verify.',
    ],
    lesson: 'Full C-to-spec proofs carry huge upfront cost manually, which is why AI-assisted proof agents matter so much for future systems work.',
    link: 'https://sel4.systems',
  },
  {
    id: 'compcert',
    name: 'CompCert',
    subtitle: 'The verified C compiler',
    rungLabel: 'Rung 6 · Interactive Theorem Proving',
    tool: 'Rocq (Coq)',
    stats: [
      { label: 'Proven property', value: 'Semantic preservation' },
      { label: 'Used by', value: 'Airbus (DO-178C)' },
      { label: 'Csmith wrong-code bugs', value: '0 found' },
    ],
    paragraphs: [
      'CompCert is a formally verified optimizing C compiler. Its central theorem states that compiled machine code behaves identically to the source C program across every optimization pass.',
      'In the Csmith study (Yang et al., 2011), researchers fuzzed major C compilers with random programs. GCC and LLVM each produced hundreds of wrong-code bugs. CompCert produced zero miscompilations in the tested subset.',
      'Airbus uses CompCert commercially for safety-critical avionics under DO-178C certification.',
    ],
    lesson: 'Notice how fuzzing (Csmith) validated the real-world impact of formal verification (CompCert). Use both.',
    link: 'https://compcert.org',
  },
  {
    id: 'symcrypt',
    name: 'Microsoft SymCrypt',
    subtitle: 'Verified cryptography for Windows and Azure',
    rungLabel: 'Rung 6 · Interactive Theorem Proving',
    tool: 'Lean 4',
    stats: [
      { label: 'Scope', value: 'Core crypto primitives' },
      { label: 'Powers', value: 'Windows and Azure' },
      { label: 'Proof assistant', value: 'Lean 4' },
    ],
    paragraphs: [
      'SymCrypt is Microsoft\'s core cryptographic library across Windows and Azure, implementing hashing, encryption, and key exchange primitives.',
      'Microsoft is progressively verifying SymCrypt implementations in Lean 4 to produce machine-checked proofs that the code matches cryptographic specs.',
      'Crypto bugs rarely crash. One wrong carry bit can silently weaken key material. Formal proof catches arithmetic mistakes before deployment.',
    ],
    lesson: 'Low-churn, high-blast-radius primitives give the highest long-term payoff for full formal proofs.',
    link: 'https://github.com/microsoft/SymCrypt',
  },
  {
    id: 'veil',
    name: 'Veil',
    subtitle: 'Verified distributed protocols in Lean 4',
    rungLabel: 'Rung 6 · Interactive Theorem Proving',
    tool: 'Lean 4',
    stats: [
      { label: 'Built at', value: 'NUS (Verse Lab)' },
      { label: 'Result', value: 'Caught bugs missed by 2 tools' },
      { label: 'Target', value: 'Consensus protocols' },
    ],
    paragraphs: [
      'Veil is a framework for specifying and proving distributed protocols in Lean 4. It targets consensus, replication, and coordination algorithms where message interleavings defeat normal testing.',
      'Veil uncovered subtle bugs in protocols that had previously passed checks in two separate verification tools.',
      'The result highlights a practical rule: the strength of your assumptions and specification matters as much as running a checker.',
    ],
    lesson: 'Always audit what your proof actually assumes. A flawed model can pass verification while real hardware breaks.',
    link: 'https://github.com/verse-lab/veil',
  },
];
