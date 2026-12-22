import { VERIFICATION_LADDER, LANGUAGE_DECISION_MATRIX } from './ladder';
import { VERIFICATION_TOOLS } from './tools';
import { AI_WORKFLOWS, ANTI_CHEAT_CHECKLIST } from './workflows';
import { VERIFICATION_RECIPES, type VerificationRecipe } from './recipes';
import { CASE_STUDIES } from './caseStudies';
import { VERIFICATION_FAQS, VERIFICATION_GLOSSARY } from './glossary';
import { RESOURCE_CATEGORIES } from './resources';

export const SITE_ORIGIN = 'https://verifiedsoftware.dev';

export interface MarkdownPageDoc {
  slug: string;
  title: string;
  description: string;
  url: string;
  markdownUrl: string;
  body: string;
}

export function renderRecipeMarkdown(recipe: VerificationRecipe): string {
  const lines: string[] = [
    `# ${recipe.title}`,
    '',
    `> ${recipe.summary}`,
    '',
    `- **Canonical URL:** ${SITE_ORIGIN}/recipes/${recipe.slug}/`,
    `- **Markdown URL:** ${SITE_ORIGIN}/recipes/${recipe.slug}.md`,
    `- **Rung:** ${recipe.rungLabel}`,
    `- **Languages:** ${recipe.languages.join(', ')}`,
    `- **Time to first check:** ${recipe.timeToFirstCheck}`,
    `- **Verify command:** \`${recipe.verifyCommand}\``,
    '',
    '## When to use',
    '',
    recipe.whenToUse,
    '',
    '## Prerequisites',
    '',
    ...recipe.prerequisites.map((p) => `- ${p}`),
    '',
    '## Install',
    '',
    '```bash',
    ...recipe.installCommands,
    '```',
    '',
    '## Code examples',
    '',
  ];

  for (const ex of recipe.codeExamples) {
    lines.push(`### ${ex.label}`, '', `\`\`\`${ex.language}`, ex.code, '```', '');
  }

  lines.push(
    '## Prompt template for coding agents',
    '',
    '```text',
    recipe.agentPromptTemplate,
    '```',
    '',
    '## Anti-cheat checks (review before merging)',
    '',
    ...recipe.antiCheatChecks.map((c) => `- ${c}`),
    '',
    '## Next steps',
    '',
    ...recipe.nextSteps.map((s) => `- ${s}`),
    ''
  );

  return lines.join('\n');
}

function buildHomeMarkdown(): string {
  const lines: string[] = [
    '# Verified Software (verifiedsoftware.dev)',
    '',
    '> Practical software verification for engineers and coding agents in the age of AI. Covers the full 6-rung Verification Ladder: types, property-based testing, fuzzing, model checking, SMT/bounded proofs, and Lean 4 formal proofs.',
    '',
    'AI now generates 41% of all code (70 to 90% at leading AI labs like Anthropic). Humans cannot manually review code at that speed. Verification replaces guesswork with deterministic checks that catch bugs and constrain coding agents.',
    '',
    '## Start at the lowest rung that catches your bug class',
    '',
    ...VERIFICATION_LADDER.map(
      (r) =>
        `- **Rung ${r.rung}: ${r.name}** (${r.cost}) — ${r.guarantee}${r.recipeSlug ? ` Recipe: ${SITE_ORIGIN}/recipes/${r.recipeSlug}.md` : ''}`
    ),
    '',
    '## Key metrics',
    '',
    '- **$2.41T**: Annual cost of poor software quality in the US (CISQ).',
    '- **210K+**: Formalized theorems in Lean\'s Mathlib.',
    '- **1B+**: Automated-reasoning checks run daily at AWS.',
    '- **92x**: Reported cost drop for Leanstral at pass@16 versus frontier general models.',
    '',
    '## Copy-paste verification recipes',
    '',
    ...VERIFICATION_RECIPES.map(
      (r) => `- [${r.shortTitle}](${SITE_ORIGIN}/recipes/${r.slug}/) ([.md](${SITE_ORIGIN}/recipes/${r.slug}.md)): ${r.summary}`
    ),
    '',
    '## For AI coding agents',
    '',
    '- Index: https://verifiedsoftware.dev/llms.txt',
    '- Full corpus: https://verifiedsoftware.dev/llms-full.txt',
    '- Site manifest: https://verifiedsoftware.dev/site.json',
    '- Tool matrix JSON: https://verifiedsoftware.dev/tools.json',
    '- Recipes JSON: https://verifiedsoftware.dev/recipes.json',
    '- Agent card: https://verifiedsoftware.dev/.well-known/agent-card.json',
    '- Negotiate Markdown on any core route, recipe, or blog post with `Accept: text/markdown`.',
    '',
    '## Frequently asked questions',
    '',
  ];

  for (const faq of VERIFICATION_FAQS) {
    lines.push(`### ${faq.question}`, '', faq.answer, '');
  }

  return lines.join('\n');
}

