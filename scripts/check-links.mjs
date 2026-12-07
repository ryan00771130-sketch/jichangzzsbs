import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, 'src', 'content', 'posts');
const PUBLIC_DIR = path.join(ROOT, 'public');
const VALID_CATEGORIES = new Set(['review', 'jiaocheng', 'guide']);
const STATIC_ROUTES = new Set(['/', '/nav', '/tools', '/reviews', '/compare', '/clients', '/search']);

const files = fs.existsSync(POSTS_DIR)
  ? fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'))
  : [];

const validSlugs = new Set(files.map((f) => f.replace(/\.md$/, '')));
let errors = 0;

for (const file of files) {
  const fullPath = path.join(POSTS_DIR, file);
  const content = fs.readFileSync(fullPath, 'utf-8');

  // Check category
  const catMatch = content.match(/^category:\s*['"]?([a-zA-Z0-9_-]+)['"]?/m);
  if (!catMatch || !VALID_CATEGORIES.has(catMatch[1])) {
    console.error(`[ERROR] ${file}: 非法或缺失 category (${catMatch ? catMatch[1] : 'none'})`);
    errors++;
  }

  // Check internal markdown links [text](/path)
  const linkRegex = /\[[^\]]*\]\((\/[^)#\s]+)(?:#[^)\s]*)?\)/g;
  let match;
  while ((match = linkRegex.exec(content)) !== null) {
    const target = match[1].replace(/\/$/, '') || '/';
    if (STATIC_ROUTES.has(target)) continue;
    if (target.startsWith('/go/p-')) continue;
    if (target.startsWith('/category/')) {
      const cat = target.replace('/category/', '');
      if (VALID_CATEGORIES.has(cat)) continue;
    }
    if (target.startsWith('/articles/')) {
      const slug = target.replace('/articles/', '');
      if (validSlugs.has(slug)) continue;
    }
    console.error(`[ERROR] ${file}: 发现死链 -> ${match[1]}`);
    errors++;
  }

  // Check local images ![alt](/path)
  const imgRegex = /!\[[^\]]*\]\((\/[^)\s]+)\)/g;
  while ((match = imgRegex.exec(content)) !== null) {
    const imgPath = path.join(PUBLIC_DIR, match[1]);
    if (!fs.existsSync(imgPath)) {
      console.error(`[ERROR] ${file}: 图片资源不存在 -> ${match[1]}`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`\n[docs:check-links] 校验失败，共发现 ${errors} 个问题。`);
  process.exit(1);
}

console.log(`[docs:check-links] 校验通过：${files.length} 篇文章，0 死链，分类与资源完整。`);
