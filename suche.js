// Findet Produkte über Strichcode oder Namen, vollständig auf dem Gerät. Daten: Open Beauty Facts (ODbL), siehe daten/LIZENZ.md
import {P} from './produkte.js';
const U=f=>new URL(f,import.meta.url).href;
export const plain=t=>t.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const words=t=>plain(t).split(' ').filter(w=>w.length>1);
let D=null,wait=null;
const own=P.map(p=>({id:p.id,n:p.n,w:words(p.n)}));
const all=()=>D?D.all:own;
export const loaded=()=>!!D;
export function load(){return wait??=(async()=>{const J=async f=>{const r=await fetch(U('./daten/'+f));if(!r.ok)throw Error('Produktdaten');return r.json()},[d,b]=await Promise.all([J('obf.json'),J('namen.json').catch(()=>null)]),S=d.stoffe.split('\n'),code=new Map();
 const items=d.produkte.split('\n').map((z,i)=>{const [c,n,y,l]=z.split('\t'),o={code:c,n,de:y.endsWith('d'),l,w:words(n),foto:y[0]==='f'};code.set(c,o);return o});
 // Nur Strichcode und Name bekannt, die Inhaltsstoffe fehlen: bare. Solche Einträge nie als verträglich werten
 const names=b?.namen?b.namen.split('\n').map(z=>{const [c,n,de]=z.split('\t');return{code:c,n,de:!!de,bare:1,w:words(n)}}).filter(o=>!code.has(o.code)):[];for(const o of names)code.set(o.code,o);
 D={S,items,names,all:[...own,...items,...names],code,index:null,stand:d.stand};return D})().catch(e=>{wait=null;throw e})}
export const stoffe=o=>o.bare?[]:o.l.split(' ').map(i=>D.S[parseInt(i,36)]);
export const norm=c=>String(c).replace(/\D/g,'').replace(/^0+/,'');
export const byCode=c=>D?.code.get(norm(c));
// Eingetippter Name: jedes Wort muss vorkommen, auch als Wortanfang
export function find(q,max=12){const t=words(q);if(!t.length)return[];const r=[];for(const o of all())if(t.every(x=>o.w.some(w=>w.startsWith(x))))r.push(o);
 return r.sort((a,b)=>!!b.id-!!a.id||!!a.bare-!!b.bare||!!b.de-!!a.de||a.w.length-b.w.length).slice(0,max)}
// Tippfehler: fehlende, falsche, zusätzliche oder vertauschte Buchstaben. Gibt den Abstand zurück, höchstens max+1
export function typo(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p2=null,p=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const r=[i];let m=i;for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);r[j]=v;if(v<m)m=v}if(m>max)return max+1;p2=p;p=r}return p[b.length]}
// Gleich klingende Schreibweisen zusammenfassen: Cetafil und Cetaphil, Avenne und Avene
const fold=w=>w.replace(/ph/g,'f').replace(/th/g,'t').replace(/ck|qu/g,'k').replace(/y/g,'i').replace(/mi[zc]el.*/,'micellar').replace(/(.)\1+/g,'$1');
let voc=null,vocN=0;
function vocab(){const A=all();if(!voc||vocN!==A.length){voc=new Map();vocN=A.length;for(const o of A)for(const w of new Set(o.w)){const e=voc.get(w);if(e)e.n++;else voc.set(w,{n:1,f:fold(w)})}}return voc}
// Zusammengeschriebenes trennen: niveacreme wird zu nivea creme
const split=(x,V)=>{if(x.length<7||V.has(x))return[x];let b=null;for(let i=3;i<=x.length-3;i++){const l=V.get(x.slice(0,i)),r=V.get(x.slice(i));if(l&&r){const v=Math.min(l.n,r.n);if(v>4&&(!b||v>b.v))b={v,w:[x.slice(0,i),x.slice(i)]}}}return b?b.w:[x]};
// Vorschläge, wenn die genaue Suche nichts findet: erst mit Tippfehlern, dann auch ohne jedes Wort
export function suggest(q,max=8){const A=all(),N=A.length,V=vocab(),one=words(q).length===1,look=x=>{const f=fold(x),k=f.length>7?2:f.length>(one?3:4)?1:0,h=new Map();for(const[w,e]of V){if(w.startsWith(x)){h.set(w,w===x?0:.2);continue}if(!k||w.length<3)continue;let d=e.f===f?.3:typo(f,e.f,k);if(d>k&&f.length>4&&e.f.length>f.length)d=typo(f,e.f.slice(0,f.length),1)+.5;if(d<=k&&(w[0]===x[0]||x.length>5))h.set(w,d)}return h};
 const t=[],m=[];for(const x of new Set(words(q))){const h=look(x),p=h.size?[x]:split(x,V);if(p.length>1)p.forEach(y=>{t.push(y);m.push(look(y))});else{t.push(x);m.push(h)}}if(!t.some(x=>x.length>2))return[];
 const r=[];for(const o of A){let s=0,n=0,sure=0;m.forEach((h,i)=>{let b=null;for(const w of o.w){const d=h.get(w);if(d!==undefined&&(!b||d<b.d))b={d,w}}if(b){n++;const c=V.get(b.w).n;s+=Math.min(6,Math.log(N/c))*(1-b.d*.3)+Math.min(2,Math.log(c)*.35);if(t[i].length>4&&c<N/60)sure=1}});
  if(n===t.length||sure&&n>=t.length/2)r.push({o,n,s:s+(o.id?1:o.de?.6:0)-(o.bare?1:0)-o.w.length*.08})}
 const top=Math.max(0,...r.map(x=>x.n)),seen=new Set();return r.filter(x=>x.n===top).sort((a,b)=>b.s-a.s).filter(x=>{const k=plain(x.o.n);return!seen.has(k)&&seen.add(k)}).slice(0,max).map(x=>x.o)}
