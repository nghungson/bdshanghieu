import {readFileSync} from 'node:fs';
import {normalizeContent,categories,slug} from './data.js';
export const defaultSettings=JSON.parse(readFileSync(new URL('../content/settings.json',import.meta.url),'utf8'));
const demoProperties=JSON.parse(readFileSync(new URL('../content/demo-properties.json',import.meta.url),'utf8'));
export function createGateway(config,fetcher=fetch){
 async function call(action,payload={}){
  if(!config.endpoint||!config.secret)throw Error('CRM_NOT_CONFIGURED');
  const r=await fetcher(config.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,secret:config.secret,...payload}),redirect:'follow',signal:AbortSignal.timeout(18000)});
  if(!r.ok)throw Error('CRM_UNAVAILABLE');
  const text=await r.text();if(text.length>4000000)throw Error('CONTENT_TOO_LARGE');
  let data;try{data=JSON.parse(text)}catch{throw Error('CRM_INVALID_RESPONSE')}
  if(!data.ok){const e=Error(data.code==='RATE_LIMIT'?'RATE_LIMIT':'CRM_REJECTED');throw e;}return data;
 }
 return {content:()=>call('content'),lead:payload=>call('lead',{lead:payload})};
}
export function createContentStore(config,gateway){
 let cached,expiry=0,inflight;
 return {async get(){
  if(config.demo)return normalizeContent({properties:demoProperties,settings:defaultSettings},{demo:true});
  if(cached&&Date.now()<expiry)return cached;
  if(!inflight)inflight=(async()=>{const remote=await gateway.content();const normalized=normalizeContent(config.isProduction ? await withGallery(remote) : remote);cached={...normalized,settings:{...defaultSettings,...normalized.settings}};expiry=Date.now()+config.contentTTL;return cached;})().finally(()=>{inflight=null});
  // No silent demo or stale-price fallback when a real CRM fails.
  return inflight;
 }};
}

const galleryBase = 'https://media.batdongsan247.net/api/gallery/bdshanghieu.net';
async function publishedPhotos() {
  const map = new Map();
  try {
    const r = await fetch(galleryBase, {cache:'no-store', signal:AbortSignal.timeout(2500)});
    if (!r.ok) return map;
    for (const [code,kind,count,version] of await r.json()) {
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(code) || !Number.isInteger(count) || count<1 || count>8 || !/^[a-f0-9-]{36}$/.test(version)) continue;
      map.set(kind+'/'+code, Array.from({length:count},(_,i)=>galleryBase+'/'+code+'/'+version+'/'+(i+1)+'.webp'));
    }
  } catch { /* Keep existing CRM images during a media outage. */ }
  return map;
}

async function withGallery(remote) {
 const map=await publishedPhotos();
 if(!map.size || !Array.isArray(remote.properties))return remote;
 const labels=['Tòa nhà','Khách sạn','Đất vàng','Biệt thự'];
 return {...remote,properties:remote.properties.map(p=>{
   if(!p)return p;
   const kind=labels[categories.findIndex(c=>slug(c)===slug(p.category||''))];
   const images=map.get(kind+'/'+p.id);
   return images?.length>=4 ? {...p,image:images[0],images,og_image:images[0]} : p;
 })};
}
