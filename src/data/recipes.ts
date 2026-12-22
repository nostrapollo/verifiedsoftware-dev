export interface CodeExample {
  label: string;
  language: string;
  code: string;
}

export interface VerificationRecipe {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  rung: number;
  rungLabel: string;
  languages: string[];
  timeToFirstCheck: string;
  prerequisites: string[];
  installCommands: string[];
  verifyCommand: string;
  whenToUse: string;
  codeExamples: CodeExample[];
  agentPromptTemplate: string;
  antiCheatChecks: string[];
  nextSteps: string[];
}

export const VERIFICATION_RECIPES: VerificationRecipe[] = [
  {
    slug: 'property-testing-ai-code',
    title: 'Stop AI Test Overfitting with Property-Based Testing',
    shortTitle: 'Property-Based Testing',
    summary: 'Replace brittle example tests with generated invariants using Hypothesis (Python) or fast-check (TypeScript).',
    rung: 2,
    rungLabel: 'Rung 2 · Property Testing',
    languages: ['Python', 'TypeScript'],
    timeToFirstCheck: '15 minutes',
    prerequisites: [
      'A pure function, parser, serializer, formatter, or pricing calculation to check',
      'pytest (Python) or Vitest/Jest (TypeScript)',
    ],
    installCommands: [
      'pip install hypothesis pytest',
      'npm install -D fast-check',
    ],
    verifyCommand: 'pytest --hypothesis-show-statistics && npx vitest run',
    whenToUse: 'Use whenever an AI agent wrote both the implementation and the example unit tests, or whenever edge cases (empty inputs, Unicode, negative numbers, large totals) cause production regressions.',
    codeExamples: [
      {
        label: 'Python (Hypothesis): round-trip, invariant, and differential oracle',
        language: 'python',
        code: `from decimal import Decimal
from hypothesis import given, settings, strategies as st

# 1. Round-trip: decode(encode(x)) == x
@given(st.lists(st.text(), max_size=30))
@settings(max_examples=500)
def test_csv_round_trip(row):
    encoded = encode_csv_row(row)
    assert decode_csv_row(encoded) == row

# 2. Invariant: splitting cents always preserves the total
@given(
    total_cents=st.integers(min_value=0, max_value=10_000_000),
    ways=st.integers(min_value=1, max_value=100),
)
def test_split_preserves_total(total_cents, ways):
    shares = split_cents(total_cents, ways)
    assert len(shares) == ways
    assert sum(shares) == total_cents
    assert max(shares) - min(shares) <= 1

# 3. Differential oracle: fast implementation matches naive reference
def naive_discount(prices_cents, pct):
    return sum((Decimal(p) * (100 - pct) / 100) for p in prices_cents)

@given(
    prices=st.lists(st.integers(min_value=0, max_value=1_000_000), max_size=50),
    pct=st.integers(min_value=0, max_value=100),
)
def test_fast_discount_matches_oracle(prices, pct):
    assert fast_discount(prices, pct) == int(naive_discount(prices, pct))`,
      },
      {
        label: 'TypeScript (fast-check): idempotence and normalization invariants',
        language: 'typescript',
        code: `import fc from 'fast-check';
import { describe, it, expect } from 'vitest';
import { normalizeSlug, parseQuery, formatQuery } from './url';

describe('url helpers', () => {
  it('normalizeSlug is idempotent', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const once = normalizeSlug(input);
        const twice = normalizeSlug(once);
        expect(twice).toBe(once);
      }),
      { numRuns: 1000 }
    );
  });

  it('query round-trip preserves keys and values', () => {
    const entry = fc.dictionary(
      fc.string({ minLength: 1, maxLength: 16 }),
      fc.string({ maxLength: 40 })
    );
    fc.assert(
      fc.property(entry, (params) => {
        expect(parseQuery(formatQuery(params))).toEqual(params);
      })
    );
  });
});`,
      },
    ],
    agentPromptTemplate: `Do NOT edit tests/properties/. Write or fix the implementation in src/ so that \`pytest --hypothesis-show-statistics\` passes with zero failures. When a property fails, read the shrunk falsifying example, fix the root cause (not a special-case branch for that single input), and re-run the suite.`,
    antiCheatChecks: [
      'Lock the property test file and verify it stayed unchanged with `git diff --exit-code tests/properties/`.',
      'Check `--hypothesis-show-statistics` to confirm inputs were not filtered away by overly tight `assume()` calls.',
      'Confirm boundary cases are explicitly included: empty strings, zero, negative values, max integers, and non-ASCII text.',
    ],
    nextSteps: [
      'If the function parses untrusted bytes or regexes from the internet, move up to coverage-guided fuzzing.',
      'Commit shrunk counterexamples discovered by Hypothesis/fast-check into your unit test suite.',
    ],
  },
  {
    slug: 'fuzzing-parsers-and-apis',
    title: 'Fuzz-Test Parsers, Decoders, and Input Boundaries',
    shortTitle: 'Fuzzing Parsers',
    summary: 'Wire coverage-guided and differential fuzzing in Rust (cargo-fuzz) or Go (go test -fuzz) to catch crashes and hangs.',
    rung: 3,
    rungLabel: 'Rung 3 · Fuzzing',
    languages: ['Rust', 'Go'],
    timeToFirstCheck: '20 minutes',
    prerequisites: [
      'An input parser, decoder, template engine, URL/header handler, or compression routine',
      'Go 1.18+ or Rust nightly toolchain (for cargo-fuzz)',
    ],
    installCommands: [
      'cargo install cargo-fuzz',
      '# Go fuzzing ships inside the standard Go toolchain',
    ],
    verifyCommand: 'go test -fuzz=FuzzParseFrame -fuzztime=30s ./pkg/proto',
    whenToUse: 'Run this on every boundary that parses external bytes, strings, JSON, Markdown, SQL, or binary frames, especially after an AI agent rewrites or optimizes parsing code.',
    codeExamples: [
      {
        label: 'Go (go test -fuzz): crash freedom + round-trip check',
        language: 'go',
        code: `package proto

import (
	"bytes"
	"testing"
)

func FuzzParseFrame(f *testing.F) {
	f.Add([]byte{0x01, 0x00, 0x00})
	f.Add([]byte("hello"))

	f.Fuzz(func(t *testing.T, data []byte) {
		frame, err := ParseFrame(data)
		if err != nil {
			return
		}
		// Any input accepted by ParseFrame must re-encode cleanly
		encoded := frame.Encode()
		reparsed, err := ParseFrame(encoded)
		if err != nil {
			t.Fatalf("round-trip parse failed for %x: %v", data, err)
		}
		if !bytes.Equal(encoded, reparsed.Encode()) {
			t.Fatalf("encoding not canonical for %x", data)
		}
	})
}`,
      },
      {
        label: 'Rust (cargo-fuzz): differential fuzz against reference parser',
        language: 'rust',
        code: `#![no_main]
use libfuzzer_sys::fuzz_target;

fuzz_target!(|data: &[u8]| {
    let fast = my_crate::parse_fast(data);
    let reference = my_crate::parse_reference(data);

    match (fast, reference) {
        (Ok(a), Ok(b)) => assert_eq!(a, b, "diverged on valid input"),
        (Err(_), Err(_)) => {}
        (a, b) => panic!("accept/reject mismatch: fast={a:?} ref={b:?}"),
    }
});`,
      },
    ],
    agentPromptTemplate: `Run the fuzz target for 60 seconds. If it saves a crash corpus file, minimize it, explain the exact invariant violation, fix the parser without suppressing panics with catch_unwind or recover(), add the crashing input to the permanent seed corpus, and re-run.`,
    antiCheatChecks: [
      'Reject any diff that wraps parsing in `recover()` (Go) or `std::panic::catch_unwind` (Rust) to hide crashes.',
      'Check execution rate and corpus coverage: a target that returns early on line 2 tests nothing.',
      'Add timeouts or size guards for parsers prone to quadratic backtracking or memory blowups.',
    ],
    nextSteps: [
      'Run a short 30 to 60 second fuzz budget on pull requests and a longer nightly job saving interesting corpus entries.',
      'In Rust, pair fuzzing with Kani for arithmetic and bounds safety proofs.',
    ],
  },
  {
    slug: 'rust-kani-bounded-proofs',
    title: 'Prove Rust Functions Panic-Free with Kani',
    shortTitle: 'Rust Kani Proofs',
    summary: 'Symbolically verify Rust code against panics, integer overflow, and out-of-bounds indexing using Kani.',
    rung: 5,
    rungLabel: 'Rung 5 · SMT & Bounded Proofs',
    languages: ['Rust'],
    timeToFirstCheck: '30 minutes',
    prerequisites: [
      'A Rust crate with self-contained core logic (math, framing, indexing, state transitions, or unsafe helpers)',
      'Linux or macOS host capable of installing kani-verifier',
    ],
    installCommands: [
      'cargo install --locked kani-verifier',
      'cargo kani setup',
    ],
    verifyCommand: 'cargo kani',
    whenToUse: 'Use on Rust functions where a panic, integer wrap, slice bounds bug, or unsafe invariant failure carries security or financial impact.',
    codeExamples: [
      {
        label: 'src/fee.rs: Kani proof harness with vacuity cover check',
        language: 'rust',
        code: `pub fn calc_fee_bps(amount: u64, bps: u16) -> Option<u64> {
    if bps > 10_000 {
        return None;
    }
    let wide = (amount as u128).checked_mul(bps as u128)?;
    let fee = wide / 10_000;
    u64::try_from(fee).ok()
}

#[cfg(kani)]
mod verification {
    use super::*;

    #[kani::proof]
    fn verify_fee_never_exceeds_amount() {
        let amount: u64 = kani::any();
        let bps: u16 = kani::any();
        kani::assume(bps <= 10_000);

        let fee = calc_fee_bps(amount, bps);
        // Ensure valid path is actually reachable (prevents vacuous assume)
        kani::cover!(fee.is_some());

        if let Some(f) = fee {
            assert!(f <= amount);
        }
    }

    #[kani::proof]
    fn verify_invalid_bps_rejected() {
        let amount: u64 = kani::any();
        let bps: u16 = kani::any();
        kani::assume(bps > 10_000);
        assert!(calc_fee_bps(amount, bps).is_none());
    }
}`,
      },
      {
        label: 'GitHub Actions CI step',
        language: 'yaml',
        code: `- name: Run Kani proofs
  uses: model-checking/kani-github-action@v1
  with:
    args: --default-unwind 16`,
      },
    ],
    agentPromptTemplate: `Keep all #[kani::proof] harnesses intact unless a harness bug is explicitly approved. Run \`cargo kani\`. If a check fails, inspect the concrete counterexample values, fix the production function in src/, and re-run until all assertions pass AND every kani::cover! condition reports SATISFIED.`,
    antiCheatChecks: [
      'Always include at least one `kani::cover!(...)` per harness to prove `kani::assume(...)` did not rule out every valid input.',
      'Check `--unwind` values in CI: setting unwind to 1 skips loops instead of verifying them.',
      'Verify no `#[kani::assume]` was added inside production code paths.',
    ],
    nextSteps: [
      'For unbounded proofs on critical Rust modules with minimal proof-time limits, evaluate Verus or Aeneas.',
      'Run Kani on every PR touching verified modules.',
    ],
  },
  {
    slug: 'tla-plus-state-machines',
    title: 'Model-Check Retries, Locks, and Distributed Workflows in TLA+ / Quint',
    shortTitle: 'TLA+ / Quint Models',
    summary: 'Catch race conditions, double charges, and stuck states at design time before shipping distributed code.',
    rung: 4,
    rungLabel: 'Rung 4 · Model Checking',
    languages: ['Language-agnostic'],
    timeToFirstCheck: '1 hour',
    prerequisites: [
      'A stateful workflow with retries, webhooks, queues, workers, or concurrent requests',
      'Node.js (for Quint) or Java 17+ (for TLA+ TLC)',
    ],
    installCommands: [
      'npm install -g @informalsystems/quint',
      '# Or download tla2tools.jar for classic TLA+',
    ],
    verifyCommand: 'quint verify idempotency.qnt --invariant=noDoubleCharge',
    whenToUse: 'Run before implementing payment flows, distributed locks, async job queues, cache invalidation, or database migrations that can fail halfway and retry.',
    codeExamples: [
      {
        label: 'Quint: modeling webhook retries and idempotency keys',
        language: 'quint',
        code: `module idempotency {
  type Status = Idle | Charging | Charged
  var status: Status
  var charges: int
  var keyRecorded: bool

  action init = all {
    status' = Idle,
    charges' = 0,
    keyRecorded' = false,
  }

  // Worker reserves idempotency key and charges atomically
  action startAndCharge = all {
    status == Idle,
    not(keyRecorded),
    keyRecorded' = true,
    status' = Charged,
    charges' = charges + 1,
  }

  // Duplicate webhook or retry arrives after success
  action duplicateRetry = all {
    keyRecorded,
    status' = status,
    charges' = charges,
    keyRecorded' = keyRecorded,
  }

  action step = any { startAndCharge, duplicateRetry }

  // Safety invariant: customer is never charged more than once
  val noDoubleCharge = charges <= 1
}`,
      },
      {
        label: 'Classic TLA+ CLI run',
        language: 'bash',
        code: `java -XX:+UseParallelGC -cp tla2tools.jar tlc2.TLC Idempotency.tla -config Idempotency.cfg`,
      },
    ],
    agentPromptTemplate: `Model the proposed retry/crash workflow in Quint or TLA+ with explicit non-atomic crash steps between database write, external API call, and response delivery. Run the model checker. If an invariant fails, print the shortest counterexample trace, propose the minimal state transition fix, and re-verify.`,
    antiCheatChecks: [
      'Check whether the agent collapsed two separate network calls (e.g., Stripe charge + DB write) into one atomic action.',
      'Ensure crash and duplicate-message actions are actually enabled in `step`.',
      'Inspect `maxSteps` and set sizes: too-small bounds hide 3-node or 2-retry failure traces.',
    ],
    nextSteps: [
      'Translate the verified state transitions directly into TypeScript/Go/Rust enums and database unique constraints.',
      'Keep the spec file next to the service docs so future architecture changes re-run the check.',
    ],
  },
  {
    slug: 'dafny-verified-algorithms',
    title: 'Write Verified Core Algorithms in Dafny and Compile to Production',
    shortTitle: 'Dafny Verified Core',
    summary: 'Implement small, high-stakes algorithms with pre/postconditions and compile verified code straight to Python, Go, C#, or JS.',
    rung: 5,
    rungLabel: 'Rung 5 · SMT & Bounded Proofs',
    languages: ['Dafny', 'Python', 'Go', 'TypeScript'],
    timeToFirstCheck: '45 minutes',
    prerequisites: [
      'A standalone algorithmic kernel (billing allocation, access rule evaluation, binary search, scheduling, or ledger balancing)',
      '.NET SDK (to install Dafny CLI)',
    ],
    installCommands: [
      'dotnet tool install --global dafny',
    ],
    verifyCommand: 'dafny verify ledger.dfy && dafny build --target:py ledger.dfy',
    whenToUse: 'Use when your app runs in Python, Go, JS, or C# and you want SMT-checked functional correctness for one small, critical module without rewriting the whole service.',
    codeExamples: [
      {
        label: 'ledger.dfy: proven balance-conserving transfer',
        language: 'dafny',
        code: `method Transfer(fromBal: nat, toBal: nat, amount: nat)
  returns (newFrom: nat, newTo: nat, ok: bool)
  ensures ok ==> amount <= fromBal
  ensures ok ==> newFrom == fromBal - amount && newTo == toBal + amount
  ensures ok ==> newFrom + newTo == fromBal + toBal
  ensures !ok ==> newFrom == fromBal && newTo == toBal
{
  if amount > fromBal {
    return fromBal, toBal, false;
  }
  return fromBal - amount, toBal + amount, true;
}`,
      },
      {
        label: 'Compile verified module to target languages',
        language: 'bash',
        code: `dafny verify ledger.dfy
dafny build --target:py ledger.dfy   # or --target:go, --target:js, --target:cs`,
      },
    ],
    agentPromptTemplate: `Keep all \`requires\` and \`ensures\` clauses unchanged. Write the method body and loop invariants in ledger.dfy until \`dafny verify ledger.dfy\` succeeds with 0 errors and zero \`assume\` statements. Then run \`dafny build\` for the target language.`,
    antiCheatChecks: [
      'Grep for `assume`, `{:verify false}`, and `expect` inside `.dfy` files before merging.',
      'Confirm `requires` preconditions match what your production callers actually guarantee.',
      'Keep the generated target file marked read-only in CI (regenerate from `.dfy`).',
    ],
    nextSteps: [
      'Wrap the compiled Dafny module behind a narrow typed interface in your main service.',
      'Pair with property tests at the wrapper boundary to check runtime serialization.',
    ],
  },
  {
    slug: 'lean4-ai-proof-loop',
    title: 'Close the AI Proof Loop with Lean 4 and lean-lsp-mcp',
    shortTitle: 'Lean 4 + AI Proof Loop',
    summary: 'Separate human-audited specifications from AI-generated proof tactics and reject incomplete proofs with kernel checks.',
    rung: 6,
    rungLabel: 'Rung 6 · Formal Proofs',
    languages: ['Lean 4'],
    timeToFirstCheck: '1 hour',
    prerequisites: [
      'A specification worth proving for all possible inputs (protocol, policy engine, compiler pass, crypto helper)',
      'elan (Lean toolchain manager) and an MCP-capable coding agent',
    ],
    installCommands: [
      'curl https://elan.lean-lang.org/elan-init.sh -sSf | sh',
      'lake new verified-core && cd verified-core',
      '# Connect lean-lsp-mcp to your coding agent MCP config',
    ],
    verifyCommand: 'lake build && lake env lean CheckAxioms.lean',
    whenToUse: 'Use when bounded checking is not enough and you need an unbounded mathematical proof checked by Lean 4\'s minimal kernel.',
    codeExamples: [
      {
        label: 'Spec.lean: human-owned theorem statement (keep separate from proofs)',
        language: 'lean',
        code: `def clamp (lo hi x : Int) : Int :=
  if x < lo then lo
  else if x > hi then hi
  else x

-- Human audits this statement; AI agent fills in the proof body
theorem clamp_in_bounds (lo hi x : Int) (h : lo <= hi) :
    lo <= clamp lo hi x ∧ clamp lo hi x <= hi := by
  unfold clamp
  split
  · exact ⟨le_rfl, h⟩
  · split
    · exact ⟨h, le_rfl⟩
    · constructor <;> omega`,
      },
      {
        label: 'CheckAxioms.lean: block sorry and custom axioms in CI',
        language: 'lean',
        code: `import VerifiedCore.Spec

-- Fails CI review if sorryAx or unexpected axioms appear
#print axioms clamp_in_bounds`,
      },
    ],
    agentPromptTemplate: `Do NOT modify any \`def\` specification or \`theorem\` signature in Spec.lean. Use the Lean LSP / \`lake build\` loop to replace every unfinished proof without using \`sorry\`, \`admit\`, or custom \`axiom\` declarations. When done, run \`#print axioms\` on every target theorem and report the exact output.`,
    antiCheatChecks: [
      'Run `rg -n "\\b(sorry|admit|axiom)\\b" .` across the Lean project and fail CI on any hit.',
      'Check `#print axioms` output: reject `sorryAx`, `Lean.ofReduceBool`, or anything unexpected.',
      'Split `Spec.lean` (human-reviewed) and `Proofs.lean` (agent-written) so diffs stay readable.',
    ],
    nextSteps: [
      'Read about Leanstral and DeepSeek-Prover-V2 for lower-cost proof tactic generation.',
      'Study AWS Cedar\'s Lean 4 + SMT workflow in Case Studies to see how formal proofs pair with differential testing.',
    ],
  },
];