const near=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)};
// Text von der Vorderseite: seltene Wörter zählen mehr
const index=()=>{const x=D.index=new Map();all().forEach((o,i)=>new Set(o.w).forEach(w=>{if(!x.has(w))x.set(w,[]);x.get(w).push(i)}))};
export function guess(text,max=6){if(!D)return[];if(!D.index)index();const A=all(),N=A.length,s=new Map(),seen=new Set(words(text).filter(w=>w.length>2||/\d/.test(w)));
 for(const w of seen){let k=D.index.has(w)?[w]:w.length>5?[...D.index.keys()].filter(x=>x.length>4&&near(w,x)).slice(0,3):[];
  for(const x of k){const l=D.index.get(x),v=Math.log(N/l.length);for(const i of l){const e=s.get(i)||{v:0,h:0};e.v+=v;e.h++;s.set(i,e)}}}
 const idf=w=>Math.log(N/D.index.get(w).length);
 return[...s].filter(([,e])=>e.h>1).map(([i,e])=>{const o=A[i],t=[...new Set(o.w)].reduce((a,w)=>a+idf(w),0);return{o,s:e.v*Math.sqrt(e.v/t)*(o.id?1.1:o.de?1.05:1)*(o.bare?.85:1)}}).filter(x=>x.s>4).sort((a,b)=>b.s-a.s).filter((x,i,l)=>x.s>l[0].s*.5).sort((a,b)=>!!a.o.bare-!!b.o.bare).slice(0,max).map(x=>x.o)}
// Ähnliche Namen derselben Marke, deren Inhaltsstoffe bekannt sind
export const similar=(o,max=3)=>guess(o.n,40).filter(x=>!x.bare&&x.code!==o.code&&x.w.includes(words(o.n)[0])).slice(0,max);
let zx;
const lib=()=>zx??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=U('./scan/zxing.js');s.onload=()=>{ZXingWASM.prepareZXingModule({overrides:{locateFile:f=>U('./scan/'+f)}});ok(ZXingWASM)};s.onerror=()=>{zx=null;no(Error('Strichcode'))};document.head.append(s)});
export async function barcode(img){const z=await lib(),r=await z.readBarcodes(img,{formats:['EAN13','EAN8','UPCA'],tryHarder:true,tryRotate:true,tryInvert:true,maxNumberOfSymbols:3});return r.filter(x=>x.isValid!==false&&x.text).map(x=>norm(x.text))[0]||null}
