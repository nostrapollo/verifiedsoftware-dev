import type { APIRoute } from 'astro';
import { VERIFICATION_RECIPES } from '../data/recipes';
import { SITE_ORIGIN } from '../data/pages-md';

export const GET: APIRoute = async () => {
  const payload = {
    schemaVersion: '1.1',
    source: `${SITE_ORIGIN}/recipes/`,
    markdownUrl: `${SITE_ORIGIN}/recipes.md`,
    generatedAt: new Date().toISOString(),
    count: VERIFICATION_RECIPES.length,
    recipes: VERIFICATION_RECIPES.map((r) => ({
      slug: r.slug,
      title: r.title,
      shortTitle: r.shortTitle,
      tier: r.tier,
      summary: r.summary,
      rung: r.rung,
      rungLabel: r.rungLabel,
      languages: r.languages,
      timeToFirstCheck: r.timeToFirstCheck,
      url: `${SITE_ORIGIN}/recipes/${r.slug}/`,
      markdownUrl: `${SITE_ORIGIN}/recipes/${r.slug}.md`,
      prerequisites: r.prerequisites,
      installCommands: r.installCommands,
      verifyCommand: r.verifyCommand,
      verifyCommands: r.verifyCommands,
      whenToUse: r.whenToUse,
      codeExamples: r.codeExamples,
      agentPromptTemplate: r.agentPromptTemplate,
      antiCheatChecks: r.antiCheatChecks,
    })),
  };

  return new Response(JSON.stringify(payload, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
