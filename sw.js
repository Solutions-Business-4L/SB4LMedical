/* SB4L — fonctionnement hors ligne de SB4LMedical (à placer à côté de index.html) */
const APP='sb4l-medical',VER='2026-12-12-1',CACHE=APP+'-'+VER,RT=APP+'-rt';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-512-maskable.png'];
const LIBS=["https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap","https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js","https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js","https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js","https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js"];
const EXT=/^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(CACHE);
  for(const u of CORE)try{await c.add(new Request(u,{cache:'reload'}))}catch(x){}
  const r=await caches.open(RT);for(const u of LIBS)try{if(!await r.match(u))await r.add(new Request(u,{mode:'cors'}))}catch(x){}})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(APP+'-')&&k!==CACHE&&k!==RT)await caches.delete(k);await self.clients.claim()})()));
const timeout=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej('timeout'),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(q.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){
    e.respondWith((async()=>{const c=await caches.open(CACHE);
      try{const r=await timeout(fetch(q,{cache:'no-cache'}),4000);if(r.ok)c.put('./index.html',r.clone());return r}
      catch(x){return(await c.match('./index.html'))||(await c.match('./',{ignoreSearch:true}))||Response.error()}})());return}
  if(u.origin===location.origin){e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q)));return}
  if(EXT.test(q.url)){e.respondWith((async()=>{const c=await caches.open(RT),hit=await c.match(q);
    const net=fetch(q).then(r=>{if(r.ok||r.type==='opaque')c.put(q,r.clone());return r});
    if(hit){net.catch(()=>{});return hit}return net.catch(()=>Response.error())})())}});
