---
title: "When AI Writes Code Faster Than You Can Review It"
description: "Why pairing generated code with independent checks matters more as coding agents produce more of your pull requests."
date: 2026-03-04
author: "Brendan"
tags: ["verification", "ai", "testing"]
draft: false
---

Engineering teams are letting coding agents write larger shares of production diffs. Google and Microsoft have both publicly reported around a quarter to a third of new code being AI-assisted, and teams using Claude Code or Cursor lean on it heavily for refactors and boilerplate.

## The review gap

Reading a 400-line generated pull request is tiring, so subtle mistakes slip through. Heartbleed sat inside OpenSSL for two years because of a missing bounds check. When generated code and generated unit tests arrive in the same prompt, both tend to miss the same corner cases: empty lists, rounding boundaries, or duplicate webhook deliveries.

## What regular unit tests miss

Example tests check specific inputs someone remembered to write down. They give useful signal for expected flows, though an agent can pass a handful of clean unit tests while missing odd inputs in production.

## Practical verification starts small

Formal verification often sounds synonymous with proving an operating system kernel in Isabelle. That is only the far end of the spectrum. Most web and API teams get far better value from the first three rungs:

- **Strict types and boundary schemas** (Zod in TypeScript, Pydantic in Python) so malformed payloads fail at the edge.
- **Property-based and stateful tests** (fast-check, Hypothesis) that generate hundreds of cases against simple rules and shrink failures to the smallest example.
- **Coverage-guided fuzzing** (`go test -fuzz`, `cargo-fuzz`) on parsers and untrusted inputs.

## When proofs earn their keep

Proof assistants like Lean 4 and Rocq sit at the top of the ladder for code where bugs are hard to reproduce and costly in production: cryptography, compilers, policy engines, and microkernels. Lower-cost proof models such as Leanstral and DeepSeek-Prover-V2 are making that work cheaper, and proof checkers still reject invalid steps automatically.

Start with the cheapest check that catches the bug class you actually hit, and only climb higher when the risk calls for it.
