import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE_ORIGIN } from '../../data/pages-md';

export async function getStaticPaths() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { post },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const post = props.post as CollectionEntry<'blog'>;
  const isoDate = new Date(post.data.date).toISOString().slice(0, 10);
  const md = [
    `# ${post.data.title}`,
    '',
    `> ${post.data.description}`,
    '',
    `- **Canonical URL:** ${SITE_ORIGIN}/blog/${post.id}/`,
    `- **Date:** ${isoDate}`,
    `- **Author:** ${post.data.author}`,
    `- **Tags:** ${post.data.tags.join(', ')}`,
    '',
    (post.body ?? '').trim(),
    '',
  ].join('\n');

  return new Response(md, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
