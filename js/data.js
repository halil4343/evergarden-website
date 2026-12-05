/* ===================== EVERGARDEN SMP: TÜM İÇERİK BURADA =====================
   Yazıları değiştir, dosyayı kaydet, sayfayı yenile. Başka dosyaya dokunmana gerek yok.
   - Yazılarda HTML kullanabilirsin (örneğin <br> satır atlatır).
   - Tırnak yerine ’ işaretini kullan, yoksa site bozulur.
   - YouTube kanal/video linklerini ve gerçek koordinatları kendi linklerinle değiştirebilirsin. */

const SITE = {
   siteTitle: 'Evergarden SMP', siteName: 'Evergarden',
   discord: 'https://discord.gg/PwVtFn8njE',   /* <- Discord davet linkini buraya yapıştır */
   discordInvite: 'PwVtFn8njE',
   navCrew: 'Ekip', navBuilds: 'Yapılar', navMap: 'Harita', navDiscord: 'Discord',
   heroTitle: 'Evergarden<br>SMP',
   heroLead: 'Yedi arkadaş, tek bir dünya ve hiç durmadan büyüyen bir bahçe.',
   heroBtn: '💬 Discord’a katıl',
   heroNote: 'Rahat bir whitelist’li hayatta kalma sunucusu',
   aboutTitle: 'Minecraft’ın bizim köşemiz',
   aboutText: 'Evergarden, yedi arkadaşın kurduğu sakin bir hayatta kalma sunucusu. Büyük yapılar kuruyor, daha büyük çiftlikler yapıyor ve her sezonu dünyayı biraz daha yeşillendirmek için kullanıyoruz.',
   crewTitle: 'Ekiple tanış', crewSub: 'Yedi oyuncu, yedi renk. Skin’i sürükleyerek döndür, üzerine tıklayarak özel emote’unu oynat!',
   skillsLabel: 'Uzmanlık alanları', weakLabel: 'Zayıf noktası', favLabel: 'Favori blok', sinceLabel: 'Katılım',
   ytLabel: 'YouTube Kanalı', ytBtn: 'Kanala Git',
   buildsTitle: 'Öne çıkan yapılar', buildsSub: 'Dünyamızdaki gerçek yapılar, kendi tarzları ve yapım videoları. Fotoğraf ve 3D model arasında geçiş yapabilirsin.',
   builderLabel: 'Yapan:', styleLabel: 'Tarz:', videoBtn: '🎬 Yapım Videosu',
   mapTitle: 'Dünya haritası', mapSub: 'Gerçek dünya haritamızda gezin, yakınlaştır ve yapı iğnelerine tıklayarak detayları gör.',
   storyTitle: 'Hikâyemiz', storySub: 'Tek bir fidanın bir dünyaya dönüşme hikâyesi.',
   rulesTitle: 'Bahçe kuralları', rulesSub: 'Dört basit kural Evergarden’ı herkes için keyifli tutar.',
   dcTitle: 'Discord’a katıl',
   dcText: 'Ekiple sohbet et, yaptıklarını paylaş, whitelist’ini al ve bir sonraki seferin ne zaman başlayacağını ilk sen öğren.',
   dcBtn: '💬 Discord’a katıl', chatChannel: '#genel',
   footer: 'Evergarden ekibi tarafından 💚 ile yapıldı'
};

/* [sayı, sonuna eklenen işaret, yazı] */
const STATS = [[7, '', 'Oyuncu'], [3, '', 'Sezon'], [120, '+', 'Yapı'], [3000, '+', 'Oyun saati']];

/* OYUNCULAR
   color  = oyuncunun rengi (bölümü bu renkte olur)
   tone / hair = skin dosyası yoksa çizilen yedek skin'in ten ve saç rengi
   skin   = (isteğe bağlı) farklı bir skin yolu. Yazmazsan images/skins/oyuncuadi.png aranır (küçük harfle)
   yt     = YouTube kanalı { name: 'Kanal Adı', handle: '@kanal', url: 'https://youtube.com/@...' }
   skills = [emoji, başlık, açıklama] (istediğin kadar ekleyebilirsin) */
