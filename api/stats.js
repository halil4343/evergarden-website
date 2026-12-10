/* POST /api/stats  -> mod istatistik gönderir, Gist'e kaydedilir.
   Kabul edilen gövde (JSON): {uuid,name,stats:{...}}  veya  [{...},{...}]  veya  {players:[...]/{...}}
   Ortam değişkenleri: GITHUB_TOKEN (zorunlu), STATS_SECRET (isteğe bağlı: varsa istek "x-api-key" başlığıyla gelmeli) */
const G=require('../lib/gist');

module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(req.method==='GET')return res.status(200).json({ok:true,mesaj:'İstatistikleri POST ile gönder.',tokenVar:!!process.env.GITHUB_TOKEN,sifreli:!!process.env.STATS_SECRET});
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'Sadece POST kabul edilir'});

  const sec=process.env.STATS_SECRET;
  if(sec){const k=req.headers['x-api-key']||(req.headers.authorization||'').replace(/^Bearer\s+/i,'')||(req.query||{}).key;
    if(k!==sec)return res.status(401).json({ok:false,error:'Yetkisiz'})}
  if(!process.env.GITHUB_TOKEN)return res.status(500).json({ok:false,error:'GITHUB_TOKEN tanımlı değil'});

  let body=req.body;
  if(typeof body==='string'){try{body=JSON.parse(body)}catch(e){return res.status(400).json({ok:false,error:'Geçersiz JSON'})}}
  const inc=G.incoming(body);
  if(!inc.length||inc.length>300)return res.status(400).json({ok:false,error:'Oyuncu verisi yok ya da çok fazla'});

  try{
    const{file,data}=await G.read(),map={};
    G.list(data).forEach(p=>map[p.id]={name:p.name,stats:p.stats});
    const before=JSON.stringify(map);
    inc.forEach(p=>{
      /* Aynı oyuncu önce isimle, sonra uuid ile kaydedildiyse tek kayda birleştir */
      let k=map[p.id]?p.id:Object.keys(map).find(x=>map[x].name&&map[x].name.toLowerCase()===p.name.toLowerCase());
      const o=k?map[k]:{};if(k&&k!==p.id)delete map[k];
      map[p.id]={name:p.name||o.name,stats:G.merge(o.stats||{},p.stats)}});
    if(JSON.stringify(map)===before)return res.status(200).json({ok:true,changed:false,players:Object.keys(map).length});
    await G.write(file,{...(G.isObj(data)?data:{}),updatedAt:new Date().toISOString(),players:map});
    res.status(200).json({ok:true,changed:true,players:Object.keys(map).length});
  }catch(e){res.status(502).json({ok:false,error:e.message})}
};
