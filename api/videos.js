/* GET /api/videos -> kanalların son videolarını YouTube RSS akışından çeker (API anahtarı gerekmez).
   Site her açıldığında bu adres çağrılır; Vercel 15 dk önbellekler, böylece ücretsiz plan yorulmaz.
   Kanal ID'sini biliyorsan {k,h,id:'UC...'} yaz: YouTube sayfasını okumaya gerek kalmaz (daha sağlam). */
const CH=[
  {k:'Hozer',h:'bullhozer'},
  {k:'TRDOCTOR',h:'TRDoctor'},
  {k:'Sunset',h:'Sunset5445'},
  {k:'jinsei',h:'JinseiSagolayan'},
  {k:'Batu',h:'Batuhan.Erdem06'},
  {k:'gondorlu',h:'GondorluTv'},
  {k:'Evergarden Clips',h:'evergardenclips'}];
const PER=4,TOTAL=16,UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const memo=globalThis.__ytIds||(globalThis.__ytIds={});
const dec=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'");

async function chanId(c){
  if(c.id)return c.id;if(memo[c.h])return memo[c.h];
  const r=await fetch('https://www.youtube.com/@'+c.h+'?hl=en',{headers:{'User-Agent':UA,'Accept-Language':'en-US,en;q=0.9',Cookie:'CONSENT=YES+1; SOCS=CAI'}});
  if(!r.ok)throw new Error('kanal sayfası '+r.status);
  const t=await r.text(),
  m=t.match(/rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/)||t.match(/itemprop="(?:identifier|channelId)" content="(UC[\w-]{22})"/)||t.match(/"externalId":"(UC[\w-]{22})"/)||t.match(/"channelId":"(UC[\w-]{22})"/);
  if(!m)throw new Error('kanal ID bulunamadı');
  return memo[c.h]=m[1]}

function parse(x,c){
  return[...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0,PER).map(m=>{
    const e=m[1],g=t=>(e.match(new RegExp('<'+t+'>([\\s\\S]*?)</'+t+'>'))||[])[1]||'',id=g('yt:videoId');
    return{id,title:dec(g('title')),published:g('published'),channel:c.k,handle:'@'+c.h,short:/\/shorts\//.test(e),url:'https://www.youtube.com/watch?v='+id,thumb:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}
  }).filter(v=>/^[\w-]{11}$/.test(v.id))}

async function one(c){
  const id=await chanId(c),r=await fetch('https://www.youtube.com/feeds/videos.xml?channel_id='+id,{headers:{'User-Agent':UA}});
  if(!r.ok)throw new Error('akış '+r.status);
  return parse(await r.text(),c)}

module.exports=async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  const rs=await Promise.allSettled(CH.map(one)),videos=[],errors=[];
  rs.forEach((r,i)=>r.status==='fulfilled'?videos.push(...r.value):errors.push({channel:CH[i].k,error:r.reason.message}));
  videos.sort((a,b)=>new Date(b.published)-new Date(a.published));
  res.setHeader('Cache-Control',videos.length?'s-maxage=900, stale-while-revalidate=3600':'no-store');
  res.status(200).json({ok:videos.length>0,updatedAt:new Date().toISOString(),videos:videos.slice(0,TOTAL),errors});
};
module.exports._parse=parse;
