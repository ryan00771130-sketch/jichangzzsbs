import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PARENT = path.dirname(ROOT);
const CURRENT_NAME = path.basename(ROOT);

const siblingDirs = fs
  .readdirSync(PARENT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== CURRENT_NAME && !d.name.startsWith('.'))
  .map((d) => path.join(PARENT, d.name));

function tokenize(text) {
  const clean = text
    .replace(/^---[\s\S]*?---/, '')
    .replace(/[#*`>\-\[\]()!|/]/g, ' ')
    .replace(/\s+/g, '')
    .toLowerCase();
  const grams = new Set();
  for (let i = 0; i < clean.length - 2; i++) {
    grams.add(clean.slice(i, i + 3));
  }
  return grams;
}

function jaccard(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 0;
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function loadPosts(siteDir) {
  const postsDir = path.join(siteDir, 'src', 'content', 'posts');
  if (!fs.existsSync(postsDir)) return [];
  return fs
    .readdirSync(postsDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({
      name: f,
      tokens: tokenize(fs.readFileSync(path.join(postsDir, f), 'utf-8')),
    }));
}

const myPosts = loadPosts(ROOT);
let failed = false;

for (const sibDir of siblingDirs) {
  const sibPosts = loadPosts(sibDir);
  if (sibPosts.length === 0) continue;

  const sibName = path.basename(sibDir);
  const pairs = [];
  const myAll = new Set();
  const sibAll = new Set();

  for (const p of myPosts) {
    for (const t of p.tokens) myAll.add(t);
  }
  for (const p of sibPosts) {
    for (const t of p.tokens) sibAll.add(t);
  }

  for (const a of myPosts) {
    for (const b of sibPosts) {
      const sim = jaccard(a.tokens, b.tokens);
      pairs.push({ a: a.name, b: b.name, sim });
      if (sim > 0.20) {
        console.error(
          `\x1b[31m[SEO-GATE 文章级拦截] ${a.name} <-> ${sibName}/${b.name} Jaccard 相似度 ${(sim * 100).toFixed(2)}% > 20%\x1b[0m`
        );
        failed = true;
      }
    }
  }

  const siteSim = jaccard(myAll, sibAll);
  if (siteSim > 0.20) {
    console.error(
      `\x1b[31m[SEO-GATE 站级拦截] 本站 <-> ${sibName} 整体重合度 ${(siteSim * 100).toFixed(2)}% > 20%\x1b[0m`
    );
    pairs.sort((x, y) => y.sim - x.sim);
    console.error('最相似文章对：');
    for (const top of pairs.slice(0, 3)) {
      console.error(`  - ${top.a} <-> ${top.b}: ${(top.sim * 100).toFixed(2)}%`);
    }
    failed = true;
  } else {
    console.log(
      `[seo-gate] 对比 ${sibName}: 站级重合度 ${(siteSim * 100).toFixed(2)}% (<= 20% 通过)`
    );
  }
}

if (failed) {
  process.exit(1);
}
