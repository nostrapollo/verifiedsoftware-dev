import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { VERIFICATION_LADDER } from '../data/ladder';
import { VERIFICATION_RECIPES } from '../data/recipes';
import { SITE_ORIGIN } from '../data/pages-md';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );

  const lines: string[] = [
    '# Verified Software (verifiedsoftware.dev)',
    '',
    '> Practical software verification handbook for engineers and AI coding agents. Covers the 6-rung Verification Ladder from static types and property-based testing to fuzzing, TLA+/Quint, Kani, Dafny, and Lean 4. Every guide, recipe, and post serves raw Markdown at its `.md` URL and via `Accept: text/markdown` content negotiation.',
    '',
    '## Quickstart for Coding Agents',
    '',
    '- Negotiate Markdown directly: `curl -H "Accept: text/markdown" https://verifiedsoftware.dev/recipes/property-testing-ai-code`',
    `- Query tool catalog JSON: [tools.json](${SITE_ORIGIN}/tools.json)`,
    `- Query runnable recipes JSON: [recipes.json](${SITE_ORIGIN}/recipes.json)`,
    `- Query full site manifest: [site.json](${SITE_ORIGIN}/site.json)`,
    `- Fetch full Markdown corpus: [llms-full.txt](${SITE_ORIGIN}/llms-full.txt)`,
    '',
    '## Core Guides',
    '',
    `- [Home](${SITE_ORIGIN}/) ([.md](${SITE_ORIGIN}/index.md)): Overview, 6-rung ladder, workflows, recipes, and FAQ`,
    `- [The 6-Rung Verification Ladder](${SITE_ORIGIN}/learn/verification-ladder/) ([.md](${SITE_ORIGIN}/learn/verification-ladder.md)): Practical ladder + language-by-rung decision matrix (TS, Python, Rust, Go, C/C++)`,
    `- [What is Verified Software?](${SITE_ORIGIN}/learn/what-is-verified-software/) ([.md](${SITE_ORIGIN}/learn/what-is-verified-software.md)): Primer, testing vs verification, and core glossary`,
    `- [AI Coding + Verification Workflows](${SITE_ORIGIN}/workflows/) ([.md](${SITE_ORIGIN}/workflows.md)): Spec-first prompting, verifier-in-the-loop iteration, differential oracles, and anti-reward-hacking checklist`,
    `- [Tool Matrix](${SITE_ORIGIN}/tools/) ([.md](${SITE_ORIGIN}/tools.md)): 17 verification tools with install/verify commands and AI-agent fit`,
    `- [Case Studies](${SITE_ORIGIN}/case-studies/) ([.md](${SITE_ORIGIN}/case-studies.md)): FoundationDB/TigerBeetle, AWS Cedar, Firecracker/Kani, seL4, CompCert, SymCrypt, Veil`,
    `- [Resources](${SITE_ORIGIN}/resources/) ([.md](${SITE_ORIGIN}/resources.md)): Curated docs, books, courses, papers, and communities`,
    `- [About](${SITE_ORIGIN}/about/) ([.md](${SITE_ORIGIN}/about.md)): Editorial mission and machine-readable architecture`,
    '',
    '## Verification Ladder Summary',
    '',
    ...VERIFICATION_LADDER.map(
      (r) => `- Rung ${r.rung} (${r.shortName}): ${r.guarantee}`
    ),
    '',
    '## Runnable Verification Recipes',
    '',
    ...VERIFICATION_RECIPES.map(
      (r) =>
        `- [${r.shortTitle}](${SITE_ORIGIN}/recipes/${r.slug}/) ([.md](${SITE_ORIGIN}/recipes/${r.slug}.md)): ${r.summary} (${r.rungLabel}; ${r.languages.join(', ')}; verify: \`${r.verifyCommand}\`)`
    ),
    '',
  ];

  if (posts.length > 0) {
    lines.push('## Blog', '');
    for (const post of posts) {
      lines.push(
        `- [${post.data.title}](${SITE_ORIGIN}/blog/${post.id}/) ([.md](${SITE_ORIGIN}/blog/${post.id}.md)): ${post.data.description}`
      );
    }
    lines.push('');
  }

  lines.push(
    '## Machine-Readable Discovery & Feeds',
    '',
    `- [Full Corpus](${SITE_ORIGIN}/llms-full.txt): All core guides, tool matrix, workflows, recipes, and blog posts concatenated`,
    `- [Site Manifest JSON](${SITE_ORIGIN}/site.json): Structured taxonomy of ladder, tools, recipes, workflows, case studies, FAQs, and posts`,
    `- [Tools JSON](${SITE_ORIGIN}/tools.json): Structured verification tool catalog + language matrix`,
    `- [Recipes JSON](${SITE_ORIGIN}/recipes.json): Structured verification recipes with agent prompt templates and anti-cheat checks`,
    `- [Agent Card](${SITE_ORIGIN}/.well-known/agent-card.json): Capabilities and content signal policy`,
    `- [RSS Feed](${SITE_ORIGIN}/rss.xml): Blog posts and recipes RSS 2.0`,
    `- [Sitemap](${SITE_ORIGIN}/sitemap-index.xml): XML sitemap index`,
    ''
  );

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
