
const LEADERBOARD_API = "/api/leaderboard";

const leaderboardBody = document.getElementById("leaderboard-body");
const leaderboardStatus = document.getElementById("leaderboard-status");

function formatNumber(value) {
    return new Intl.NumberFormat("tr-TR").format(value ?? 0);
}

function formatHours(value) {
    const hours = Number(value ?? 0);
    return `${formatNumber(Math.floor(hours))} saat`;
}

function formatDistance(cm) {
    const km = (Number(cm ?? 0) / 100000).toFixed(1);
    return `${formatNumber(Number(km))} km`;
}

async function loadLeaderboard() {
    try {
        const response = await fetch(LEADERBOARD_API, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(`API hatası: ${response.status}`);
        }

        const data = await response.json();

        if (!data.ok || !Array.isArray(data.players)) {
            throw new Error("API geçersiz veri döndürdü.");
        }

        const players = [...data.players].sort(
            (a, b) =>
                (b.stats?.blocksMined ?? 0) -
                (a.stats?.blocksMined ?? 0)
        );

        if (players.length === 0) {
            leaderboardStatus.textContent =
                "Henüz oyuncu istatistiği bulunmuyor.";
            return;
        }

        leaderboardStatus.hidden = true;

        leaderboardBody.innerHTML = players.map((player, index) => {
            const stats = player.stats ?? {};

            return `
                <tr>
                    <td class="lb-rank">#${index + 1}</td>
                    <td class="lb-player">${escapeHTML(player.name)}</td>
                    <td>${formatNumber(stats.blocksMined)}</td>
                    <td>${formatHours(stats.playTimeHours)}</td>
                    <td>${formatNumber(stats.mobKills)}</td>
                    <td>${formatNumber(stats.playerKills)}</td>
                    <td>${formatNumber(stats.deaths)}</td>
                    <td>${formatDistance(stats.walkCm)}</td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        console.error("[Leaderboard]", error);

        leaderboardStatus.hidden = false;
        leaderboardStatus.textContent =
            "Leaderboard yüklenemedi. Lütfen daha sonra tekrar deneyin.";
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

loadLeaderboard();
