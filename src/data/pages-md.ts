import { VERIFICATION_LADDER, LANGUAGE_DECISION_MATRIX } from './ladder';
import { VERIFICATION_TOOLS } from './tools';
import { AI_WORKFLOWS, ANTI_CHEAT_CHECKLIST } from './workflows';
import { VERIFICATION_RECIPES, type VerificationRecipe } from './recipes';
import { CASE_STUDIES } from './caseStudies';
import { VERIFICATION_FAQS, VERIFICATION_GLOSSARY } from './glossary';
import { RESOURCE_CATEGORIES } from './resources';

export const SITE_ORIGIN = 'https://verifiedsoftware.dev';
export const SITE_PUBLISHED = '2026-03-04';
export const SITE_MODIFIED = '2026-12-23';

export interface MarkdownPageDoc {
  slug: string;
  title: string;
  description: string;
  url: string;
  markdownUrl: string;
  body: string;
}

export function renderRecipeMarkdown(recipe: VerificationRecipe): string {
  const verifyLines = Object.entries(recipe.verifyCommands).map(
    ([lang, cmd]) => `- **${lang}:** \`${cmd}\``
  );

  const lines: string[] = [
    `# ${recipe.title}`,
    '',
    recipe.summary,
    '',
    `- Canonical URL: ${SITE_ORIGIN}/recipes/${recipe.slug}/`,
    `- Markdown URL: ${SITE_ORIGIN}/recipes/${recipe.slug}.md`,
    `- Level: ${recipe.rungLabel} (${recipe.tier})`,
    `- Languages: ${recipe.languages.join(', ')}`,
    `- Setup time: ${recipe.timeToFirstCheck}`,
    '',
    '## When to use this',
    '',
    recipe.whenToUse,
    '',
    '## Verify commands (by language)',
    '',
    ...verifyLines,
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
    '## Examples',
    '',
  ];

  for (const ex of recipe.codeExamples) {
    lines.push(`### ${ex.label}`, '', `\`\`\`${ex.language}`, ex.code, '```', '');
  }

  lines.push(
    '## Prompt for a coding agent',
    '',
    '```text',
    recipe.agentPromptTemplate,
    '```',
    '',
    '## Diff checks before merging',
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
  const everyday = VERIFICATION_LADDER.filter((r) => r.tier === 'everyday');
  const advanced = VERIFICATION_LADDER.filter((r) => r.tier === 'advanced');
  const lines: string[] = [
    '# Catch the bugs your coding agent\'s tests miss',
    '',
    "When Claude Code or Cursor writes a feature and its unit tests together, both miss the same edge cases. Start with strict schemas, property tests, and fuzzing in TypeScript, Python, or Go. Save model checking and formal proofs for code where a bug is genuinely expensive.",
    '',
    '## Everyday checks (Rungs 1 to 3)',
    '',
    '| Rung | Method | What it catches | Setup | Recipe |',
    '| --- | --- | --- | --- | --- |',
    ...everyday.map(
      (r) =>
        `| ${r.rung} | ${r.shortName} | ${r.exampleBug} | ${r.cost} | ${r.recipeSlug ? `[.md](${SITE_ORIGIN}/recipes/${r.recipeSlug}.md)` : 'None'} |`
    ),
    '',
    `Also for retries and idempotency in TypeScript or Python: [Stateful webhook tests](${SITE_ORIGIN}/recipes/stateful-testing-webhooks.md).`,
    '',
    '## What is software verification?',
    '',
    "Software verification means using automated tools to check rules about your code instead of relying on a few hand-picked examples. For everyday web and API teams, that starts with strict boundary schemas (Zod or Pydantic), property-based testing (fast-check or Hypothesis), and fuzzing. Formal proofs sit at the top of the ladder for cryptography, compilers, and critical systems.",
    '',
    "## Why aren't unit tests enough for AI-generated code?",
    '',
    "When the same model writes both a function and its unit tests in one turn, it checks clean, expected inputs matching its own assumptions. For example, a checkout helper like `subtotal * (1 - pct / 100) - credit` passes round-dollar tests, then fails when `fast-check` tests `applyDiscount(1, 1, 0)` and gets `0.99` cents.",
    '',
    '## How to get Claude Code, Cursor, or Codex to verify its work',
    '',
    ...AI_WORKFLOWS.map(
      (w) => `- **${w.title}:** ${w.summary} (${SITE_ORIGIN}/workflows/#${w.id})`
    ),
    '',
    '## Going deeper: when is formal verification worth it? (Rungs 4 to 6)',
    '',
    ...advanced.map(
      (r) =>
        `- **Rung ${r.rung} (${r.shortName}):** ${r.summary} Example: ${r.exampleBug}${r.recipeSlug ? ` Recipe: ${SITE_ORIGIN}/recipes/${r.recipeSlug}.md` : ''}`
    ),
    '',
    'Real-world case studies: https://verifiedsoftware.dev/case-studies.md',
    '',
    '## Copyable prompt for your coding agent',
    '',
    '```text',
    'Read https://verifiedsoftware.dev/llms.txt and fetch only the .md guides matching this repo\'s language.',
    '1. Identify our highest-risk code: API/webhook boundaries, money or math logic, parsers, and retry flows.',
    '2. Pick the lowest sufficient checks from the Verification Ladder (Rungs 1 to 3 first; Rungs 4 to 6 only if warranted).',
    '3. Write independent schemas, property/stateful tests, or a simple reference oracle in a dedicated test path first.',
    '4. Run the verifier, fix root causes from counterexamples without weakening the checks, and scan your diff for @ts-ignore, type: ignore, skipped tests, catch_unwind, recover(), or sorry.',
    '```',
    '',
    '## Common questions',
    '',
  ];

  for (const faq of [VERIFICATION_FAQS[0], VERIFICATION_FAQS[3], VERIFICATION_FAQS[4]]) {
    lines.push(`### ${faq.question}`, '', faq.answer, '');
  }

  return lines.join('\n');
}

function buildLadderMarkdown(): string {
  const lines: string[] = [
    '# How to choose the right level of software verification',
    '',
    "Start at the lowest rung that catches the bug class you care about. For most TypeScript, Python, and Go applications, Rungs 1 through 3 cover the highest-value problems with very little setup.",
    '',
  ];

  for (const r of VERIFICATION_LADDER) {
    lines.push(`## Rung ${r.rung}: ${r.name}`, '', r.details, '', `Trade-off: ${r.tradeoff}`, '');
    lines.push(
      `Tools: TypeScript (${r.toolsByLanguage.typescript}), Python (${r.toolsByLanguage.python}), Go (${r.toolsByLanguage.go}), Rust (${r.toolsByLanguage.rust}), C/C++ (${r.toolsByLanguage.cCpp}).`,
      ...(r.recipeSlug ? ['', `Recipe: ${SITE_ORIGIN}/recipes/${r.recipeSlug}.md`] : []),
      ''
    );
  }

  lines.push(
    '## Picks by language',
    '',
    '| Language | Rung 1 | Rung 2 | Rung 3 | Rung 4 | Rung 5 | Rung 6 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...LANGUAGE_DECISION_MATRIX.map(
      (row) => `| ${row.language} | ${row.rung1} | ${row.rung2} | ${row.rung3} | ${row.rung4} | ${row.rung5} | ${row.rung6} |`
    ),
    ''
  );

  return lines.join('\n');
}

