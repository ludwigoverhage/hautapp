// Bei jeder Änderung an der App die Nummer erhöhen.
const V='hautapp-23',F=['./','style.css','app.js','produkte.js','regeln.js','stoffe.js','ausloeser.js','note.js','foto.js','suche.js','meine.js','pod.js','bilder.js','fonts/figtree.woff2','manifest.webmanifest','icons/192.png','icons/512.png','icons/180.png'];
const G='gross-1',N='daten-4'; // G: Texterkennung und Strichcode, N: Produktdaten. Nummer erhöhen, wenn sich diese Dateien ändern
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==G&&x!==N).map(x=>caches.delete(x)))).then(()=>caches.open(G)).then(async c=>{for(const r of await c.keys())if(r.url.includes('/daten/'))await c.delete(r)}).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // Große Dateien (zusammen rund 17 MB) erst laden, wenn sie gebraucht werden, und dann behalten
 if(/\/(ocr|scan|daten)\//.test(u.pathname))return e.respondWith(caches.open(u.pathname.includes('/daten/')?N:G).then(async c=>{const r=await c.match(e.request);if(r)return r;const n=await fetch(e.request,{cache:'no-cache'});if(n.ok)await c.put(e.request,n.clone());return n}));
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
