# Evergarden Ekler

Bu klasördeki dosyaları projenin içine **aynı klasör adlarıyla** kopyala (`css/` ve `js/`). Var olan dosyalarının üstüne yazan bir şey yok.

## 1) index.html'e 4 küçük ekleme
```html
<!-- <head> içine, style.css'in altına -->
<link rel="stylesheet" href="css/extras.css">

<!-- <body> etiketinin hemen altına (yükleme ekranı) -->
<div id="loader" class="pending"></div>

<!-- </body> öncesinde, main.js'in ALTINA, bu sırayla -->
<script src="js/extras-data.js"></script>
<script src="js/emotes.js"></script>
<script src="js/extras.js"></script>
```
Hepsi bu. Yeni bölümler (geri sayım, Videolar, Şeref Duvarı, Sezon Panosu, SSS) sayfaya kendiliğinden eklenir. İçerikleri `js/extras-data.js` dosyasından değiştir.

## 2) Neler geliyor
- **Yükleme ekranı:** büyüyen fidan, gerçek yükleme çubuğu ve "Müzikle gir / Sessiz gir" seçimi.
- **Başarımlar:** sağ üstte açılan bildirimler, sol alttaki 🏆 düğmesinde liste. Konami kodu (↑↑↓↓←→←→BA) gizli bir başarım ve konfeti açar. İlerleme tarayıcıda saklanır.
- **Gün/gece:** hero gökyüzü gerçek saate göre değişir (güneş/ay yay çizer, yıldızlar çıkar). Sol alttaki 🕒 düğmesi sabah/öğle/akşam/gece arasında gezdirir.
- **Müzik:** sol alttaki 🎵. Kendi müziğin yoksa site canlı bir ortam müziği üretir. Kendi dosyan için `musicFile:'audio/muzik.mp3'` yaz (telifsiz olsun).
- **Videolar:** büyük öne çıkan video + liste. `id` alanına YouTube kodunu yaz, tıklayınca sayfada açılır.
- **Şeref Duvarı:** çerçeveli ekran görüntüleri, sezon filtresi, büyütme. Resimleri `images/hall/1.png`, `2.png`… diye at.
- **Sezon Panosu:** yarışsız istatistik panosu. Kategoriler kendiliğinden döner, sıralama yok, herkes aynı sırada.
- **Geri sayım ve SSS** de eklendi.

## 3) Yeni danslar (emotes)
`js/emotes.js` 7 yeni dans içerir: Hozer floss, TRDOCTOR disko, Sunset moonwalk, jinsei piruet, Batu kafa dönme, gondorlu makarena, zekiman robot.

**Önce dene:** `emote-test.html` dosyasını Live Server ile aç, butonlara bas, dansları izle.

**Siteye bağlama:** `main.js` içindeki `player(m)` fonksiyonunda, limbleri (head, rA, lA, rL, lL) ve grubu (P) oluşturduktan sonra:
```js
const rig={P,head,rA,lA,rL,lL};
```
Karaktere tıklanınca eski emote'u başlatan yerde (`it.wv=...` gibi) şunu yaz:
```js
it.em0=it.t;
```
`return (t,it)=>{` ile başlayan güncelleme fonksiyonunun **ilk satırı** olarak şunu ekle:
```js
if(it.em0!=null&&EMOTES.run(rig,EMOTES.of[m.name],t-it.em0))return;
```
Eski emote kodunu silebilirsin. Takılırsan `player` fonksiyonunu bana yapıştır, ben bağlayayım.