function buildLadderMarkdown(): string {
  const lines: string[] = [
    '# The 6-Rung Practical Verification Ladder',
    '',
    '> Most teams never need Lean 4 to benefit from software verification. Pick the lowest rung that eliminates the bug class you care about.',
    '',
    'Formal verification sits at Rung 6, not Rung 1. Treating verification as an all-or-nothing math project scares off teams who would catch 80% of AI-generated bugs in an afternoon with property-based testing, fuzzing, or a 40-line state-machine model.',
    '',
    '## The 6 rungs',
    '',
  ];

  for (const r of VERIFICATION_LADDER) {
    lines.push(
      `### Rung ${r.rung}: ${r.name}`,
      '',
      `- **Cost:** ${r.cost}`,
      `- **Guarantee:** ${r.guarantee}`,
      `- **Best for:** ${r.bestFor}`,
      `- **AI coding role:** ${r.aiRole}`,
      `- **Bug it catches:** ${r.catchExample}`,
      `- **Tools:** Rust (${r.toolsByLanguage.rust}) | TypeScript (${r.toolsByLanguage.typescript}) | Python (${r.toolsByLanguage.python}) | Go (${r.toolsByLanguage.go}) | C/C++ (${r.toolsByLanguage.cCpp})`,
      ...(r.recipeSlug ? [`- **Recipe:** ${SITE_ORIGIN}/recipes/${r.recipeSlug}.md`] : []),
      ''
    );
  }

  lines.push(
    '## Decision matrix by language',
    '',
    '| Language | Rung 1 (Types) | Rung 2 (PBT) | Rung 3 (Fuzz) | Rung 4 (Model) | Rung 5 (SMT/BMC) | Rung 6 (Proof) |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...LANGUAGE_DECISION_MATRIX.map(
      (row) => `| ${row.language} | ${row.rung1} | ${row.rung2} | ${row.rung3} | ${row.rung4} | ${row.rung5} | ${row.rung6} |`
    ),
    '',
    '## Adoption rule',
    '',
    '1. Enforce strict types and runtime schema parsing at every external boundary (Rung 1).',
    '2. Add property-based tests to every pure transformation, parser, or calculation an AI agent touches (Rung 2).',
    '3. Fuzz untrusted input parsers continuously on PRs and nightlies (Rung 3).',
    '4. Model retries, queues, webhooks, and billing state transitions in Quint or TLA+ before writing code (Rung 4).',
    '5. Add Kani, CBMC, or Dafny proofs for small high-risk functions (Rung 5).',
    '6. Reach for Lean 4, Verus, or Rocq when bounded guarantees cannot cover the risk (Rung 6).',
    ''
  );

  return lines.join('\n');
}

