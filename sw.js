// Bei jeder Änderung an der App die Nummer erhöhen.
const V='hautapp-6',F=['./','style.css','app.js','produkte.js','regeln.js','stoffe.js','ausloeser.js','note.js','foto.js','fonts/figtree.woff2','manifest.webmanifest','icons/192.png','icons/512.png','icons/180.png'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hautapp-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // Texterkennung (rund 11 MB) erst beim ersten Foto laden und dann behalten
 if(u.pathname.includes('/ocr/'))return e.respondWith(caches.open('texterkennung-1').then(async c=>{const r=await c.match(e.request);if(r)return r;const n=await fetch(e.request);if(n.ok)await c.put(e.request,n.clone());return n}));
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
