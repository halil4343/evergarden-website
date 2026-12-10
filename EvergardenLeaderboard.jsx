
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

const asNumber = (value) =>
  Number.isFinite(Number(value)) ? Number(value) : 0;

const formatInteger = (value) =>
  new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 0,
  }).format(asNumber(value));

const formatDistance = (centimeters) =>
  `${new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 1,
  }).format(asNumber(centimeters) / 100)} m`;

export default function EvergardenLeaderboard() {
  const [players, setPlayers] = useState([]);
  const [sortBy, setSortBy] = useState("blocksMined");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const refresh = useCallback(async (signal) => {
    try {
      setError("");

      const response = await fetch("/api/leaderboard", {
        cache: "no-store",
        signal,
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || `API hatası: ${response.status}`);
      }

      const records = (data.players || []).map((player) => ({
        uuid: player.id,
        playerName: player.name,
        updatedAt: player.updatedAt,
        stats: player.stats || {},
      }));

      setPlayers(records);
      setUpdatedAt(new Date());
    } catch (cause) {
      if (cause.name !== "AbortError") {
        setError(cause.message || "İstatistikler yüklenemedi.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    refresh(controller.signal);

    const timer = window.setInterval(
      () => refresh(),
      60_000
    );

    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [refresh]);

  const sortedPlayers = useMemo(() => {
    return [...players].sort(
      (a, b) =>
        asNumber(b.stats?.[sortBy]) -
        asNumber(a.stats?.[sortBy])
    );
  }, [players, sortBy]);

  return (
    <section className="eg-leaderboard">
      <div className="eg-leaderboard__heading">
        <div>
          <p className="eg-leaderboard__eyebrow">
            EVERGARDEN SMP
          </p>
          <h2>Oyuncu İstatistikleri</h2>
          <p className="eg-leaderboard__description">
            Realms oyuncularının güncel istatistikleri
          </p>
        </div>

        <label className="eg-leaderboard__sort">
          <span>Sıralama</span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            {SORTS.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && (
        <p className="eg-leaderboard__message">
          İstatistikler yükleniyor...
        </p>
      )}

      {error && (
        <p className="eg-leaderboard__error">{error}</p>
      )}

      {!loading && !error && sortedPlayers.length === 0 && (
        <p className="eg-leaderboard__message">
          Henüz istatistik gelmedi. Oyuncular /syncstats kullanmalı.
        </p>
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
                const stats = player.stats || {};

                return (
                  <tr key={player.uuid}>
                    <td>{index + 1}</td>
                    <td className="eg-leaderboard__player">
                      {player.playerName || player.uuid}
                    </td>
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
        * Yerleştirilen blok ve hasat değerleri tahminidir.
      </p>

      <div className="eg-leaderboard__footer">
        <span>{players.length} oyuncu kaydı</span>
        <span>
          {updatedAt
            ? `Son kontrol: ${updatedAt.toLocaleTimeString("tr-TR")}`
            : ""}
        </span>
        <button
          type="button"
          onClick={() => refresh()}
          disabled={loading}
        >
          Yenile
        </button>
      </div>
    </section>
  );
}
