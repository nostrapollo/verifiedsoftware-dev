---
title: "Leanstral and the Cost of Formal Proofs"
description: "What Mistral's open-source Lean 4 agent and DeepSeek-Prover-V2 mean for the cost of writing machine-checked proofs."
date: 2026-03-16
author: "Brendan"
tags: ["leanstral", "mistral", "deepseek", "lean", "economics"]
draft: false
---

In December 2025, Martin Kleppmann argued that AI would make formal verification practical for more teams by lowering proof effort. Early open-weight models released for Lean 4 point in that direction.

## Why manual proofs stay rare

Verifying the seL4 microkernel (8,700 lines of C) required roughly 20 person-years of effort and 200,000 lines of Isabelle proof code. At about 23 lines of proof per line of implementation, full manual proofs only make financial sense for microkernels, flight controllers, and widely shared cryptographic libraries.

## Leanstral benchmarks

On March 16, 2026, Mistral released [Leanstral](https://mistral.ai/news/leanstral), an open-source Apache 2.0 agent built specifically for Lean 4:

- **Architecture:** 120B total parameters with 6B active, tuned for proof engineering.
- **FLTEval results:** Pass@2 score of 26.3 for $36, compared with Claude Sonnet at 23.7 for $549. At pass@16, Leanstral scored 31.9 versus Claude Opus at 39.6 for $1,650.
- **Tooling:** Ships with MCP support for `lean-lsp-mcp` and an API endpoint (`labs-leanstral-2603`).

## DeepSeek-Prover-V2

Leanstral follows DeepSeek's April 2025 release of [DeepSeek-Prover-V2](https://github.com/deepseek-ai/DeepSeek-Prover-V2), an open-weight theorem prover for Lean 4 available in 7B and 671B sizes. It reported an 88.9% pass ratio on MiniF2F-test and solved 49 of 658 PutnamBench problems using reinforcement learning with subgoal decomposition.

## What this means for ordinary teams

Cheaper proof search helps once you already need a full Lean 4 proof. Most web and API teams still get more immediate value from Rungs 1 through 3 (Zod or Pydantic schemas, fast-check or Hypothesis property tests, and fuzzing). Keep Lean 4 in reserve for small, stable modules where an undetected bug would be expensive to fix.