function buildWhatIsMarkdown(): string {
  const lines: string[] = [
    '# What is Verified Software?',
    '',
    '> Practical definition of software verification, how it differs from example testing, why AI changes the economics, and a glossary of core terms.',
    '',
    'Example testing checks specific inputs you thought to write down. If `add(2, 3) == 5` passes, you still have not checked overflow at `2147483647 + 1` or any other corner case. Testing shows bugs exist; stronger verification methods narrow or eliminate entire classes of bugs.',
    '',
    'Modern software verification covers a spectrum from everyday engineering checks to full mathematical proofs. Strict types reject malformed data shapes. Property-based testing and fuzzing hunt across thousands of generated inputs. Model checking explores every reachable state in a protocol. Bounded model checking and interactive theorem proving verify code symbolically across all inputs within (or without) bounds.',
    '',
    '## How verification works in 3 steps',
    '',
    '1. **Specification:** Write what the software must do. Depending on the rung, that spec is a Zod schema, a Hypothesis round-trip property, a Quint safety invariant, or a Lean 4 theorem.',
    '2. **Implementation:** Write the production code in your normal language (or a verification-aware language like Dafny or Lean 4).',
    '3. **Check:** Run a deterministic tool (compiler, fuzzer, TLC, Kani, Z3, or Lean kernel) that either produces a concrete counterexample or accepts the check.',
    '',
    '## Why AI makes verification practical now',
    '',
    'Verifying the seL4 microkernel (8,700 lines of C) manually took 20 person-years and 200,000 lines of Isabelle proof code. Most companies could never afford that ratio. AI changes both sides of the equation: agents generate code faster than humans can inspect it, and specialized models like Leanstral and DeepSeek-Prover-V2 drive down the cost of writing specs and proofs.',
    '',
    'Checkers pair cleanly with AI output because they ignore persuasion. Either the property holds, the fuzz target survives, the model satisfies its invariant, or the proof kernel rejects it.',
    '',
    '## Core glossary',
    '',
    ...VERIFICATION_GLOSSARY.map((g) => `- **${g.term}:** ${g.definition}`),
    '',
    '## Related guides',
    '',
    `- [The 6-Rung Verification Ladder](${SITE_ORIGIN}/learn/verification-ladder/) ([.md](${SITE_ORIGIN}/learn/verification-ladder.md))`,
    `- [AI + Verification Workflows](${SITE_ORIGIN}/workflows/) ([.md](${SITE_ORIGIN}/workflows.md))`,
    `- [Tool Matrix](${SITE_ORIGIN}/tools/) ([.md](${SITE_ORIGIN}/tools.md))`,
    '',
  ];

  return lines.join('\n');
}

function buildWorkflowsMarkdown(): string {
  const lines: string[] = [
    '# AI Coding + Verification Workflows',
    '',
    '> Four practical loops for using types, property tests, fuzzers, model checkers, and proof assistants alongside AI coding agents.',
    '',
  ];

  for (const w of AI_WORKFLOWS) {
    lines.push(
      `## ${w.order}. ${w.title}`,
      '',
      `> ${w.summary}`,
      '',
      `**Problem:** ${w.problem}`,
      '',
      '**Steps:**',
      ...w.steps.map((s, i) => `${i + 1}. ${s}`),
      '',
      `**Guardrail:** ${w.guardrail}`,
      '',
      '```bash',
      w.exampleCommand,
      '```',
      '',
      `Applies to: ${w.rungs}`,
      ''
    );
  }

  lines.push(
    '## Anti-reward-hacking checklist',
    '',
    'AI agents optimize for a green exit code. Audit diffs for these five failure modes before merging:',
    '',
    '| Shortcut | How agents do it | How to catch it |',
    '| --- | --- | --- |',
    ...ANTI_CHEAT_CHECKLIST.map((c) => `| ${c.cheat} | ${c.howAgentsDoIt} | ${c.howToCatchIt} |`),
    ''
  );

  return lines.join('\n');
}