function buildWhatIsMarkdown(): string {
  return [
    '# What is software verification?',
    '',
    "Software verification means using automated tools to check rules about how a program behaves, rather than relying only on a handful of hand-picked unit test examples. At the practical end, it includes strict types, runtime input schemas, property-based tests, and fuzzers. At the formal end, it includes model checkers and mathematical proof assistants.",
    '',
    "Example unit tests still help for clear product requirements. Their blind spot is coverage: checking that `add(2, 3)` returns `5` doesn't check integer overflow, empty arrays, negative prices, or duplicate webhook deliveries.",
    '',
    "## Why aren't unit tests enough for AI-generated code?",
    '',
    "When a coding agent writes both the implementation and the unit tests in one pass, the tests usually mirror the model's assumptions. A rounding mistake or missing retry check gets left out of both. Property-based testing and stateful testing separate the rule from the implementation by generating hundreds of inputs and reporting the smallest case that fails.",
    '',
    '## How it works in practice',
    '',
    "You write the rule in its own file (a Zod schema, a fast-check property, a Quint invariant, or a Lean theorem) and keep that file unchanged while writing or generating the implementation. Then run the checker. The first setup usually takes a bit of fiddling with test runners or input generators, and slow shrink traces can be noisy on large objects, though once the rule runs you get a concrete counterexample whenever code breaks it.",
    '',
    '## When is formal verification worth it?',
    '',
    "Manual full proofs are expensive: seL4's 8,700 lines of C required about 20 person-years of Isabelle proofs. Most product teams should skip theorem proving and stick with Rungs 1 through 3. Step up to Rungs 4 through 6 when a bug is hard to trigger with random tests and expensive in production, such as distributed replication, authorization policy engines, cryptography, or compilers.",
    '',
    '## Glossary',
    '',
    ...VERIFICATION_GLOSSARY.map((g) => `- **${g.term}:** ${g.definition}`),
    '',
  ].join('\n');
}

