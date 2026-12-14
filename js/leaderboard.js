/* Evergarden SMP oyuncu istatistik tablosu: /api/leaderboard verisini #leaderboard bölümüne çizer.
   Bir sorun olursa nedenini sayfanın üstünde (kırmızı yazıyla) gösterir.
   Siteyi yerelde (Live Server / file://) açıyorsan data.js içindeki SITE nesnesine canlı adresini ekle:
       apiBase:'https://SITEN.vercel.app'
   Vercel'de yayındayken apiBase gerekmez. */
(() => {
    const REFRESH_INTERVAL = 60_000;
    const BASE = String(
        window.EVERGARDEN_API_BASE ||
        (typeof SITE !== "undefined" && SITE.apiBase) || ""
    ).replace(/\/$/, "");
    const API_URL = `${BASE}/api/leaderboard`;
    const IS_LOCAL =
        location.protocol === "file:" ||
        ["localhost", "127.0.0.1", ""].includes(location.hostname);

    const ids = {
        loading: "leaderboard-loading",
        error: "leaderboard-error",
        empty: "leaderboard-empty",
        container: "leaderboard-table-container",
        body: "leaderboard-body",
        sort: "leaderboard-sort",
        count: "leaderboard-count",
        updated: "leaderboard-updated",
        refresh: "leaderboard-refresh",
    };
    const elements = {};
    const missing = [];
    for (const [key, id] of Object.entries(ids)) {
        elements[key] = document.getElementById(id);
        if (!elements[key]) missing.push(id);
    }
    if (missing.length) {
        console.error("[Evergarden] Leaderboard HTML elemanları bulunamadı:", missing.join(", "));
        return;
    }

    let players = [];
    let sortBy = "blocksMined";
    let isLoading = false;

    const number = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
    const integer = (value) =>
        new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(number(value));
    const decimal = (value) =>
        new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(number(value));
    /* Santimetreyi okunur hale getirir: 1000 m üstü km olarak gösterilir */
    const distance = (cm) => {
        const meters = number(cm) / 100;
        return meters >= 1000 ? `${decimal(meters / 1000)} km` : `${decimal(meters)} m`;
    };
    const escapeHTML = (value) =>
        String(value).replace(/[&<>"']/g, (character) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        })[character]);
    const cssColor = (value) => (/^#[0-9a-f]{3,8}$/i.test(value || "") ? value : "");

    /* Ekip üyesiyle eşleşirse oyuncunun yanına üye rengini koyar (members.js'te mc: oyun içi ad) */
    const memberOf = (name) =>
        (typeof MEMBERS !== "undefined" ? MEMBERS : []).find(
            (m) => String(m.mc || m.name).toLowerCase() === String(name).toLowerCase()
        );

    function render() {
        const sorted = [...players].sort(
            (a, b) => number(b.stats?.[sortBy]) - number(a.stats?.[sortBy])
        );

        elements.body.innerHTML = sorted.map((player, index) => {
            const stats = player.stats || {};
            const member = memberOf(player.name);
            const color = cssColor(member && member.color);
            const dot = color ? `<span class="eg-dot" style="--c:${color}"></span>` : "";

            return `
        <tr>
          <td>${index + 1}</td>
          <td class="eg-leaderboard__player">${dot}${escapeHTML(player.name || "Unknown")}</td>
          <td>${integer(stats.blocksMined)}</td>
          <td>${integer(stats.blocksPlacedEstimate)}</td>
          <td>${decimal(stats.playTimeHours)}</td>
          <td>${distance(stats.walkCm)}</td>
          <td>${distance(stats.elytraCm)}</td>
          <td>${distance(stats.horseCm)}</td>
          <td>${integer(stats.cropItemsPickedUpEstimate)}</td>
          <td>${integer(stats.deaths)}</td>
          <td>${integer(stats.totalLivingEntitiesKilled)}</td>
        </tr>`;
        }).join("");

        elements.count.textContent = `${players.length} oyuncu kaydı`;
        elements.container.hidden = players.length === 0;
        elements.empty.hidden = players.length !== 0;
    }

    /* API cevabını okur; HTML/404/hatalı cevapları anlaşılır bir hata mesajına çevirir */
    async function fetchLeaderboard() {
        let response;
        try {
            response = await fetch(API_URL, {
                method: "GET",
                cache: "no-store",
                headers: { Accept: "application/json" },
            });
        } catch (error) {
            throw new Error(
                `${API_URL} adresine ulaşılamadı (${error.message}). ` +
                (IS_LOCAL
                    ? "Siteyi yerelde açtıysan data.js içindeki SITE nesnesine apiBase:'https://SITEN.vercel.app' ekle."
                    : "İnternet bağlantını ve Vercel yayınını kontrol et.")
            );
        }

        const text = await response.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch (error) {
            const preview = text.replace(/\s+/g, " ").slice(0, 80);
            throw new Error(
                `${API_URL} JSON döndürmedi (HTTP ${response.status}). ` +
                (IS_LOCAL
                    ? "Siteyi yerelde açtıysan /api çalışmaz; data.js içindeki SITE nesnesine apiBase:'https://SITEN.vercel.app' ekle. "
                    : "api/leaderboard.js dosyası Vercel'e yüklenmiş mi? ") +
                `Gelen: ${preview}`
            );
        }

        if (!response.ok || !data.ok) {
            throw new Error(data.error || `API hatası: HTTP ${response.status}`);
        }
        if (!Array.isArray(data.players)) {
            throw new Error("API oyuncu listesi döndürmedi.");
        }
        return data;
    }

    async function loadLeaderboard() {
        if (isLoading) return;

        isLoading = true;
        elements.refresh.disabled = true;
        elements.loading.hidden = false;
        elements.error.hidden = true;

        try {
            const data = await fetchLeaderboard();

            players = data.players.map((player) => ({
                id: player.id,
                name: player.name,
                updatedAt: player.updatedAt,
                stats: player.stats || {},
            }));

            render();

            const check = new Date().toLocaleTimeString("tr-TR");
            const fresh = data.updatedAt
                ? ` · Veri: ${new Date(data.updatedAt).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })}`
                : "";
            elements.updated.textContent = `Son kontrol: ${check}${fresh}`;

            console.log(`[Evergarden] ${players.length} oyuncu yüklendi.`, players);
        } catch (error) {
            console.error("[Evergarden Leaderboard]", error);
            elements.error.textContent = `İstatistikler yüklenemedi: ${error.message}`;
            elements.error.hidden = false;
        } finally {
            elements.loading.hidden = true;
            elements.refresh.disabled = false;
            isLoading = false;
        }
    }

    elements.sort.addEventListener("change", (event) => {
        sortBy = event.target.value;
        render();
    });

    elements.refresh.addEventListener("click", loadLeaderboard);

    loadLeaderboard();
    window.setInterval(loadLeaderboard, REFRESH_INTERVAL);
})();
