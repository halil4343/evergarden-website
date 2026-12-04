# Evergarden SMP Sitesi

## Klasörde ne var?
| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Sayfanın iskeleti (açınca site bu dosyadan başlar) |
| `js/data.js` | **Her şey burada:** yazılar, oyuncular, renkler, yapılar, kurallar, hikâye, Discord linki |
| `js/builds-3d.js` | 3D yapıların blok listeleri |
| `3d-builder.html` | Kendi 3D dönen yapı modelini görsel olarak oluşturma aracı |
| `js/main.js` | Çalışan kod (dokunma) |
| `css/style.css` | Tasarım, renkler, yeşil arka plan |
| `images/skins/` | Oyuncu skin dosyaları |
| `images/builds/` | Yapı ekran görüntüleri |
| `images/harita.png` | (İsteğe bağlı) gerçek harita görüntüsü |

## Yazıları ve bilgileri değiştirme
`js/data.js` dosyasını Not Defteri veya VS Code ile aç, yazıyı değiştir, kaydet, sayfayı yenile. Hepsi yer tutucudur, gerçeğiyle değiştir.
Önemli: Discord linkini `discord:` satırına yapıştır. Tırnak içinde `’` kullan, düz `'` kullanma.

## Resim ekleme
1. **Skin:** namemc.com → oyuncu adını ara → Skins → Download. PNG'yi `images/skins/` içine, adını **küçük harfle oyuncu adı** yap: `hozer.png`, `trdoctor.png`, `sunset.png`, `jinsei.png`, `batu.png`, `gondorlu.png`, `zekiman.png`. Skin **64x64** olmalı (eski 64x32 olmaz). Dosya yoksa site yedek skin çizer.
2. **Yapı fotoğrafı:** Oyunda F2 ile ekran görüntüsü al (`.minecraft/screenshots`). `images/builds/` içine, `data.js`'te `img:` satırında yazan adla koy (örn. `liman.png`). Dosya varsa 3D model yerine fotoğraf görünür.
3. **Harita:** Bir harita görüntüsünü `images/harita.png` olarak koy. İğnelerin yerini `data.js` içindeki `x` ve `y` ile ayarla.

## Bilgisayarında deneme
`index.html`'e çift tıklayınca site açılır ama tarayıcılar yerel dosyadan skin okumayı engeller (yedek skin görünür). Gerçek skin için küçük bir sunucudan aç:
- VS Code → "Live Server" eklentisi → "Go Live", **veya**
- Klasörde terminal aç: `python -m http.server` → tarayıcıda `localhost:8000`

## İnternete koyma (ücretsiz)
- **Netlify Drop:** app.netlify.com/drop adresine gir, **evergarden-smp klasörünü** sayfaya sürükle bırak. Link hazır. Resim ekleyince klasörü yine sürükle.
- **GitHub Pages:** Yeni repo aç → dosyaları yükle (Add file → Upload files) → Settings → Pages → Branch: main → Save.
- **Cloudflare Pages:** Klasörü doğrudan yükleyebilirsin.
Sitede 3D için internet gerekir (three.js kütüphanesi çevrimiçi yüklenir).
