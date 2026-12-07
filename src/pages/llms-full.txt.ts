import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '../site.config';

export async function GET() {
  const posts = await getCollection('posts');
  const blocks = posts.map(
    (p) =>
      `# ${p.data.title}\nURL: ${SITE_CONFIG.domain}/articles/${p.id}/\nCategory: ${p.data.category}\nDescription: ${p.data.description}\n\n${p.body}`
  );
  return new Response(blocks.join('\n\n---\n\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
