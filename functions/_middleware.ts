interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface CfProperties {
  colo?: string;
  country?: string;
}

interface EventContext {
  request: Request & { cf?: CfProperties };
  env: {
    DB?: D1Database;
    ASSETS?: { fetch(req: Request): Promise<Response> };
  };
  next(): Promise<Response>;
  waitUntil(promise: Promise<unknown>): void;
}

type UaKind = 'ai-bot' | 'search-bot' | 'bot' | 'human';
type HitFormat = 'html' | 'markdown' | 'feed' | 'json' | 'text';

const AI_BOT_RULES: Array<[RegExp, string]> = [
  [/OAI-SearchBot/i, 'OAI-SearchBot'],
  [/ChatGPT-User/i, 'ChatGPT-User'],
  [/GPTBot/i, 'GPTBot'],
  [/Claude-SearchBot/i, 'Claude-SearchBot'],
  [/Claude-User/i, 'Claude-User'],
  [/ClaudeBot|Claude-Web|anthropic-ai/i, 'ClaudeBot'],
  [/Perplexity-User/i, 'Perplexity-User'],
  [/PerplexityBot/i, 'PerplexityBot'],
  [/Google-Extended/i, 'Google-Extended'],
  [/GoogleOther/i, 'GoogleOther'],
  [/Applebot-Extended/i, 'Applebot-Extended'],
  [/Meta-ExternalAgent|Meta-ExternalFetcher/i, 'Meta-AI'],
  [/Amazonbot/i, 'Amazonbot'],
  [/Bytespider/i, 'Bytespider'],
  [/MistralAI-User/i, 'MistralAI'],
  [/DeepSeekBot/i, 'DeepSeekBot'],
  [/DuckAssistBot/i, 'DuckAssistBot'],
  [/YouBot/i, 'YouBot'],
  [/cohere-ai/i, 'Cohere'],
  [/CCBot/i, 'CCBot'],
  [/Diffbot/i, 'Diffbot'],
  [/FirecrawlAgent/i, 'Firecrawl'],
  [/xAI-Bot|Grok/i, 'Grok'],
  [/Cursor/i, 'Cursor'],
  [/Codex/i, 'Codex'],
  [/Antigravity|OpenCode|ClaudeCode/i, 'Coding-Agent'],
];

const SEARCH_BOT_RULES: Array<[RegExp, string]> = [
  [/Googlebot/i, 'Googlebot'],
  [/Bingbot/i, 'Bingbot'],
  [/Applebot/i, 'Applebot'],
  [/DuckDuckBot/i, 'DuckDuckBot'],
  [/YandexBot/i, 'YandexBot'],
  [/BraveBot/i, 'BraveBot'],
  [/Kagi/i, 'Kagi'],
];

