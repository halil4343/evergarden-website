
const API_URL = "/api/leaderboard";

const SORTS = {
    blocksMined: "Kazılan blok",
    blocksPlacedEstimate: "Yerleştirilen blok",
    playTimeHours: "Oyun saati",
    walkCm: "Yürüyüş",
    elytraCm: "Elytra",
    horseCm: "At",
    cropItemsPickedUpEstimate: "Hasat",
    deaths: "Ölüm",
    totalLivingEntitiesKilled: "Öldürme",
};

const number = (value) =>
    Number.isFinite(Number(value)) ? Number(value) : 0;

const integer = (value) =>
    new Intl.NumberFormat("tr-TR", {
        maximumFractionDigits: 0,
    }).format(number(value));

const distance = (value) =>
    `${new Intl.NumberFormat("tr-TR", {
        maximumFractionDigits: 1,
    }).format(number(value) / 100)} m`;

let players = [];
let sortBy = "blocksMined";

function renderLeaderboard() {
    const root = document.getElementById("leaderboard-content");
    if (!root) return;

    const sorted = [...players].sort(
        (a, b) => number(b.stats?.[sortBy]) - number(a.stats?.[sortBy])
    );

    root.innerHTML = `
    <div class="lb-heading">
      <div>
        <p class="lb-eyebrow">EVERGARDEN SMP</p>
        <h2>Oyuncu İstatistikleri</h2>
        <p class="lb-description">Realms oyuncularının güncel istatistikleri</p>
      </div>

      <label class="lb-sort">
        Sıralama
        <select id="lb-sort">
          ${Object.entries(SORTS).map(([key, label]) =>
        `<option value="${key}" ${sortBy === key ? "selected" : ""}>${label}</option>`
    ).join("")}
        </select>
      </label>
    </div>

    <div class="lb-table-wrap">
      <table class="lb-table">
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
          ${sorted.map((player, index) => {
        const s = player.stats || {};
        return `
              <tr>
                <td>${index + 1}</td>
                <td class="lb-player">${escapeHTML(player.name || "Unknown")}</td>
                <td>${integer(s.blocksMined)}</td>
                <td>${integer(s.blocksPlacedEstimate)}</td>
                <td>${number(s.playTimeHours).toFixed(1)}</td>
                <td>${distance(s.walkCm)}</td>
                <td>${distance(s.elytraCm)}</td>
                <td>${distance(s.horseCm)}</td>
                <td>${integer(s.cropItemsPickedUpEstimate)}</td>
                <td>${integer(s.deaths)}</td>
                <td>${integer(s.totalLivingEntitiesKilled)}</td>
              </tr>
            `;
    }).join("")}
        </tbody>
      </table>
    </div>

    <p class="lb-footnote">
      * Yerleştirilen blok ve hasat değerleri tahminidir.
    </p>

    <div class="lb-footer">
      <span>${players.length} oyuncu kaydı</span>
      <span id="lb-updated"></span>
      <button id="lb-refresh" type="button">Yenile</button>
    </div>
  `;

    document.getElementById("lb-sort").addEventListener("change", (event) => {
        sortBy = event.target.value;
        renderLeaderboard();
    });

    document.getElementById("lb-refresh").addEventListener("click", loadLeaderboard);

    document.getElementById("lb-updated").textContent =
        `Son güncelleme: ${new Date().toLocaleTimeString("tr-TR")}`;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);
}

async function loadLeaderboard() {
    const root = document.getElementById("leaderboard-content");
    if (!root) return;

    root.innerHTML = `<p class="lb-message">İstatistikler yükleniyor...</p>`;

    try {
        const response = await fetch(`${API_URL}?t=${Date.now()}`, {
            cache: "no-store",
            headers: { Accept: "application/json" },
        });

        if (!response.ok) {
            throw new Error(`API hatası: HTTP ${response.status}`);
        }

        const data = await response.json();

        if (!data.ok || !Array.isArray(data.players)) {
            throw new Error("API geçerli oyuncu listesi döndürmedi.");
        }

        players = data.players;
        renderLeaderboard();
    } catch (error) {
        console.error("[Evergarden Leaderboard]", error);
        root.innerHTML = `
      <p class="lb-error">
        Leaderboard yüklenemedi: ${escapeHTML(error.message)}
      </p>
      <button id="lb-retry" type="button">Tekrar dene</button>
    `;
        document.getElementById("lb-retry").addEventListener("click", loadLeaderboard);
    }
}

document.addEventListener("DOMContentLoaded", loadLeaderboard);
