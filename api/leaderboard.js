/* GET /api/leaderboard -> Gist'teki oyuncu dosyalarını okur, site için düzleştirilmiş halde verir.
   Vercel ucunda 60 sn önbelleğe alınır (GitHub istek sınırını yormamak için). */
const G = require('../lib/gist');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const files = await G.fetchGist(), list = G.all(files);
    const players = list.map(p => ({ id: p.id, name: p.name, updatedAt: p.updatedAt, stats: G.flat(p.stats) }));
    const times = players.map(p => p.updatedAt).filter(Boolean).sort();
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).json({ ok: true, updatedAt: times.length ? times[times.length - 1] : null, players });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ ok: false, error: e.message, players: [] });
  }
};