const MEMBERS = [
   {
      name: 'Hozer', color: '#f2c230', title: 'Güneyin Kralı', role: 'Çöl mimarı ve ticaret ustası', tone: '#e0ac82', hair: '#4a3020', emote: 'crown', emoteLabel: '👑 Taç Tak',
      bio: 'Güneyin sıcak çöllerinde kumtaşından saraylar dikti. Köylülerle takas yapmayı çok sever, cebinde zümrüt hiç eksik olmaz.',
      yt: { name: 'Hozer', handle: '@HozerMC', url: 'https://www.youtube.com/@HozerMC' },
      skills: [['🏰', 'Kale inşası', 'Kumtaşından saraylar, kuleler ve surlar.'], ['🌵', 'Çöl keşfi', 'Her tapınağın ve kuyunun yerini bilir.'], ['💰', 'Köylü ticareti', 'Sunucunun takas salonu onun eseri.']],
      weak: 'Geceleri yatağını bir türlü bulamaz.', fav: 'Kesilmiş Kumtaşı', quote: 'Güneş batsa bile krallık ayakta kalır.', since: '1. Sezon'
   },
   {
      name: 'TRDOCTOR', color: '#e0443e', title: 'Kuzeyin Kralı', role: 'Buz savaşçısı ve iksir doktoru', tone: '#f1c9a5', hair: '#2b2b33', emote: 'sword', emoteLabel: '⚔️ Kılıç Sapla',
      bio: 'Karlı dağların efendisi. Hem kılıç kullanır hem de herkesin canını kurtaran iksirleri hazırlar. Kuzeyde ondan izinsiz kimse yürümez.',
      yt: { name: 'TRDOCTOR', handle: '@TRDOCTOR', url: 'https://www.youtube.com/@TRDOCTOR' },
      skills: [['⚔️', 'PvP savaşı', 'Duello arenasının yenilmez ismi.'], ['🧪', 'İksir ustalığı', 'Şifa, hız ve ateş direnci iksirleri hazır.'], ['❄️', 'Buz mimarisi', 'Karlı kuleler ve buzdan köprüler.']],
      weak: 'Creeper sesi duyunca olduğu yerde zıplar.', fav: 'Mavi Buz', quote: 'Soğuk kalpler değil, soğuk kafalar kazanır.', since: '1. Sezon'
   },
   {
      name: 'Sunset', color: '#22c3d6', title: 'Günbatımı Lordu', role: 'Liman ustası ve denizci', tone: '#d9a77d', hair: '#e8833a', emote: 'squba', emoteLabel: '💃 Squba Dansı',
      bio: 'Limanı denizin dibinden çıkardı. Her akıntıyı, her batık harabeyi ve en güzel gün batımı noktasını bilir.',
      yt: { name: 'Sunset', handle: '@SunsetMC', url: 'https://www.youtube.com/@SunsetMC' },
      skills: [['⚓', 'Gemi yapımı', 'Limandaki bütün gemiler onun elinden.'], ['🎣', 'Balık çiftlikleri', 'Sandıklar hiç boş kalmaz.'], ['🌅', 'Renk paletleri', 'Her yapıya gün batımı havası verir.']],
      weak: 'Nether sıcağına hiç dayanamaz.', fav: 'Prizmarin', quote: 'Deniz her zaman bir şey verir.', since: '2. Sezon'
   },
   {
      name: 'jinsei', color: '#ec6fa5', title: 'Kiraz Çiçeği Prensesi', role: 'Bahçıvan ve dekoratör', tone: '#f6d3b8', hair: '#e7a3c0', emote: 'wave', emoteLabel: '👋 El Salla',
      bio: 'Spawn noktasındaki kiraz bahçesinin sahibi. Çiçek, arı ve bal olan her yerde onu bulursunuz.',
      yt: { name: 'jinsei', handle: '@jinseiMC', url: 'https://www.youtube.com/@jinseiMC' },
      skills: [['🌸', 'Kiraz bahçeleri', 'Her köşe çiçek açar.'], ['🐝', 'Arıcılık', 'Bal ve bal peteği stoğu hep dolu.'], ['🎨', 'İç mekân tasarımı', 'Evleri sıcacık ve rengârenk yapar.']],
      weak: 'Zombi görünce önce kaçar, sonra düşünür.', fav: 'Kiraz Yaprağı', quote: 'Önce ek, sonra teşekkür et.', since: '2. Sezon'
   },
   {
      name: 'Batu', color: '#2a2a30', title: 'Gölgelerin Şövalyesi', role: 'Madenci ve gizli üs mimarı', tone: '#c68d62', hair: '#15151a', emote: 'spiderman', emoteLabel: '🕷️ Spider-Man',
      bio: 'Sessiz, hızlı ve hep bir adım önde. Gizli geçitleri ve tuzakları ondan başkası bulamaz.',
      yt: { name: 'Batu', handle: '@BatuMC', url: 'https://www.youtube.com/@BatuMC' },
      skills: [['⛏️', 'Derin madencilik', 'Elmasın yerini kokusundan bilir.'], ['🕵️', 'Gizli üsler', 'Kimsenin bilmediği tüneller ağı.'], ['🌑', 'Gece savaşı', 'Karanlıkta daha tehlikeli.']],
      weak: 'Mağarada meşale koymayı sürekli unutur.', fav: 'Obsidyen', quote: 'Işığı herkes görür, gölgeyi ben.', since: '2. Sezon'
   },
   {
      name: 'gondorlu', color: '#46a65a', title: 'Beyaz Şehrin Bekçisi', role: 'Orman koruyucusu ve okçu', tone: '#e8b48f', hair: '#6b4a2b', emote: 'point', emoteLabel: '👉 İleriyi Göster',
      bio: 'Ağaç evlerden kale surlarına kadar ormanın her yapısı onun elinden çıktı. Gondor’a olan sevgisini her taşta görürsünüz.',
      yt: { name: 'gondorlu', handle: '@gondorlu', url: 'https://www.youtube.com/@gondorlu' },
      skills: [['🌳', 'Ağaç evler', 'Köprülerle birbirine bağlı dev ağaç şehirleri.'], ['🏹', 'Okçuluk', 'Surlardan düşmanı daha gelmeden yakalar.'], ['🥕', 'Çiftçilik', 'Kale mutfağının bütün sebzesi onun bahçesinden.']],
      weak: 'Pillager baskınında panikleyip yanlış sandığı açar.', fav: 'Ladin Kütüğü', quote: 'Gondor yardım ister, biz geliriz.', since: '3. Sezon'
   },
   {
      name: 'zekiman', color: '#3b82f6', title: 'Kızıltaşın Bilgesi', role: 'Mühendis ve büyücü', tone: '#f0c8a0', hair: '#3b6ea5', emote: 'robot', emoteLabel: '🤖 Robot Dansı',
      bio: 'Sunucunun otomatik çiftliklerini, sıralama salonunu ve kimsenin istemediği ama herkesin kullandığı treni yaptı.',
      yt: { name: 'zekiman', handle: '@zekimanMC', url: 'https://www.youtube.com/@zekimanMC' },
      skills: [['⚙️', 'Kızıltaş makineleri', 'Pistondan otomatik kapıya, her şey çalışır.'], ['🧠', 'Otomatik çiftlik', 'Demir, altın ve ağaç kendiliğinden gelir.'], ['📚', 'Büyü ve enchant', 'En iyi kitaplar onda.']],
      weak: 'Bir piston fazla koyup sunucuyu kasar.', fav: 'Gözlemci', quote: 'Otomatik yapılabiliyorsa yapılır.', since: '3. Sezon'
   }];

