import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { VERIFICATION_RECIPES } from '../data/recipes';
import { SITE_ORIGIN } from '../data/pages-md';

function escXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const posts = await getCollection('blog', ({ data }) => !data.draft);

  const blogItems = posts.map((post) => ({
    title: post.data.title,
    link: `${SITE_ORIGIN}/blog/${post.id}/`,
    description: post.data.description,
    pubDate: new Date(post.data.date).toUTCString(),
    guid: `${SITE_ORIGIN}/blog/${post.id}/`,
    sortTime: new Date(post.data.date).getTime(),
  }));

  const recipePubDate = new Date('2026-12-22T00:00:00Z');
  const recipeItems = VERIFICATION_RECIPES.map((r) => ({
    title: `Recipe: ${r.title}`,
    link: `${SITE_ORIGIN}/recipes/${r.slug}/`,
    description: `${r.summary} (${r.rungLabel}; ${r.languages.join(', ')})`,
    pubDate: recipePubDate.toUTCString(),
    guid: `${SITE_ORIGIN}/recipes/${r.slug}/`,
    sortTime: recipePubDate.getTime(),
  }));

  const items = [...blogItems, ...recipeItems].sort((a, b) => b.sortTime - a.sortTime);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Verified Software</title>
    <link>${SITE_ORIGIN}/</link>
    <description>Practical software verification handbook for engineers and AI coding agents.</description>
    <language>en-us</language>
    <atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (item) => `    <item>
      <title>${escXml(item.title)}</title>
      <link>${escXml(item.link)}</link>
      <guid isPermaLink="true">${escXml(item.guid)}</guid>
      <pubDate>${escXml(item.pubDate)}</pubDate>
      <description>${escXml(item.description)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
