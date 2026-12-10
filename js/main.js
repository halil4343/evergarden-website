/* Evergarden SMP ana kod. İçeriği değiştirmek için js/data.js ve js/members.js dosyalarını düzenle. */
(() => {
  const $ = s => document.querySelector(s), RM = matchMedia('(prefers-reduced-motion: reduce)').matches, M = MEMBERS;
  document.title = SITE.siteTitle;
  document.querySelectorAll('[data-k]').forEach(e => e.innerHTML = SITE[e.dataset.k]);
  document.querySelectorAll('[data-dc]').forEach(a => { a.href = SITE.discord; a.target = '_blank'; a.rel = 'noopener' });
  M.forEach(m => { m.sk = m.tone; m.hr = m.hair; m.t = m.color; m.p = '#2f3640'; m.a = '#fff'; const h = m.color.slice(1), L = (parseInt(h.slice(0, 2), 16) * .3 + parseInt(h.slice(2, 4), 16) * .59 + parseInt(h.slice(4, 6), 16) * .11) / 255; m.fg = L > .6 ? '#1b2b1e' : '#fff' });
  /* Çok koyu bir rengi (siyah gibi) metin rengi olarak kullanırken okunur kalsın diye */
  const vis = c => { const h = c.slice(1); return (parseInt(h.slice(0, 2), 16) * .3 + parseInt(h.slice(2, 4), 16) * .59 + parseInt(h.slice(4, 6), 16) * .11) / 255 < .28 ? 'var(--ink)' : c };
  /* 2D skins in the real Minecraft 64x64 layout */
  function skin(m) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), R = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h) };
    R(0, 0, 32, 16, m.sk); R(8, 0, 8, 8, m.hr); R(0, 8, 32, 3, m.hr); R(24, 8, 8, 8, m.hr);
    R(9, 12, 2, 1, '#fff'); R(13, 12, 2, 1, '#fff'); R(10, 12, 1, 1, '#2b2b3a'); R(13, 12, 1, 1, '#2b2b3a'); R(11, 14, 2, 1, '#b5675a');
    R(16, 16, 24, 16, m.t); R(22, 23, 4, 2, m.a);
    R(40, 16, 16, 16, m.sk); R(40, 16, 16, 8, m.t); R(32, 48, 16, 16, m.sk); R(32, 48, 16, 8, m.t);
    R(0, 16, 16, 16, m.p); R(0, 28, 16, 4, '#2e2a2a'); R(16, 48, 16, 16, m.p); R(16, 60, 16, 4, '#2e2a2a'); return c
  }
  function face(m) { const x = m.F.getContext('2d'); x.clearRect(0, 0, 8, 8); x.drawImage(m.C, 8, 8, 8, 8, 0, 0, 8, 8); x.drawImage(m.C, 40, 8, 8, 8, 0, 0, 8, 8) }
  M.forEach(m => {
    m.C = skin(m); m.F = document.createElement('canvas'); m.F.width = m.F.height = 8; face(m);
    const i = new Image(); i.onload = () => {
      const t = document.createElement('canvas'); t.width = t.height = 64; const q = t.getContext('2d'); q.drawImage(i, 0, 0, 64, 64);
      try { m.C.getContext('2d').putImageData(q.getImageData(0, 0, 64, 64), 0, 0) } catch (e) { console.warn(m.name + ': skin okunamadı. Siteyi bir sunucudan aç (OKU-BENI.md).'); return } face(m); if (m.T) m.T.needsUpdate = true
    };
    i.src = m.skin || `images/skins/${m.name.toLowerCase()}.png`
  });

  /* Shared 3D engine: one canvas, many viewports */
  let ok = true, items = [], r, cam; const MT = {}, mat = c => MT[c] || (MT[c] = new THREE.MeshLambertMaterial({ color: c }));
  try { r = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.autoClear = false; cam = new THREE.PerspectiveCamera(32, 1, 1, 500) } catch (e) { ok = false }
  const scn = () => { const s = new THREE.Scene(); s.add(new THREE.AmbientLight(0xffffff, .8)); const d = new THREE.DirectionalLight(0xffffff, .7); d.position.set(30, 60, 50); s.add(d); return s };
  const box = (g, x, y, z, w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c == 'string' ? mat(c) : c); m.position.set(x, y + h / 2, z); g.add(m); return m };
  const base = (g, s) => { const p = new THREE.Mesh(new THREE.BoxGeometry(s, 4, s), ['#7b5b3d', '#7b5b3d', '#62b04e', '#7b5b3d', '#7b5b3d', '#7b5b3d'].map(c => mat(c))); p.position.y = -2; g.add(p) };
  const bs = g => { base(g, 34); return L => L.forEach(a => box(g, ...a)) };
  const part = (w, h, d, u, v, mt, s = 1) => {
    const g = new THREE.BoxGeometry(w * s, h * s, d * s), uv = g.attributes.uv;
    [[u + d + w, v + d, d, h], [u, v + d, d, h], [u + d, v, w, d], [u + d + w, v, w, d], [u + d, v + d, w, h], [u + 2 * d + w, v + d, w, h]].forEach(([a, b, c, e], i) => { const u0 = a / 64, u1 = (a + c) / 64, v0 = 1 - b / 64, v1 = 1 - (b + e) / 64; uv.setXY(i * 4, u0, v0); uv.setXY(i * 4 + 1, u1, v0); uv.setXY(i * 4 + 2, u0, v1); uv.setXY(i * 4 + 3, u1, v1) }); return new THREE.Mesh(g, mt)
  };

  /* Emote seçimi: crown, sword, wave, squba, spiderman, point, robot burada yazılı.
     Diğerleri (threat, moonwalk, macarena, griddy) js/emotes.js kütüphanesinden gelir.
     Hangi oyuncu hangisini yapar: js/members.js içindeki emote: alanı. */
  const LEGACY = new Set(['crown', 'sword', 'squba', 'spiderman', 'point', 'robot', 'wave']);
  const startEmote = (it, m) => {
    const e = m.emote || 'wave';
    if (typeof EMOTES !== 'undefined' && EMOTES[e] && EMOTES[e].fn && !LEGACY.has(e)) { it.wv = 0; it.em0 = it.t }
    else { it.em0 = null; it.ws = it.t; it.wv = it.t + it.wd }
  };

  const player = m => g => {
    const T = new THREE.CanvasTexture(m.C); T.magFilter = T.minFilter = THREE.NearestFilter; m.T = T;
    const B = new THREE.MeshLambertMaterial({ map: T }), O = new THREE.MeshLambertMaterial({ map: T, transparent: true, alphaTest: .5 }), P = new THREE.Group(); g.add(P); base(g, 30);
    const lb = (x, y, w, h, d, u, v, my) => { const q = new THREE.Group(), b = part(w, h, d, u, v, B); q.position.set(x, y, 0); b.position.y = my; q.add(b); P.add(q); return q };
    const head = lb(0, 24, 8, 8, 8, 0, 0, 4), hat = part(8, 8, 8, 32, 0, O, 1.12); hat.position.y = 4; head.add(hat); lb(0, 18, 8, 12, 4, 16, 16, 0);
    const rA = lb(-6, 24, 4, 12, 4, 40, 16, -6), lA = lb(6, 24, 4, 12, 4, 32, 48, -6), rL = lb(-2, 12, 4, 12, 4, 0, 16, -6), lL = lb(2, 12, 4, 12, 4, 16, 48, -6);
    const rig = { P, head, rA, lA, rL, lL };

    /* Emote aksesuarları (sadece kendi emote'u sırasında görünür) */
    const mkCrown = () => { const c = new THREE.Group(); box(c, 0, 0, 0, 8.6, 1.6, 8.6, '#f2c230');[[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2], [0, -3.2], [0, 3.2], [-3.2, 0], [3.2, 0]].forEach(([x, z]) => box(c, x, 1.6, z, 1.5, 1.6, 1.5, '#f2c230')); box(c, 0, .4, 4.4, 1.6, 1.2, .4, '#e0443e'); box(c, 0, .4, -4.4, 1.6, 1.2, .4, '#3b82f6'); return c };
    const mkSword = () => { const s = new THREE.Group(); box(s, 0, 0, 0, 1.2, 3, 1.2, '#6b4a2b'); box(s, 0, 2.8, 0, 4.6, 1.1, 1.4, '#3a5f7a'); box(s, 0, 3.9, 0, 1.6, 7.5, 1, '#5de8ff'); box(s, 0, 11.4, 0, 1.1, 1.3, .9, '#bff8ff'); return s };
    const headCrown = mkCrown(); headCrown.position.y = 8.2; headCrown.visible = false; head.add(headCrown);
    const handCrown = mkCrown(); handCrown.scale.setScalar(.72); handCrown.position.set(0, -12, 1.5); handCrown.visible = false; rA.add(handCrown);
    const handSword = mkSword(); handSword.position.set(0, -11, 2.2); handSword.rotation.x = Math.PI / 2; handSword.visible = false; rA.add(handSword);
    const groundSword = mkSword(); groundSword.position.set(-4.5, 0, 7.5); groundSword.rotation.set(-.12, 0, .15); groundSword.visible = false; g.add(groundSword);
    const web = new THREE.Mesh(new THREE.BoxGeometry(.7, 18, .7), mat('#ffffff')); web.position.set(0, -20, 0); web.visible = false; lA.add(web);
    const led = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, .5), mat('#ff3030')); led.position.set(0, 19.5, 2.2); led.visible = false; P.add(led);

    const rst = () => {
      P.position.set(0, 0, 0); P.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); rA.rotation.set(0, 0, 0); lA.rotation.set(0, 0, 0); rL.rotation.set(0, 0, 0); lL.rotation.set(0, 0, 0);
      headCrown.visible = handCrown.visible = handSword.visible = groundSword.visible = web.visible = led.visible = false
    };

    return (t, it) => {
      if (it.em0 != null) { if (typeof EMOTES !== 'undefined' && EMOTES.run(rig, m.emote || EMOTES.of[m.name], t - it.em0)) { headCrown.visible = handCrown.visible = handSword.visible = groundSword.visible = web.visible = led.visible = false; return } it.em0 = null }
      rst(); const active = it.wv > t;
      if (!active) { const s = Math.sin(t * 2) * .07; rA.rotation.x = -s; lA.rotation.x = s; rL.rotation.x = s; lL.rotation.x = -s; head.rotation.y = Math.sin(t * 1.3) * .3; return }
      const dur = it.wd || 3.2, p = Math.min(1, Math.max(0, (t - (it.ws || 0)) / dur)), em = m.emote || 'wave';
      if (em === 'crown') {
        if (p < .25) { const k = p / .25; handCrown.visible = true; rA.rotation.x = -2.4 * k; rA.rotation.z = .45 * k; head.rotation.x = -.15 * k }
        else if (p < .42) { const k = (p - .25) / .17; handCrown.visible = true; rA.rotation.x = -2.4; rA.rotation.z = .5; lA.rotation.x = -2.4; lA.rotation.z = -.5; head.rotation.x = -.15 * (1 - k) }
        else { headCrown.visible = true; headCrown.position.y = 8.2 + Math.abs(Math.sin(p * 10)) * .25; rA.rotation.z = -.48; lA.rotation.z = .48; rA.rotation.x = .2; lA.rotation.x = .2; P.position.y = Math.abs(Math.sin(p * 12)) * .5; head.rotation.x = Math.sin(p * 10) * .14 }
      } else if (em === 'sword') {
        /* İki elle: kılıç çekilir, havada çevrilir, iki kolla yere saplanır */
        if (p < .48) { handSword.visible = true; rA.rotation.x = -1.55; rA.rotation.z = -.35; handSword.rotation.x = p * 34; lA.rotation.x = -1.3; lA.rotation.z = -.3; head.rotation.y = -.2 }
        else if (p < .72) { const k = Math.sin(((p - .48) / .24) * Math.PI); handSword.visible = true; handSword.rotation.x = Math.PI; P.position.y = -2.6 * k; P.rotation.x = .38 * k; rL.rotation.x = -.75 * k; lL.rotation.x = .65 * k; rA.rotation.x = -1.1 - .5 * k; lA.rotation.x = -1.1 - .5 * k; lA.rotation.z = -.25 }
        else { groundSword.visible = true; const k = Math.min(1, (p - .72) / .15); groundSword.position.y = (1 - k) * 3; rA.rotation.x = -.6; lA.rotation.x = -.6; rA.rotation.z = -.2; lA.rotation.z = .2; head.rotation.x = .25; head.rotation.y = .2 * Math.sin(p * 8) }
      } else if (em === 'squba') {
        const wv = Math.sin(t * 14), wv2 = Math.cos(t * 14);
        rA.rotation.z = -1.35 + wv * 1.15; lA.rotation.z = 1.35 + wv * 1.15; rA.rotation.x = wv2 * .65; lA.rotation.x = -wv2 * .65;
        P.rotation.z = Math.sin(t * 7) * .2; P.position.y = Math.abs(wv) * 1.5;
        rL.rotation.x = wv * .55; lL.rotation.x = -wv * .55; rL.rotation.z = -Math.abs(Math.sin(t * 7)) * .26; lL.rotation.z = Math.abs(Math.sin(t * 7)) * .26;
        head.rotation.z = -wv * .26; head.rotation.y = Math.sin(t * 7) * .35;
      } else if (em === 'spiderman') {
        if (p < .18) { const k = Math.sin((p / .18) * Math.PI); P.position.y = k * 5.5; rL.rotation.x = -.4 * k; lL.rotation.x = -.4 * k; rA.rotation.z = -1.2 * k; lA.rotation.z = 1.2 * k }
        else {
          P.position.y = -3.3; P.rotation.x = .42; rL.rotation.x = -.95; lL.rotation.x = -.82; rL.rotation.z = -.38; lL.rotation.z = .38;
          rA.rotation.x = .9; rA.rotation.z = -.48; lA.rotation.x = -1.92; lA.rotation.z = .12; head.rotation.x = -.4;
          web.visible = true; const s = Math.min(1, (p - .18) / .18); web.scale.y = s; web.position.y = -11 - 9 * s
        }
      } else if (em === 'point') {
        P.rotation.y = -.32; P.rotation.x = .14; rA.rotation.x = -1.68; rA.rotation.z = -.05; lA.rotation.x = .45; lA.rotation.z = .28;
        rL.rotation.x = -.22; lL.rotation.x = .26; head.rotation.y = .18; head.rotation.x = -.08 + Math.sin(p * 12) * .05;
      } else if (em === 'robot') {
        const q = v => Math.round(v * 3) / 3;
        rA.rotation.x = q(Math.sin(t * 8) * 1.35); lA.rotation.x = q(-Math.sin(t * 8) * 1.35);
        rA.rotation.z = q(Math.cos(t * 4) * -.75); lA.rotation.z = q(Math.cos(t * 4) * .75);
        rL.rotation.x = q(Math.sin(t * 8) * .35); lL.rotation.x = q(-Math.sin(t * 8) * .35);
        head.rotation.y = q(Math.sin(t * 6) * .65); head.rotation.z = q(Math.cos(t * 6) * .22);
        if (p > .5 && p < .85) P.rotation.y = ((p - .5) / .35) * Math.PI * 2;
        led.visible = Math.sin(t * 16) > 0;
      } else {
        rA.rotation.z = -2.55 - Math.sin(t * 11) * .38; lA.rotation.z = .25; head.rotation.z = Math.sin(t * 5) * .14; head.rotation.y = Math.sin(t * 3) * .25; P.position.y = Math.abs(Math.sin(t * 9)) * 1.1;
      }
    }
  };
  /* it.tap: karaktere/sahneye dokununca çalışacak işlev (oyuncularda emote başlatır) */
  function reg(el, mk, o) {
    if (!ok) { el.innerHTML = '<p class="hint">3D needs WebGL. Try another browser.</p>'; return null }
    const sc = scn(), g = new THREE.Group(); sc.add(g); const it = { el, g, sc, o, rot: .6, dr: false, lx: 0, sx: 0, mv: false, t: 0, wv: 0, ws: 0, wd: 3.2, em0: null, skip: false, tap: null, card: el.closest('.rv') || el }; it.upd = mk(g);
    el.onpointerdown = e => { if (it.skip || e.target.closest('.stg-tog')) return; it.dr = true; it.mv = false; it.lx = it.sx = e.clientX; el.setPointerCapture(e.pointerId) };
    el.onpointermove = e => { if (it.dr) { if (Math.abs(e.clientX - it.sx) > 6) it.mv = true; it.rot += (e.clientX - it.lx) * .012; it.lx = e.clientX } };
    el.onpointerup = el.onpointercancel = () => it.dr = false; el.onclick = e => { if (!it.skip && !it.mv && !e.target.closest('.stg-tog') && it.tap) it.tap(it) }; items.push(it); return it
  }

  const V = BUILD_MODELS.map(L => g => bs(g)(L)), MH = BUILD_MODELS.map(L => L.reduce((m, a) => Math.max(m, a[1] + a[4]), 12));

  /* Rakamlar */
  STATS.forEach(([n, s, l], i) => { const d = document.createElement('div'); d.className = 'card rv'; d.style.setProperty('--d', i * .1 + 's'); d.innerHTML = `<b data-n="${n}" data-s="${s}">0</b><span>${l}</span>`; $('#stats').append(d) });

  /* Oyuncu bölümleri: boş bırakılan alanlar (rol, açıklama, slogan, favori blok) hiç çizilmez.
     Emote sadece karaktere basınca çalışır; ayrı düğme yok. */
  M.forEach((m, i) => {
    const b = document.createElement('section'); b.className = 'band' + (i % 2 ? ' alt' : ''); b.style.cssText = `--mc:${m.color};--fg:${m.fg}`;
    const yt = m.yt && m.yt.url ? `<a class="yt-card" href="${m.yt.url}" target="_blank" rel="noopener"><span class="yt-ico" aria-hidden="true">▶</span><div class="yt-tx"><small>${SITE.ytLabel}</small><b>${m.yt.name}</b><span>${m.yt.handle || ''}</span></div><span class="yt-btn">${SITE.ytBtn} ↗</span></a>` : '';
    b.innerHTML = `<div class="in2 rv"><div class="stg"></div><div class="tx"><h3>${m.name} <span class="ti">${m.title}</span></h3>${m.role ? `<p class="rl">${m.role}</p>` : ''}${m.bio ? `<p>${m.bio}</p>` : ''}<p class="sl">${SITE.skillsLabel}</p><div class="tiles">${m.skills.map(([e, t, d]) => `<div class="tile"><span>${e}</span><div><b>${t}</b>${d ? `<p>${d}</p>` : ''}</div></div>`).join('')}<div class="tile wk"><span>⚠️</span><div><b>${SITE.weakLabel}</b><p>${m.weak}</p></div></div></div>${m.fav ? `<div class="meta"><div>${SITE.favLabel}<b>${m.fav}</b></div></div>` : ''}${m.quote ? `<blockquote>“${m.quote}”</blockquote>` : ''}${yt}</div></div>`;
    $('#crew').append(b); const pIt = reg(b.querySelector('.stg'), player(m), { cy: 14, d: 92 });
    if (pIt) pIt.tap = it => startEmote(it, m)
  });

  /* Yapı kartları: GLB varsa <model-viewer>, yoksa fotoğraf + Three.js 3D geçiş düğmesi */
  BUILDS.forEach((x, i) => {
    const mm = M.find(m => m.name === x.by), d = document.createElement('div'); d.className = 'card rv bc'; d.style.cssText = `--mc:${mm ? mm.color : '#62b04e'};--d:${(i % 3) * .1}s`;
    const stgHtml = `<div class="stg"></div>`;
    const styleBadge = x.style ? `<span class="bstyle">${x.style}</span>` : '';
    const videoLink = x.video ? `<a class="vbtn" href="${x.video}" target="_blank" rel="noopener">${SITE.videoBtn} ↗</a>` : '';
    d.innerHTML = `${stgHtml}<div class="bhead"><h3>${x.emoji} ${x.name}</h3>${styleBadge}</div><p class="co">📍 ${x.coord}</p><p>${x.desc}</p><div class="bfoot"><span>${SITE.builderLabel} <b>${x.by}</b></span>${videoLink}</div>`;
    $('#bgrid').append(d);
    const st = d.querySelector('.stg'), hasModel = x.glb || (x.model !== undefined && V[x.model]);
    let it3d = null, mv = null, showingPhoto = false;
    const show3D = () => {
      showingPhoto = false; st.style.background = ''; st.classList.remove('ph');
      if (x.glb) {
        if (!mv) {
          mv = document.createElement('model-viewer'); mv.src = x.glb; mv.alt = x.name;
          mv.setAttribute('auto-rotate', ''); mv.setAttribute('rotation-per-second', '30deg'); mv.setAttribute('camera-controls', '');
          mv.setAttribute('camera-orbit', '45deg 65deg 75%'); mv.setAttribute('field-of-view', '22deg'); mv.setAttribute('min-camera-orbit', 'auto auto 40%');
          mv.setAttribute('tone-mapping', 'neutral'); mv.setAttribute('shadow-intensity', '0.4'); mv.setAttribute('exposure', '1.1');
          mv.setAttribute('interaction-prompt', 'none'); st.classList.add('mv-stg'); st.append(mv)
        }
        mv.style.display = 'block'; return
      }
      if (!it3d && x.model !== undefined && V[x.model]) { const h = MH[x.model] || 20; it3d = reg(st, V[x.model], { cy: Math.max(9, h * .44), d: Math.max(88, h * 2.15 + 16) }) } if (it3d) it3d.skip = false
    };
    const showPhoto = () => { showingPhoto = true; st.style.background = `center/cover url("${x.img}")`; st.classList.add('ph'); if (mv) mv.style.display = 'none'; if (it3d) it3d.skip = true };
    const addToggle = startPhoto => {
      if (!x.img || !hasModel) return; if (!x.glb && !ok) return; const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sm stg-tog'; btn.textContent = startPhoto ? '🧊 3D Model' : '📸 Fotoğraf';
      btn.onpointerdown = e => e.stopPropagation();
      btn.onclick = e => { e.stopPropagation(); if (showingPhoto) { show3D(); btn.textContent = '📸 Fotoğraf' } else { showPhoto(); btn.textContent = '🧊 3D Model' } };
      st.append(btn)
    };
    if (x.glb) { show3D(); if (x.img) { const im = new Image(); im.onload = () => addToggle(false); im.src = x.img } }
    else if (x.img) { const im = new Image(); im.onload = () => { showPhoto(); addToggle(true) }; im.onerror = show3D; im.src = x.img }
    else show3D()
  });

  /* Harita (uNmINeD OpenLayers entegrasyonu) */
  const pd = $('#pd'), pl = $('#pl'), wm = $('#worldmap');
  let unminedMap = null, pinLayer = null, pinFeatures = [];
  function makePinStyle(build, active) {
    const mm = M.find(m => m.name === build.by), c = active ? '#f2c14e' : (mm ? mm.color : '#266a35'), stroke = active ? '#1b2b1e' : '#ffffff', r = active ? 18 : 15;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="3"/><text x="22" y="23" text-anchor="middle" dominant-baseline="central" font-size="16">${build.emoji}</text></svg>`;
    return new ol.style.Style({
      image: new ol.style.Icon({ src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), anchor: [0.5, 0.5] }),
      text: new ol.style.Text({
        text: build.name,
        offsetY: 25,
        font: active ? 'bold 12px Nunito,sans-serif' : '600 11px Nunito,sans-serif',
        fill: new ol.style.Fill({ color: '#ffffff' }),
        stroke: new ol.style.Stroke({ color: '#1b2b1e', width: 3 })
      })
    })
  }

  if (wm && typeof Unmined !== 'undefined' && typeof UnminedMapProperties !== 'undefined') {
    const props = { ...UnminedMapProperties };
    if (typeof UnminedCustomMarkers !== 'undefined' && UnminedCustomMarkers.isEnabled && UnminedCustomMarkers.markers) {
      props.markers = (props.markers || []).concat(UnminedCustomMarkers.markers)
    }
    if (typeof UnminedPlayers !== 'undefined' && UnminedPlayers.length > 0) {
      props.playerMarkers = Unmined.createPlayerMarkers(UnminedPlayers)
    }
    unminedMap = new Unmined(wm, props, UnminedRegions);
    const view = unminedMap.olMap.getView();
    const initZoom = Math.max(0, (props.maxZoom - props.minZoom) - 1);
    view.setZoom(initZoom);

    pinFeatures = BUILDS.map((b, i) => {
      const f = new ol.Feature({ geometry: new ol.geom.Point(ol.proj.transform([b.mx, b.mz], unminedMap.dataProjection, unminedMap.viewProjection)) });
      f.set('buildIndex', i);
      f.setStyle(makePinStyle(b, i === 0));
      return f
    });
    pinLayer = new ol.layer.Vector({ source: new ol.source.Vector({ features: pinFeatures }), zIndex: 900 });
    unminedMap.olMap.addLayer(pinLayer);

    unminedMap.olMap.on('singleclick', evt => {
      let hitIdx = null;
      unminedMap.olMap.forEachFeatureAtPixel(evt.pixel, f => { const idx = f.get('buildIndex'); if (idx !== undefined) { hitIdx = idx; return true } }, { hitTolerance: 6 });
      if (hitIdx !== null) sel(hitIdx, true)
    });
    unminedMap.olMap.on('pointermove', evt => {
      const hit = unminedMap.olMap.hasFeatureAtPixel(evt.pixel, { layerFilter: l => l === pinLayer, hitTolerance: 6 });
      unminedMap.olMap.getTargetElement().style.cursor = hit ? 'pointer' : ''
    });

    $('#map-center')?.addEventListener('click', () => {
      const c = ol.proj.transform([props.centerX || 0, props.centerZ || 0], unminedMap.dataProjection, unminedMap.viewProjection);
      view.animate({ center: c, zoom: initZoom, duration: 450 })
    });
  }

  function sel(i, pan = false) {
    const s = BUILDS[i]; if (!s) return;
    [...pl.children].forEach((b, j) => b.classList.toggle('on', j === i));
    const mm = M.find(m => m.name === s.by);
    const st = s.style ? `<span class="bstyle">${s.style}</span>` : '';
    const vd = s.video ? `<a class="vbtn" href="${s.video}" target="_blank" rel="noopener">${SITE.videoBtn} ↗</a>` : '';
    pd.innerHTML = `<div class="bhead"><h3>${s.emoji} ${s.name}</h3>${st}</div><p class="co">📍 ${s.coord}</p><p>${s.desc}</p><p>${SITE.builderLabel} <b style="color:${mm ? vis(mm.color) : 'inherit'}">${s.by}</b></p>${vd}`;
    pinFeatures.forEach((f, j) => f.setStyle(makePinStyle(BUILDS[j], j === i)));
    if (pan && unminedMap) {
      const c = ol.proj.transform([s.mx, s.mz], unminedMap.dataProjection, unminedMap.viewProjection);
      unminedMap.olMap.getView().animate({ center: c, duration: 450 })
    }
  }

  BUILDS.forEach((s, i) => { const b = document.createElement('button'); b.className = 'sm'; b.textContent = s.emoji + ' ' + s.name; b.onclick = () => sel(i, true); pl.append(b) });
  sel(0, false);

  /* Hikâye */
  STORY.forEach(([a, b, c]) => { const d = document.createElement('div'); d.className = 'tli rv'; d.innerHTML = `<i></i><span class="px">${a}</span><h3>${b}</h3><p>${c}</p>`; $('#tl').append(d) });

  /* Kurallar */
  RULES.forEach(([e, t, p], i) => { const d = document.createElement('div'); d.className = 'card rv'; d.style.setProperty('--d', i * .1 + 's'); d.innerHTML = `<span>${e}</span><b>${t}</b><p>${p}</p>`; $('#rg').append(d) });

  /* Discord: sadece çevrimiçi üyeleri gösteren resmi widget (mesajlaşma yok).
     Sunucu ID'sini data.js içinde SITE.discordWidget olarak da verebilirsin. */
  const chatEl = $('#chat'), dcSt = $('#dc-status'), WID = SITE.discordWidget || '1493947825015492699';
  if (chatEl) {
    chatEl.id = 'dc-widget'; chatEl.className = 'dcwidget rv';
    chatEl.innerHTML = `<iframe src="https://discord.com/widget?id=${WID}&theme=dark" width="350" height="500" allowtransparency="true" frameborder="0" sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"></iframe>`
  }
  /* "X aktif / Y toplam üye" satırı (varsa #dc-status elemanında) */
  if (SITE.discordInvite && dcSt) fetch(`https://discord.com/api/v9/invites/${SITE.discordInvite}?with_counts=true`)
    .then(r => r.ok ? r.json() : null).then(inv => {
      if (!inv) return; const on = inv.approximate_presence_count, tot = inv.approximate_member_count;
      if (typeof on === 'number') dcSt.innerHTML = `<i class="dc-dot online"></i> <span><b>${on} aktif</b>${typeof tot === 'number' ? ' / ' + tot + ' toplam üye' : ''} — şu an Discord’da</span>`
    }).catch(() => { });

  if (ok) {
    const rz = () => r.setSize(innerWidth, innerHeight, false); rz(); addEventListener('resize', rz); let t = 0;
    const loop = () => {
      requestAnimationFrame(loop); t += .016; const W = innerWidth, H = innerHeight; r.setScissorTest(false); r.setViewport(0, 0, W, H); r.clear(); r.setScissorTest(true);
      for (const it of items) {
        if (it.skip) continue; const b = it.el.getBoundingClientRect(); if (b.bottom < 0 || b.top > H || b.width < 2 || !it.card.classList.contains('in')) continue;
        if (!it.dr && !RM) it.rot += .006; it.g.rotation.y = it.rot; it.t = t; it.upd && it.upd(t, it); const y = H - b.bottom;
        r.setViewport(b.left, y, b.width, b.height); r.setScissor(b.left, y, b.width, b.height); cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); cam.position.set(0, it.o.cy + 6, it.o.d); cam.lookAt(0, it.o.cy, 0); r.render(it.sc, cam)
      }
    }; loop()
  }

  /* Scroll effects */
  function cnt(el) { const n = +el.dataset.n, s = el.dataset.s || '', t0 = performance.now(); (function f(t) { const k = Math.min((t - t0) / 1300, 1); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))) + s; if (k < 1) requestAnimationFrame(f) })(t0) }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); e.target.querySelectorAll('[data-n]').forEach(cnt); if (unminedMap && e.target.classList.contains('map')) setTimeout(() => unminedMap.olMap.updateSize(), 200) } }), { threshold: .15 });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
  const hero = $('#hero'), bar = $('#bar');
  addEventListener('scroll', () => { const h = document.documentElement; bar.style.transform = `scaleX(${scrollY / Math.max(1, h.scrollHeight - innerHeight)})`; hero.style.setProperty('--sy', Math.min(scrollY * .35, 200) + 'px') }, { passive: true });
  for (let i = 0; i < 16; i++) { const p = document.createElement('i'), z = 6 + Math.random() * 8; p.className = 'pt'; p.style.cssText = `left:${Math.random() * 100}%;width:${z}px;height:${z}px;animation-duration:${8 + Math.random() * 8}s;animation-delay:${-Math.random() * 12}s`; hero.append(p) }

  /* Tema düğmesi */
  $('#tg').onclick = () => { const d = document.documentElement, cur = d.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); d.dataset.theme = cur === 'dark' ? 'light' : 'dark' };
})();