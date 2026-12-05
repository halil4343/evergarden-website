/* EKLER ana kodu. İçerik için js/extras-data.js dosyasını düzenle. main.js'ten SONRA yüklenmeli. */
(()=>{
if(typeof EXTRAS==='undefined')return;
const X=EXTRAS,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],M=typeof MEMBERS!=='undefined'?MEMBERS:[],
st={g(k){try{return JSON.parse(localStorage.getItem('eg:'+k))}catch(e){return null}},s(k,v){try{localStorage.setItem('eg:'+k,JSON.stringify(v))}catch(e){}}},
el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild},
col=n=>(M.find(m=>m.name===n)||{color:'#46a65a'}).color,
vis=c=>{const h=c.slice(1);return(parseInt(h.slice(0,2),16)*.3+parseInt(h.slice(2,4),16)*.59+parseInt(h.slice(4,6),16)*.11)/255<.28?'#9aa0b4':c};
let AC,sfxOn=false;const ctx=()=>AC||(AC=new(window.AudioContext||window.webkitAudioContext)());

/* ---------- Başarımlar ---------- */
const ACH=[
{id:'hos',i:'🌱',t:'Hoş geldin!',d:'Evergarden’a ilk adımı attın.'},{id:'kasif',i:'🧭',t:'Kaşif',d:'Sayfanın yarısına geldin.'},
{id:'son',i:'🏁',t:'Yolun sonu',d:'Sayfanın en altına indin.'},{id:'ekip',i:'👥',t:'Tam kadro',d:'Yedi oyuncuyla da tanıştın.'},
{id:'don',i:'🌀',t:'Döndür bakalım',d:'Bir 3D modeli sürükleyip çevirdin.'},{id:'dans',i:'💃',t:'Pist senin',d:'Bir karaktere dans ettirdin.'},
{id:'harita',i:'🗺️',t:'Haritacı',d:'Haritada bir iğneye dokundun.'},{id:'video',i:'🎬',t:'Film gecesi',d:'Bir video açtın.'},
{id:'galeri',i:'🖼️',t:'Sanat gezisi',d:'Şeref Duvarı’ndan bir kareye baktın.'},{id:'muzik',i:'🎵',t:'Müzik kulağı',d:'Müziği açtın.'},
{id:'gece',i:'🌙',t:'Gece kuşu',d:'Gökyüzünü geceye çevirdin.'},{id:'dc',i:'💬',t:'Aramıza katıl',d:'Discord düğmesine bastın.'},
{id:'gizli',i:'⌨️',t:'Gizli kod',d:'Eski bir şifreyi buldun.'},{id:'hepsi',i:'👑',t:'Efsane',d:'Bütün başarımları topladın!'}];
const got=new Set(st.g('ach')||[]),toasts=el('<div id="toasts"></div>'),panel=el('<div id="achp"></div>'),
dock=el('<div id="dock"><button id="b-ach" title="Başarımlar">🏆<sup></sup></button><button id="b-mu" title="Müzik">🎵</button><button id="b-tod" title="Gün döngüsü">🕒</button></div>');
document.body.append(toasts,panel,dock);
function chime(){if(!sfxOn)return;try{const a=ctx(),t=a.currentTime;[784,1175,1568].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain(),s=t+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.08,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.5);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+.55)})}catch(e){}}
function badge(){$('sup',dock).textContent=got.size+'/'+ACH.length;panel.innerHTML='<h4>Başarımlar</h4>'+ACH.map(a=>`<div class="ai${got.has(a.id)?'':' lock'}"><span class="ic">${a.i}</span><div><b>${a.t}</b><span>${a.d}</span></div></div>`).join('')}
function confetti(){for(let i=0;i<50;i++){const c=document.createElement('i');c.className='cf';c.textContent=['🌸','💎','⭐','🌱','🎉'][i%5];c.style.cssText=`left:${Math.random()*100}vw;font-size:${16+Math.random()*18}px;animation-duration:${2+Math.random()*2.5}s;animation-delay:${Math.random()}s`;document.body.append(c);setTimeout(()=>c.remove(),6500)}}
function unlock(id){if(got.has(id))return;const a=ACH.find(x=>x.id===id);if(!a)return;got.add(id);st.s('ach',[...got]);
const t=el(`<div class="toast"><span class="ic">${a.i}</span><div><small>Başarım kazanıldı</small><b>${a.t}</b><span>${a.d}</span></div></div>`);toasts.append(t);setTimeout(()=>t.remove(),4800);chime();badge();
if(id==='hepsi')confetti();else if(got.size>=ACH.length-1)unlock('hepsi')}
badge();$('#b-ach').onclick=e=>{e.stopPropagation();panel.classList.toggle('on')};document.addEventListener('click',e=>{if(!e.target.closest('#achp,#b-ach'))panel.classList.remove('on')});

