/* Gist okuma/yazma. Düzen: oyuncu başına bir dosya (player_<uuid>.json), stats.json sadece dizin/bilgi dosyası.
   Ortam değişkenleri: GITHUB_TOKEN (zorunlu), GIST_ID (varsayılan aşağıda). */
const API = 'https://api.github.com/gists/';
const gid = () => process.env.GIST_ID || '92b625425f35937b1bc755c14939a2e8';
const hdr = (x = {}) => ({ Accept: 'application/vnd.github+json', 'User-Agent': 'evergarden-smp', 'X-GitHub-Api-Version': '2022-11-28', ...(process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {}), ...x });
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);

/* Gist'teki tüm dosyaları okuyup JSON olarak çözer: {dosyaAdı: veri} */
async function fetchGist() {
  const r = await fetch(API + gid(), { headers: hdr() });
  if (!r.ok) throw new Error('Gist okunamadı (' + r.status + ')');
  const g = await r.json(), out = {};
  for (const [name, f] of Object.entries(g.files || {})) {
    let text = f.content || '';
    if (f.truncated && f.raw_url) text = await (await fetch(f.raw_url, { headers: hdr() })).text();
    try { out[name] = JSON.parse(text) } catch (e) { out[name] = null }
  }
  return out
}

async function writeFiles(map) {
  const files = {}; for (const [n, o] of Object.entries(map)) files[n] = { content: JSON.stringify(o, null, 2) };
  const r = await fetch(API + gid(), { method: 'PATCH', headers: hdr({ 'Content-Type': 'application/json' }), body: JSON.stringify({ files }) });
  if (!r.ok) throw new Error('Gist yazılamadı (' + r.status + ') ' + (await r.text()).slice(0, 160))
}

/* Bir oyuncu kaydı: {id,name,stats}. İsim alanı: playerName / name / username / player */
function norm(p, key) {
  const stats = isObj(p.stats) ? p.stats : Object.fromEntries(Object.entries(p).filter(([k, v]) => typeof v === 'number'));
  const id = String(p.uuid || p.id || key || p.playerName || p.name || p.username || p.player);
  return { id, name: String(p.playerName || p.name || p.username || p.player || key || id), stats }
}

/* Eski tek dosya düzenleri için: dizi, {players:[...]}, {players:{...}}, {isim:{...}} */
function list(d) {
  if (!d) return [];
  if (Array.isArray(d)) return d.filter(isObj).map(p => norm(p));
  const L = d.players || d.data || d.leaderboard;
  if (Array.isArray(L)) return L.filter(isObj).map(p => norm(p));
  const M = isObj(L) ? L : d;
  return Object.entries(M).filter(([k, v]) => isObj(v) && (isObj(v.stats) || Object.values(v).some(x => typeof x === 'number'))).map(([k, v]) => norm(v, k))
}

const isPlayerFile = (n, d) => isObj(d) && (/^player_.+\.json$/i.test(n) || (d.uuid && isObj(d.stats)));

/* Tüm oyuncular: önce player_*.json dosyaları, yoksa eski tek dosya düzeni */
function all(files) {
  const pf = Object.entries(files).filter(([n, d]) => isPlayerFile(n, d));
  if (pf.length) return pf.map(([n, d]) => ({ ...norm(d), file: n, updatedAt: d.updatedAt || null }));
  const j = Object.keys(files).filter(x => /\.json$/i.test(x));
  const f = files['stats.json'] && list(files['stats.json']).length ? files['stats.json'] : j.length === 1 ? files[j[0]] : null;
  return list(f)
}

/* Moddan gelen istek: tek oyuncu belgesi, dizi, {players:[...]} veya {players:{...}} */
function incomingDocs(b) {
  if (Array.isArray(b)) return b.filter(isObj);
  if (!isObj(b)) return [];
  if (Array.isArray(b.players)) return b.players.filter(isObj);
  if (isObj(b.players)) return Object.entries(b.players).filter(([k, v]) => isObj(v)).map(([k, v]) => ({ uuid: k, ...v }));
  if (b.uuid || b.playerName || b.name || b.player || b.username) return [b];
  return []
}

const merge = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b || {})) o[k] = isObj(v) && isObj(o[k]) ? merge(o[k], v) : v; return o };
function flat(o, pre = '', out = {}) { for (const [k, v] of Object.entries(o || {})) { const n = pre ? pre + '.' + k : k; if (typeof v === 'number' && isFinite(v)) out[n] = v; else if (isObj(v)) flat(v, n, out) } return out }

module.exports = { fetchGist, writeFiles, norm, list, all, incomingDocs, merge, flat, isObj, isPlayerFile };