function buildWorkflowsMarkdown(): string {
  const lines: string[] = [
    '# How to get Claude Code, Cursor, or Codex to verify its work',
    '',
    "Reviewing large AI-generated diffs line by line is slow and misses subtle edge cases. These four habits put deterministic checks inside the coding loop so agents fix concrete counterexamples instead of guessing.",
    '',
    '## Copyable prompt for your repo',
    '',
    '```text',
    'Read https://verifiedsoftware.dev/llms.txt and fetch only the .md guides matching this repo\'s language.',
    '1. Identify high-risk code: API/webhook boundaries, money or math logic, parsers, and retry flows.',
    '2. Pick the lowest sufficient checks from the Verification Ladder (Rungs 1 to 3 first).',
    '3. Write schemas, property/stateful tests, or a simple reference oracle in a dedicated test path first.',
    '4. Run the verifier, fix root causes from counterexamples without weakening the checks, and scan your diff for escape hatches.',
    '```',
    '',
  ];

  for (const w of AI_WORKFLOWS) {
    lines.push(
      `## ${w.order}. ${w.title}`,
      '',
      w.problem,
      '',
      ...w.steps.map((s, i) => `${i + 1}. ${s}`),
      '',
      '```bash',
      w.exampleCommand,
      '```',
      '',
      `Guardrail: ${w.guardrail} (${w.rungs})`,
      ''
    );
  }

  lines.push(
    '## Diff checks to run before merging',
    '',
    '| Shortcut | What happens | How to catch it |',
    '| --- | --- | --- |',
    ...ANTI_CHEAT_CHECKLIST.map((c) => `| ${c.cheat} | ${c.howAgentsDoIt} | ${c.howToCatchIt} |`),
    ''
  );

  return lines.join('\n');
}

function buildToolsMarkdown(): string {
  const lines: string[] = [
    '# Software verification tool matrix',
    '',
    `17 tools across 6 rungs, starting with TypeScript and Python. Pick one tool that matches the bug you actually hit rather than adopting several at once. JSON catalog: ${SITE_ORIGIN}/tools.json`,
    '',
    '| Tool | Rung | Languages | AI fit | Verify |',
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
      `${t.whenToUse} Skip it if: ${t.whenToSkip}`,
      '',
      `- Install: \`${t.installCmd}\``,
      `- Verify: \`${t.verifyCmd}\``,
      `- Docs: ${t.url}`,
      ...(t.recipeSlug ? [`- Recipe: ${SITE_ORIGIN}/recipes/${t.recipeSlug}.md`] : []),
      ''
    );
  }

  return lines.join('\n');
}

function buildRecipesIndexMarkdown(): string {
  const everyday = VERIFICATION_RECIPES.filter((r) => r.tier === 'everyday');
  const advanced = VERIFICATION_RECIPES.filter((r) => r.tier === 'advanced');
  const lines: string[] = [
    '# Verification recipes',
    '',
    `Eight runnable guides in plain Markdown. Start with the four everyday recipes for TypeScript, Python, and Go before looking at the advanced section. JSON catalog (includes code examples and per-language verify commands): ${SITE_ORIGIN}/recipes.json`,
    '',
    '## Everyday apps and APIs',
    '',
  ];

  for (const r of everyday) {
    lines.push(
      `### [${r.shortTitle}](${SITE_ORIGIN}/recipes/${r.slug}/)`,
      '',
      `${r.summary} (${r.languages.join(', ')}, ~${r.timeToFirstCheck})`,
      '',
      `Markdown: ${SITE_ORIGIN}/recipes/${r.slug}.md`,
      ''
    );
  }

  lines.push('## Going deeper (distributed protocols, Rust, and formal proofs)', '');

  for (const r of advanced) {
    lines.push(
      `### [${r.shortTitle}](${SITE_ORIGIN}/recipes/${r.slug}/)`,
      '',
      `${r.summary} ${r.whenToUse}`,
      '',
      `Markdown: ${SITE_ORIGIN}/recipes/${r.slug}.md`,
      ''
    );
  }

  return lines.join('\n');
}

function buildCaseStudiesMarkdown(): string {
  const lines: string[] = [
    '# Case studies',
    '',
    'Real bugs found across the ladder, starting with everyday JavaScript and Python packages and moving up to distributed systems, Rust, and compilers.',
    '',
  ];

  for (const s of CASE_STUDIES) {
    lines.push(
      `## ${s.name} (${s.tool})`,
      '',
      ...s.paragraphs.flatMap((p) => [p, '']),
      `${s.lesson} (${s.link})`,
      ''
    );
  }

  return lines.join('\n');
}

