import tls from 'node:tls';

async function body(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
  return { status: r.status, text: await r.text(), headers: r.headers };
}

const root = await body('https://dashengai.net/');
console.log('== 安全头 ==');
for (const h of ['strict-transport-security', 'x-content-type-options', 'referrer-policy', 'content-security-policy', 'x-frame-options']) {
  console.log(h.padEnd(30), root.headers.get(h) || '(无)');
}

console.log('\n== robots.txt ==');
const robots = await body('https://dashengai.net/robots.txt');
console.log(robots.text.trim().slice(0, 400));

console.log('\n== sitemap 前 3 条 ==');
const sm = await body('https://dashengai.net/sitemap-0.xml');
console.log([...sm.text.matchAll(/<loc>([^<]+)</g)].slice(0, 3).map((m) => m[1]).join('\n'));
console.log('pages.dev 残留:', (sm.text.match(/pages\.dev/g) || []).length);

console.log('\n== RSS 头 ==');
const rss = await body('https://dashengai.net/rss.xml');
console.log((rss.text.match(/<link>([^<]+)<\/link>/) || [])[1]);
console.log('pages.dev 残留:', (rss.text.match(/pages\.dev/g) || []).length);

console.log('\n== www 证书 ==');
const wwwCert = await new Promise((resolve) => {
  const s = tls.connect({ host: 'www.dashengai.net', servername: 'www.dashengai.net', port: 443, timeout: 10000 }, () => {
    const c = s.getPeerCertificate();
    resolve({ subject: c.subject?.CN, alt: c.subjectaltname, validTo: c.valid_to });
    s.end();
  });
  s.on('error', (e) => resolve({ error: e.message }));
  s.on('timeout', () => { s.destroy(); resolve({ error: 'timeout' }); });
});
console.log(JSON.stringify(wwwCert));

console.log('\n== NS 再看一次（doh.pub）==');
const ns = await fetch('https://doh.pub/dns-query?name=dashengai.net&type=NS', { headers: { accept: 'application/dns-json' } }).then((r) => r.json());
console.log((ns.Answer || []).map((a) => `${a.data} ttl=${a.TTL}`).join(', ') || 'none');
