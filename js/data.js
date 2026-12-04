/* ===================== EVERGARDEN SMP: TÜM İÇERİK BURADA =====================
   Yazıları değiştir, dosyayı kaydet, sayfayı yenile. Başka dosyaya dokunmana gerek yok.
   - Yazılarda HTML kullanabilirsin (örneğin <br> satır atlatır).
   - Tırnak yerine ’ işaretini kullan, yoksa site bozulur.
   - Çoğu bilgi "uydurma yer tutucu"dur; gerçeğiyle değiştir. */

const SITE={
siteTitle:'Evergarden SMP',siteName:'Evergarden',
discord:'https://discord.gg/BURAYA-DAVET-KODUN',   /* <- Discord davet linkini buraya yapıştır */
navCrew:'Ekip',navBuilds:'Yapılar',navMap:'Harita',navDiscord:'Discord',
heroTitle:'Evergarden<br>SMP',
heroLead:'Yedi arkadaş, tek bir dünya ve hiç durmadan büyüyen bir bahçe.',
heroBtn:'💬 Discord’a katıl',
heroNote:'Rahat bir whitelist’li hayatta kalma sunucusu',
aboutTitle:'Minecraft’ın bizim köşemiz',
aboutText:'Evergarden, yedi arkadaşın kurduğu sakin bir hayatta kalma sunucusu. Büyük yapılar kuruyor, daha büyük çiftlikler yapıyor ve her sezonu dünyayı biraz daha yeşillendirmek için kullanıyoruz.',
crewTitle:'Ekiple tanış',crewSub:'Yedi oyuncu, yedi renk. Skin’i sürükleyerek döndür, dokunarak el salladır.',
skillsLabel:'Uzmanlık alanları',weakLabel:'Zayıf noktası',favLabel:'Favori blok',sinceLabel:'Katılım',
buildsTitle:'Öne çıkan yapılar',buildsSub:'En gurur duyduğumuz eserler, blok blok yeniden kuruldu. Etrafına bakmak için sürükle.',builderLabel:'Yapan:',
mapTitle:'Dünya haritası',mapSub:'Yapılarımızı gezmek için parlayan bir iğneye dokun.',
storyTitle:'Hikâyemiz',storySub:'Tek bir fidanın bir dünyaya dönüşme hikâyesi.',
rulesTitle:'Bahçe kuralları',rulesSub:'Dört basit kural Evergarden’ı herkes için keyifli tutar.',
dcTitle:'Discord’a katıl',
dcText:'Ekiple sohbet et, yaptıklarını paylaş, whitelist’ini al ve bir sonraki seferin ne zaman başlayacağını ilk sen öğren.',
dcBtn:'💬 Discord’a katıl',chatChannel:'#genel',
footer:'Evergarden ekibi tarafından 💚 ile yapıldı'};

/* [sayı, sonuna eklenen işaret, yazı] */
const STATS=[[7,'','Oyuncu'],[3,'','Sezon'],[120,'+','Yapı'],[3000,'+','Oyun saati']];

/* OYUNCULAR
   color  = oyuncunun rengi (bölümü bu renkte olur)
   tone / hair = skin dosyası yoksa çizilen yedek skin'in ten ve saç rengi
   skin   = (isteğe bağlı) farklı bir skin yolu. Yazmazsan images/skins/oyuncuadi.png aranır (küçük harfle)
   skills = [emoji, başlık, açıklama] (istediğin kadar ekleyebilirsin) */
