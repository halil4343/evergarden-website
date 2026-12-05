/* DANS / EMOTE KÜTÜPHANESİ
   Her dans, karakterin parçalarına (P, head, rA, lA, rL, lL) hedef poz yazar; EMOTES.run bu pozlara yumuşakça geçer.
   Kullanım (js/main.js içinde, player(m) fonksiyonunda):
     const rig={P,head,rA,lA,rL,lL};            // P = tüm uzuvları taşıyan grup (ayak seviyesi pivot)
     tıklayınca:  it.em0=it.t;                  // dansı başlat
     upd(t,it) başında:  if(it.em0!=null&&EMOTES.run(rig,EMOTES.of[m.name],t-it.em0))return;
   Açılar radyan. Kol: rotation.z yana (sağ kol - dışarı, sol kol + dışarı), rotation.x öne (-) / arkaya (+). */
(()=>{
const K=['P','head','rA','lA','rL','lL'],PI=Math.PI,S=Math.sin,C=Math.cos,
W=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI,mk=()=>({rotation:{x:0,y:0,z:0},position:{x:0,y:0,z:0}});
const E=window.EMOTES={
of:{Hozer:'floss',TRDOCTOR:'disco',Sunset:'moonwalk',jinsei:'twirl',Batu:'headspin',gondorlu:'macarena',zekiman:'robot'},
list:['floss','disco','moonwalk','twirl','headspin','macarena','robot'],
label:{floss:'Floss (Hozer)',disco:'Disko (TRDOCTOR)',moonwalk:'Moonwalk (Sunset)',twirl:'Piruet (jinsei)',headspin:'Kafa dönme (Batu)',macarena:'Makarena (gondorlu)',robot:'Robot (zekiman)'},

floss:{dur:8,fn(p,t){const w=t*7,s=S(w);p.rA.rotation.x=p.lA.rotation.x=-.9;p.rA.rotation.z=p.lA.rotation.z=1.2*s;
 p.P.rotation.z=-.16*s;p.P.position.x=-1.3*s;p.P.position.y=Math.abs(C(w))*.8;p.rL.rotation.z=p.lL.rotation.z=-.1*s;p.head.rotation.z=.12*s}},

disco:{dur:8,fn(p,t){const w=t*3.2,u=S(w%PI),sw=Math.floor(w/PI)%2,up=sw?p.lA:p.rA,dn=sw?p.rA:p.lA,g=sw?1:-1;
 up.rotation.z=g*(.25+2.4*u);up.rotation.x=-.2*u;dn.rotation.z=-g*.55;(sw?p.lL:p.rL).rotation.x=-.5*u;
 p.P.rotation.z=-g*.12*u;p.P.position.x=-g*.9*u;p.P.position.y=(1-u)*.5;p.head.rotation.z=g*.2*u;p.head.rotation.y=g*.3*u}},

moonwalk:{dur:8,fn(p,t){const w=t*5,s=S(w);p.rL.rotation.x=.45*s;p.lL.rotation.x=-.45*s;p.rA.rotation.x=-1.2;p.rA.rotation.z=-.2;p.lA.rotation.z=.35+.1*s;
 p.P.rotation.x=-.1;p.P.position.z=S(w/2)*3;p.P.position.y=Math.abs(C(w))*.5;p.head.rotation.z=.15*s;p.head.rotation.y=.3}},

twirl:{dur:6,fn(p,t){p.P.rotation.y=t*7;p.P.position.y=1.2+S(t*14)*.35;p.rA.rotation.z=-2.5;p.lA.rotation.z=2.5;p.rA.rotation.x=p.lA.rotation.x=-.25;
 p.lL.rotation.x=.9;p.head.rotation.x=-.15;p.head.rotation.z=.2*S(t*3)}},

headspin:{dur:6,fn(p,t){const w=t*9,s=S(w*.6);p.P.rotation.z=PI;p.P.position.y=32;p.P.rotation.y=w;p.rA.rotation.z=-1.7;p.lA.rotation.z=1.7;
 p.rL.rotation.z=-(.6+.5*s);p.lL.rotation.z=.6-.5*s}},

macarena:{dur:10,fn(p,t){const T=[[-1.57,0,0,0],[-1.57,0,-1.57,0],[-1.2,.9,-1.2,-.9],[-.3,-2.8,-.3,2.8],[0,-.6,0,.6],[0,-.6,0,.6]],i=Math.floor(t/.8)%6,s=T[i];
 p.rA.rotation.x=s[0];p.rA.rotation.z=s[1];p.lA.rotation.x=s[2];p.lA.rotation.z=s[3];p.P.rotation.z=.07*S(t*7);
 p.P.position.y=Math.abs(S(i==5?t*14:t*7))*(i==5?1.2:.4);p.P.rotation.y=Math.floor(t/4.8)*PI/2}},

robot:{dur:8,snap:1,fn(p,t){const n=Math.floor(t*3.5),s=n%4,X=[-1.57,0,-1.57,0],Z=[0,-1.57,0,-1.57];
 p.rA.rotation.x=X[s];p.rA.rotation.z=Z[s];p.lA.rotation.x=X[(s+2)%4];p.lA.rotation.z=-Z[(s+2)%4];p.head.rotation.y=[.7,0,-.7,0][s];
 p.rL.rotation.x=[-.5,0,0,0][s];p.lL.rotation.x=[0,0,-.5,0][s];p.P.rotation.y=Math.floor(t/2)*PI/2;p.P.position.y=(s%2)*.4}},

/* true döndürdüğü sürece dans oynuyor demektir. Dans bitince 0.6 sn içinde normal pozuna yumuşakça döner. */
run(rig,name,dt){const e=E[name];if(!e||!e.fn||dt<0||dt>e.dur+.6)return false;
 const p={};K.forEach(k=>p[k]=mk());if(dt<=e.dur)e.fn(p,dt);
 const b=rig._b||(rig._b=K.map(k=>k=='P'?{x:0,y:0,z:0}:{x:rig[k].position.x,y:rig[k].position.y,z:rig[k].position.z})),r=e.snap?.5:.2;
 K.forEach((k,i)=>{const o=rig[k],q=p[k];['x','y','z'].forEach(a=>{o.rotation[a]+=W(q.rotation[a]-o.rotation[a])*r;o.position[a]+=(b[i][a]+q.position[a]-o.position[a])*r})});return true}
};
})();