addEventListener('scroll',()=>{const r=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);if(r>.5)unlock('kasif');if(r>.97)unlock('son')},{passive:true});
const seen=new Set(),bio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seen.add(e.target);if(M.length&&seen.size>=M.length)unlock('ekip')}}),{threshold:.4});$$('#crew .band').forEach(b=>bio.observe(b));
let dn=null;
document.addEventListener('pointerdown',e=>{dn=e.target.closest&&e.target.closest('.stg')?{x:e.clientX,m:0}:null});
document.addEventListener('pointermove',e=>{if(dn){dn.m=Math.max(dn.m,Math.abs(e.clientX-dn.x));if(dn.m>50)unlock('don')}});
document.addEventListener('pointerup',e=>{if(dn&&dn.m<6&&e.target.closest&&e.target.closest('#crew .stg'))unlock('dans');dn=null});
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;if(t.closest('.pin,#pl button,#worldmap'))unlock('harita');if(t.closest('[data-dc],a[href*="discord"]'))unlock('dc')},true);
const KK=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let ki=0;
addEventListener('keydown',e=>{ki=e.key===KK[ki]?ki+1:e.key===KK[0]?1:0;if(ki===KK.length){ki=0;unlock('gizli');confetti()}});

/* ---------- Müzik: kendi dosyan yoksa canlı üretilen ortam müziği ---------- */
let mg,timer,nextT=0,step=0,au=null,on=false;
const CH=[[48,52,55,59],[45,48,52,55],[41,45,48,52],[43,47,50,52]],PEN=[72,74,76,79,81,84],fq=n=>440*2**((n-69)/12);
function note(n,t,dur,type,vol,lp,att){const a=ctx(),o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type=type;o.frequency.value=fq(n);f.type='lowpass';f.frequency.value=lp;
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(f);f.connect(g);g.connect(mg);o.start(t);o.stop(t+dur+.1)}
function sched(){const a=ctx();while(nextT<a.currentTime+1.5){const bar=Math.floor(step/8)%4;if(step%8==0)CH[bar].forEach(n=>note(n,nextT,9,'triangle',.05,900,.35));
if(Math.random()<.55)note(PEN[Math.random()*6|0],nextT,2.6,'sine',.05,3000,.01);nextT+=1.1;step++}}
function setMusic(v){on=v;const b=$('#b-mu');b.innerHTML=v?'<span class="eq"><i></i><i></i><i></i></span>':'🎵';sfxOn=v;
if(X.musicFile){if(!au){au=new Audio(X.musicFile);au.loop=true}au.volume=X.musicVolume;v?au.play().catch(()=>{}):au.pause()}
else{const a=ctx();if(v){if(!mg){mg=a.createGain();mg.gain.value=0;const d=a.createDelay(),fb=a.createGain();d.delayTime.value=.45;fb.gain.value=.4;mg.connect(a.destination);mg.connect(d);d.connect(fb);fb.connect(d);d.connect(a.destination)}
a.resume();mg.gain.cancelScheduledValues(a.currentTime);mg.gain.linearRampToValueAtTime(X.musicVolume,a.currentTime+2);nextT=a.currentTime+.1;clearInterval(timer);timer=setInterval(sched,300);sched()}
else if(mg){mg.gain.cancelScheduledValues(a.currentTime);mg.gain.linearRampToValueAtTime(0,a.currentTime+.8);setTimeout(()=>{if(!on)clearInterval(timer)},900)}}
if(v)unlock('muzik')}
$('#b-mu').onclick=()=>setMusic(!on);

