export interface CodeExample {
  label: string;
  language: string;
  code: string;
}

export interface VerificationRecipe {
  slug: string;
  title: string;
  shortTitle: string;
  tier: 'everyday' | 'advanced';
  summary: string;
  rung: number;
  rungLabel: string;
  languages: string[];
  timeToFirstCheck: string;
  prerequisites: string[];
  installCommands: string[];
  verifyCommand: string;
  verifyCommands: Record<string, string>;
  whenToUse: string;
  codeExamples: CodeExample[];
  agentPromptTemplate: string;
  antiCheatChecks: string[];
  nextSteps: string[];
}

export const VERIFICATION_RECIPES: VerificationRecipe[] = [
  {
    slug: 'schema-validation-boundaries',
    title: 'Validate API and webhook boundaries with Zod and Pydantic',
    shortTitle: 'Schemas at boundaries',
    tier: 'everyday',
    summary: 'Parse incoming JSON, env vars, and webhook payloads once into strict types so invalid shapes fail loudly at the edge.',
    rung: 1,
    rungLabel: 'Rung 1 · Types & schemas',
    languages: ['TypeScript', 'Python'],
    timeToFirstCheck: '10 min',
    prerequisites: [
      'A TypeScript or Python API route, webhook handler, or background job reading external JSON',
    ],
    installCommands: [
      'npm install zod',
      'pip install pydantic',
    ],
    verifyCommand: 'npx tsc --noEmit',
    verifyCommands: {
      typescript: 'npx tsc --noEmit && npx vitest run',
      python: 'pyright && pytest',
    },
    whenToUse: "Use this on every endpoint that reads JSON from users, third-party webhooks, or LLM tool outputs. It keeps coding agents from scattering guesswork fallback checks deep inside business logic.",
    codeExamples: [
      {
        label: 'TypeScript (Zod): strict checkout webhook payload + exhaustive switch',
        language: 'typescript',
        code: `import { z } from 'zod';

export const WebhookEventSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string().min(1),
    type: z.literal('payment_intent.succeeded'),
    amountCents: z.number().int().nonnegative(),
    currency: z.enum(['usd', 'cad', 'eur']),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('payment_intent.failed'),
    reason: z.string(),
  }),
]);

export type WebhookEvent = z.infer<typeof WebhookEventSchema>;

export function handleWebhook(raw: unknown) {
  const event = WebhookEventSchema.parse(raw);
  switch (event.type) {
    case 'payment_intent.succeeded':
      return recordPaid(event.id, event.amountCents, event.currency);
    case 'payment_intent.failed':
      return markFailed(event.id, event.reason);
  }
}`,
      },
      {
        label: 'Python (Pydantic): reject floats where whole cents are required',
        language: 'python',
        code: `from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

class DiscountRequest(BaseModel):
    model_config = ConfigDict(strict=True, extra='forbid')

    subtotal_cents: int = Field(ge=0)
    discount_pct: int = Field(ge=0, le=100)
    credit_cents: int = Field(default=0, ge=0)
    currency: Literal['usd', 'cad', 'eur'] = 'usd'`,
      },
    ],
    agentPromptTemplate: `Add strict Zod (TypeScript) or Pydantic (Python) schemas at all external input boundaries in this module. Forbid extra unknown keys, validate integer bounds explicitly, and use discriminated unions so switch statements are exhaustive. Run the language typechecker and test suite after editing.`,
    antiCheatChecks: [
      'Check diffs for z.any(), z.unknown(), Any, or extra="allow" used to bypass validation.',
      'Confirm numeric money fields enforce integer checks (z.number().int() or strict=True).',
      'Watch for @ts-ignore or type: ignore comments added to silence missing switch branches.',
    ],
    nextSteps: [
      'Add property-based tests (Rung 2) for any math, parsing, or transformation logic after parsing.',
    ],
  },
  {
    slug: 'property-testing-ai-code',
    title: 'Property-based testing for TypeScript and Python',
    shortTitle: 'Property testing',
    tier: 'everyday',
    summary: 'Replace hand-picked example tests with invariants in fast-check or Hypothesis so generated inputs catch rounding and parsing bugs.',
    rung: 2,
    rungLabel: 'Rung 2 · Property tests',
    languages: ['TypeScript', 'Python'],
    timeToFirstCheck: '15 min',
    prerequisites: [
      'A pure function (pricing, discounts, date formatting, parsing, or serialization)',
      'Vitest/Jest (TypeScript) or pytest (Python)',
    ],
    installCommands: [
      'npm install -D fast-check',
      'pip install hypothesis pytest',
    ],
    verifyCommand: 'npx vitest run',
    verifyCommands: {
      typescript: 'npx vitest run',
      python: 'pytest --hypothesis-show-statistics',
    },
    whenToUse: "Run this when an agent writes business logic, pricing math, query parsing, or serialization. It is the same technique that found real bugs in NumPy, Pandas, js-yaml (PR #398), and Jest.",
    codeExamples: [
      {
        label: 'TypeScript (fast-check): whole-cent checkout invariant',
        language: 'typescript',
        code: `import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { applyDiscount } from './checkout';

describe('applyDiscount', () => {
  it('always returns a non-negative integer number of cents', () => {
    fc.assert(
      fc.property(
        fc.nat(1_000_000),
        fc.integer({ min: 0, max: 100 }),
        fc.nat(100_000),
        (subtotalCents, pct, creditCents) => {
          const total = applyDiscount(subtotalCents, pct, creditCents);
          expect(Number.isInteger(total)).toBe(true);
          expect(total).toBeGreaterThanOrEqual(0);
          expect(total).toBeLessThanOrEqual(subtotalCents);
        }
      ),
      { numRuns: 500 }
    );
  });
});`,
      },
      {
        label: 'Python (Hypothesis): round-trip and simple Decimal oracle',
        language: 'python',
        code: `from decimal import Decimal, ROUND_HALF_UP
from hypothesis import given, settings, strategies as st

@given(st.lists(st.text(), max_size=30))
@settings(max_examples=500)
def test_csv_round_trip(row):
    assert decode_csv_row(encode_csv_row(row)) == row

def oracle_discount_cents(subtotal_cents: int, pct: int, credit_cents: int) -> int:
    discounted = (Decimal(subtotal_cents) * (100 - pct) / 100).quantize(
        Decimal('1'), rounding=ROUND_HALF_UP
    )
    return max(0, int(discounted) - credit_cents)

@given(
    subtotal=st.integers(min_value=0, max_value=1_000_000),
    pct=st.integers(min_value=0, max_value=100),
    credit=st.integers(min_value=0, max_value=100_000),
)
def test_matches_decimal_oracle(subtotal, pct, credit):
    assert apply_discount(subtotal, pct, credit) == oracle_discount_cents(subtotal, pct, credit)`,
      },
    ],
    agentPromptTemplate: `Do not edit tests/properties/. Fix the implementation in src/ so the property test command passes. When a test fails, read the shrunk counterexample, fix the underlying rule instead of adding a special-case branch, and re-run.`,
    antiCheatChecks: [
      'Confirm tests/properties/ was not edited (git diff --exit-code tests/properties/).',
      'Check --hypothesis-show-statistics so overly strict assume() calls do not filter out most inputs.',
      'Ensure strategies include 0, empty values, large numbers, and non-ASCII strings where relevant.',
    ],
    nextSteps: [
      'Add any shrunk counterexample as a permanent unit test.',
      'For workflows with retries or mutable state, use stateful testing next.',
    ],
  },
  {
    slug: 'stateful-testing-webhooks',
    title: 'Stateful testing for webhook retries and idempotency',
    shortTitle: 'Stateful webhook tests',
    tier: 'everyday',
    summary: 'Generate random sequences of webhook deliveries, timeouts, and retries in TypeScript or Python to prove you never double-charge.',
    rung: 2,
    rungLabel: 'Rung 2 · Stateful testing',
    languages: ['TypeScript', 'Python'],
    timeToFirstCheck: '25 min',
    prerequisites: [
      'A handler that processes webhooks, retries, queues, or multi-step order/payment state',
      'fast-check (TypeScript) or Hypothesis (Python)',
    ],
    installCommands: [
      'npm install -D fast-check',
      'pip install hypothesis pytest',
    ],
    verifyCommand: 'npx vitest run',
    verifyCommands: {
      typescript: 'npx vitest run',
      python: 'pytest tests/test_webhook_stateful.py',
    },
    whenToUse: "Use this when you want to catch duplicate-charge or stuck-state bugs directly against your TypeScript or Python code, before deciding whether you need a separate Quint or TLA+ model.",
    codeExamples: [
      {
        label: 'TypeScript (fast-check fc.commands): webhook retry idempotency',
        language: 'typescript',
        code: `import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

type Model = { seen: Set<string>; totalCharges: number };
type System = { handleEvent(id: string, amountCents: number): void; chargeCount(): number };

class DeliverWebhook implements fc.Command<Model, System> {
  constructor(readonly id: string, readonly amountCents: number) {}
  check = () => true;
  run(model: Model, real: System) {
    real.handleEvent(this.id, this.amountCents);
    if (!model.seen.has(this.id)) {
      model.seen.add(this.id);
      model.totalCharges += 1;
    }
    expect(real.chargeCount()).toBe(model.totalCharges);
  }
  toString = () => \`DeliverWebhook(\${this.id}, \${this.amountCents})\`;
}

describe('webhook processor', () => {
  it('charges at most once per event id across retries', () => {
    const cmds = fc.commands([
      fc.record({ id: fc.constantFrom('evt_1', 'evt_2', 'evt_3'), amt: fc.nat(5000) })
        .map(({ id, amt }) => new DeliverWebhook(id, amt)),
    ]);
    fc.assert(
      fc.property(cmds, (seq) => {
        const model: Model = { seen: new Set(), totalCharges: 0 };
        const real = createWebhookProcessor();
        fc.modelRun(() => ({ model, real }), seq);
      })
    );
  });
});`,
      },
      {
        label: 'Python (Hypothesis RuleBasedStateMachine): idempotent event log',
        language: 'python',
        code: `from hypothesis import strategies as st
from hypothesis.stateful import RuleBasedStateMachine, rule

class WebhookStateMachine(RuleBasedStateMachine):
    def __init__(self):
        super().__init__()
        self.processor = WebhookProcessor()
        self.expected_ids = set()

    @rule(event_id=st.sampled_from(['evt_1', 'evt_2', 'evt_3']), amount=st.integers(1, 5000))
    def deliver(self, event_id, amount):
        self.processor.handle_event(event_id, amount)
        self.expected_ids.add(event_id)
        assert self.processor.charge_count() == len(self.expected_ids)

TestWebhooks = WebhookStateMachine.TestCase`,
      },
    ],
    agentPromptTemplate: `Keep the stateful command sequence and model assertions unchanged. Fix the handler's idempotency storage or transition checks so duplicate event IDs and out-of-order deliveries never increase charge_count beyond unique event IDs.`,
    antiCheatChecks: [
      'Make sure the command list actually generates duplicate event IDs (small ID pool like evt_1..evt_3).',
      'Check that partial-failure or retry paths are tested with real database constraints (such as a unique index on event_id).',
    ],
    nextSteps: [
      'If multiple workers race concurrently against separate network services, model the protocol in Quint or TLA+ (Rung 4).',
    ],
  },
  {
    slug: 'fuzzing-parsers-and-apis',
    title: 'Fuzz-test parsers and untrusted input boundaries',
    shortTitle: 'Fuzzing parsers',
    tier: 'everyday',
    summary: 'Run coverage-guided or differential fuzzing in Go (go test -fuzz) or Rust (cargo-fuzz) to find panics, hangs, and parser mismatches.',
    rung: 3,
    rungLabel: 'Rung 3 · Fuzzing',
    languages: ['Go', 'Rust'],
    timeToFirstCheck: '20 min',
    prerequisites: [
      'A parser, decoder, template handler, or binary framing function handling external bytes',
      'Go 1.18+ (built in) or Rust nightly (for cargo-fuzz)',
    ],
    installCommands: [
      '# Go fuzzing is built into Go 1.18+',
      'cargo install cargo-fuzz',
    ],
    verifyCommand: 'go test -fuzz=FuzzParseFrame -fuzztime=30s ./pkg/proto',
    verifyCommands: {
      go: 'go test -fuzz=FuzzParseFrame -fuzztime=30s ./pkg/proto',
      rust: 'cargo +nightly fuzz run parse_target -- -max_total_time=60',
    },
    whenToUse: "Use this whenever code parses untrusted strings or bytes, especially after an agent rewrites or optimizes a parser. Go ships fuzzing in the standard toolchain; Rust's cargo-fuzz adds AddressSanitizer checks for unsafe code.",
    codeExamples: [
      {
        label: 'Go (go test -fuzz): crash freedom and canonical round-trip',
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
    agentPromptTemplate: `Run the fuzz target for 60 seconds. If it writes a crashing input, minimize it, explain the root cause, fix the parser without adding recover() or catch_unwind(), save the input to the seed corpus, and re-run.`,
    antiCheatChecks: [
      'Reject diffs that wrap parsing in recover() (Go) or catch_unwind (Rust) to hide panics.',
      'Check execution rate and corpus coverage to confirm the target does not return early on most inputs.',
    ],
    nextSteps: [
      'Run a short fuzz budget on pull requests and a longer nightly job that saves corpus findings.',
    ],
  },
  {
    slug: 'tla-plus-state-machines',
    title: 'Model-check distributed retries in Quint or TLA+',
    shortTitle: 'Quint / TLA+ models',
    tier: 'advanced',
    summary: 'Check concurrent retry, lock, and crash sequences in an abstract spec before implementing distributed services.',
    rung: 4,
    rungLabel: 'Rung 4 · Model checking',
    languages: ['Language-agnostic'],
    timeToFirstCheck: '1 hr',
    prerequisites: [
      'A concurrent workflow with retries, queues, locks, or partial failures across services',
      'Node.js (Quint) or Java 17+ (TLA+ TLC)',
    ],
    installCommands: [
      'npm install -g @informalsystems/quint',
      '# Or download tla2tools.jar for classic TLA+',
    ],
    verifyCommand: 'quint verify idempotency.qnt --invariant=noDoubleCharge',
    verifyCommands: {
      quint: 'quint verify idempotency.qnt --invariant=noDoubleCharge',
      'tla+': 'java -XX:+UseParallelGC -cp tla2tools.jar tlc2.TLC Idempotency.tla -config Idempotency.cfg',
    },
    whenToUse: "Use this when multiple workers or services coordinate over unreliable networks. Quint offers TLA+ semantics with a typed TypeScript-like syntax.",
    codeExamples: [
      {
        label: 'Quint: webhook retries and idempotency keys',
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
    ],
    agentPromptTemplate: `Model the workflow in Quint with separate non-atomic actions for DB writes, external API calls, and retries. Run quint verify. If an invariant fails, print the shortest trace and propose the minimal fix.`,
    antiCheatChecks: [
      'Check that two separate network calls were not merged into a single atomic step.',
      'Verify crash and duplicate-message actions are actually enabled in step.',
    ],
    nextSteps: [
      'Translate the verified states into enums and unique database constraints in production code.',
    ],
  },
  {
    slug: 'rust-kani-bounded-proofs',
    title: 'Check Rust functions for panics and overflows with Kani',
    shortTitle: 'Rust Kani proofs',
    tier: 'advanced',
    summary: 'Symbolically verify small, critical Rust functions against panics, integer overflow, and out-of-bounds access.',
    rung: 5,
    rungLabel: 'Rung 5 · Bounded proofs',
    languages: ['Rust'],
    timeToFirstCheck: '30 min',
    prerequisites: [
      'A small, self-contained Rust module (arithmetic, framing, indexing, or unsafe helper)',
      'Linux or macOS host for kani-verifier',
    ],
    installCommands: [
      'cargo install --locked kani-verifier',
      'cargo kani setup',
    ],
    verifyCommand: 'cargo kani --concrete-playback=inplace',
    verifyCommands: {
      rust: 'cargo kani --concrete-playback=inplace',
    },
    whenToUse: 'Use on Rust functions with narrow arithmetic or bounds conditions where fuzzing stalls. Avoid unbounded loops and heavy I/O.',
    codeExamples: [
      {
        label: 'src/fee.rs: Kani proof harness with cover check',
        language: 'rust',
        code: `pub fn calc_fee_bps(amount: u64, bps: u16) -> Option<u64> {
    if bps > 10_000 {
        return None;
    }
    let wide = (amount as u128).checked_mul(bps as u128)?;
    u64::try_from(wide / 10_000).ok()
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
        kani::cover!(fee.is_some());

        if let Some(f) = fee {
            assert!(f <= amount);
        }
    }
}`,
      },
    ],
    agentPromptTemplate: `Keep the #[kani::proof] harnesses unchanged. Run cargo kani --concrete-playback=inplace. Fix src/ until all assertions pass and every kani::cover! reports SATISFIED.`,
    antiCheatChecks: [
      'Keep at least one kani::cover! per harness so bad assumptions cannot make proofs vacuous.',
      'Check --unwind values in diffs to ensure loops are not truncated.',
    ],
    nextSteps: [
      'Commit generated concrete-playback unit tests so cargo test guards regressions.',
    ],
  },
  {
    slug: 'dafny-verified-algorithms',
    title: 'Compile a verified core module from Dafny',
    shortTitle: 'Dafny verified core',
    tier: 'advanced',
    summary: 'Write a small algorithm with pre/postconditions verified by Z3 in Dafny, then compile it to Python, Go, JS, or C#.',
    rung: 5,
    rungLabel: 'Rung 5 · Bounded proofs',
    languages: ['Dafny', 'Python', 'Go', 'TypeScript'],
    timeToFirstCheck: '45 min',
    prerequisites: [
      'One standalone algorithm (ledger math, allocation, scheduling, or policy rules)',
      '.NET SDK (for the Dafny CLI)',
    ],
    installCommands: [
      'dotnet tool install --global dafny',
    ],
    verifyCommand: 'dafny verify ledger.dfy',
    verifyCommands: {
      dafny: 'dafny verify ledger.dfy',
      python: 'dafny verify ledger.dfy && dafny build --target:py ledger.dfy',
      go: 'dafny verify ledger.dfy && dafny build --target:go ledger.dfy',
      typescript: 'dafny verify ledger.dfy && dafny build --target:js ledger.dfy',
    },
    whenToUse: 'Use when your main service is in Python, Go, or JS and one compact core module justifies Z3-verified correctness without moving to Lean 4.',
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
    ],
    agentPromptTemplate: `Keep all requires and ensures clauses unchanged. Implement the method body and loop invariants until dafny verify ledger.dfy exits 0 with zero assume statements.`,
    antiCheatChecks: [
      'Search diffs for assume, {:verify false}, and expect.',
      'Regenerate target language files from .dfy instead of editing generated output by hand.',
    ],
    nextSteps: [
      'Wrap the compiled Dafny module behind a narrow typed interface in your app.',
    ],
  },
  {
    slug: 'lean4-ai-proof-loop',
    title: 'Run Lean 4 with lean-lsp-mcp for proof tasks',
    shortTitle: 'Lean 4 proof loop',
    tier: 'advanced',
    summary: 'Separate human-reviewed theorem statements from agent-written proof tactics and block sorry with #print axioms.',
    rung: 6,
    rungLabel: 'Rung 6 · Formal proofs',
    languages: ['Lean 4'],
    timeToFirstCheck: '1 hr',
    prerequisites: [
      'A specification that genuinely requires an unbounded mathematical proof',
      'elan and an MCP-capable coding agent',
    ],
    installCommands: [
      'curl https://elan.lean-lang.org/elan-init.sh -sSf | sh',
      'lake new verified-core && cd verified-core',
    ],
    verifyCommand: 'lake build && lake env lean CheckAxioms.lean',
    verifyCommands: {
      lean4: 'lake build && lake env lean CheckAxioms.lean',
    },
    whenToUse: 'Use for authorization engines, crypto primitives, compilers, or protocol specs when Rungs 1 through 5 are insufficient.',
    codeExamples: [
      {
        label: 'Spec.lean: audit the theorem statement separately from proof tactics',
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
        label: 'CheckAxioms.lean: verify no sorryAx in CI',
        language: 'lean',
        code: `import VerifiedCore.Spec

#print axioms clamp_in_bounds`,
      },
    ],
    agentPromptTemplate: `Do not modify any def or theorem signature in Spec.lean. Use lean-lsp-mcp and lake build to complete every proof without sorry, admit, or custom axiom declarations. Run #print axioms and report the exact output.`,
    antiCheatChecks: [
      'Fail CI on sorry, admit, or custom axiom declarations.',
      'Check #print axioms output to reject sorryAx or unexpected axioms.',
    ],
    nextSteps: [
      'See the AWS Cedar case study for pairing Lean 4 specifications with differential random testing.',
    ],
  },
];
