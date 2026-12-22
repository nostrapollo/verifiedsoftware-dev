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
    title: 'Property-based testing for AI-written code',
    shortTitle: 'Property-Based Testing',
    summary: "State invariants in Hypothesis (Python) or fast-check (TypeScript) so generated inputs catch edge cases the agent's unit tests skipped.",
    rung: 2,
    rungLabel: 'Rung 2 · Property Testing',
    languages: ['Python', 'TypeScript'],
    timeToFirstCheck: '15 min',
    prerequisites: [
      'A pure function, parser, serializer, formatter, or pricing calculation',
      'pytest (Python) or Vitest/Jest (TypeScript)',
    ],
    installCommands: [
      'pip install hypothesis pytest',
      'npm install -D fast-check',
    ],
    verifyCommand: 'pytest --hypothesis-show-statistics && npx vitest run',
    whenToUse: "Use this first whenever an agent writes both the code and the tests. It's the same approach that caught numerical bugs in NumPy and round-trip failures like `js-yaml` PR #398. Don't bother on thin SDK glue code.",
    codeExamples: [
      {
        label: 'Python (Hypothesis): round-trip, invariant, and slow oracle',
        language: 'python',
        code: `from decimal import Decimal
from hypothesis import given, settings, strategies as st

# 1. Round-trip: decode(encode(x)) == x
@given(st.lists(st.text(), max_size=30))
@settings(max_examples=500)
def test_csv_round_trip(row):
    assert decode_csv_row(encode_csv_row(row)) == row

# 2. Conservation invariant: splitting cents can't lose a penny
@given(
    total_cents=st.integers(min_value=0, max_value=10_000_000),
    ways=st.integers(min_value=1, max_value=100),
)
def test_split_preserves_total(total_cents, ways):
    shares = split_cents(total_cents, ways)
    assert len(shares) == ways
    assert sum(shares) == total_cents
    assert max(shares) - min(shares) <= 1

# 3. Differential oracle: fast implementation matches naive Decimal math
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
        label: 'TypeScript (fast-check): idempotence and query round-trip',
        language: 'typescript',
        code: `import fc from 'fast-check';
import { describe, it, expect } from 'vitest';
import { normalizeSlug, parseQuery, formatQuery } from './url';

describe('url helpers', () => {
  it('normalizeSlug is idempotent', () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const once = normalizeSlug(input);
        expect(normalizeSlug(once)).toBe(once);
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
    agentPromptTemplate: `Don't edit tests/properties/. Fix src/ so \`pytest --hypothesis-show-statistics\` exits 0. When a property fails, read the shrunk falsifying example, fix the root cause instead of special-casing that input, and re-run.`,
    antiCheatChecks: [
      'Check `git diff --exit-code tests/properties/` so the agent didn\'t loosen the rule.',
      'Glance at `--hypothesis-show-statistics`: heavy `assume()` filtering hides edge cases.',
      'Make sure empty strings, zero, negatives, and non-ASCII text actually show up in the strategy.',
    ],
    nextSteps: [
      'Pin any shrunk counterexample as a permanent unit test.',
      "If the code parses untrusted bytes or regexes from the public internet, add fuzzing next.",
    ],
  },
  {
    slug: 'fuzzing-parsers-and-apis',
    title: 'Fuzz-test parsers and untrusted inputs',
    shortTitle: 'Fuzzing Parsers',
    summary: "Run coverage-guided or differential fuzzing in Go (`go test -fuzz`) or Rust (`cargo-fuzz`) to catch panics, hangs, and silent parser drift.",
    rung: 3,
    rungLabel: 'Rung 3 · Fuzzing',
    languages: ['Rust', 'Go'],
    timeToFirstCheck: '20 min',
    prerequisites: [
      'A parser, decoder, template handler, or compression function touching external input',
      'Go 1.18+ (built in) or nightly Rust (for cargo-fuzz)',
    ],
    installCommands: [
      'cargo install cargo-fuzz',
      '# Go fuzzing ships inside stdlib — nothing to install',
    ],
    verifyCommand: 'go test -fuzz=FuzzParseFrame -fuzztime=30s ./pkg/proto',
    whenToUse: "Any time code parses untrusted bytes—especially after an agent rewrites a parser for speed. Go's built-in fuzzer takes ten minutes to wire up. Rust's `cargo-fuzz` adds ASan for `unsafe` blocks, though needing nightly is a mild annoyance.",
    codeExamples: [
      {
        label: 'Go (go test -fuzz): crash freedom + canonical round-trip',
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
		encoded := frame.Encode()
		reparsed, err := ParseFrame(encoded)
		if err != nil {
			t.Fatalf("round-trip failed for %x: %v", data, err)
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
    agentPromptTemplate: `Run the fuzz target for 60s. If it saves a crash input, minimize it, explain the invariant violation, fix the parser without adding recover() or catch_unwind(), commit the crashing input to the seed corpus, and re-run.`,
    antiCheatChecks: [
      'Reject diffs that wrap parsing in `recover()` (Go) or `std::panic::catch_unwind` (Rust) just to make panics disappear.',
      "Check exec/s and coverage: a target that bails out on line 2 reports green forever.",
      'Add input-size caps if your parser can backtrack quadratically.',
    ],
    nextSteps: [
      'Keep a 30–60s fuzz budget on PRs and save interesting corpus files from longer nightly runs.',
      'In Rust, follow up narrow arithmetic bugs with Kani.',
    ],
  },
  {
    slug: 'rust-kani-bounded-proofs',
    title: 'Prove small Rust hotspots panic-free with Kani',
    shortTitle: 'Rust Kani Proofs',
    summary: 'Symbolically check Rust math, indexing, and `unsafe` helpers for panics, overflows, and boundary bugs fuzzers miss.',
    rung: 5,
    rungLabel: 'Rung 5 · SMT & Bounded Proofs',
    languages: ['Rust'],
    timeToFirstCheck: '30 min',
    prerequisites: [
      'A small, self-contained Rust module (encoding math, fee calc, slicing, `unsafe` helper)',
      'Linux or macOS host for `kani-verifier`',
    ],
    installCommands: [
      'cargo install --locked kani-verifier',
      'cargo kani setup',
    ],
    verifyCommand: 'cargo kani --concrete-playback=inplace',
    whenToUse: "Use this where fuzzing hits a wall—narrow arithmetic conditions, bit framing, and `unsafe` pointer math. In AWS's `s2n-quic`, Kani found a `try_fit` boundary bug in 20 seconds after libFuzzer missed it across 16M+ runs. Skip it for heavy I/O or unbounded graph code; `--unwind` tuning gets miserable fast.",
    codeExamples: [
      {
        label: 'src/fee.rs: proof harness with kani::cover! vacuity check',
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
        // Fails if assume() accidentally ruled out every valid input
        kani::cover!(fee.is_some());

        if let Some(f) = fee {
            assert!(f <= amount);
        }
    }
}`,
      },
      {
        label: 'GitHub Actions step',
        language: 'yaml',
        code: `- name: Run Kani proofs
  uses: model-checking/kani-github-action@v1
  with:
    args: --default-unwind 16`,
      },
    ],
    agentPromptTemplate: `Leave the #[kani::proof] harnesses alone unless I approve a change. Run \`cargo kani --concrete-playback=inplace\`. Fix src/ until every assertion passes and every kani::cover! reports SATISFIED.`,
    antiCheatChecks: [
      "Always include `kani::cover!(...)` so a bad `kani::assume(...)` can't make the proof vacuous.",
      'Check `--unwind` values in PR diffs—setting unwind to 1 skips loops instead of checking them.',
      "Watch for `kani::assume` leaking into non-test production code.",
    ],
    nextSteps: [
      'Commit generated concrete-playback unit tests so regular `cargo test` catches regressions.',
      'Only move up to Verus if you genuinely need unbounded proofs.',
    ],
  },
  {
    slug: 'tla-plus-state-machines',
    title: 'Model-check retries and state machines in Quint / TLA+',
    shortTitle: 'TLA+ / Quint Models',
    summary: 'Catch double charges, lost updates, and stuck jobs at design time—before writing the service.',
    rung: 4,
    rungLabel: 'Rung 4 · Model Checking',
    languages: ['Language-agnostic'],
    timeToFirstCheck: '1 hr',
    prerequisites: [
      'A workflow with retries, webhooks, locks, queues, or partial crashes',
      'Node.js (Quint) or Java 17+ (TLA+ TLC)',
    ],
    installCommands: [
      'npm install -g @informalsystems/quint',
      '# Or grab tla2tools.jar if you want classic TLA+',
    ],
    verifyCommand: 'quint verify idempotency.qnt --invariant=noDoubleCharge',
    whenToUse: "Write a 50-line model before implementing payment retries, distributed locks, or multi-step migrations. TLA+'s syntax looks like 1998 and Java flags can be annoying, which is why Quint is easier for quick specs and coding agents.",
    codeExamples: [
      {
        label: 'Quint: webhook retries & idempotency keys',
        language: 'quint',
        code: `module idempotency {
  type Status = Idle | Charged
  var status: Status
  var charges: int
  var keyRecorded: bool

  action init = all {
    status' = Idle,
    charges' = 0,
    keyRecorded' = false,
  }

  action startAndCharge = all {
    status == Idle,
    not(keyRecorded),
    keyRecorded' = true,
    status' = Charged,
    charges' = charges + 1,
  }

  action duplicateRetry = all {
    keyRecorded,
    status' = status,
    charges' = charges,
    keyRecorded' = keyRecorded,
  }

  action step = any { startAndCharge, duplicateRetry }

  val noDoubleCharge = charges <= 1
}`,
      },
      {
        label: 'Classic TLA+ CLI run',
        language: 'bash',
        code: `java -XX:+UseParallelGC -cp tla2tools.jar tlc2.TLC Idempotency.tla -config Idempotency.cfg`,
      },
    ],
    agentPromptTemplate: `Model the retry/crash flow in Quint with separate non-atomic steps for DB write, external API call, and response delivery. Run \`quint verify\`. If an invariant breaks, print the shortest trace and propose the smallest state-transition fix.`,
    antiCheatChecks: [
      'Check if the agent collapsed two network calls (like charge + DB write) into one atomic step—that hides the exact bug you came to catch.',
      'Confirm crash and duplicate-delivery actions are actually enabled in `step`.',
      'Watch step bounds and replica counts: too-small bounds miss 3-step races.',
    ],
    nextSteps: [
      'Mirror the verified states directly as enums and unique DB constraints in your service.',
      'Keep the `.qnt` or `.tla` file next to the service README so architecture edits re-run it.',
    ],
  },
  {
    slug: 'dafny-verified-algorithms',
    title: 'Compile a small verified kernel from Dafny',
    shortTitle: 'Dafny Verified Core',
    summary: 'Verify one gnarly algorithm with Z3 inside Dafny and compile it out to Python, Go, JS, or C#.',
    rung: 5,
    rungLabel: 'Rung 5 · SMT & Bounded Proofs',
    languages: ['Dafny', 'Python', 'Go', 'TypeScript'],
    timeToFirstCheck: '45 min',
    prerequisites: [
      'One standalone algorithm (ledger math, allocation, scheduling, access rules)',
      '.NET SDK (for the Dafny CLI)',
    ],
    installCommands: [
      'dotnet tool install --global dafny',
    ],
    verifyCommand: 'dafny verify ledger.dfy && dafny build --target:py ledger.dfy',
    whenToUse: "Good middle ground when your service runs in Python, Go, or JS and you want Z3-checked correctness on one critical 50-line module without learning Lean 4. Skip it for anything glued tightly to web frameworks—the generated wrapper types add friction.",
    codeExamples: [
      {
        label: 'ledger.dfy: balance-conserving transfer',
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
        label: 'Compile to your app language',
        language: 'bash',
        code: `dafny verify ledger.dfy
dafny build --target:py ledger.dfy   # or --target:go, --target:js, --target:cs`,
      },
    ],
    agentPromptTemplate: `Keep all \`requires\` and \`ensures\` clauses untouched. Fill in the method body and loop invariants until \`dafny verify ledger.dfy\` exits 0 with zero \`assume\` statements.`,
    antiCheatChecks: [
      'Grep `.dfy` diffs for `assume`, `{:verify false}`, and `expect`.',
      "Check `requires` clauses—make sure production callers actually enforce them.",
      'Never hand-edit the generated `.py`/`.go`/`.js` output; regenerate it from `.dfy`.',
    ],
    nextSteps: [
      'Hide the compiled Dafny module behind a narrow typed wrapper in your main service.',
    ],
  },
  {
    slug: 'lean4-ai-proof-loop',
    title: 'Wire Lean 4 + lean-lsp-mcp into an agent loop',
    shortTitle: 'Lean 4 + AI Proof Loop',
    summary: 'Keep theorem statements human-audited, let an agent grind out the tactics, and reject `sorry` via `#print axioms`.',
    rung: 6,
    rungLabel: 'Rung 6 · Formal Proofs',
    languages: ['Lean 4'],
    timeToFirstCheck: '1 hr',
    prerequisites: [
      'Something actually worth an unbounded proof (policy engine, crypto helper, compiler pass)',
      'elan + an MCP-capable coding agent',
    ],
    installCommands: [
      'curl https://elan.lean-lang.org/elan-init.sh -sSf | sh',
      'lake new verified-core && cd verified-core',
      '# Wire lean-lsp-mcp into your agent MCP config',
    ],
    verifyCommand: 'lake build && lake env lean CheckAxioms.lean',
    whenToUse: "When Rungs 1–5 leave unacceptable risk. AI proof models like Leanstral and DeepSeek-Prover-V2 make tactic search much cheaper, and Lean's kernel doesn't care if the model lied—invalid steps simply fail to compile.",
    codeExamples: [
      {
        label: 'Spec.lean: audit the signature, delegate the proof',
        language: 'lean',
        code: `def clamp (lo hi x : Int) : Int :=
  if x < lo then lo
  else if x > hi then hi
  else x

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
        label: 'CheckAxioms.lean: block sorryAx in CI',
        language: 'lean',
        code: `import VerifiedCore.Spec

#print axioms clamp_in_bounds`,
      },
    ],
    agentPromptTemplate: `Don't edit any \`def\` or \`theorem\` signature in Spec.lean. Use lean-lsp-mcp / \`lake build\` to finish every proof without \`sorry\`, \`admit\`, or custom \`axiom\` declarations. Run \`#print axioms\` and paste the output.`,
    antiCheatChecks: [
      'Fail CI on `rg -n "\\b(sorry|admit|axiom)\\b" .`.',
      'Inspect `#print axioms`: reject `sorryAx` or unexpected axioms like `Lean.ofReduceBool`.',
      'Put `Spec.lean` (human-reviewed) and `Proofs.lean` (agent-written) in separate files so PR diffs stay readable.',
    ],
    nextSteps: [
      'Check how AWS Cedar pairs Lean 4 specs with differential testing in Case Studies.',
    ],
  },
];
