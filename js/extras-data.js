/* ============ EKLER: YAZILAR VE AYARLAR ============
   Yazılarda tırnak için ’ kullan. */
const EXTRAS={
loaderTitle:'Evergarden',
tips:['Bahçe hazırlanıyor…','İpucu: Karakterleri sürükleyerek döndür.','İpucu: Bir karaktere bas, emote yapsın.','İpucu: Sol alttaki 🕒 düğmesi gün döngüsünü değiştirir.','İpucu: Klavyede ↑ ↑ ↓ ↓ ← → ← → B A dene…'],

/* Discord sunucu widget'ı (sadece çevrimiçi üyeler). Discord'da Sunucu Ayarları > Widget açık olmalı. */
discordWidget:'1493947825015492699',

nextSeason:{title:'4. Sezon başlıyor',sub:'Yeni dünya, yeni maceralar',date:'2027-02-01T18:00:00'},

/* Videolar: site her açıldığında /api/videos çağrılır (Vercel). Kanal listesi hem burada (butonlar için) hem api/videos.js içinde (video çekmek için) durur. */
videosTitle:'Son videolar',videosSub:'Kanallarımıza yüklenen en yeni videolar. Her açılışta otomatik güncellenir.',
videosEndpoint:'/api/videos',
channels:[{k:'Hozer',h:'bullhozer'},{k:'TRDOCTOR',h:'TRDoctor'},{k:'Sunset',h:'Sunset5445'},{k:'jinsei',h:'JinseiSagolayan'},{k:'Batu',h:'Batuhan.Erdem06'},{k:'gondorlu',h:'GondorluTv'},{k:'Evergarden Clips',h:'evergardenclips'}],

hallTitle:'Şeref Duvarı',hallSub:'Sunucunun en güzel kareleri. Büyütmek için dokun.',
/* img: images/hall içine at. Dosya yoksa renkli yer tutucu görünür. */
hall:[
{img:'images/hall/1.png',title:'İlk Gün Batımı',by:'Sunset',season:'1. Sezon',cap:''},
{img:'images/hall/2.png',title:'Kiraz Yağmuru',by:'jinsei',season:'2. Sezon',cap:''},
{img:'images/hall/3.png',title:'Kuzeyin Kralı',by:'TRDOCTOR',season:'2. Sezon',cap:''},
{img:'images/hall/4.png',title:'Çölde Bir Gün',by:'Hozer',season:'1. Sezon',cap:''},
{img:'images/hall/5.png',title:'Gece Baskını',by:'Batu',season:'3. Sezon',cap:''},
{img:'images/hall/6.png',title:'Uzak Diyarlar',by:'gondorlu',season:'3. Sezon',cap:''}],

/* Sezon Panosu: veriler /api/leaderboard üzerinden Gist'ten gelir. Yarış değil, herkes aynı sırada gösterilir.
   match = istatistik adında aranan kelime (regex). Eşleşen tüm değerler toplanır. div = bölen (ör. tick -> saat için 72000). */
boardTitle:'Sezon Panosu',boardSub:'Yarış yok: herkes bir şeyde parlıyor.',
boardEndpoint:'/api/leaderboard',
boardCats:[
{icon:'⏱️',label:'Oyun süresi',match:'play_time|play_one_minute|playtime',div:72000,unit:' sa'},
{icon:'⛏️',label:'Kazılan blok',match:'mined|blocks_mined',div:1,unit:''},
{icon:'⚔️',label:'Yenilen yaratık',match:'mob_kills|mobs_killed',div:1,unit:''},
{icon:'💀',label:'Ölüm',match:'deaths',div:1,unit:''},
{icon:'👣',label:'Yürünen mesafe',match:'walk_one_cm',div:100000,unit:' km'},
{icon:'🦘',label:'Zıplama',match:'jump',div:1,unit:''}],
/* Canlı veri gelmezse gösterilen ÖRNEK değerler (sıra: Hozer, TRDOCTOR, Sunset, jinsei, Batu, gondorlu, zekiman) */
board:[
{icon:'⛏️',label:'Kazılan blok',unit:'',vals:[18400,9200,7100,5600,31200,12800,8800]},
{icon:'⏱️',label:'Oyun süresi',unit:' sa',vals:[610,480,390,350,520,430,560]}],

faqTitle:'Sık sorulan sorular',
faq:[['Nasıl katılırım?','Discord sunucumuza gel, bir yetkiliye yaz ve whitelist isteğini ilet.'],['Hangi sürüm?','Java Edition 1.21. Sürüm değişirse Discord’da duyururuz.'],['Mod var mı?','Sadece istatistik modu var, oynanışı değiştirmez.'],['Yapı yapabilir miyim?','Elbette! Büyük projelerden önce ekibe haber vermen yeterli.']]
};
