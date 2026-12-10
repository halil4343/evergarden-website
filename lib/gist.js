/* Gist okuma/yazma ve istatistik verisini normalize etme.
   Ortam değişkenleri: GITHUB_TOKEN (zorunlu), GIST_ID (varsayılan aşağıda), GIST_FILE (isteğe bağlı). */
const API='https://api.github.com/gists/';
const gid=()=>process.env.GIST_ID||'92b625425f35937b1bc755c14939a2e8';
const hdr=(x={})=>({Accept:'application/vnd.github+json','User-Agent':'evergarden-smp','X-GitHub-Api-Version':'2022-11-28',...(process.env.GITHUB_TOKEN?{Authorization:'Bearer '+process.env.GITHUB_TOKEN}:{}),...x});
const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);

/* Gist içinde hangi dosya kullanılacak: GIST_FILE > stats.json > tek .json dosyası > stats.json (yeni) */
function pick(files){if(process.env.GIST_FILE)return process.env.GIST_FILE;if(files['stats.json'])return'stats.json';const j=Object.keys(files).filter(x=>/\.json$/i.test(x));return j.length===1?j[0]:'stats.json'}

async function read(){
  const r=await fetch(API+gid(),{headers:hdr()});
  if(!r.ok)throw new Error('Gist okunamadı ('+r.status+')');
  const g=await r.json(),files=g.files||{},file=pick(files),f=files[file];
  let text=f?f.content||'':'';
  if(f&&f.truncated&&f.raw_url)text=await(await fetch(f.raw_url,{headers:hdr()})).text();
  let data=null;try{data=text?JSON.parse(text):null}catch(e){}
  return{file,data}}

async function write(file,obj){
  const r=await fetch(API+gid(),{method:'PATCH',headers:hdr({'Content-Type':'application/json'}),body:JSON.stringify({files:{[file]:{content:JSON.stringify(obj,null,2)}}})});
  if(!r.ok)throw new Error('Gist yazılamadı ('+r.status+') '+(await r.text()).slice(0,160))}

/* Bir oyuncu kaydı: {id,name,stats}. stats yoksa kaydın sayısal alanları istatistik sayılır. */
function norm(p,key){
  const stats=isObj(p.stats)?p.stats:Object.fromEntries(Object.entries(p).filter(([k,v])=>typeof v==='number'));
  const id=String(p.uuid||p.id||key||p.name||p.username||p.player);
  return{id,name:String(p.name||p.username||p.player||key||id),stats}}

/* Gist'teki veri dizi, {players:[...]}, {players:{...}} veya {isim:{...}} olabilir. Hepsini listeye çevirir. */
function list(d){
  if(!d)return[];
  if(Array.isArray(d))return d.filter(isObj).map(p=>norm(p));
  const L=d.players||d.data||d.leaderboard;
  if(Array.isArray(L))return L.filter(isObj).map(p=>norm(p));
  const M=isObj(L)?L:d;
  return Object.entries(M).filter(([k,v])=>isObj(v)).map(([k,v])=>norm(v,k))}

/* Moddan gelen istek: tek oyuncu, oyuncu dizisi veya {players:...} olabilir. */
function incoming(b){
  if(Array.isArray(b))return list(b);
  if(!isObj(b))return[];
  if(b.players)return list(b);
  if(b.uuid||b.name||b.player||b.username)return[norm(b)];
  return list(b)}

const merge=(a,b)=>{const o={...a};for(const[k,v]of Object.entries(b||{}))o[k]=isObj(v)&&isObj(o[k])?merge(o[k],v):v;return o};
function flat(o,pre='',out={}){for(const[k,v]of Object.entries(o||{})){const n=pre?pre+'.'+k:k;if(typeof v==='number'&&isFinite(v))out[n]=v;else if(isObj(v))flat(v,n,out)}return out}

module.exports={read,write,list,incoming,merge,flat,isObj,pick};
