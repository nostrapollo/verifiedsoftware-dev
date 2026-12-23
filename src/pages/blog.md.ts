import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_ORIGIN } from '../data/pages-md';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );

  const lines: string[] = [
    '# Verified Software Blog',
    '',
    'Essays on practical software verification, AI coding loops, and the economics of machine-checked proofs.',
    '',
    `- Canonical URL: ${SITE_ORIGIN}/blog/`,
    `- RSS Feed: ${SITE_ORIGIN}/rss.xml`,
    `- Index: ${SITE_ORIGIN}/llms.txt`,
    '',
    '## Posts',
    '',
  ];

  for (const post of posts) {
    const isoDate = new Date(post.data.date).toISOString().slice(0, 10);
    lines.push(
      `### ${post.data.title}`,
      '',
      `${post.data.description}`,
      '',
      `- Date: ${isoDate}`,
      `- Author: ${post.data.author}`,
      `- Tags: ${post.data.tags.join(', ')}`,
      `- HTML: ${SITE_ORIGIN}/blog/${post.id}/`,
      `- Markdown: ${SITE_ORIGIN}/blog/${post.id}.md`,
      ''
    );
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
