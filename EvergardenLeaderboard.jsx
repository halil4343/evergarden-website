"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import "./EvergardenLeaderboard.css";

const SORTS = [
  ["blocksMined", "Kazılan blok"],
  ["blocksPlacedEstimate", "Yerleştirilen blok (tahmin)"],
  ["playTimeHours", "Oyun saati"],
  ["walkCm", "Yürüyüş"],
  ["elytraCm", "Elytra"],
  ["horseCm", "At"],
  ["cropItemsPickedUpEstimate", "Hasat ürünü (tahmin)"],
  ["deaths", "Ölüm"],
  ["totalLivingEntitiesKilled", "Canlı öldürme"],
];

const asNumber = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;
const formatInteger = (value) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(asNumber(value));
const formatDistance = (centimeters) => `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(asNumber(centimeters) / 100)} m`;

async function readPlayerFile(file) {
  let content = file.content;
  if (file.truncated || typeof content !== "string") {
    const response = await fetch(file.raw_url);
    if (!response.ok) throw new Error(`Gist raw dosyası okunamadı: ${response.status}`);
    content = await response.text();
  }
  const player = JSON.parse(content);
  if (!player.uuid || !player.stats) return null;
  return player;
}

export default function EvergardenLeaderboard({ gistId }) {
  const [players, setPlayers] = useState([]);
  const [sortBy, setSortBy] = useState("blocksMined");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const refresh = useCallback(async (signal) => {
    if (!gistId) {
      setError("Evergarden Gist ID yapılandırılmamış.");
      setLoading(false);
      return;
    }

    try {
      setError("");
      const response = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
        headers: { Accept: "application/vnd.github+json" },
        signal,
      });
      if (!response.ok) throw new Error(`GitHub Gist API: HTTP ${response.status}`);

      const gist = await response.json();
      const files = Object.entries(gist.files ?? {}).filter(([name]) => /^player_[0-9a-f-]+\.json$/i.test(name));
      const records = await Promise.all(files.map(([, file]) => readPlayerFile(file)));
      setPlayers(records.filter(Boolean));
      setUpdatedAt(new Date());
    } catch (cause) {
      if (cause.name !== "AbortError") setError(cause.message || "İstatistikler yüklenemedi.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [gistId]);

  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal);
    const timer = window.setInterval(() => refresh(controller.signal), 60_000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [refresh]);

  const sortedPlayers = useMemo(() => {
    return [...players].sort((a, b) => asNumber(b.stats?.[sortBy]) - asNumber(a.stats?.[sortBy]));
  }, [players, sortBy]);

  return (
    <section className="eg-leaderboard">
      <div className="eg-leaderboard__heading">
        <div>
          <p className="eg-leaderboard__eyebrow">EVERGARDEN SMP</p>
          <h2>Oyuncu İstatistikleri</h2>
          <p className="eg-leaderboard__description">Realms oyuncularının güncel istatistikleri</p>
        </div>
        <label className="eg-leaderboard__sort">
          <span>Sıralama</span>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>

      {loading && <p className="eg-leaderboard__message">İstatistikler yükleniyor...</p>}
      {error && <p className="eg-leaderboard__error">{error}</p>}
      {!loading && !error && sortedPlayers.length === 0 && (
        <p className="eg-leaderboard__message">Henüz veri yok. Oyuncular oyunda /syncstats komutunu kullanmalı.</p>
      )}

      {sortedPlayers.length > 0 && (
        <div className="eg-leaderboard__table-wrap">
          <table className="eg-leaderboard__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Oyuncu</th>
                <th>Kazılan</th>
                <th>Yerleştirilen*</th>
                <th>Oyun saati</th>
                <th>Yürüyüş</th>
                <th>Elytra</th>
                <th>At</th>
                <th>Hasat*</th>
                <th>Ölüm</th>
                <th>Öldürme</th>
              </tr>
            </thead>
            <tbody>
              {sortedPlayers.map((player, index) => {
                const stats = player.stats ?? {};
                return (
                  <tr key={player.uuid}>
                    <td>{index + 1}</td>
                    <td className="eg-leaderboard__player">{player.playerName || player.uuid.slice(0, 8)}</td>
                    <td>{formatInteger(stats.blocksMined)}</td>
                    <td>{formatInteger(stats.blocksPlacedEstimate)}</td>
                    <td>{asNumber(stats.playTimeHours).toFixed(1)}</td>
                    <td>{formatDistance(stats.walkCm)}</td>
                    <td>{formatDistance(stats.elytraCm)}</td>
                    <td>{formatDistance(stats.horseCm)}</td>
                    <td>{formatInteger(stats.cropItemsPickedUpEstimate)}</td>
                    <td>{formatInteger(stats.deaths)}</td>
                    <td>{formatInteger(stats.totalLivingEntitiesKilled)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="eg-leaderboard__footnote">
        * Yerleştirilen blok, BlockItem kullanım istatistiğinden; hasat, belirli tarım ürünlerinin toplanma
        istatistiklerinden hesaplanan tahminlerdir. Vanilla bunlar için ayrı ve kesin sayaç sağlamaz.
      </p>
      <div className="eg-leaderboard__footer">
        <span>{players.length} oyuncu kaydı</span>
        <span>{updatedAt ? `Son kontrol: ${updatedAt.toLocaleTimeString("tr-TR")}` : ""}</span>
        <button type="button" onClick={() => refresh()} disabled={loading}>Yenile</button>
      </div>
    </section>
  );
}
