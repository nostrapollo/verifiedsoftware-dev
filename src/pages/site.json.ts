import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { VERIFICATION_LADDER, LANGUAGE_DECISION_MATRIX } from '../data/ladder';
import { VERIFICATION_TOOLS } from '../data/tools';
import { AI_WORKFLOWS, ANTI_CHEAT_CHECKLIST } from '../data/workflows';
import { VERIFICATION_RECIPES } from '../data/recipes';
import { CASE_STUDIES } from '../data/caseStudies';
import { VERIFICATION_FAQS, VERIFICATION_GLOSSARY } from '../data/glossary';
import { CORE_PAGES_MD, SITE_ORIGIN, SITE_MODIFIED } from '../data/pages-md';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );

  const manifest = {
    schemaVersion: '2.0',
    generatedAt: new Date().toISOString(),
    modifiedAt: SITE_MODIFIED,
    site: {
      name: 'Verified Software',
      url: SITE_ORIGIN,
      description:
        'Practical software verification handbook for TypeScript, Python, Go, and Rust teams and AI coding agents, spanning Zod, Pydantic, property-based testing, fuzzing, Quint/TLA+, Kani, Dafny, and Lean 4.',
      language: 'en',
    },
    contentSignals: {
      aiTrain: 'yes',
      aiInput: 'yes',
      search: 'yes',
      markdownNegotiation: 'Send Accept: text/markdown on core routes, /recipes/*, /blog, and /blog/*',
    },
    feeds: {
      llmsTxt: `${SITE_ORIGIN}/llms.txt`,
      wellKnownLlmsTxt: `${SITE_ORIGIN}/.well-known/llms.txt`,
      llmsFullTxt: `${SITE_ORIGIN}/llms-full.txt`,
      agentsMd: `${SITE_ORIGIN}/AGENTS.md`,
      claudeMd: `${SITE_ORIGIN}/CLAUDE.md`,
      verifySkill: `${SITE_ORIGIN}/skills/verify/SKILL.md`,
      blogMarkdown: `${SITE_ORIGIN}/blog.md`,
      siteManifest: `${SITE_ORIGIN}/site.json`,
      toolsJson: `${SITE_ORIGIN}/tools.json`,
      recipesJson: `${SITE_ORIGIN}/recipes.json`,
      agentCard: `${SITE_ORIGIN}/.well-known/agent-card.json`,
      rss: `${SITE_ORIGIN}/rss.xml`,
      sitemap: `${SITE_ORIGIN}/sitemap-index.xml`,
    },
    corePages: [
      ...Object.values(CORE_PAGES_MD).map((p) => ({
        slug: p.slug,
        title: p.title,
        description: p.description,
        url: p.url,
        markdownUrl: p.markdownUrl,
      })),
      {
        slug: 'blog',
        title: 'Verified Software Blog',
        description: 'Essays on practical software verification, AI coding loops, and the economics of machine-checked proofs.',
        url: `${SITE_ORIGIN}/blog/`,
        markdownUrl: `${SITE_ORIGIN}/blog.md`,
      },
    ],
    ladder: VERIFICATION_LADDER.map((r) => ({
      rung: r.rung,
      id: r.id,
      tier: r.tier,
      name: r.name,
      cost: r.cost,
      url: `${SITE_ORIGIN}/learn/verification-ladder/#${r.id}`,
      recipeUrl: r.recipeSlug ? `${SITE_ORIGIN}/recipes/${r.recipeSlug}/` : null,
    })),
    languageDecisionMatrix: LANGUAGE_DECISION_MATRIX,
    workflows: AI_WORKFLOWS.map((w) => ({
      order: w.order,
      id: w.id,
      title: w.title,
      rungs: w.rungs,
      summary: w.summary,
      url: `${SITE_ORIGIN}/workflows/#${w.id}`,
    })),
    antiCheatChecklist: ANTI_CHEAT_CHECKLIST.map((a) => ({
      cheat: a.cheat,
      howToCatchIt: a.howToCatchIt,
    })),
    recipesCatalog: {
      count: VERIFICATION_RECIPES.length,
      fullCatalogUrl: `${SITE_ORIGIN}/recipes.json`,
      items: VERIFICATION_RECIPES.map((r) => ({
        slug: r.slug,
        title: r.shortTitle,
        tier: r.tier,
        rung: r.rung,
        languages: r.languages,
        verifyCommands: r.verifyCommands,
        url: `${SITE_ORIGIN}/recipes/${r.slug}/`,
        markdownUrl: `${SITE_ORIGIN}/recipes/${r.slug}.md`,
      })),
    },
    toolsCatalog: {
      count: VERIFICATION_TOOLS.length,
      fullCatalogUrl: `${SITE_ORIGIN}/tools.json`,
      items: VERIFICATION_TOOLS.map((t) => ({
        id: t.id,
        name: t.name,
        rung: t.rung,
        category: t.category,
        languages: t.languages,
        aiAgentFit: t.aiAgentFit,
        verifyCmd: t.verifyCmd,
        url: t.url,
        recipeUrl: t.recipeSlug ? `${SITE_ORIGIN}/recipes/${t.recipeSlug}/` : null,
      })),
    },
    caseStudies: CASE_STUDIES.map((c) => ({
      id: c.id,
      name: c.name,
      rungLabel: c.rungLabel,
      tool: c.tool,
      lesson: c.lesson,
      url: `${SITE_ORIGIN}/case-studies/#${c.id}`,
      sourceUrl: c.link,
    })),
    faqs: VERIFICATION_FAQS,
    glossary: VERIFICATION_GLOSSARY,
    blog: posts.map((post) => ({
      slug: post.id,
      title: post.data.title,
      description: post.data.description,
      date: new Date(post.data.date).toISOString().slice(0, 10),
      author: post.data.author,
      tags: post.data.tags,
      url: `${SITE_ORIGIN}/blog/${post.id}/`,
      markdownUrl: `${SITE_ORIGIN}/blog/${post.id}.md`,
    })),
  };

  return new Response(JSON.stringify(manifest) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
