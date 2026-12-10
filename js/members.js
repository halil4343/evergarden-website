/* OYUNCU BİLGİLERİ (güncel).
   data.js'ten SONRA, main.js'ten ÖNCE yüklenir ve MEMBERS içindeki aynı isimli oyuncuların üstüne yazar.
   - Renkler css/theme.css'in en üstündeki palette tanımlı (--sari, --kirmizi...). Orada değiştirirsen burası da değişir.
   - Boş bıraktığın alan (slogan, favori blok, açıklama...) sitede hiç görünmez.
   - skills = [emoji, başlık, açıklama]. Açıklama boşsa gösterilmez. */
(()=>{
const DEF={sari:'#ffc400',kirmizi:'#e5202e',camgobegi:'#00c2d1',pembe:'#ff4f9a',siyah:'#15151b',yesil:'#22b14c',mavi:'#2f6bff'};
const C=n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim()||DEF[n];
const YT=(name,h)=>({name,handle:'@'+h,url:'https://www.youtube.com/@'+h});

const YENI=[
{name:'Hozer',color:C('sari'),title:'Güneyin Kralı',role:'',bio:'',emote:'wave',tone:'#e0ac82',hair:'#4a3020',
 skills:[['🚜','Farm ve redstone',''],['🏗️','Build',''],['🌿','Yosun farmı','']],
 weak:'5’li fener olmadan duramaz',fav:'Yosun bloğu',quote:'',since:'',yt:YT('Halil','bullhozer')},

{name:'TRDOCTOR',color:C('kirmizi'),title:'Kuzeyin Kralı',role:'',bio:'',emote:'threat',tone:'#f1c9a5',hair:'#2b2b33',
 skills:[['⛰️','Dağ yapma',''],['🏯','Devasa projeler','']],
 weak:'Iron golem',fav:'Mangrov odunu',quote:'Kuzey asla unutmaz',since:'',yt:YT('TRDoctor','TRDoctor')},

{name:'Sunset',color:C('camgobegi'),title:'Yüksek Dağların Hükümdarı',role:'',bio:'',emote:'moonwalk',tone:'#d9a77d',hair:'#e8833a',
 skills:[['⚔️','PvP',''],['💀','Ölüm sayısı','']],
 weak:'Yol yapmak ve hayatta kalmak',fav:'',quote:'',since:'',yt:YT('Enes','Sunset5445')},

{name:'jinsei',color:C('pembe'),title:'End Yolunun Bekçisi',role:'',bio:'',emote:'crown',tone:'#f6d3b8',hair:'#e7a3c0',
 skills:[['🏛️','İtalyan mimarisi',''],['🌾','#1 Savanna hater',''],['🙏','Jinsei sağoluyor','']],
 weak:'İç mimari',fav:'',quote:'',since:'',yt:YT('Mert','JinseiSagolayan')},

{name:'Batu',color:C('siyah'),title:'Karanlıkların Şövalyesi',role:'',bio:'',emote:'sword',tone:'#c68d62',hair:'#15151a',
 skills:[['🐌','Lag yapan buildler yapma',''],['⭕','Bazı tip daireler yapmayı sever','']],
 weak:'Oyuna girme',fav:'',quote:'',since:'',yt:YT('Batuhan','Batuhan.Erdem06')},

{name:'gondorlu',color:C('yesil'),title:'Uzak Diyarlardan Gelen Dost',role:'',bio:'',emote:'macarena',tone:'#e8b48f',hair:'#6b4a2b',
 skills:[['🎯','“Geymont”',''],['🌉','Uzun yol ve köprüler çekme',''],['6️⃣','Sezon 6',''],['😴','AFK kalma','']],
 weak:'Farm yapma',fav:'',quote:'',since:'',yt:YT('Arda','GondorluTv')},

{name:'zekiman',color:C('mavi'),title:'Sayın Hakim',role:'',bio:'',emote:'griddy',tone:'#f0c8a0',hair:'#3b6ea5',
 skills:[['🐾','Hayvanları çok sever',''],['📋','Ctrl+C Ctrl+V','']],
 weak:'Balta ile PvP sevmez',fav:'',quote:'',since:'',yt:null}
];
YENI.forEach(n=>{const o=MEMBERS.find(m=>m.name.toLowerCase()===n.name.toLowerCase());o?Object.assign(o,n):MEMBERS.push(n)});
})();
