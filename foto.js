// Liest Text aus einem Foto, vollständig auf dem Gerät (Tesseract, Dateien im Ordner ocr/). Das Foto wird nicht gespeichert oder gesendet.
const U=f=>new URL('./ocr/'+f,import.meta.url).href;
const simd=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]));
let ready;
const script=()=>new Promise((ok,no)=>{if(self.Tesseract)return ok();const s=document.createElement('script');s.src=U('tesseract.min.js');s.onload=ok;s.onerror=()=>no(Error('Laden fehlgeschlagen'));document.head.append(s)});
let tell=()=>{};
const worker=()=>ready??=(async()=>{await script();
 // Sprachdaten als Text, weil manche Anbieter die Originaldatei nicht ausliefern
 const r=await fetch(U('eng.b64.txt'));if(!r.ok)throw Error('Sprachdaten fehlen');const data=Uint8Array.from(atob((await r.text()).trim()),c=>c.charCodeAt(0));
 const w=await Tesseract.createWorker([{code:'eng',data}],1,{workerPath:U('worker.min.js'),workerBlobURL:false,corePath:U(simd()?'tesseract-core-simd-lstm.wasm.js':'tesseract-core-lstm.wasm.js'),cacheMethod:'none',gzip:false,logger:m=>m.status==='recognizing text'&&tell(m.progress)});
 await w.setParameters({thresholding_method:'2'});return w})().catch(e=>{ready=null;throw e});
export async function shrink(file){const u=URL.createObjectURL(file);try{const i=new Image();await new Promise((a,b)=>{i.onload=a;i.onerror=()=>b(Error('Bild'));i.src=u});
 const z=Math.min(2,2400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*z;c.height=i.height*z;const x=c.getContext('2d');x.filter='grayscale(1)';x.drawImage(i,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}}
export async function read(c,progress,mode='3'){tell=progress;progress(0);const w=await Promise.race([worker(),new Promise((_,no)=>setTimeout(()=>{ready=null;no(Error('Zeit'))},9e4))]),{data}=(await w.setParameters({tessedit_pageseg_mode:mode}),await w.recognize(c));return data.text}