const MEMBERS=[
{name:'Hozer',color:'#f2c230',title:'Güneyin Kralı',role:'Çöl mimarı ve ticaret ustası',tone:'#e0ac82',hair:'#4a3020',
bio:'Güneyin sıcak çöllerinde kumtaşından saraylar dikti. Köylülerle takas yapmayı çok sever, cebinde zümrüt hiç eksik olmaz.',
skills:[['🏰','Kale inşası','Kumtaşından saraylar, kuleler ve surlar.'],['🌵','Çöl keşfi','Her tapınağın ve kuyunun yerini bilir.'],['💰','Köylü ticareti','Sunucunun takas salonu onun eseri.']],
weak:'Geceleri yatağını bir türlü bulamaz.',fav:'Kesilmiş Kumtaşı',quote:'Güneş batsa bile krallık ayakta kalır.',since:'1. Sezon'},
{name:'TRDOCTOR',color:'#e0443e',title:'Kuzeyin Kralı',role:'Buz savaşçısı ve iksir doktoru',tone:'#f1c9a5',hair:'#2b2b33',
bio:'Karlı dağların efendisi. Hem kılıç kullanır hem de herkesin canını kurtaran iksirleri hazırlar. Kuzeyde ondan izinsiz kimse yürümez.',
skills:[['⚔️','PvP savaşı','Duello arenasının yenilmez ismi.'],['🧪','İksir ustalığı','Şifa, hız ve ateş direnci iksirleri hazır.'],['❄️','Buz mimarisi','Karlı kuleler ve buzdan köprüler.']],
weak:'Creeper sesi duyunca olduğu yerde zıplar.',fav:'Mavi Buz',quote:'Soğuk kalpler değil, soğuk kafalar kazanır.',since:'1. Sezon'},
{name:'Sunset',color:'#22c3d6',title:'Günbatımı Lordu',role:'Liman ustası ve denizci',tone:'#d9a77d',hair:'#e8833a',
bio:'Limanı denizin dibinden çıkardı. Her akıntıyı, her batık harabeyi ve en güzel gün batımı noktasını bilir.',
skills:[['⚓','Gemi yapımı','Limandaki bütün gemiler onun elinden.'],['🎣','Balık çiftlikleri','Sandıklar hiç boş kalmaz.'],['🌅','Renk paletleri','Her yapıya gün batımı havası verir.']],
weak:'Nether sıcağına hiç dayanamaz.',fav:'Prizmarin',quote:'Deniz her zaman bir şey verir.',since:'2. Sezon'},
{name:'jinsei',color:'#ec6fa5',title:'Kiraz Çiçeği Prensesi',role:'Bahçıvan ve dekoratör',tone:'#f6d3b8',hair:'#e7a3c0',
bio:'Spawn noktasındaki kiraz bahçesinin sahibi. Çiçek, arı ve bal olan her yerde onu bulursunuz.',
skills:[['🌸','Kiraz bahçeleri','Her köşe çiçek açar.'],['🐝','Arıcılık','Bal ve bal peteği stoğu hep dolu.'],['🎨','İç mekân tasarımı','Evleri sıcacık ve rengârenk yapar.']],
weak:'Zombi görünce önce kaçar, sonra düşünür.',fav:'Kiraz Yaprağı',quote:'Önce ek, sonra teşekkür et.',since:'2. Sezon'},
{name:'Batu',color:'#2a2a30',title:'Gölgelerin Şövalyesi',role:'Madenci ve gizli üs mimarı',tone:'#c68d62',hair:'#15151a',
bio:'Sessiz, hızlı ve hep bir adım önde. Gizli geçitleri ve tuzakları ondan başkası bulamaz.',
skills:[['⛏️','Derin madencilik','Elmasın yerini kokusundan bilir.'],['🕵️','Gizli üsler','Kimsenin bilmediği tüneller ağı.'],['🌑','Gece savaşı','Karanlıkta daha tehlikeli.']],
weak:'Mağarada meşale koymayı sürekli unutur.',fav:'Obsidyen',quote:'Işığı herkes görür, gölgeyi ben.',since:'2. Sezon'},
{name:'gondorlu',color:'#46a65a',title:'Beyaz Şehrin Bekçisi',role:'Orman koruyucusu ve okçu',tone:'#e8b48f',hair:'#6b4a2b',
bio:'Ağaç evlerden kale surlarına kadar ormanın her yapısı onun elinden çıktı. Gondor’a olan sevgisini her taşta görürsünüz.',
skills:[['🌳','Ağaç evler','Köprülerle birbirine bağlı dev ağaç şehirleri.'],['🏹','Okçuluk','Surlardan düşmanı daha gelmeden yakalar.'],['🥕','Çiftçilik','Kale mutfağının bütün sebzesi onun bahçesinden.']],
weak:'Pillager baskınında panikleyip yanlış sandığı açar.',fav:'Ladin Kütüğü',quote:'Gondor yardım ister, biz geliriz.',since:'3. Sezon'},
{name:'zekiman',color:'#3b82f6',title:'Kızıltaşın Bilgesi',role:'Mühendis ve büyücü',tone:'#f0c8a0',hair:'#3b6ea5',
bio:'Sunucunun otomatik çiftliklerini, sıralama salonunu ve kimsenin istemediği ama herkesin kullandığı treni yaptı.',
skills:[['⚙️','Kızıltaş makineleri','Pistondan otomatik kapıya, her şey çalışır.'],['🧠','Otomatik çiftlik','Demir, altın ve ağaç kendiliğinden gelir.'],['📚','Büyü ve enchant','En iyi kitaplar onda.']],
weak:'Bir piston fazla koyup sunucuyu kasar.',fav:'Gözlemci',quote:'Otomatik yapılabiliyorsa yapılır.',since:'3. Sezon'}];

