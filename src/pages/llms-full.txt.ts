import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { CORE_PAGES_MD, renderRecipeMarkdown, SITE_ORIGIN } from '../data/pages-md';
import { VERIFICATION_RECIPES } from '../data/recipes';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );

  const parts: string[] = [
    '# Verified Software — Full Markdown Corpus',
    '',
    `Source: ${SITE_ORIGIN}`,
    `Index: ${SITE_ORIGIN}/llms.txt`,
    `Manifest: ${SITE_ORIGIN}/site.json`,
    'Content-Signal: ai-train=yes, ai-input=yes, search=yes',
    '',
  ];

  for (const page of Object.values(CORE_PAGES_MD)) {
    parts.push(
      '---',
      `# ${page.title}`,
      `URL: ${page.url}`,
      `Markdown: ${page.markdownUrl}`,
      '',
      page.body.trim(),
      ''
    );
  }

  for (const recipe of VERIFICATION_RECIPES) {
    parts.push('---', renderRecipeMarkdown(recipe).trim(), '');
  }

  for (const post of posts) {
    parts.push(
      '---',
      `# ${post.data.title}`,
      `URL: ${SITE_ORIGIN}/blog/${post.id}/`,
      `Markdown: ${SITE_ORIGIN}/blog/${post.id}.md`,
      `Date: ${new Date(post.data.date).toISOString().slice(0, 10)}`,
      `Tags: ${post.data.tags.join(', ')}`,
      '',
      (post.body ?? '').trim(),
      ''
    );
  }

  return new Response(parts.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
