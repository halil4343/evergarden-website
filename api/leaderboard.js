/* GET /api/leaderboard -> Gist'teki istatistikleri okur, site için düzleştirilmiş halde verir.
   Vercel ucunda 60 sn önbelleğe alınır (GitHub istek sınırını yormamak için). */
const G=require('../lib/gist');

module.exports=async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  try{
    const{data}=await G.read();
    const players=G.list(data).map(p=>({id:p.id,name:p.name,stats:G.flat(p.stats)}));
    res.setHeader('Cache-Control','s-maxage=60, stale-while-revalidate=300');
    res.status(200).json({ok:true,updatedAt:(data&&data.updatedAt)||null,players});
  }catch(e){
    res.setHeader('Cache-Control','no-store');
    res.status(502).json({ok:false,error:e.message,players:[]});
  }
};