/* YAPILAR
   by    = yapan oyuncunun adı (MEMBERS'taki isimle aynı yaz, rengi oradan gelir)
   x, y  = haritadaki iğnenin yeri (0-640 ve 0-420)
   model = js/builds-3d.js içindeki 3D modelin sırası (0'dan başlar)
   img   = ekran görüntüsü yolu. Dosyayı images/builds içine atarsan 3D model yerine fotoğraf görünür */
const BUILDS=[
{name:'Kiraz Çiçeği Meydanı',emoji:'🌸',by:'jinsei',coord:'X 0, Z 0',x:300,y:255,model:0,img:'images/builds/kiraz-meydani.png',desc:'Her yeni oyuncunun karşılandığı çiçekli meydan. Ortasında dilek kuyusu ve dev bir kiraz ağacı var.'},
{name:'Gondor Ağaç Evi',emoji:'🌳',by:'gondorlu',coord:'X -420, Z -310',x:195,y:160,model:1,img:'images/builds/agac-evi.png',desc:'Halat köprülerle bağlı dev bir ağaç ev. Yapraklarının arasında gizli bir kütüphane saklı.'},
{name:'Kızıltaş Fabrikası',emoji:'⚙️',by:'zekiman',coord:'X 260, Z -90',x:385,y:215,model:2,img:'images/builds/fabrika.png',desc:'Demir golem çiftliği, dev sıralama salonu ve spawn’a kadar uzanan bir tren hattı.'},
{name:'Kuzey Zirvesi',emoji:'❄️',by:'TRDOCTOR',coord:'X 610, Z -380',x:455,y:150,model:3,img:'images/builds/kuzey-zirvesi.png',desc:'Kuzeyin Kralı’nın karlı kalesi. İçinden geçilebilen bir ametist jeodu ve fenerli tüneller var.'},
{name:'Güney Kapısı',emoji:'🔥',by:'Hozer',coord:'X 700, Z 240',x:470,y:275,model:4,img:'images/builds/guney-kapisi.png',desc:'Çölün ortasındaki Nether portalını koruyan kumtaşı kale. Dostane düellolar için bir arenası var.'},
{name:'Günbatımı Limanı',emoji:'⚓',by:'Sunset',coord:'X -820, Z 410',x:120,y:300,model:5,img:'images/builds/liman.png',desc:'Gemilerle, balıkçı iskeleleriyle ve denizcilere yol gösteren bir deniz fenerli liman.'},
{name:'Gölge Gözlemevi',emoji:'🔭',by:'Batu',coord:'X 90, Z -560',x:350,y:100,model:6,img:'images/builds/gozlemevi.png',desc:'Mor kubbeli gözlemevi. Altında Batu’nun gizli tünelleri ve dünya haritası saklı.'}];

/* HARİTA: image = gerçek harita görüntüsü (640x420 oranında). Dosya yoksa çizilmiş harita görünür.
   labels = [yazı, x, y] bölge isimleri */
const MAP={image:'images/harita.png',labels:[['Fısıldayan Orman',200,208],['Güneş Çölü',470,314],['Buzul Zirveler',455,190],['Kiraz Bahçesi',300,300]]};

/* [emoji, başlık, açıklama] */
const RULES=[['💚','Saygılı ol','Önce arkadaşız, sonra oyuncu.'],['🚫','Grief yapma','Sana ait olmayan şeyi kırma, alma.'],['🌳','Doğaya uy','Yapıyı biyoma uydur, kestiğin ağacı yeniden dik.'],['💬','Önce sor','Büyük bir proje mi planlıyorsun? Önce ekibe haber ver.']];

/* [sezon, başlık, açıklama] */
const STORY=[
['1. Sezon','İlk fidan','Hozer ve TRDOCTOR spawn noktasına bir meşe fidanı dikti. Güney ve Kuzey krallıkları o gün kuruldu.'],
['2. Sezon','Portalın ötesi','Sunset, jinsei ve Batu aramıza katıldı. Liman, kiraz meydanı ve gizli tüneller yükseldi.'],
['3. Sezon','Büyük harita','gondorlu ve zekiman ile ekip tamamlandı. Yedi oyuncu, tek harita ve bir gözlemevi.'],
['4. Sezon','Çok yakında','Yeni bir keşif seferi planlanıyor. İlk öğrenen olmak için Discord’a katıl.']];

/* Discord sohbet önizlemesi: [MEMBERS sırası (0'dan), mesaj] */
const CHAT=[[0,'Güney Kapısı’nın çatısı sonunda bitti 🔥'],[6,'Fabrikayı çalıştırdım. Lütfen içine taş atmayı bırakın.'],[1,'Kuzeyde kar fırtınası var, kimse dışarı çıkmasın ❄️'],[2,'Limanda gün batımı çok güzel, gelin görün 🌅']];
