/* Çalıştır:  node test/api.test.js   (gerçek GitHub/YouTube'a bağlanmaz, sahte yanıtlarla test eder) */
const assert=require('assert');
process.env.GITHUB_TOKEN='tok';delete process.env.STATS_SECRET;
const GID='92b625425f35937b1bc755c14939a2e8';
let gist={files:{'stats.json':{content:JSON.stringify({players:[{uuid:'u1',name:'Hozer',stats:{mined:5}}]})}}};
const calls=[];
const FEED='<feed><entry><yt:videoId>AAAAAAAAAAA</yt:videoId><title>Eski &amp; video</title><published>2026-01-01T10:00:00+00:00</published><link rel="alternate" href="https://www.youtube.com/watch?v=AAAAAAAAAAA"/></entry><entry><yt:videoId>BBBBBBBBBBB</yt:videoId><title>Yeni</title><published>2026-12-01T10:00:00+00:00</published><link rel="alternate" href="https://www.youtube.com/shorts/BBBBBBBBBBB"/></entry></feed>';
global.fetch=async(url,opt={})=>{
  const u=String(url);calls.push({u,opt});
  if(u.startsWith('https://api.github.com/gists/')){
    if(opt.method==='PATCH'){const b=JSON.parse(opt.body);for(const[k,v]of Object.entries(b.files))gist.files[k]={content:v.content};return{ok:true,status:200,json:async()=>gist,text:async()=>''}}
    return{ok:true,status:200,json:async()=>gist}}
  if(u.includes('youtube.com/@'))return{ok:true,status:200,text:async()=>'<link rel="canonical" href="https://www.youtube.com/channel/UC'+'a'.repeat(22)+'">'};
  if(u.includes('feeds/videos.xml'))return{ok:true,status:200,text:async()=>FEED};
  throw new Error('beklenmeyen istek: '+u)};
const mkres=()=>({code:200,h:{},body:null,setHeader(k,v){this.h[k]=v},status(c){this.code=c;return this},json(o){this.body=o;return this}});
const run=async(fn,req)=>{const res=mkres();await fn({method:'GET',headers:{},query:{},...req},res);return res};
const patches=()=>calls.filter(c=>c.opt.method==='PATCH');
const saved=()=>JSON.parse(gist.files['stats.json'].content);

(async()=>{
  const stats=require('../api/stats'),lb=require('../api/leaderboard'),vid=require('../api/videos');
  let r=await run(stats,{method:'POST',body:{uuid:'u2',name:'Batu',stats:{mined:7,deaths:1}}});
  assert.equal(r.code,200);assert.equal(r.body.changed,true);
  assert.equal(patches().length,1);
  assert.equal(patches()[0].opt.headers.Authorization,'Bearer tok');
  assert.ok(patches()[0].u.endsWith('/'+GID),'Gist ID yanlış');
  assert.deepEqual(Object.keys(saved().players).sort(),['u1','u2']);
  console.log('ok  yeni oyuncu Gist\'e yazıldı');

  r=await run(stats,{method:'POST',body:{uuid:'u2',name:'Batu',stats:{mined:7,deaths:1}}});
  assert.equal(r.body.changed,false);assert.equal(patches().length,1);
  console.log('ok  aynı veri tekrar gelince yazma yapılmadı');

  r=await run(stats,{method:'POST',body:{uuid:'u1',name:'Hozer',stats:{deaths:2}}});
  assert.deepEqual(saved().players.u1.stats,{mined:5,deaths:2});
  console.log('ok  kısmi güncelleme eski veriyle birleşti');

  r=await run(stats,{method:'POST',body:[{name:'Sunset',stats:{kills:3}},{name:'jinsei',stats:{kills:1}}]});
  assert.equal(r.code,200);assert.ok(saved().players.Sunset);
  console.log('ok  dizi biçiminde gönderim');

  r=await run(stats,{method:'POST',body:'{bozuk'});assert.equal(r.code,400);
  r=await run(stats,{method:'POST',body:{}});assert.equal(r.code,400);
  r=await run(stats,{method:'PUT'});assert.equal(r.code,405);
  console.log('ok  hatalı istekler reddedildi');

  process.env.STATS_SECRET='gizli';
  r=await run(stats,{method:'POST',body:{name:'X',stats:{a:1}}});assert.equal(r.code,401);
  r=await run(stats,{method:'POST',headers:{'x-api-key':'gizli'},body:{name:'X',stats:{a:1}}});assert.equal(r.code,200);
  delete process.env.STATS_SECRET;
  console.log('ok  STATS_SECRET koruması');

  r=await run(lb,{});assert.equal(r.code,200);
  const hz=r.body.players.find(p=>p.name==='Hozer');assert.equal(hz.stats.mined,5);
  console.log('ok  leaderboard Gist\'i okudu ('+r.body.players.length+' oyuncu)');

  gist.files={'veri.json':{content:JSON.stringify({Hozer:{mined:10,deaths:2},TRDOCTOR:{mined:20}})}};
  r=await run(lb,{});assert.equal(r.body.players.find(p=>p.name==='TRDOCTOR').stats.mined,20);
  gist.files={'eski.json':{content:JSON.stringify([{name:'Batu',stats:{'minecraft:custom':{'minecraft:deaths':4}}}])}};
  r=await run(lb,{});assert.equal(r.body.players[0].stats['minecraft:custom.minecraft:deaths'],4);
  console.log('ok  farklı Gist biçimleri okunuyor (isim sözlüğü, dizi, iç içe)');

  r=await run(vid,{});assert.equal(r.code,200);
  assert.ok(r.body.videos.length>=2);assert.equal(r.body.videos[0].id,'BBBBBBBBBBB');
  assert.equal(r.body.videos[0].short,true);
  assert.equal(r.body.videos.find(v=>v.id==='AAAAAAAAAAA').title,'Eski & video');
  assert.equal(r.h['Cache-Control'],'s-maxage=900, stale-while-revalidate=3600');
  console.log('ok  videolar çekildi, sıralandı, Shorts işaretlendi, önbellek başlığı var');
  console.log('\nTüm testler geçti.');
})().catch(e=>{console.error('HATA:',e.message);process.exit(1)});
