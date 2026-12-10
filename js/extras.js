/* EKLER ana kodu. İçerik için js/extras-data.js dosyasını düzenle. main.js'ten SONRA yüklenmeli. */
(()=>{
if(typeof EXTRAS==='undefined')return;
const X=EXTRAS,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],M=typeof MEMBERS!=='undefined'?MEMBERS:[],
st={g(k){try{return JSON.parse(localStorage.getItem('eg:'+k))}catch(e){return null}},s(k,v){try{localStorage.setItem('eg:'+k,JSON.stringify(v))}catch(e){}}},
el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild},
col=n=>(M.find(m=>m.name===n)||{color:'#46a65a'}).color,
vis=c=>{const h=c.slice(1);return(parseInt(h.slice(0,2),16)*.3+parseInt(h.slice(2,4),16)*.59+parseInt(h.slice(4,6),16)*.11)/255<.28?'#9aa0b4':c};


/* ---------- Başarımlar ---------- */
const ACH=[
{id:'hos',i:'🌱',t:'Hoş geldin!',d:'Evergarden’a ilk adımı attın.'},{id:'kasif',i:'🧭',t:'Kaşif',d:'Sayfanın yarısına geldin.'},
{id:'son',i:'🏁',t:'Yolun sonu',d:'Sayfanın en altına indin.'},{id:'ekip',i:'👥',t:'Tam kadro',d:'Yedi oyuncuyla da tanıştın.'},
{id:'don',i:'🌀',t:'Döndür bakalım',d:'Bir 3D modeli sürükleyip çevirdin.'},{id:'dans',i:'💃',t:'Pist senin',d:'Bir karaktere dans ettirdin.'},
{id:'harita',i:'🗺️',t:'Haritacı',d:'Haritada bir iğneye dokundun.'},{id:'video',i:'🎬',t:'Film gecesi',d:'Bir video açtın.'},
{id:'galeri',i:'🖼️',t:'Sanat gezisi',d:'Şeref Duvarı’ndan bir kareye baktın.'},
{id:'gece',i:'🌙',t:'Gece kuşu',d:'Gökyüzünü geceye çevirdin.'},{id:'dc',i:'💬',t:'Aramıza katıl',d:'Discord düğmesine bastın.'},
{id:'gizli',i:'⌨️',t:'Gizli kod',d:'Eski bir şifreyi buldun.'},{id:'hepsi',i:'👑',t:'Efsane',d:'Bütün başarımları topladın!'}];
const got=new Set(st.g('ach')||[]),toasts=el('<div id="toasts"></div>'),panel=el('<div id="achp"></div>'),
dock=el('<div id="dock"><button id="b-ach" title="Başarımlar">🏆<sup></sup></button><button id="b-tod" title="Gün döngüsü">🕒</button></div>');
document.body.append(toasts,panel,dock);
function badge(){$('sup',dock).textContent=got.size+'/'+ACH.length;panel.innerHTML='<h4>Başarımlar</h4>'+ACH.map(a=>`<div class="ai${got.has(a.id)?'':' lock'}"><span class="ic">${a.i}</span><div><b>${a.t}</b><span>${a.d}</span></div></div>`).join('')}
function confetti(){for(let i=0;i<50;i++){const c=document.createElement('i');c.className='cf';c.textContent=['🌸','💎','⭐','🌱','🎉'][i%5];c.style.cssText=`left:${Math.random()*100}vw;font-size:${16+Math.random()*18}px;animation-duration:${2+Math.random()*2.5}s;animation-delay:${Math.random()}s`;document.body.append(c);setTimeout(()=>c.remove(),6500)}}
function unlock(id){if(got.has(id))return;const a=ACH.find(x=>x.id===id);if(!a)return;got.add(id);st.s('ach',[...got]);
const t=el(`<div class="toast"><span class="ic">${a.i}</span><div><small>Başarım kazanıldı</small><b>${a.t}</b><span>${a.d}</span></div></div>`);toasts.append(t);setTimeout(()=>t.remove(),4800);badge();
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

/* ---------- Gün / gece gökyüzü ---------- */
const hero=$('#hero')||$('.hero');let tod=()=>false;
if(hero){const sky=el('<div id="sky"><div class="stars"></div></div>'),orb=el('<i id="orb"></i>'),sg=$('.stars',sky);sky.append(orb);
for(let i=0;i<70;i++){const s=document.createElement('i'),z=1+Math.random()*2;s.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*65}%;width:${z}px;height:${z}px;animation-delay:${-Math.random()*3}s`;sg.append(s)}
hero.prepend(sky);
const STOPS=[[0,'#050a2a','#14246b'],[5,'#3a2a7a','#ff7a45'],[7,'#2aa4ff','#8fe0ff'],[12,'#0f8cff','#6fd3ff'],[17,'#3d8bff','#ffc266'],[19,'#4a2a8a','#ff6a3d'],[21,'#050a2a','#14246b'],[24,'#050a2a','#14246b']],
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

const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(X.videosEndpoint){
const dt=d=>new Date(d).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}),
vc=(v,i,big)=>`<button class="vc${big?' big':''}" data-i="${i}" style="--c:${col(v.channel)}"><span class="vt" style="background-image:url('${v.thumb}')"><i class="pl">▶</i></span><span class="vi"><small>${esc(v.channel)} · ${dt(v.published)}</small><b>${esc(v.title)}</b></span></button>`;
const s=sec('videos',['#map'],`<h2 class="rv">${X.videosTitle}</h2><p class="sub rv">${X.videosSub}</p><div class="chn rv">${(X.channels||[]).map(c=>`<a class="sm" href="https://www.youtube.com/@${c.h}" target="_blank" rel="noopener" style="--c:${col(c.k)}">▶ ${c.k}</a>`).join('')}</div><div id="vbox" class="rv"><p class="sub">Videolar yükleniyor…</p></div>`);
let V=[],flt='';const pool=()=>flt?V.filter(v=>v.channel===flt):V;
const draw=()=>{const L=pool();$('#vbox').innerHTML=L.length?`<div class="hfil">${['',...new Set(V.map(v=>v.channel))].map(c=>`<button class="sm${c===flt?' on':''}" data-c="${esc(c)}">${esc(c)||'Hepsi'}</button>`).join('')}</div><div class="vgrid">${vc(L[0],0,1)}<div class="vlist">${L.slice(1,5).map((v,i)=>vc(v,i+1)).join('')}</div></div>`:'<p class="sub">Henüz video yok.</p>'};
fetch(X.videosEndpoint).then(r=>r.json()).then(d=>{V=(d.videos||[]).filter(v=>!v.short);if(!V.length)throw 0;draw()}).catch(()=>{$('#vbox').innerHTML='<p class="sub">Videolar şu an yüklenemedi. Yukarıdaki kanallardan izleyebilirsin.</p>'});
s.addEventListener('click',e=>{const f=e.target.closest('[data-c]');if(f){flt=f.dataset.c;draw();return}
const b=e.target.closest('.vc');if(!b)return;const v=pool()[+b.dataset.i];if(!v)return;unlock('video');
lb(`<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><p>${esc(v.title)}</p>`)})}

const H=X.hall||[];
if(H.length){const ss=[...new Set(H.map(h=>h.season))],s=sec('hall',['#videos','#map'],`<h2 class="rv">${X.hallTitle}</h2><p class="sub rv">${X.hallSub}</p><div class="hfil rv"><button class="sm on" data-f="">Hepsi</button>${ss.map(x=>`<button class="sm" data-f="${x}">${x}</button>`).join('')}</div><div class="hgrid rv" id="hg"></div>`);
const draw=f=>{const g=$('#hg');g.innerHTML='';H.forEach((h,i)=>{if(f&&h.season!==f)return;const fg=el(`<figure class="hf" data-i="${i}" style="--c:${col(h.by)}"><div class="hm"></div><figcaption><b>${h.title}</b><span>${h.by} · ${h.season}</span></figcaption></figure>`),im=new Image();im.loading='lazy';im.alt=h.title;im.src=h.img;im.onerror=()=>im.replaceWith(el('<div class="hph">🖼️</div>'));$('.hm',fg).append(im);g.append(fg)})};draw('');
s.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){$$('[data-f]',s).forEach(x=>x.classList.toggle('on',x===b));draw(b.dataset.f);return}
const f=e.target.closest('.hf');if(f){const h=H[+f.dataset.i];unlock('galeri');lb(`<img src="${h.img}" alt="" onerror="this.outerHTML='<p>🖼️ Görsel henüz eklenmedi: ${h.img}</p>'"><p><b>${h.title}</b><br>${h.cap||''}<br><small>${h.by} · ${h.season}</small></p>`)}})}

const BC=X.boardCats||[];let B=[],msg='Veriler yükleniyor…';
if(X.boardEndpoint&&M.length){
const s=sec('board',['#hall','#videos','#map'],`<h2 class="rv">${X.boardTitle}</h2><p class="sub rv">${X.boardSub}</p><div class="bb rv"><div class="tick"><div class="tk" id="tk"></div></div><div class="btabs" id="btabs"></div><div class="brows" id="brows"></div><p class="bstar" id="bstar"></p><p class="bstar bsrc" id="bsrc"></p></div>`);
let cur=0,tm,hov=false,stamp='';
const fmt=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:1}),top=b=>M[b.vals.indexOf(Math.max(...b.vals))].name,
show=i=>{if(!B.length)return;cur=i%B.length;const b=B[cur],mxv=Math.max(...b.vals,1),ord=M.map((m,j)=>j);if(X.boardSort)ord.sort((a,c)=>b.vals[c]-b.vals[a]);
$$('#btabs button').forEach((x,j)=>x.classList.toggle('on',j===cur));
$('#brows').innerHTML=ord.map((j,n)=>{const m=M[j];return`<div class="br" style="--c:${vis(m.color)}"><span class="av">${X.boardSort?n+1:m.name[0].toUpperCase()}</span><b>${m.name}</b><div class="bt"><i data-w="${b.vals[j]/mxv*100}"></i></div><em>${fmt(b.vals[j])}${b.unit||''}</em></div>`}).join('');
requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.bt i',s).forEach(x=>x.style.width=x.dataset.w+'%')));
$('#bstar').textContent=Math.max(...b.vals)>0?`⭐ ${b.icon} ${b.label} panosunda ${top(b)} öne çıkıyor. Herkesin katkısı değerli!`:''},
paint=()=>{
if(!B.length){$('#btabs').innerHTML='';$('#tk').textContent='';$('#bstar').textContent='';$('#bsrc').textContent='';$('#brows').innerHTML=`<p class="bempty">${msg}</p>`;return}
$('#btabs').innerHTML=B.map((b,i)=>`<button data-i="${i}">${b.icon} ${b.label}</button>`).join('');
$('#tk').textContent=[...B,...B].filter(b=>Math.max(...b.vals)>0).map(b=>`${b.icon} ${b.label}: ${top(b)} öne çıkıyor`).join('   •   ');
$('#bsrc').textContent='Canlı veriler'+stamp;show(0)},
mk=pl=>{const mem=M.map(m=>pl.find(p=>p.name.toLowerCase()===m.name.toLowerCase())||{stats:{}});
const o=BC.map(c=>{const re=new RegExp(c.match,'i');return{icon:c.icon,label:c.label,unit:c.unit||'',vals:mem.map(p=>Math.round(Object.entries(p.stats).reduce((a,[k,v])=>re.test(k)?a+v:a,0)/(c.div||1)*10)/10)}}).filter(c=>c.vals.some(v=>v>0));
if(o.length)return o;const keys=[...new Set(pl.flatMap(p=>Object.keys(p.stats)))].slice(0,8);
return keys.map(k=>({icon:'📊',label:k.split(/[.:]/).pop().replace(/_/g,' '),unit:'',vals:mem.map(p=>p.stats[k]||0)}))};
s.addEventListener('click',e=>{const b=e.target.closest('#btabs button');if(b){show(+b.dataset.i);clearInterval(tm)}});
s.addEventListener('mouseenter',()=>hov=true);s.addEventListener('mouseleave',()=>hov=false);
paint();tm=setInterval(()=>{if(!hov&&B.length&&document.visibilityState=='visible')show(cur+1)},6500);
/* Sadece gerçek veri gösterilir. Veri yoksa sayı uydurulmaz, nedeni yazılır. */
fetch(X.boardEndpoint).then(r=>r.json()).then(d=>{const b=d.players&&d.players.length?mk(d.players):[];
if(b.length){B=b;if(d.updatedAt)stamp=' · son güncelleme '+new Date(d.updatedAt).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'})}
else msg=d.ok===false?'İstatistik sunucusuna ulaşılamadı: '+esc(d.error||'bilinmeyen hata'):'Henüz istatistik gelmedi. Mod Gist’e veri gönderince burada görünecek.';
paint()}).catch(()=>{msg='İstatistik sunucusuna ulaşılamadı. Sitenin Vercel’de yayında olduğundan ve /api/leaderboard adresinin açıldığından emin ol.';paint()})}

if(X.faq&&X.faq.length)sec('sss',['#rules','#story','#map'],`<h2 class="rv">${X.faqTitle}</h2><div class="faq rv">${X.faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`);
/* ---------- Discord widget (sadece çevrimiçi üyeler) ve üye kartı temizliği ---------- */
const dcOld=$('#chat');
if(dcOld&&X.discordWidget){const n=el(`<div class="dcwidget"><iframe src="https://discord.com/widget?id=${X.discordWidget}&theme=dark" width="350" height="500" allowtransparency="true" frameborder="0" sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"></iframe></div>`);dcOld.replaceWith(n)}
$$('#crew .band').forEach(b=>{
const ti=$('.ti',b),h=$('h3',b);if(ti&&h&&!h.contains(ti)){h.append(' ');h.append(ti)}
$$('.meta div',b).forEach(d=>{const v=$('b',d),t=v?v.textContent.trim():'';if(/Katılım/i.test(d.textContent)||!t||t==='undefined')d.remove()});
const mt=$('.meta',b);if(mt&&!mt.children.length)mt.remove();
$$('blockquote',b).forEach(q=>{if(!q.textContent.replace(/[“”"\s]/g,'')||/undefined/.test(q.textContent))q.remove()});
$$('.tile p',b).forEach(p=>{const t=p.textContent.trim();if(!t||t==='undefined')p.remove()});
$$('.yt-card',b).forEach(a=>{if((a.getAttribute('href')||'').length<8)a.remove()})});

const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{threshold:.12});$$('.ex .rv').forEach(x=>rio.observe(x));

/* ---------- Yükleme ekranı (kendiliğinden kapanır) ---------- */
const LD=$('#loader')||(()=>{const d=el('<div id="loader" class="pending"></div>');document.body.prepend(d);return d})();
LD.innerHTML=`<div class="ld"><svg class="sprout" viewBox="0 0 120 120"><ellipse cx="60" cy="106" rx="34" ry="8" fill="#3a2a1a"/><path class="st" d="M60 104 C60 84 58 62 62 40"/><path class="lf l1" d="M62 58 C80 50 92 54 98 42 C84 36 68 44 62 58Z"/><path class="lf l2" d="M60 72 C44 64 30 68 24 56 C38 52 54 58 60 72Z"/></svg><h1>${X.loaderTitle}</h1><p class="tip"></p><div class="lbar"><i></i></div></div>`;
const bar=$('.lbar i',LD),tip=$('.tip',LD);let p=0,done=document.readyState==='complete',ti=0;const t0=performance.now();addEventListener('load',()=>done=true);
tip.textContent=X.tips[0];const tt=setInterval(()=>tip.textContent=X.tips[++ti%X.tips.length],1500);
const lt=setInterval(()=>{p+=((done&&performance.now()-t0>1600?100:88)-p)*.08;bar.style.width=p+'%';
if(p>99){clearInterval(lt);clearInterval(tt);LD.classList.remove('pending');LD.classList.add('out');setTimeout(()=>LD.remove(),900);unlock('hos')}},60);
})();
