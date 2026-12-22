import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { VERIFICATION_LADDER, LANGUAGE_DECISION_MATRIX } from '../data/ladder';
import { VERIFICATION_TOOLS } from '../data/tools';
import { AI_WORKFLOWS, ANTI_CHEAT_CHECKLIST } from '../data/workflows';
import { VERIFICATION_RECIPES } from '../data/recipes';
import { CASE_STUDIES } from '../data/caseStudies';
import { VERIFICATION_FAQS, VERIFICATION_GLOSSARY } from '../data/glossary';
import { CORE_PAGES_MD, SITE_ORIGIN } from '../data/pages-md';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );

  const manifest = {
    schemaVersion: '1.0',
    generatedAt: new Date().toISOString(),
    site: {
      name: 'Verified Software',
      url: SITE_ORIGIN,
      description:
        'Practical software verification handbook for engineers and AI coding agents, spanning types, property-based testing, fuzzing, model checking, SMT/bounded proofs, and Lean 4.',
      language: 'en',
    },
    contentSignals: {
      aiTrain: 'yes',
      aiInput: 'yes',
      search: 'yes',
      markdownNegotiation: 'Send Accept: text/markdown on core routes, /recipes/*, and /blog/*',
    },
    feeds: {
      llmsTxt: `${SITE_ORIGIN}/llms.txt`,
      llmsFullTxt: `${SITE_ORIGIN}/llms-full.txt`,
      siteManifest: `${SITE_ORIGIN}/site.json`,
      toolsJson: `${SITE_ORIGIN}/tools.json`,
      recipesJson: `${SITE_ORIGIN}/recipes.json`,
      agentCard: `${SITE_ORIGIN}/.well-known/agent-card.json`,
      rss: `${SITE_ORIGIN}/rss.xml`,
      sitemap: `${SITE_ORIGIN}/sitemap-index.xml`,
    },
    corePages: Object.values(CORE_PAGES_MD).map((p) => ({
      slug: p.slug,
      title: p.title,
      description: p.description,
      url: p.url,
      markdownUrl: p.markdownUrl,
    })),
    ladder: VERIFICATION_LADDER,
    languageDecisionMatrix: LANGUAGE_DECISION_MATRIX,
    workflows: AI_WORKFLOWS,
    antiCheatChecklist: ANTI_CHEAT_CHECKLIST,
    recipes: VERIFICATION_RECIPES.map((r) => ({
      ...r,
      url: `${SITE_ORIGIN}/recipes/${r.slug}/`,
      markdownUrl: `${SITE_ORIGIN}/recipes/${r.slug}.md`,
    })),
    tools: VERIFICATION_TOOLS,
    caseStudies: CASE_STUDIES,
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

  return new Response(JSON.stringify(manifest, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
