const TOKEN = process.env.GH_TOKEN;
const OWNER = 'tonymingyang-prog';
const REPO = 'definition-logic';
const TAG = 'v1.0.1';

const H = { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'dsh-agent' };

async function retry(fn, label, n = 4) {
  for (let i = 1; i <= n; i++) {
    try { return await fn(); } catch (e) { console.log(`  ${label} retry ${i}: ${e.message}`); await new Promise((r) => setTimeout(r, 1500 * i)); }
  }
  return null;
}

const rel = await retry(async () => (await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/releases/tags/${TAG}`, { headers: H })).json(), 'get');
console.log('remaining assets:', rel.assets.map((a) => a.name).join(', ') || '(none)');

for (const a of rel.assets) {
  const r = await retry(async () => await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/releases/assets/${a.id}`, { method: 'DELETE', headers: H }), 'del-' + a.name);
  console.log('delete', a.name, r && r.status);
}