/* YAPILAR
   by     = yapan oyuncunun adı (MEMBERS'taki isimle aynı yaz, rengi oradan gelir)
   style  = yapının mimari tarzı etiketi
   mx, mz = uNmINeD dünya haritasındaki gerçek Minecraft blok koordinatları (X, Z)
   model  = js/builds-3d.js içindeki 3D modelin sırası (0'dan başlar)
   glb    = (isteğe bağlı) .glb 3D model dosyası (varsa doğrudan bu gerçek 3D model döner)
   img    = ekran görüntüsü yolu (images/builds/ içinde). Varsa fotoğraf görünür, karttaki düğme ile 3D'ye geçilebilir
   video  = YouTube yapım videosu linki */
const BUILDS=[
{name:'Ortaçağ Konağı',emoji:'🏡',style:'Ortaçağ / Tudor',by:'Hozer',coord:'X 120, Z -80',mx:120,mz:-80,model:0,img:'images/builds/ev.png',video:'https://www.youtube.com/watch?v=BURAYA-VIDEO-ID-1',desc:'Taş zemin katı, ahşap kirişli çıkmalı üst katı, tüten bacası ve fenerlerle aydınlatılmış patikasıyla sıcacık Tudor tarzı konak.'},
{name:'Shogun Dağ Kalesi',emoji:'🏯',style:'Japon / Feodal Kale',by:'TRDOCTOR',coord:'X 480, Z -420',mx:480,mz:-420,model:1,img:'images/builds/kale.png',video:'https://www.youtube.com/watch?v=BURAYA-VIDEO-ID-2',desc:'Sarp kayalıkların zirvesine kurulu çok katlı Japon kalesi. Dev taş merdivenleri, gözetleme kulesi ve altın ışıklı fener çatılarıyla vadiye hükmediyor.'},
{name:'RGB Mağaza',emoji:'🛍️',style:'Modern / Neon Piksel',by:'zekiman',coord:'X 240, Z 210',mx:240,mz:210,model:2,glb:'images/builds/rgb_shop-bloxelizer.glb',img:'images/builds/shop.png',video:'https://www.youtube.com/watch?v=BURAYA-VIDEO-ID-3',desc:'Asfalt yolun kenarında, çatısında dev ışıklı RGB tabelası ve rengârenk neon cephesiyle sunucunun en dikkat çekici ticaret noktası.'},
{name:'Gözcü Kulesi',emoji:'🗼',style:'Ortaçağ / Kule',by:'gondorlu',coord:'X -260, Z -190',mx:-260,mz:-190,model:5,video:'https://www.youtube.com/watch?v=BURAYA-VIDEO-ID-5',desc:'Yüksek taş gözetleme kulesi. Çevredeki tüm vadiyi ve sınırları kontrol altında tutan çok katlı nöbet kulesi.'},
{name:'Evergarden Bayrağı',emoji:'🚩',style:'Anıt / Bayrak',by:'jinsei',coord:'X -40, Z -240',mx:-40,mz:-240,glb:'images/builds/bayrak-bloxelizer.glb',video:'https://www.youtube.com/watch?v=BURAYA-VIDEO-ID-6',desc:'Sunucunun sembolü olan dev bayrak anıtı. Yüksek direği ve blok dokusuyla haritanın dört bir yanından fark edilir.'},
{name:'İkiz Konak',emoji:'🏛️',style:'Malikâne / Çift Kanatlı',by:'Hozer',coord:'X 340, Z -140',mx:340,mz:-140,model:4,video:'https://www.youtube.com/watch?v=BURAYA-VIDEO-ID-8',desc:'Geniş ikiz kanatlı mimarisi, koyu ahşap kirişleri ve kiremit detaylarıyla sunucunun en görkemli 3D konaklarından biri.'},
{name:'Venedik Gondolu',emoji:'🛶',style:'Venedik / Denizcilik',by:'Sunset',coord:'X -180, Z 140',mx:-180,mz:140,model:3,video:'https://www.youtube.com/watch?v=BURAYA-VIDEO-ID-4',desc:'Kızıl omurgalı, kıvrımlı ahşap gövdeli ve çift fener direkli zarif gondol. Liman kanallarında kürek çekmek için tasarlandı.'}];