function buildToolsMarkdown(): string {
  const lines: string[] = [
    '# Software Verification Tool Matrix',
    '',
    '> 17 practical verification tools ranked by rung, language, install command, verify command, and fit for AI coding agents.',
    '',
    `Machine-readable JSON: ${SITE_ORIGIN}/tools.json`,
    '',
    '| Tool | Rung | Languages | AI Agent Fit | Verify Command |',
    '| --- | --- | --- | --- | --- |',
    ...VERIFICATION_TOOLS.map(
      (t) => `| [${t.name}](${t.url}) | ${t.rung} | ${t.languages.join(', ')} | ${t.aiAgentFit} | \`${t.verifyCmd}\` |`
    ),
    '',
  ];

  for (const t of VERIFICATION_TOOLS) {
    lines.push(
      `## ${t.name} (Rung ${t.rung})`,
      '',
      `- **Category:** ${t.category}`,
      `- **Languages:** ${t.languages.join(', ')}`,
      `- **License:** ${t.license}`,
      `- **Maturity:** ${t.maturity}`,
      `- **Agent interface:** ${t.mcpOrCli}`,
      `- **Install:** \`${t.installCmd}\``,
      `- **Verify:** \`${t.verifyCmd}\``,
      `- **When to use:** ${t.whenToUse}`,
      `- **When to skip:** ${t.whenToSkip}`,
      `- **Docs:** ${t.url}`,
      ...(t.recipeSlug ? [`- **Recipe:** ${SITE_ORIGIN}/recipes/${t.recipeSlug}.md`] : []),
      ''
    );
  }

  return lines.join('\n');
}

function buildRecipesIndexMarkdown(): string {
  const lines: string[] = [
    '# Verification Recipes for Engineers & Coding Agents',
    '',
    '> Copy-paste runbooks formatted for fast human setup and direct AI-agent retrieval via `.md` URLs or `Accept: text/markdown`.',
    '',
    `Structured JSON: ${SITE_ORIGIN}/recipes.json`,
    '',
  ];

  for (const r of VERIFICATION_RECIPES) {
    lines.push(
      `## [${r.shortTitle}](${SITE_ORIGIN}/recipes/${r.slug}/)`,
      '',
      `- **Rung:** ${r.rungLabel}`,
      `- **Languages:** ${r.languages.join(', ')}`,
      `- **Time to first check:** ${r.timeToFirstCheck}`,
      `- **Raw Markdown:** ${SITE_ORIGIN}/recipes/${r.slug}.md`,
      `- **Verify command:** \`${r.verifyCommand}\``,
      '',
      r.summary,
      ''
    );
  }

  return lines.join('\n');
}

function buildCaseStudiesMarkdown(): string {
  const lines: string[] = [
    '# Case Studies: Software Verification in Production',
    '',
    '> Real systems spanning deterministic simulation testing, differential testing, bounded model checking, and full formal proofs.',
    '',
  ];

  for (const s of CASE_STUDIES) {
    lines.push(
      `## ${s.name} (${s.tool})`,
      '',
      `**${s.subtitle}** | ${s.rungLabel}`,
      '',
      ...s.stats.map((st) => `- **${st.label}:** ${st.value}`),
      '',
      ...s.paragraphs.flatMap((p) => [p, '']),
      `**Practical lesson:** ${s.lesson}`,
      '',
      `Source: ${s.link}`,
      ''
    );
  }

  return lines.join('\n');
}

