/* POST /api/stats  -> mod istatistik gönderir; Gist'te oyuncunun kendi dosyası (player_<uuid>.json) güncellenir.
   Gövde: modun Gist'e yazdığı belgeyle aynı: {schemaVersion,uuid,playerName,stats:{...},notes}. Dizi veya {players:[...]} de olur.
   Ortam değişkenleri: GITHUB_TOKEN (zorunlu), STATS_SECRET (isteğe bağlı: varsa "x-api-key" başlığı şart). */
const G = require('../lib/gist');
const safe = s => String(s).replace(/[^\w.-]/g, '_').slice(0, 80);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ok: true, mesaj: 'İstatistikleri POST ile gönder.', tokenVar: !!process.env.GITHUB_TOKEN, sifreli: !!process.env.STATS_SECRET });
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Sadece POST kabul edilir' });

  const sec = process.env.STATS_SECRET;
  if (sec) {
    const k = req.headers['x-api-key'] || (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || (req.query || {}).key;
    if (k !== sec) return res.status(401).json({ ok: false, error: 'Yetkisiz' })
  }
  if (!process.env.GITHUB_TOKEN) return res.status(500).json({ ok: false, error: 'GITHUB_TOKEN tanımlı değil' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch (e) { return res.status(400).json({ ok: false, error: 'Geçersiz JSON' }) } }
  const docs = G.incomingDocs(body);
  if (!docs.length || docs.length > 300) return res.status(400).json({ ok: false, error: 'Oyuncu verisi yok ya da çok fazla' });

  try {
    const files = await G.fetchGist(), now = new Date().toISOString(), changed = {}, names = [];
    for (const doc of docs) {
      const n = G.norm(doc);
      /* Önce uuid dosyası, yoksa aynı oyuncu adına sahip mevcut dosya, yoksa yeni dosya */
      let file = 'player_' + safe(n.id) + '.json';
      if (!files[file]) { const same = Object.entries(files).find(([f, d]) => G.isPlayerFile(f, d) && G.norm(d).name.toLowerCase() === n.name.toLowerCase()); if (same) file = same[0] }
      const old = G.isObj(files[file]) ? files[file] : {}, stats = G.merge(old.stats || {}, n.stats);
      if (old.playerName === n.name && JSON.stringify(old.stats) === JSON.stringify(stats)) continue;
      const out = { schemaVersion: doc.schemaVersion || old.schemaVersion || 1, uuid: doc.uuid || old.uuid || n.id, playerName: n.name, updatedAt: now, stats };
      const notes = doc.notes || old.notes; if (notes) out.notes = notes;
      changed[file] = out; files[file] = out; names.push(n.name)
    }
    if (!names.length) return res.status(200).json({ ok: true, changed: false });
    await G.writeFiles(changed);
    res.status(200).json({ ok: true, changed: true, updated: names });
  } catch (e) { res.status(502).json({ ok: false, error: e.message }) }
};