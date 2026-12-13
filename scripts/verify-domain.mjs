// 切域名后的线上验收
const checks = [];
async function check(label, url, expect) {
  try {
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    const body = res.status === 200 ? await res.text() : '';
    let extra = '';
    if (expect.redirect) extra = res.headers.get('location') || '';
    if (expect.canonical) extra = (body.match(/rel="canonical" href="([^"]+)/) || [])[1] || 'no-canonical';
    if (expect.rss) extra = (body.match(/<link>([^<]+)<\/link>/) || [])[1] || 'no-link';
    checks.push({ label, status: res.status, extra });
  } catch (e) {
    checks.push({ label, status: 'ERR', extra: e.message });
  }
}

const base = 'https://dashengai.net';
await check('新域名首页', base + '/', { status: 200, canonical: true });
await check('文章页', base + '/posts/wechat-2026-12-01-be2c4f/', { status: 200 });
await check('归档页', base + '/archive/', { status: 200 });
await check('提示词页', base + '/prompts/', { status: 200 });
await check('RSS', base + '/rss.xml', { rss: true });
await check('sitemap', base + '/sitemap-0.xml', { status: 200 });
await check('编辑器鉴权', base + '/edit/', { status: 401 });
await check('讨论接口', base + '/api/discuss/threads?limit=1', { status: 200 });
await check('旧域名 301', 'https://dashengai.pages.dev/posts/wechat-2026-12-01-be2c4f/', { redirect: true });
await check('www 301', 'https://www.dashengai.net/', { redirect: true });

for (const c of checks) console.log(String(c.status).padEnd(4), c.label.padEnd(12), c.extra.slice(0, 70));
