import type { APIRoute } from 'astro';
import { VERIFICATION_TOOLS } from '../data/tools';
import { LANGUAGE_DECISION_MATRIX } from '../data/ladder';
import { SITE_ORIGIN } from '../data/pages-md';

export const GET: APIRoute = async () => {
  const payload = {
    schemaVersion: '1.0',
    source: `${SITE_ORIGIN}/tools/`,
    markdownUrl: `${SITE_ORIGIN}/tools.md`,
    generatedAt: new Date().toISOString(),
    count: VERIFICATION_TOOLS.length,
    tools: VERIFICATION_TOOLS,
    languageDecisionMatrix: LANGUAGE_DECISION_MATRIX,
  };

  return new Response(JSON.stringify(payload, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