/* ---------- Gün / gece gökyüzü ---------- */
const hero=$('#hero')||$('.hero');let tod=()=>false;
if(hero){const sky=el('<div id="sky"><div class="stars"></div></div>'),orb=el('<i id="orb"></i>'),sg=$('.stars',sky);sky.append(orb);
for(let i=0;i<70;i++){const s=document.createElement('i'),z=1+Math.random()*2;s.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*65}%;width:${z}px;height:${z}px;animation-delay:${-Math.random()*3}s`;sg.append(s)}
hero.prepend(sky);
const STOPS=[[0,'#070b22','#16224f'],[5,'#2a2a62','#f08a6a'],[7,'#79c4ee','#d7f1fb'],[12,'#4fb0ec','#bfe6f5'],[17,'#5f9fe6','#ffd29a'],[19,'#3a2f6e','#f0865a'],[21,'#070b22','#16224f'],[24,'#070b22','#16224f']],
rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mx=(a,b,t)=>'rgb('+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t)).join()+')',
MODES=[null,8,12,18.5,23],ICONS=['🕒','🌅','☀️','🌇','🌙'];let mode=0;
tod=()=>{const d=new Date(),h=MODES[mode]==null?d.getHours()+d.getMinutes()/60:MODES[mode],i=STOPS.findIndex((s,j)=>j<STOPS.length-1&&h>=s[0]&&h<STOPS[j+1][0]),a=STOPS[i],b=STOPS[i+1],t=(h-a[0])/(b[0]-a[0]);
sky.style.background=`linear-gradient(${mx(a[1],b[1],t)},${mx(a[2],b[2],t)})`;
const night=h<5?1:h<7?1-(h-5)/2:h<19?0:h<21?(h-19)/2:1;sg.style.opacity=night;
const day=h>=6&&h<18,p=day?(h-6)/12:(h>=18?h-18:h+6)/12;orb.className=day?'sun':'moon';orb.style.left=(8+84*p)+'%';orb.style.top=(72-58*Math.sin(Math.PI*p))+'%';return night>.5};
const dk=tod();if(!document.documentElement.dataset.theme)document.documentElement.dataset.theme=dk?'dark':'light';
$('#b-tod').onclick=()=>{mode=(mode+1)%MODES.length;const n=tod();document.documentElement.dataset.theme=n?'dark':'light';$('#b-tod').textContent=ICONS[mode];if(mode==4)unlock('gece')};
setInterval(()=>{if(mode==0)tod()},60000)}

/* ---------- Bölümler ---------- */
const sec=(id,anchors,html,cls='sec')=>{const s=document.createElement('section');s.className=cls+' ex';s.id=id;s.innerHTML=html;const a=anchors.map(x=>$(x)).find(Boolean);a?a.after(s):($('main')||document.body).append(s);return s};
const L=el('<div id="lb"><button class="x" aria-label="Kapat">✕</button><div class="lbc"></div></div>');document.body.append(L);
const lb=h=>{$('.lbc',L).innerHTML=h;L.classList.add('on')},lc=()=>{L.classList.remove('on');$('.lbc',L).innerHTML=''};
L.onclick=e=>{if(e.target===L||e.target.closest('.x'))lc()};addEventListener('keydown',e=>{if(e.key==='Escape')lc()});

const N=X.nextSeason;
if(N&&N.date&&new Date(N.date)>new Date()){sec('next',['#about'],`<div class="nx rv"><div><b>${N.title}</b><br><small>${N.sub||''}</small></div><div class="cd">${[['d','gün'],['h','saat'],['m','dk'],['s','sn']].map(([k,l])=>`<div><b id="cd-${k}">0</b><span>${l}</span></div>`).join('')}</div></div>`,'');
const tk=()=>{let d=Math.max(0,new Date(N.date)-new Date())/1e3;[['d',86400],['h',3600],['m',60],['s',1]].forEach(([k,n])=>{$('#cd-'+k).textContent=Math.floor(d/n);d%=n})};tk();setInterval(tk,1000)}

const V=X.videos||[];
if(V.length){const vc=(v,i,big)=>`<button class="vc${big?' big':''}" data-i="${i}" style="--c:${col(v.by)}"><span class="vt"${v.id?` style="background-image:url('https://i.ytimg.com/vi/${v.id}/hqdefault.jpg')"`:''}><i class="pl">▶</i>${v.id?'':'<em>Yakında</em>'}</span><span class="vi"><small>${v.tag} · ${v.date}</small><b>${v.title}</b>${big&&v.desc?`<span>${v.desc}</span>`:''}<small>${v.by}</small></span></button>`;
const s=sec('videos',['#map'],`<h2 class="rv">${X.videosTitle}</h2><p class="sub rv">${X.videosSub}</p><div class="vgrid rv">${vc(V[0],0,1)}<div class="vlist">${V.slice(1,5).map((v,i)=>vc(v,i+1)).join('')}</div></div>${X.channelUrl?`<p class="rv" style="margin-top:22px"><a class="btn" href="${X.channelUrl}" target="_blank" rel="noopener">▶ Kanalımıza git</a></p>`:''}`);
s.addEventListener('click',e=>{const b=e.target.closest('.vc');if(!b)return;const v=V[+b.dataset.i];unlock('video');
lb(v.id?`<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><p>${v.title}</p>`:`<p style="font-size:1.1rem">🎬 Bu video henüz eklenmedi.<br>js/extras-data.js içindeki <b>id</b> alanına YouTube video kodunu yaz.</p>`)})}

const H=X.hall||[];
if(H.length){const ss=[...new Set(H.map(h=>h.season))],s=sec('hall',['#videos','#map'],`<h2 class="rv">${X.hallTitle}</h2><p class="sub rv">${X.hallSub}</p><div class="hfil rv"><button class="sm on" data-f="">Hepsi</button>${ss.map(x=>`<button class="sm" data-f="${x}">${x}</button>`).join('')}</div><div class="hgrid rv" id="hg"></div>`);
const draw=f=>{const g=$('#hg');g.innerHTML='';H.forEach((h,i)=>{if(f&&h.season!==f)return;const fg=el(`<figure class="hf" data-i="${i}" style="--c:${col(h.by)}"><div class="hm"></div><figcaption><b>${h.title}</b><span>${h.by} · ${h.season}</span></figcaption></figure>`),im=new Image();im.loading='lazy';im.alt=h.title;im.src=h.img;im.onerror=()=>im.replaceWith(el('<div class="hph">🖼️</div>'));$('.hm',fg).append(im);g.append(fg)})};draw('');
s.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){$$('[data-f]',s).forEach(x=>x.classList.toggle('on',x===b));draw(b.dataset.f);return}
const f=e.target.closest('.hf');if(f){const h=H[+f.dataset.i];unlock('galeri');lb(`<img src="${h.img}" alt="" onerror="this.outerHTML='<p>🖼️ Görsel henüz eklenmedi: ${h.img}</p>'"><p><b>${h.title}</b><br>${h.cap||''}<br><small>${h.by} · ${h.season}</small></p>`)}})}

const B=X.board||[];
if(B.length&&M.length){const s=sec('board',['#hall','#videos','#map'],`<h2 class="rv">${X.boardTitle}</h2><p class="sub rv">${X.boardSub}</p><div class="bb rv"><div class="tick"><div class="tk">${[...X.news,...X.news].join('&nbsp;&nbsp;•&nbsp;&nbsp;')}</div></div><div class="btabs">${B.map((b,i)=>`<button data-i="${i}">${b.icon} ${b.label}</button>`).join('')}</div><div class="brows" id="brows"></div><p class="bstar" id="bstar"></p></div>`);
let cur=0,tm,hov=false;
const show=i=>{cur=i;const b=B[i],mxv=Math.max(...b.vals);$$('.btabs button',s).forEach((x,j)=>x.classList.toggle('on',j===i));
$('#brows').innerHTML=M.map((m,j)=>`<div class="br" style="--c:${vis(m.color)}"><span class="av">${m.name[0].toUpperCase()}</span><b>${m.name}</b><div class="bt"><i data-w="${b.vals[j]/mxv*100}"></i></div><em>${b.vals[j].toLocaleString('tr-TR')}${b.unit||''}</em></div>`).join('');
requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.bt i',s).forEach(x=>x.style.width=x.dataset.w+'%')));
$('#bstar').textContent=`⭐ ${b.icon} ${b.label} panosunda ${M[b.vals.indexOf(mxv)].name} öne çıkıyor. Herkesin katkısı değerli!`};
s.addEventListener('click',e=>{const b=e.target.closest('.btabs button');if(b){show(+b.dataset.i);clearInterval(tm)}});
s.addEventListener('mouseenter',()=>hov=true);s.addEventListener('mouseleave',()=>hov=false);show(0);
tm=setInterval(()=>{if(!hov&&document.visibilityState=='visible')show((cur+1)%B.length)},6500)}

if(X.faq&&X.faq.length)sec('sss',['#rules','#story','#map'],`<h2 class="rv">${X.faqTitle}</h2><div class="faq rv">${X.faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`);
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{threshold:.12});$$('.ex .rv').forEach(x=>rio.observe(x));

/* ---------- Yükleme ekranı ---------- */
const LD=$('#loader')||(()=>{const d=el('<div id="loader" class="pending"></div>');document.body.prepend(d);return d})();
LD.innerHTML=`<div class="ld"><svg class="sprout" viewBox="0 0 120 120"><ellipse cx="60" cy="106" rx="34" ry="8" fill="#3a2a1a"/><path class="st" d="M60 104 C60 84 58 62 62 40"/><path class="lf l1" d="M62 58 C80 50 92 54 98 42 C84 36 68 44 62 58Z"/><path class="lf l2" d="M60 72 C44 64 30 68 24 56 C38 52 54 58 60 72Z"/></svg><h1>${X.loaderTitle}</h1><p class="tip"></p><div class="lbar"><i></i></div><div class="lbtn"><button data-m="1">🎵 Müzikle gir</button><button data-m="0">🔇 Sessiz gir</button></div></div>`;
const bar=$('.lbar i',LD),tip=$('.tip',LD),bt=$('.lbtn',LD);let p=0,done=document.readyState==='complete',ti=0;const t0=performance.now();addEventListener('load',()=>done=true);
tip.textContent=X.tips[0];const tt=setInterval(()=>tip.textContent=X.tips[++ti%X.tips.length],1800);
const lt=setInterval(()=>{p+=((done&&performance.now()-t0>1800?100:88)-p)*.07;bar.style.width=p+'%';
if(p>99){clearInterval(lt);clearInterval(tt);LD.classList.remove('pending');tip.textContent=X.loaderReady;bt.classList.add('show');$('button',bt).focus()}},60);
bt.onclick=e=>{const b=e.target.closest('button');if(!b)return;LD.classList.add('out');setTimeout(()=>LD.remove(),900);if(b.dataset.m=='1')setMusic(true);unlock('hos')};
})();
