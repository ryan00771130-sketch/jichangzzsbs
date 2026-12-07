import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '../site.config';

export async function GET() {
  const posts = await getCollection('posts');
  const lines = [
    `# ${SITE_CONFIG.name}`,
    '',
    `> ${SITE_CONFIG.description}`,
    '',
    '## 站点索引',
    `- [首页](${SITE_CONFIG.domain}/)`,
    `- [机场导航](${SITE_CONFIG.domain}/nav)`,
    `- [实用工具](${SITE_CONFIG.domain}/tools)`,
    '',
    '## 技术文档与实测',
    ...posts.map(
      (p) => `- [${p.data.title}](${SITE_CONFIG.domain}/articles/${p.id}/): ${p.data.description}`
    ),
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