const GENERIC_BOT_RULES: Array<[RegExp, string]> = [
  [/curl\//i, 'curl'],
  [/wget\//i, 'wget'],
  [/python-httpx|python-requests/i, 'python'],
  [/lighthouse/i, 'lighthouse'],
  [/bot|crawler|spider|slurp|headless|fetch|axios|undici|go-http-client/i, 'bot'],
];

const BINARY_EXT_RE = /\.(css|js|mjs|woff2?|ttf|png|jpe?g|webp|avif|svg|ico|map|wasm)$/i;

const CORE_MD_ROUTES: Record<string, string> = {
  '/': '/index.md',
  '/index.html': '/index.md',
  '/learn/verification-ladder': '/learn/verification-ladder.md',
  '/learn/verification-ladder/': '/learn/verification-ladder.md',
  '/learn/what-is-verified-software': '/learn/what-is-verified-software.md',
  '/learn/what-is-verified-software/': '/learn/what-is-verified-software.md',
  '/workflows': '/workflows.md',
  '/workflows/': '/workflows.md',
  '/tools': '/tools.md',
  '/tools/': '/tools.md',
  '/recipes': '/recipes.md',
  '/recipes/': '/recipes.md',
  '/case-studies': '/case-studies.md',
  '/case-studies/': '/case-studies.md',
  '/resources': '/resources.md',
  '/resources/': '/resources.md',
  '/blog': '/blog.md',
  '/blog/': '/blog.md',
  '/about': '/about.md',
  '/about/': '/about.md',
};

const CONTENT_SIGNAL_HEADER = 'ai-train=yes, ai-input=yes, search=yes';
const BASE_DISCOVERY_LINKS = [
  '</llms.txt>; rel="llms-txt"',
  '</site.json>; rel="describedby"; type="application/json"',
  '</rss.xml>; rel="alternate"; type="application/rss+xml"',
];

function classifyUa(ua: string): { kind: UaKind; name: string } {
  for (const [re, name] of AI_BOT_RULES) {
    if (re.test(ua)) return { kind: 'ai-bot', name };
  }
  for (const [re, name] of SEARCH_BOT_RULES) {
    if (re.test(ua)) return { kind: 'search-bot', name };
  }
  for (const [re, name] of GENERIC_BOT_RULES) {
    if (re.test(ua)) return { kind: 'bot', name };
  }
  return { kind: 'human', name: '' };
}

function resolveMarkdownAssetPath(pathname: string): string | null {
  if (CORE_MD_ROUTES[pathname]) return CORE_MD_ROUTES[pathname];
  const nestedMatch = pathname.match(/^\/(recipes|blog)\/([a-z0-9-]+)\/?$/);
  if (nestedMatch) return `/${nestedMatch[1]}/${nestedMatch[2]}.md`;
  return null;
}

function detectFormat(pathname: string): HitFormat {
  if (pathname.endsWith('.md') || pathname === '/llms.txt' || pathname === '/llms-full.txt') {
    return 'markdown';
  }
  if (pathname.endsWith('.txt')) return 'text';
  if (pathname.endsWith('.xml')) return 'feed';
  if (pathname.endsWith('.json')) return 'json';
  return 'html';
}

function buildLinkHeader(mdPath: string | null): string {
  const links = mdPath
    ? [`<${mdPath}>; rel="alternate"; type="text/markdown"`, ...BASE_DISCOVERY_LINKS]
    : BASE_DISCOVERY_LINKS;
  return links.join(', ');
}

function setMarkdownTokenHeader(headers: Headers, byteLength?: number): void {
  const len = byteLength ?? Number(headers.get('content-length'));
  if (Number.isFinite(len) && len > 0) {
    headers.set('X-Markdown-Tokens', String(Math.ceil(len / 4)));
  }
}

async function withMarkdownBody(
  assetRes: Response,
  headers: Headers,
  isHead: boolean
): Promise<Response> {
  const bytes = new Uint8Array(await assetRes.arrayBuffer());
  headers.set('Content-Length', String(bytes.byteLength));
  setMarkdownTokenHeader(headers, bytes.byteLength);
  return new Response(isHead ? null : bytes, {
    status: 200,
    headers,
  });
}

function appendVaryAccept(headers: Headers): void {
  const vary = headers.get('Vary');
  if (!vary) {
    headers.set('Vary', 'Accept');
  } else if (!/\baccept\b/i.test(vary)) {
    headers.set('Vary', `${vary}, Accept`);
  }
}

function recordPageview(context: EventContext, path: string, format: HitFormat): void {
  // Strictly optional: preview environments have no DB binding and migrations fail open.
  if (!context.env.DB) return;

  const url = new URL(context.request.url);
  const refHeader = context.request.headers.get('referer');
  let referrerHost = '';
  if (refHeader) {
    try {
      const parsedRef = new URL(refHeader);
      if (parsedRef.hostname !== url.hostname) referrerHost = parsedRef.hostname;
    } catch {}
  }

  const ua = context.request.headers.get('user-agent') || '';
  const { kind: uaKind, name: uaName } = classifyUa(ua);
  const country = context.request.cf?.country || '';
  const colo = context.request.cf?.colo || '';

  context.waitUntil(
    context.env.DB.prepare(
      'INSERT INTO pageviews (path, referrer_host, country, colo, ua_kind, ua_name, format, ts) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
      .bind(path, referrerHost, country, colo, uaKind, uaName, format, Date.now())
      .run()
      .catch(() => {})
  );
}

export async function onRequest(context: EventContext): Promise<Response> {
  const url = new URL(context.request.url);

  if (url.hostname === 'www.verifiedsoftware.dev') {
    url.hostname = 'verifiedsoftware.dev';
    return Response.redirect(url.toString(), 301);
  }

  if (context.request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Accept, Content-Type',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  const accept = context.request.headers.get('accept') || '';
  const isGetOrHead = context.request.method === 'GET' || context.request.method === 'HEAD';

  if (isGetOrHead && url.pathname === '/.well-known/llms.txt' && context.env.ASSETS) {
    const llmsUrl = new URL('/llms.txt', url.origin);
    const llmsRes = await context.env.ASSETS.fetch(new Request(llmsUrl.toString()));
    if (llmsRes.ok) {
      const headers = new Headers(llmsRes.headers);
      headers.set('Content-Type', 'text/plain; charset=utf-8');
      headers.set('Access-Control-Allow-Origin', '*');
      headers.set('Server-Timing', 'edge;desc="Cloudflare"');
      headers.set('X-Content-Signal', CONTENT_SIGNAL_HEADER);
      if (context.request.method === 'GET') {
        recordPageview(context, url.pathname, 'markdown');
      }
      return withMarkdownBody(llmsRes, headers, context.request.method === 'HEAD');
    }
  }

  const mdAssetPath = resolveMarkdownAssetPath(url.pathname);

  if (isGetOrHead && accept.includes('text/markdown') && mdAssetPath && context.env.ASSETS) {
    const mdUrl = new URL(mdAssetPath, url.origin);
    const mdRes = await context.env.ASSETS.fetch(new Request(mdUrl.toString()));
    if (mdRes.ok) {
      const headers = new Headers(mdRes.headers);
      headers.set('Content-Type', 'text/markdown; charset=utf-8');
      headers.set('Vary', 'Accept');
      headers.set('Access-Control-Allow-Origin', '*');
      headers.set('Server-Timing', 'edge;desc="Cloudflare"');
      headers.set('X-Content-Signal', CONTENT_SIGNAL_HEADER);
      headers.set('Link', buildLinkHeader(mdAssetPath));
      if (context.request.method === 'GET') {
        recordPageview(context, url.pathname, 'markdown');
      }
      return withMarkdownBody(mdRes, headers, context.request.method === 'HEAD');
    }
  }

  const response = await context.next();
  const isMarkdownDoc =
    url.pathname.endsWith('.md') ||
    url.pathname === '/llms.txt' ||
    url.pathname === '/llms-full.txt';

  if (isMarkdownDoc && response.status === 200) {
    const headers = new Headers(response.headers);
    headers.set('Server-Timing', 'edge;desc="Cloudflare"');
    headers.set('X-Content-Signal', CONTENT_SIGNAL_HEADER);
    const out = await withMarkdownBody(response, headers, context.request.method === 'HEAD');
    if (context.env.DB && context.request.method === 'GET') {
      recordPageview(context, url.pathname, detectFormat(url.pathname));
    }
    return out;
  }

  const res = new Response(response.body, response);
  res.headers.set('Server-Timing', 'edge;desc="Cloudflare"');
  res.headers.set('X-Content-Signal', CONTENT_SIGNAL_HEADER);

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('text/html')) {
    if (!res.headers.has('Link')) {
      res.headers.set('Link', buildLinkHeader(mdAssetPath));
    }
    if (mdAssetPath) {
      appendVaryAccept(res.headers);
    }
  }

  if (
    context.env.DB &&
    context.request.method === 'GET' &&
    res.status === 200 &&
    !url.pathname.startsWith('/api/') &&
    !url.pathname.startsWith('/_astro/') &&
    !BINARY_EXT_RE.test(url.pathname)
  ) {
    recordPageview(context, url.pathname, detectFormat(url.pathname));
  }

  return res;
}
