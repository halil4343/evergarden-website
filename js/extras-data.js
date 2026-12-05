/* ============ EKLER: TÜM YAZILAR VE VERİLER BURADA ============
   Çoğu bilgi örnek (yer tutucu). Gerçekleriyle değiştir. Yazılarda tırnak için ’ kullan. */
const EXTRAS={
loaderTitle:'Evergarden',loaderReady:'Bahçe hazır!',
tips:['Bahçe hazırlanıyor…','İpucu: Karakterleri sürükleyerek döndür.','İpucu: Bir karaktere dokun, dans etsin.','İpucu: Sol alttaki düğmeler müziği ve gün döngüsünü değiştirir.','İpucu: Klavyede ↑ ↑ ↓ ↓ ← → ← → B A dene…'],

/* Müzik: boş bırakırsan site kendi ortam müziğini üretir. Kendi müziğin için: 'audio/muzik.mp3' (telifsiz olsun) */
musicFile:'',musicVolume:.6,

/* Sonraki sezon geri sayımı. Tarih geçmişse bölüm gizlenir. */
nextSeason:{title:'4. Sezon başlıyor',sub:'Yeni dünya, yeni maceralar',date:'2027-02-01T18:00:00'},

videosTitle:'Videolar',videosSub:'Sunucuda olan biten her şey: fragmanlar, yapım süreçleri ve komik anlar.',
channelUrl:'https://www.youtube.com/@BURAYA',
/* id = YouTube linkindeki kod (watch?v=KODU). Boş bırakırsan "Yakında" kartı görünür. by = oyuncu adı */
videos:[
{id:'',title:'Evergarden 4. Sezon Fragmanı',by:'Hozer',tag:'Fragman',date:'Aralık 2026',desc:'Yeni sezonda bizi neler bekliyor? Kısa ve epik bir fragman.'},
{id:'',title:'Güney Kapısı Yapım Süreci',by:'Hozer',tag:'Yapı',date:'Kasım 2026'},
{id:'',title:'Kuzey Zirvesi Turu',by:'TRDOCTOR',tag:'Tur',date:'Ekim 2026'},
{id:'',title:'Kızıltaş Fabrikası Nasıl Çalışır?',by:'zekiman',tag:'Rehber',date:'Eylül 2026'},
{id:'',title:'Komik Anlar #1',by:'Batu',tag:'Eğlence',date:'Ağustos 2026'}],

hallTitle:'Şeref Duvarı',hallSub:'Sunucunun en güzel kareleri. Büyütmek için dokun.',
/* img: images/hall içine at. Dosya yoksa renkli yer tutucu görünür. */
hall:[
{img:'images/hall/1.png',title:'İlk Gün Batımı',by:'Sunset',season:'1. Sezon',cap:'Limanın temeli atıldığı akşam.'},
{img:'images/hall/2.png',title:'Kiraz Yağmuru',by:'jinsei',season:'2. Sezon',cap:'Meydandaki ağaç ilk kez çiçek açtı.'},
{img:'images/hall/3.png',title:'Kuzeyin Kralı',by:'TRDOCTOR',season:'2. Sezon',cap:'Kar fırtınasında nöbet.'},
{img:'images/hall/4.png',title:'Çölde Bir Gün',by:'Hozer',season:'1. Sezon',cap:'Güney Kapısı’nın ilk kulesi.'},
{img:'images/hall/5.png',title:'Gece Baskını',by:'Batu',season:'3. Sezon',cap:'Gölgelerin arasından geçiş.'},
{img:'images/hall/6.png',title:'Ağaç Evde Akşam',by:'gondorlu',season:'3. Sezon',cap:'Halat köprüler yandı.'},
{img:'images/hall/7.png',title:'Makine Dairesi',by:'zekiman',season:'3. Sezon',cap:'Bütün çiftlikler aynı anda çalıştı.'},
{img:'images/hall/8.png',title:'Tam Kadro',by:'Hozer',season:'3. Sezon',cap:'Yedi kişi, tek kare.'}],

boardTitle:'Sezon Panosu',boardSub:'Yarış yok, sadece sevgi: herkes bir şeyde parlıyor.',
news:['🎉 Hozer Güney Kapısı’nın çatısını bitirdi','⛏️ Batu yeni bir elmas damarı buldu','🌸 jinsei kiraz bahçesini genişletti','🚂 zekiman tren hattına yeni istasyon ekledi','🌅 Sunset limana yeni bir gemi bağladı','❄️ TRDOCTOR kuzeyde buzdan bir köprü kurdu','🌳 gondorlu ağaç evlere halat köprü ekledi'],
/* vals sırası MEMBERS ile aynı: Hozer, TRDOCTOR, Sunset, jinsei, Batu, gondorlu, zekiman */
board:[
{icon:'⛏️',label:'Kazılan blok',unit:'',vals:[18400,9200,7100,5600,31200,12800,8800]},
{icon:'🧱',label:'Yerleştirilen blok',unit:'',vals:[42100,15300,22800,19700,6400,27900,18500]},
{icon:'⏱️',label:'Oyun saati',unit:' sa',vals:[610,480,390,350,520,430,560]},
{icon:'👣',label:'Yürünen mesafe',unit:' km',vals:[320,410,280,300,350,390,260]},
{icon:'⚔️',label:'Yenilen yaratık',unit:'',vals:[1900,4200,1100,800,3600,2100,1300]},
{icon:'🥕',label:'Hasat edilen ürün',unit:'',vals:[2400,900,1500,6300,700,4100,3800]},
{icon:'💀',label:'Komik ölümler',unit:'',vals:[12,9,17,25,4,8,21]}],

faqTitle:'Sık sorulan sorular',
faq:[['Nasıl katılırım?','Discord sunucumuza gel, bir yetkiliye yaz ve whitelist isteğini ilet.'],['Hangi sürüm?','Java Edition 1.21. Sürüm değişirse Discord’da duyururuz.'],['Mod var mı?','Hayır, tamamen vanilla. İstersen kendi shader’ını kullanabilirsin.'],['Yapı yapabilir miyim?','Elbette! Büyük projelerden önce ekibe haber vermen yeterli.'],['Grief olursa ne olur?','Her şey yedekleniyor. Yine de sorun çıkaranlar sunucudan uzaklaştırılır.']]
};