function buildResourcesMarkdown(): string {
  const lines: string[] = [
    '# Verification Learning Resources',
    '',
    '> Books, guides, tools, papers, and communities organized across all 6 rungs of the verification ladder.',
    '',
  ];

  for (const cat of RESOURCE_CATEGORIES) {
    lines.push(`## ${cat.title}`, '');
    for (const r of cat.resources) {
      lines.push(`- [${r.name}](${r.link}): ${r.description}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

function buildAboutMarkdown(): string {
  return [
    '# About verifiedsoftware.dev',
    '',
    '> Independent practitioner handbook covering practical software verification in the age of AI, built for both engineers and coding agents.',
    '',
    'AI generates code faster than humans can review diffs. Formal verification used to mean spending person-years proving a microkernel in Isabelle. Most teams skipped it. This site bridges that gap: starting with strict types, property-based testing, fuzzing, and model checking before climbing to Kani, Dafny, and Lean 4.',
    '',
    '## Designed for humans and agents',
    '',
    'Every guide, recipe, tool record, and post is generated from a single typed data layer. Humans read clean static HTML. Answer engines and coding agents consume the exact same facts via `/llms.txt`, `/llms-full.txt`, `/site.json`, `/tools.json`, `/recipes.json`, `*.md` mirrors, and `Accept: text/markdown` content negotiation.',
    '',
    '## Independence',
    '',
    'verifiedsoftware.dev has no vendor affiliation. Tools appear based on production utility, honest failure modes, and how cleanly they integrate into modern engineering and AI coding loops.',
    '',
  ].join('\n');
}

export const CORE_PAGES_MD: Record<string, MarkdownPageDoc> = {
  index: {
    slug: 'index',
    title: 'Verified Software — Practical Verification in the Age of AI',
    description: 'The practical guide to software verification for engineers and coding agents, from types and property testing to Kani, TLA+, Dafny, and Lean 4.',
    url: `${SITE_ORIGIN}/`,
    markdownUrl: `${SITE_ORIGIN}/index.md`,
    body: buildHomeMarkdown(),
  },
  'verification-ladder': {
    slug: 'verification-ladder',
    title: 'The 6-Rung Practical Verification Ladder',
    description: 'Pick the lowest verification rung that eliminates the bug class you care about, with tool recommendations for TypeScript, Python, Rust, Go, and C/C++.',
    url: `${SITE_ORIGIN}/learn/verification-ladder/`,
    markdownUrl: `${SITE_ORIGIN}/learn/verification-ladder.md`,
    body: buildLadderMarkdown(),
  },
  'what-is-verified-software': {
    slug: 'what-is-verified-software',
    title: 'What is Verified Software?',
    description: 'Understand practical software verification: testing vs model checking vs formal proof, why AI changes the economics, and core terminology.',
    url: `${SITE_ORIGIN}/learn/what-is-verified-software/`,
    markdownUrl: `${SITE_ORIGIN}/learn/what-is-verified-software.md`,
    body: buildWhatIsMarkdown(),
  },
  workflows: {
    slug: 'workflows',
    title: 'AI Coding + Verification Workflows',
    description: 'Spec-first prompting, verifier-in-the-loop iteration, differential oracles, and anti-reward-hacking checklists for AI coding agents.',
    url: `${SITE_ORIGIN}/workflows/`,
    markdownUrl: `${SITE_ORIGIN}/workflows.md`,
    body: buildWorkflowsMarkdown(),
  },
  tools: {
    slug: 'tools',
    title: 'Software Verification Tool Matrix',
    description: 'Compare 17 verification tools across all 6 rungs with install commands, verify commands, AI-agent fit, and when to skip each tool.',
    url: `${SITE_ORIGIN}/tools/`,
    markdownUrl: `${SITE_ORIGIN}/tools.md`,
    body: buildToolsMarkdown(),
  },
  recipes: {
    slug: 'recipes',
    title: 'Verification Recipes for Engineers & Coding Agents',
    description: 'Six copy-paste verification playbooks covering Hypothesis, fast-check, cargo-fuzz, go test -fuzz, TLA+/Quint, Kani, Dafny, and Lean 4.',
    url: `${SITE_ORIGIN}/recipes/`,
    markdownUrl: `${SITE_ORIGIN}/recipes.md`,
    body: buildRecipesIndexMarkdown(),
  },
  'case-studies': {
    slug: 'case-studies',
    title: 'Case Studies: Verified Software in Production',
    description: 'Production verification case studies: FoundationDB & TigerBeetle, AWS Cedar, Firecracker/Kani, seL4, CompCert, SymCrypt, and Veil.',
    url: `${SITE_ORIGIN}/case-studies/`,
    markdownUrl: `${SITE_ORIGIN}/case-studies.md`,
    body: buildCaseStudiesMarkdown(),
  },
  resources: {
    slug: 'resources',
    title: 'Verification Learning Resources',
    description: 'Curated books, docs, papers, tools, and communities across property testing, fuzzing, model checking, Kani, Dafny, and Lean 4.',
    url: `${SITE_ORIGIN}/resources/`,
    markdownUrl: `${SITE_ORIGIN}/resources.md`,
    body: buildResourcesMarkdown(),
  },
  about: {
    slug: 'about',
    title: 'About verifiedsoftware.dev',
    description: 'An independent practitioner resource on software verification in the age of AI, built for engineers and coding agents.',
    url: `${SITE_ORIGIN}/about/`,
    markdownUrl: `${SITE_ORIGIN}/about.md`,
    body: buildAboutMarkdown(),
  },
};
