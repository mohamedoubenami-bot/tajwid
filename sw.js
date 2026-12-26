// Hors connexion : tout est copié à la première visite. Changer VERSION quand un son, une police ou une icône change.
const VERSION="tajwid-1";
const PAGE=["./","css/style.css","js/app.js","js/contenu.js","js/suivi.js","manifest.webmanifest"];
const FIXES=["icones/icone-180.png","icones/icone-192.png","icones/icone-512.png",
"polices/amiri-quran-arabic-400-normal.woff2",
"polices/amiri-quran-latin-400-normal.woff2",
"polices/figtree-latin-ext-wght-normal.woff2",
"polices/figtree-latin-wght-normal.woff2",
"polices/noto-naskh-arabic-arabic-500-normal.woff2",
"audio/0.mp3","audio/1.mp3","audio/2.mp3","audio/3.mp3","audio/4.mp3","audio/5.mp3",
"audio/c0a.mp3","audio/c0b.mp3","audio/c1a.mp3","audio/c1b.mp3","audio/c2a.mp3","audio/c3a.mp3",
"audio/c3b.mp3","audio/c4a.mp3","audio/c4b.mp3","audio/c5a.mp3","audio/c5b.mp3","audio/l-ghayn.mp3",
"audio/l-shin.mp3","audio/l-ta.mp3","audio/l-tha.mp3","audio/l-zah.mp3","audio/l-zay.mp3","audio/q0.mp3",
"audio/q1.mp3","audio/q2.mp3","audio/q3.mp3","audio/q4.mp3","audio/q5.mp3","audio/s-alif.mp3",
"audio/s-damma.mp3","audio/s-dammatan.mp3","audio/s-fatha.mp3","audio/s-fathatan.mp3","audio/s-hamza.mp3","audio/s-kasra.mp3",
"audio/s-kasratan.mp3","audio/s-long.mp3","audio/s-madda.mp3","audio/s-shadda.mp3","audio/s-stop.mp3","audio/s-wasla.mp3",
"audio/s-waw.mp3"];
self.addEventListener("install",e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll([...PAGE,...FIXES])).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith("tajwid-")&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Safari demande les sons par morceaux : on découpe la copie locale
const morceau=async(rep,plage)=>{const m=/^bytes=(\d+)-(\d*)$/.exec(plage);if(!m)return rep;const b=await rep.arrayBuffer(),a=+m[1],z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
  if(a>z)return new Response(null,{status:416,headers:{"Content-Range":`bytes */${b.byteLength}`}});
  return new Response(b.slice(a,z+1),{status:206,headers:{"Content-Type":rep.headers.get("Content-Type")||"audio/mpeg","Accept-Ranges":"bytes","Content-Range":`bytes ${a}-${z}/${b.byteLength}`,"Content-Length":String(z-a+1)}})};
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin)return;
  const local=()=>caches.open(VERSION).then(c=>c.match(r.mode==="navigate"?"./":u.href,{ignoreSearch:true}));
  if(/\/(audio|polices|icones)\//.test(u.pathname))return e.respondWith(local().then(x=>!x?fetch(r):r.headers.has("range")?morceau(x,r.headers.get("range")):x));
  // Page, styles et code : la version en ligne d'abord, la copie locale sinon
  e.respondWith(fetch(r,{cache:"no-cache"}).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(VERSION).then(c=>c.put(r.mode==="navigate"?"./":u.href,y)))}return x}).catch(()=>local().then(x=>x||Response.error())))});
