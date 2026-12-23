import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const distDir = new URL('../dist/', import.meta.url).pathname;
const HOST = 'verifiedsoftware.dev';
const KEY = 'd4e90ddbd70c43628fa24f766570982c';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
}

function collectUrls() {
  const urls = new Set([
    `https://${HOST}/llms.txt`,
    `https://${HOST}/llms-full.txt`,
    `https://${HOST}/site.json`,
    `https://${HOST}/tools.json`,
    `https://${HOST}/recipes.json`,
    `https://${HOST}/AGENTS.md`,
    `https://${HOST}/CLAUDE.md`,
    `https://${HOST}/skills/verify/SKILL.md`,
    `https://${HOST}/blog.md`,
    `https://${HOST}/rss.xml`,
  ]);

  const indexPath = join(distDir, 'sitemap-index.xml');
  if (existsSync(indexPath)) {
    const indexXml = readFileSync(indexPath, 'utf8');
    for (const childUrl of extractLocs(indexXml)) {
      const childFile = childUrl.replace(`https://${HOST}/`, '');
      const childPath = join(distDir, childFile);
      if (existsSync(childPath)) {
        for (const loc of extractLocs(readFileSync(childPath, 'utf8'))) {
          urls.add(loc);
        }
      }
    }
  } else {
    const fallback = join(distDir, 'sitemap-0.xml');
    if (existsSync(fallback)) {
      for (const loc of extractLocs(readFileSync(fallback, 'utf8'))) {
        urls.add(loc);
      }
    }
  }

  return [...urls];
}

const urlList = collectUrls();
if (urlList.length === 0) {
  console.log('IndexNow: no URLs found to submit.');
  process.exit(0);
}

try {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
    signal: AbortSignal.timeout(15000),
  });
  const body = (await res.text()).slice(0, 300);
  if (res.ok) {
    console.log(`IndexNow ping succeeded: HTTP ${res.status} (${urlList.length} URLs submitted).`);
  } else {
    console.warn(`IndexNow ping returned HTTP ${res.status}: ${body}`);
  }
} catch (err) {
  console.warn(`IndexNow ping failed gracefully: ${err instanceof Error ? err.message : String(err)}`);
}
