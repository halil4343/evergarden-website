/* EMOTE KÜTÜPHANESİ: sadece karakterin üstüne basınca oynar, ayrı düğme yok.
   Hozer el sallama, TRDOCTOR tehditkar, Sunset moonwalk, jinsei taç takma, Batu iki elle kılıç saplama, gondorlu makarena, zekiman griddy.
   Bağlama (main.js, player(m) içinde; ayrıntı OKU-BENI-V2.md):
     const rig={P,head,rA,lA,rL,lL};
     karaktere tıklanınca:   it.em0=it.t;
     upd(t,it) başında:      if(it.em0!=null&&EMOTES.run(rig,EMOTES.of[m.name],t-it.em0))return;
   Açılar radyan. Kol: rotation.z yana (sağ kol - dışarı, sol kol + dışarı), rotation.x öne (-) / arkaya (+). */
(()=>{
const K=['P','head','rA','lA','rL','lL'],PI=Math.PI,S=Math.sin,C=Math.cos,
W=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI,mk=()=>({rotation:{x:0,y:0,z:0},position:{x:0,y:0,z:0}}),cl=(v,a,b)=>Math.max(a,Math.min(b,v));

/* Taç (başın üstünde) ve kılıç (karakter grubunda) modelleri, ilk dansta bir kez oluşturulur */
function props(rig){
  if(rig._pr||typeof THREE==='undefined')return;rig._pr=1;
  const M=c=>new THREE.MeshLambertMaterial({color:c}),
  bx=(g,w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o)},gold=M('#ffd21f');
  const cr=new THREE.Group();bx(cr,9,1.6,9,0,.8,0,gold);[[-3.6,-3.6],[3.6,-3.6],[-3.6,3.6],[3.6,3.6],[0,0]].forEach(([x,z])=>bx(cr,1.6,2.8,1.6,x,3,z,gold));
  cr.visible=false;rig.head.add(cr);rig.crown=cr;
  const sw=new THREE.Group();bx(sw,1.4,13,.8,0,6.5,0,M('#d7e0ea'));bx(sw,5.5,1,1.4,0,0,0,M('#8a5a2b'));bx(sw,1,3.6,1,0,-2,0,M('#5a3a1b'));
  sw.visible=false;rig.P.add(sw);rig.sword=sw}

const E=window.EMOTES={
of:{Hozer:'wave',TRDOCTOR:'threat',Sunset:'moonwalk',jinsei:'crown',Batu:'sword',gondorlu:'macarena',zekiman:'griddy'},
list:['wave','threat','moonwalk','crown','sword','macarena','griddy'],
label:{wave:'El sallama (Hozer)',threat:'Tehditkar (TRDOCTOR)',moonwalk:'Moonwalk (Sunset)',crown:'Taç takma (jinsei)',sword:'Kılıç saplama (Batu)',macarena:'Makarena (gondorlu)',griddy:'Griddy (zekiman)'},

/* Hozer: sağ kolu kaldırıp neşeyle sallar */
wave:{dur:5,fn(p,t){const w=S(t*10);p.rA.rotation.z=-2.7+.45*w;p.rA.rotation.x=-.15;p.lA.rotation.z=.12;p.lA.rotation.x=.1*S(t*3);
 p.head.rotation.z=.16+.05*w;p.head.rotation.y=-.15;p.P.rotation.z=.04;p.P.position.y=Math.abs(S(t*5))*.5}},

/* TRDOCTOR: öne eğilir, başı eğik, yumruğu sallayıp ileri yürür */
threat:{dur:6,fn(p,t){const s=S(t*3);p.P.rotation.x=.14;p.P.position.z=2.5+2*s;p.head.rotation.x=.4;p.head.rotation.y=.25*S(t*1.5);
 p.rA.rotation.x=-1.55-.3*Math.abs(S(t*3));p.rA.rotation.z=-.1;p.lA.rotation.x=-.4+.2*S(t*6);p.lA.rotation.z=.25;
 p.rL.rotation.x=-.35*s;p.lL.rotation.x=.35*s;p.P.position.y=Math.abs(s)*.4}},

/* Sunset: yerinde moonwalk */
moonwalk:{dur:8,fn(p,t){const w=t*5,s=S(w);p.rL.rotation.x=.45*s;p.lL.rotation.x=-.45*s;p.rA.rotation.x=-1.2;p.rA.rotation.z=-.2;p.lA.rotation.z=.35+.1*s;
 p.P.rotation.x=-.1;p.P.position.z=S(w/2)*3;p.P.position.y=Math.abs(C(w))*.5;p.head.rotation.z=.15*s;p.head.rotation.y=.3}},

/* jinsei: taç havada belirir, başına iner, jinsei gururla poz verir */
crown:{dur:6,fn(p,t,rig){const c=rig&&rig.crown,a=cl(t-1,0,1);
 if(c){c.visible=true;c.position.y=8+(1-a)*(1-a)*11}
 if(t<2){p.rA.rotation.z=-2.7;p.lA.rotation.z=2.7;p.rA.rotation.x=p.lA.rotation.x=-.3;p.head.rotation.x=.1}
 else{p.rA.rotation.z=-.65;p.lA.rotation.z=.65;p.head.rotation.x=-.22;p.head.rotation.z=.12*S(t*2);p.P.rotation.y=.35*S((t-2)*2.2);p.P.position.y=.4*Math.abs(S((t-2)*4))}}},

/* Batu: kılıcı iki eliyle havaya kaldırır, yere saplar, sapa yaslanır */
sword:{dur:6,fn(p,t,rig){const sw=rig&&rig.sword;let y,z,rx;
 if(t<.8){const a=t/.8;y=16+14*a;z=5;rx=0;p.rA.rotation.x=p.lA.rotation.x=-2.7*a}
 else if(t<1.4){y=30+.8*S(t*35);z=5;rx=0;p.rA.rotation.x=p.lA.rotation.x=-2.7;p.head.rotation.x=-.2}
 else if(t<1.8){const a=(t-1.4)/.4;y=30-20*a*a;z=5+4*a;rx=PI*a*a;p.rA.rotation.x=p.lA.rotation.x=-2.7+1.9*a*a;p.P.rotation.x=.3*a}
 else{y=10;z=9;rx=PI;p.rA.rotation.x=p.lA.rotation.x=-.8;p.head.rotation.x=.3;p.P.rotation.x=.2;p.P.position.y=-.25*S((t-1.8)*3)}
 p.rA.rotation.z=.16;p.lA.rotation.z=-.16;
 if(sw){sw.visible=true;sw.position.set(0,y,z);sw.rotation.set(rx,0,0)}}},

/* gondorlu: makarena adımları ve çeyrek dönüşler */
macarena:{dur:10,fn(p,t){const T=[[-1.57,0,0,0],[-1.57,0,-1.57,0],[-1.2,.9,-1.2,-.9],[-.3,-2.8,-.3,2.8],[0,-.6,0,.6],[0,-.6,0,.6]],i=Math.floor(t/.8)%6,s=T[i];
 p.rA.rotation.x=s[0];p.rA.rotation.z=s[1];p.lA.rotation.x=s[2];p.lA.rotation.z=s[3];p.P.rotation.z=.07*S(t*7);
 p.P.position.y=Math.abs(S(i==5?t*14:t*7))*(i==5?1.2:.4);p.P.rotation.y=Math.floor(t/4.8)*PI/2}},

/* zekiman: griddy: kollar yanda yukarı-aşağı, dizler ve kalça yana kayar */
griddy:{dur:8,fn(p,t){const w=t*7,s=S(w);p.rA.rotation.z=-(1.35+.55*s);p.lA.rotation.z=1.35-.55*s;p.rA.rotation.x=p.lA.rotation.x=-.1;
 p.rL.rotation.z=-(.25+.2*s);p.lL.rotation.z=.25-.2*s;p.rL.rotation.x=-.45*Math.max(0,s);p.lL.rotation.x=-.45*Math.max(0,-s);
 p.P.position.y=Math.abs(s)*1.1;p.P.position.x=2*S(w/2);p.P.rotation.y=.3*S(w/2);p.head.rotation.z=.12*s}},

/* true döndürdüğü sürece dans oynuyor demektir. Bitince 0.6 sn içinde normal pozuna yumuşakça döner. */
run(rig,name,dt){
  props(rig);const e=E[name],on=!!e&&!!e.fn&&dt>=0&&dt<=e.dur+.6;
  if(rig.crown)rig.crown.visible=on&&name==='crown'&&dt<=e.dur;
  if(rig.sword)rig.sword.visible=on&&name==='sword'&&dt<=e.dur;
  if(!on)return false;
  const p={};K.forEach(k=>p[k]=mk());if(dt<=e.dur)e.fn(p,dt,rig);
  const b=rig._b||(rig._b=K.map(k=>k=='P'?{x:0,y:0,z:0}:{x:rig[k].position.x,y:rig[k].position.y,z:rig[k].position.z})),r=e.snap?.5:.2;
  K.forEach((k,i)=>{const o=rig[k],q=p[k];['x','y','z'].forEach(a=>{o.rotation[a]+=W(q.rotation[a]-o.rotation[a])*r;o.position[a]+=(b[i][a]+q.position[a]-o.position[a])*r})});
  return true}
};
})();
