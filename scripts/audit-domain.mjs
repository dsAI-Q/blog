import tls from 'node:tls';

const out = [];
const log = (...a) => out.push(a.join(' '));

async function doh(name, type) {
  const r = await fetch(`https://dns.alidns.com/resolve?name=${name}&type=${type}`);
  const j = await r.json();
  return { status: j.Status, answers: (j.Answer || []).map((a) => `${a.data} (ttl ${a.TTL})`) };
}

async function get(url, opts = {}) {
  const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000), ...opts });
  const body = await res.text();
  return { status: res.status, location: res.headers.get('location'), body, headers: res.headers };
}

log('== DNS ==');
for (const t of ['NS', 'A', 'AAAA', 'CAA', 'MX']) {
  const r = await doh('dashengai.net', t);
  log(t.padEnd(4), 'status=' + r.status, r.answers.slice(0, 4).join(' | ') || 'none');
}
const www = await doh('www.dashengai.net', 'A');
log('www  A   ', www.answers.slice(0, 2).join(' | ') || 'none');

log('\n== 证书 ==');
const cert = await new Promise((resolve) => {
  const s = tls.connect({ host: 'dashengai.net', servername: 'dashengai.net', port: 443, timeout: 10000 }, () => {
    const c = s.getPeerCertificate();
    resolve({ subject: c.subject?.CN, alt: c.subjectaltname, issuer: c.issuer?.O || c.issuer?.CN, validTo: c.valid_to, proto: s.getProtocol() });
    s.end();
  });
  s.on('error', (e) => resolve({ error: e.message }));
  s.on('timeout', () => { s.destroy(); resolve({ error: 'timeout' }); });
});
log(JSON.stringify(cert));

log('\n== 页面 ==');
for (const p of ['/', '/posts/wechat-2026-12-01-be2c4f/', '/archive/', '/prompts/', '/discuss/', '/vip/', '/rss.xml', '/sitemap-0.xml', '/robots.txt', '/this-page-does-not-exist/']) {
  try {
    const r = await get('https://dashengai.net' + p);
    const title = (r.body.match(/<title>([^<]*)/) || [])[1] || '';
    const canon = (r.body.match(/rel="canonical" href="([^"]+)/) || [])[1] || '';
    log(String(r.status).padEnd(4), p.padEnd(32), title.slice(0, 18), canon ? 'canon=' + canon : '');
  } catch (e) {
    log('ERR ', p, e.message);
  }
}

log('\n== 跳转 ==');
for (const u of ['http://dashengai.net/', 'http://www.dashengai.net/', 'https://www.dashengai.net/', 'https://dashengai.pages.dev/', 'https://dashengai.pages.dev/posts/wechat-2026-12-01-be2c4f/']) {
  try {
    const r = await get(u);
    log(String(r.status).padEnd(4), u.padEnd(52), '->', r.location || '(无)');
  } catch (e) {
    log('ERR ', u, e.message);
  }
}

log('\n== 接口 ==');
for (const p of ['/edit/', '/api/discuss/threads?limit=1', '/api/views?path=/posts/wechat-2026-12-01-be2c4f/']) {
  try {
    const r = await get('https://dashengai.net' + p);
    log(String(r.status).padEnd(4), p, r.body.slice(0, 80));
  } catch (e) {
    log('ERR ', p, e.message);
  }
}

console.log(out.join('\n'));
