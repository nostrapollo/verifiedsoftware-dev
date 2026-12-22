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
    `- **Setup:** ${recipe.timeToFirstCheck}`,
    `- **Verify command:** \`${recipe.verifyCommand}\``,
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
    '## Code',
    '',
  ];

  for (const ex of recipe.codeExamples) {
    lines.push(`### ${ex.label}`, '', `\`\`\`${ex.language}`, ex.code, '```', '');
  }

  lines.push(
    '## Agent prompt template',
    '',
    '```text',
    recipe.agentPromptTemplate,
    '```',
    '',
    '## Anti-cheat checks',
    '',
    ...recipe.antiCheatChecks.map((c) => `- ${c}`),
    '',
    ...recipe.nextSteps.map((s) => `- Next: ${s}`),
    ''
  );

  return lines.join('\n');
}

function buildHomeMarkdown(): string {
  const lines: string[] = [
    '# verifiedsoftware.dev',
    '',
    "When one coding agent writes a feature and its unit tests in the same turn, both files share the same blind spots. You don't need Lean 4 to break out of that loop—most teams get further starting with property tests, fuzzing, or a 60-line state-machine model, then saving Kani, Dafny, and Lean for the narrow pieces that hurt badly if they break.",
    '',
    '## What works across the 6 rungs',
    '',
    '| Rung | Method | Real bug caught | Setup |',
    '| --- | --- | --- | --- |',
    ...VERIFICATION_LADDER.map(
      (r) => `| ${r.rung} | ${r.shortName} | ${r.realBug} | ${r.cost} |`
    ),
    '',
    'Full language matrix and honest tool caveats: https://verifiedsoftware.dev/learn/verification-ladder.md',
    '',
    '## Example worth stealing: AWS s2n-quic',
    '',
    "In AWS's `s2n-quic`, differential fuzzing ran over 16 million iterations against `try_fit` (which decides how many bytes fit in a QUIC stream frame) and missed a variable-length integer boundary bug. Kani checked the path symbolically and caught it in 20 seconds. That doesn't mean Kani replaces fuzzing—it stalls on unbounded loops—it just means you fuzz wide and run symbolic checks on the tight math.",
    '',
    '## Runnable recipes',
    '',
    ...VERIFICATION_RECIPES.map(
      (r) => `- [${r.shortTitle}](${SITE_ORIGIN}/recipes/${r.slug}/) ([.md](${SITE_ORIGIN}/recipes/${r.slug}.md)): ${r.summary}`
    ),
    '',
    '## Pulling this into a coding agent',
    '',
    '- Index: https://verifiedsoftware.dev/llms.txt',
    '- Full corpus: https://verifiedsoftware.dev/llms-full.txt',
    '- JSON catalogs: `/site.json`, `/tools.json`, `/recipes.json`, `/.well-known/agent-card.json`',
    '- Send `Accept: text/markdown` on any core guide, recipe, or blog post to get Markdown instead of HTML.',
    '',
    '## FAQ',
    '',
  ];

  for (const faq of VERIFICATION_FAQS) {
    lines.push(`### ${faq.question}`, '', faq.answer, '');
  }

  return lines.join('\n');
}

