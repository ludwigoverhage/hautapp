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
// Texterkennung nach 30 Sekunden ohne Foto beenden, sie belegt rund 200 MB
let idle;
export async function read(c,progress,mode='3'){clearTimeout(idle);tell=progress;progress(0);let late;const w=await Promise.race([worker(),new Promise((_,no)=>{late=setTimeout(()=>{ready=null;no(Error('Zeit'))},9e4)})]).finally(()=>clearTimeout(late)),{data}=(await w.setParameters({tessedit_pageseg_mode:mode}),await w.recognize(c));clearTimeout(idle);idle=setTimeout(()=>{ready=null;w.terminate()},3e4);return data.text}

// Speicher sofort freigeben, sonst sammeln sich auf kleinen Handys hunderte MB an
export const free=(...l)=>l.forEach(c=>{if(c)c.width=c.height=0});
// Zweiter Versuch bei dunklen, flauen oder schiefen Fotos
const copy=(c,w,h,f)=>{const n=document.createElement('canvas');n.width=w;n.height=h;const x=n.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);f(x);return n};
// Kontrast gegenüber der Umgebung verstärken, damit auch ein dunkler Strichcode auf hellem Tisch lesbar wird
// Weichzeichnen durch Verkleinern und Vergrößern, weil Safari den Canvas-Filter nicht überall kennt
const blur=(c,w,h,r)=>{let s=c;for(let k=2;k<=r;k*=2){const p=s;s=copy(c,Math.max(1,Math.round(w/k)),Math.max(1,Math.round(h/k)),x=>x.drawImage(p,0,0,x.canvas.width,x.canvas.height));if(p!==c)free(p)}const o=copy(c,w,h,x=>{x.imageSmoothingEnabled=true;x.drawImage(s,0,0,w,h)});if(s!==c)free(s);return o};
export function bright(c){const w=c.width,h=c.height,r=Math.round(Math.max(w,h)/40),d=c.getContext('2d').getImageData(0,0,w,h),B=blur(c,w,h,r),m=B.getContext('2d').getImageData(0,0,w,h).data,p=d.data;free(B);
 for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=Math.max(0,Math.min(255,150+(p[i]-m[i])*4));return copy(c,w,h,g=>g.putImageData(d,0,0))}
export const turn=(c,deg)=>{const r=deg*Math.PI/180,s=Math.abs(Math.sin(r)),k=Math.abs(Math.cos(r)),w=Math.round(c.width*k+c.height*s),h=Math.round(c.width*s+c.height*k);return copy(c,w,h,x=>{x.translate(w/2,h/2);x.rotate(r);x.drawImage(c,-c.width/2,-c.height/2)})};
// Neigung der Zeilen: der Winkel, bei dem sich helle und dunkle Zeilen am deutlichsten abwechseln
export function skew(c){const z=Math.min(1,700/Math.max(c.width,c.height)),w=Math.round(c.width*z),h=Math.round(c.height*z),K=copy(c,w,h,x=>x.drawImage(c,0,0,w,h)),d=K.getContext('2d').getImageData(0,0,w,h).data,P=[];free(K);
 // Kanten statt Helligkeit, damit Schatten nicht stören
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=(y*w+x)*4,e=Math.abs(d[i]-d[i+8])+Math.abs(d[i]-d[i-8]);if(e>50)P.push(x-w/2,y-h/2)}
 let best=0,top=0,zero=0;for(let g=-20;g<=20;g+=1){const r=g*Math.PI/180,s=Math.sin(r),k=Math.cos(r),H=new Float32Array(w+h);for(let i=0;i<P.length;i+=2)H[Math.round(P[i]*s+P[i+1]*k+(w+h)/2)]++;let v=0;for(let i=1;i<H.length;i++)v+=(H[i]-H[i-1])**2;if(!g)zero=v;if(v>top){top=v;best=g}}
 return top>zero*1.15?best:0}