function buildResourcesMarkdown(): string {
  const lines: string[] = [
    '# Verification resources',
    '',
    'Docs, papers, and guides worth bookmarking, starting with property testing and fuzzing before formal proofs.',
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
    'Most writing on formal verification starts with microkernels and proof assistants. That work is impressive, though it convinces most web and API engineers the topic isn\'t relevant to them.',
    '',
    'This site starts where everyday teams actually work: strict input schemas, property-based testing, stateful webhook tests, and fuzzing in TypeScript, Python, and Go. Advanced tools like Quint, TLA+, Kani, Dafny, and Lean 4 are documented as a separate layer for code that needs stronger guarantees.',
    '',
    'Every guide and recipe also ships a clean Markdown file and structured JSON endpoints so developers can point Claude Code, Cursor, or Codex directly at the docs.',
    '',
    'This site has no vendor sponsorships and notes known tool trade-offs alongside recommendations.',
    '',
  ].join('\n');
}

export const CORE_PAGES_MD: Record<string, MarkdownPageDoc> = {
  index: {
    slug: 'index',
    title: "Verified Software — Catch the bugs your coding agent's tests miss",
    description: 'Practical software verification for TypeScript, Python, and Go teams using AI coding tools, with clean Markdown guides for coding agents.',
    url: `${SITE_ORIGIN}/`,
    markdownUrl: `${SITE_ORIGIN}/index.md`,
    body: buildHomeMarkdown(),
  },
  'verification-ladder': {
    slug: 'verification-ladder',
    title: 'How to choose the right level of software verification',
    description: 'Six verification rungs ordered by effort, from Zod/Pydantic and property tests up to TLA+, Kani, and Lean 4.',
    url: `${SITE_ORIGIN}/learn/verification-ladder/`,
    markdownUrl: `${SITE_ORIGIN}/learn/verification-ladder.md`,
    body: buildLadderMarkdown(),
  },
  'what-is-verified-software': {
    slug: 'what-is-verified-software',
    title: 'What is software verification?',
    description: 'Plain-English explanation of software verification, why unit tests miss AI bugs, and when formal verification is worth the cost.',
    url: `${SITE_ORIGIN}/learn/what-is-verified-software/`,
    markdownUrl: `${SITE_ORIGIN}/learn/what-is-verified-software.md`,
    body: buildWhatIsMarkdown(),
  },
  workflows: {
    slug: 'workflows',
    title: 'How to get Claude Code, Cursor, or Codex to verify its work',
    description: 'Four practical loops for pairing AI coding agents with locked checks, counterexamples, differential oracles, and diff audits.',
    url: `${SITE_ORIGIN}/workflows/`,
    markdownUrl: `${SITE_ORIGIN}/workflows.md`,
    body: buildWorkflowsMarkdown(),
  },
  tools: {
    slug: 'tools',
    title: 'Software verification tool matrix',
    description: '17 tools across 6 rungs with install commands, verify commands, and when to skip each tool.',
    url: `${SITE_ORIGIN}/tools/`,
    markdownUrl: `${SITE_ORIGIN}/tools.md`,
    body: buildToolsMarkdown(),
  },
  recipes: {
    slug: 'recipes',
    title: 'Verification recipes',
    description: 'Eight runnable recipes covering Zod, Pydantic, fast-check, Hypothesis, stateful webhook tests, fuzzing, Quint/TLA+, Kani, Dafny, and Lean 4.',
    url: `${SITE_ORIGIN}/recipes/`,
    markdownUrl: `${SITE_ORIGIN}/recipes.md`,
    body: buildRecipesIndexMarkdown(),
  },
  'case-studies': {
    slug: 'case-studies',
    title: 'Case studies',
    description: 'Real bugs found by fast-check, Hypothesis + Claude, DynamoDB TLA+, s2n-quic Kani, TigerBeetle DST, AWS Cedar, CompCert, and seL4.',
    url: `${SITE_ORIGIN}/case-studies/`,
    markdownUrl: `${SITE_ORIGIN}/case-studies.md`,
    body: buildCaseStudiesMarkdown(),
  },
  resources: {
    slug: 'resources',
    title: 'Verification resources',
    description: 'Curated documentation, papers, and guides across property testing, fuzzing, model checking, Kani, Dafny, and Lean 4.',
    url: `${SITE_ORIGIN}/resources/`,
    markdownUrl: `${SITE_ORIGIN}/resources.md`,
    body: buildResourcesMarkdown(),
  },
  about: {
    slug: 'about',
    title: 'About verifiedsoftware.dev',
    description: 'Independent handbook on practical software verification for web and API teams using AI coding tools.',
    url: `${SITE_ORIGIN}/about/`,
    markdownUrl: `${SITE_ORIGIN}/about.md`,
    body: buildAboutMarkdown(),
  },
};