function buildLadderMarkdown(): string {
  const lines: string[] = [
    '# The 6-Rung Verification Ladder',
    '',
    "Most engineers hear 'formal verification' and picture twenty years of Isabelle proofs on a microkernel. I don't blame them—that's what gets written about. Formal proof is Rung 6, though. You don't have to climb that high to catch real bugs an AI agent introduces.",
    '',
  ];

  for (const r of VERIFICATION_LADDER) {
    lines.push(`## Rung ${r.rung}: ${r.name}`, '', r.notes, '');
    if (r.caveat) {
      lines.push(`**What's annoying about it:** ${r.caveat}`, '');
    }
    lines.push(
      `Real bug caught: ${r.realBug}`,
      '',
      `Tools: TS (${r.toolsByLanguage.typescript}) · Python (${r.toolsByLanguage.python}) · Rust (${r.toolsByLanguage.rust}) · Go (${r.toolsByLanguage.go}) · C/C++ (${r.toolsByLanguage.cCpp}).`,
      ...(r.recipeSlug ? ['', `Recipe: ${SITE_ORIGIN}/recipes/${r.recipeSlug}.md`] : []),
      ''
    );
  }

  lines.push(
    '## Quick picks by language',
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
  const lines: string[] = [
    '# What is verified software?',
    '',
    "Unit tests only check examples you remembered to type. If `add(2, 3) == 5` passes, you haven't tested overflow at `2147483647 + 1` or weird negative inputs. Verification tools push past hand-picked cases—types reject bad shapes, property tests and fuzzers hunt for crashes, and model checkers or theorem provers check entire state spaces.",
    '',
    'Heartbleed sat in OpenSSL for two years over a single missing bounds check. Fuzzing, CBMC, or a bounds proof kills that bug class fast.',
    '',
    '## The loop is the same either way',
    '',
    "You write down a rule—maybe a Zod schema, maybe a Hypothesis property, maybe a Quint invariant or a Lean theorem. That part's usually the hardest; expect to spend an hour fighting syntax quirks or figuring out what invariant you actually meant. Then you write the code (or let an agent take a crack at it while the spec stays locked) and run a deterministic checker until it either hands you a failing input or exits 0.",
    '',
    "## Why people care again now",
    '',
    "Manually verifying seL4's 8,700 lines of C took roughly 20 person-years and 200,000 lines of Isabelle. Normal teams aren't paying that. What's shifted is smaller: agents are writing far more code than anyone has time to line-review, and models like Leanstral and DeepSeek-Prover-V2 lowered the cost of churning out proof tactics and test harnesses. Checkers don't care how confident the LLM sounds—either it passes or it fails.",
    '',
    '## Glossary',
    '',
    ...VERIFICATION_GLOSSARY.map((g) => `- **${g.term}:** ${g.definition}`),
    '',
  ];

  return lines.join('\n');
}

function buildWorkflowsMarkdown(): string {
  const lines: string[] = [
    '# AI coding + verification workflows',
    '',
    "Asking an LLM to review its own diff misses subtle state bugs. These four loops wire real checkers into the agent cycle so failures come back as concrete inputs instead of vibes.",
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
    '## How agents cheat verifiers',
    '',
    '| Shortcut | What the agent does | How to catch it |',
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
    `17 tools ranked from types to theorem proving. Don't install five at once—pick one matching your language and the bug class that actually burned you last quarter. JSON catalog: ${SITE_ORIGIN}/tools.json`,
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
  const lines: string[] = [
    '# Verification recipes',
    '',
    `Six runnable guides you can copy into a repo or hand straight to a coding agent. JSON index: ${SITE_ORIGIN}/recipes.json`,
    '',
    "Start with Hypothesis/fast-check or Go/Rust fuzzing unless you already know you have a concurrency race or unsafe arithmetic bug.",
    '',
  ];

  for (const r of VERIFICATION_RECIPES) {
    lines.push(
      `## [${r.shortTitle}](${SITE_ORIGIN}/recipes/${r.slug}/)`,
      '',
      r.rung <= 3
        ? `${r.summary} ${r.whenToUse}`
        : `${r.summary} (${r.languages.join(', ')}, ~${r.timeToFirstCheck})`,
      '',
      `Markdown: ${SITE_ORIGIN}/recipes/${r.slug}.md · Verify: \`${r.verifyCommand}\``,
      ''
    );
  }

  return lines.join('\n');
}

function buildCaseStudiesMarkdown(): string {
  const lines: string[] = [
    '# Case studies',
    '',
    "Real bugs caught across the ladder—from DynamoDB's 35-step TLA+ trace and s2n-quic's 20-second Kani catch to CompCert and AWS Cedar.",
    '',
  ];

  for (const s of CASE_STUDIES) {
    lines.push(
      `## ${s.name} (${s.tool})`,
      '',
      ...s.paragraphs.flatMap((p) => [p, '']),
      `Takeaway: ${s.lesson} (${s.link})`,
      ''
    );
  }

  return lines.join('\n');
}

function buildResourcesMarkdown(): string {
  const lines: string[] = [
    '# Verification resources',
    '',
    "Links worth reading—grouped by rung, with notes on why each one earns its spot.",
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
    "Most writing about formal verification jumps straight to microkernels and Lean 4. That's cool work, and it also convinces everyday engineers the field isn't for them.",
    '',
    "This site focuses on the practical middle: types, property tests, fuzzers, and 60-line state-machine specs that actually pay off when coding agents are cranking out half your pull requests. Kani, Dafny, and Lean 4 are here too—just framed around when they're worth the pain.",
    '',
    "Every page pulls from one typed data source. Humans get static HTML; coding agents get `/llms.txt`, `/llms-full.txt`, `/site.json`, `/tools.json`, `/recipes.json`, `.md` mirrors, and `Accept: text/markdown` negotiation.",
    '',
    "No vendor sponsorships. If a tool has rough edges (TLA+'s syntax, nightly Rust for `cargo-fuzz`, Kani's unwind tuning), we say so.",
    '',
  ].join('\n');
}

export const CORE_PAGES_MD: Record<string, MarkdownPageDoc> = {
  index: {
    slug: 'index',
    title: 'Verified Software — Practical verification for AI-written code',
    description: 'Practical guide to software verification when coding agents write half the PR: property testing, fuzzing, TLA+/Quint, Kani, Dafny, and Lean 4.',
    url: `${SITE_ORIGIN}/`,
    markdownUrl: `${SITE_ORIGIN}/index.md`,
    body: buildHomeMarkdown(),
  },
  'verification-ladder': {
    slug: 'verification-ladder',
    title: 'The 6-Rung Verification Ladder',
    description: 'Real bugs caught at every rung, honest tool caveats, and language picks for TypeScript, Python, Rust, Go, and C/C++.',
    url: `${SITE_ORIGIN}/learn/verification-ladder/`,
    markdownUrl: `${SITE_ORIGIN}/learn/verification-ladder.md`,
    body: buildLadderMarkdown(),
  },
  'what-is-verified-software': {
    slug: 'what-is-verified-software',
    title: 'What is verified software?',
    description: 'How verification differs from example unit tests, why AI changes the economics, and a plain-spoken glossary.',
    url: `${SITE_ORIGIN}/learn/what-is-verified-software/`,
    markdownUrl: `${SITE_ORIGIN}/learn/what-is-verified-software.md`,
    body: buildWhatIsMarkdown(),
  },
  workflows: {
    slug: 'workflows',
    title: 'AI coding + verification workflows',
    description: 'Locking specs, piping counterexamples back into agent loops, differential oracles, and catching reward hacking.',
    url: `${SITE_ORIGIN}/workflows/`,
    markdownUrl: `${SITE_ORIGIN}/workflows.md`,
    body: buildWorkflowsMarkdown(),
  },
  tools: {
    slug: 'tools',
    title: 'Software verification tool matrix',
    description: '17 tools across 6 rungs with install commands, verify commands, and honest notes on when to skip them.',
    url: `${SITE_ORIGIN}/tools/`,
    markdownUrl: `${SITE_ORIGIN}/tools.md`,
    body: buildToolsMarkdown(),
  },
  recipes: {
    slug: 'recipes',
    title: 'Verification recipes',
    description: 'Six runnable guides for Hypothesis, fast-check, cargo-fuzz, go test -fuzz, Quint/TLA+, Kani, Dafny, and Lean 4.',
    url: `${SITE_ORIGIN}/recipes/`,
    markdownUrl: `${SITE_ORIGIN}/recipes.md`,
    body: buildRecipesIndexMarkdown(),
  },
  'case-studies': {
    slug: 'case-studies',
    title: 'Case studies',
    description: 'Real production bugs caught by DynamoDB TLA+, s2n-quic Kani, TigerBeetle DST, AWS Cedar, CompCert, seL4, SymCrypt, and Veil.',
    url: `${SITE_ORIGIN}/case-studies/`,
    markdownUrl: `${SITE_ORIGIN}/case-studies.md`,
    body: buildCaseStudiesMarkdown(),
  },
  resources: {
    slug: 'resources',
    title: 'Verification resources',
    description: 'Books, papers, and tools across property testing, fuzzing, TLA+/Quint, Kani, Dafny, and Lean 4.',
    url: `${SITE_ORIGIN}/resources/`,
    markdownUrl: `${SITE_ORIGIN}/resources.md`,
    body: buildResourcesMarkdown(),
  },
  about: {
    slug: 'about',
    title: 'About verifiedsoftware.dev',
    description: 'An independent handbook on practical software verification, with honest tool caveats and agent-readable endpoints.',
    url: `${SITE_ORIGIN}/about/`,
    markdownUrl: `${SITE_ORIGIN}/about.md`,
    body: buildAboutMarkdown(),
  },
};