/* [emoji, başlık, açıklama] */
const RULES = [['💚', 'Saygılı ol', 'Önce arkadaşız, sonra oyuncu.'], ['🚫', 'Grief yapma', 'Sana ait olmayan şeyi kırma, alma.'], ['🌳', 'Doğaya uy', 'Yapıyı biyoma uydur, kestiğin ağacı yeniden dik.'], ['💬', 'Önce sor', 'Büyük bir proje mi planlıyorsun? Önce ekibe haber ver.']];

/* [sezon, başlık, açıklama] */
const STORY = [
   ['1. Sezon', 'İlk fidan', 'Hozer ve TRDOCTOR spawn noktasına bir meşe fidanı dikti. Güney ve Kuzey krallıkları o gün kuruldu.'],
   ['2. Sezon', 'Portalın ötesi', 'Sunset, jinsei ve Batu aramıza katıldı. Liman, kiraz meydanı ve gizli tüneller yükseldi.'],
   ['3. Sezon', 'Büyük harita', 'gondorlu ve zekiman ile ekip tamamlandı. Yedi oyuncu, tek harita ve bir gözlemevi.'],
   ['4. Sezon', 'Çok yakında', 'Yeni bir keşif seferi planlanıyor. İlk öğrenen olmak için Discord’a katıl.']];

/* Discord sohbet önizlemesi: [MEMBERS sırası (0'dan), mesaj] */
const CHAT = [[0, 'Ortaçağ Konağı’nın fenerli yolu sonunda bitti 🏡'], [6, 'RGB Mağaza’nın tabelasını yaktım, gece ışıl ışıl!'], [1, 'Shogun Dağ Kalesi’nden bütün vadi görünüyor 🏯'], [2, 'Gondol suya indi, limanda tur atalım 🛶']];
