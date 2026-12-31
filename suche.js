// Findet Produkte über Strichcode oder Namen, vollständig auf dem Gerät. Daten: Open Beauty Facts (ODbL), siehe daten/LIZENZ.md
import {P} from './produkte.js';
const U=f=>new URL(f,import.meta.url).href;
export const plain=t=>t.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const words=t=>plain(t).split(' ').filter(w=>w.length>1);
let D=null,wait=null;
const own=P.map(p=>({id:p.id,n:p.n,w:words(p.n)}));
const all=()=>D?[...own,...D.items]:own;
export const loaded=()=>!!D;
export function load(){return wait??=(async()=>{const r=await fetch(U('./daten/obf.json'));if(!r.ok)throw Error('Produktdaten');const d=await r.json(),S=d.stoffe.split('\n'),code=new Map(),index=new Map();
 const items=d.produkte.split('\n').map((z,i)=>{const [c,n,de,l]=z.split('\t'),o={code:c,n,de:!!de,l,w:words(n)};code.set(c,o);return o});
 D={S,items,code,index,stand:d.stand};all().forEach((o,i)=>new Set(o.w).forEach(w=>{if(!index.has(w))index.set(w,[]);index.get(w).push(i)}));return D})().catch(e=>{wait=null;throw e})}
export const stoffe=o=>o.l.split(' ').map(i=>D.S[parseInt(i,36)]);
export const norm=c=>String(c).replace(/\D/g,'').replace(/^0+/,'');
export const byCode=c=>D?.code.get(norm(c));
// Eingetippter Name: jedes Wort muss vorkommen, auch als Wortanfang
export function find(q,max=12){const t=words(q);if(!t.length)return[];const r=[];for(const o of all())if(t.every(x=>o.w.some(w=>w.startsWith(x))))r.push(o);
 return r.sort((a,b)=>!!b.id-!!a.id||!!b.de-!!a.de||a.w.length-b.w.length).slice(0,max)}
const near=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)};
// Text von der Vorderseite: seltene Wörter zählen mehr
export function guess(text,max=6){if(!D)return[];const A=all(),N=A.length,s=new Map(),seen=new Set(words(text).filter(w=>w.length>2||/\d/.test(w)));
 for(const w of seen){let k=D.index.has(w)?[w]:w.length>5?[...D.index.keys()].filter(x=>x.length>4&&near(w,x)).slice(0,3):[];
  for(const x of k){const l=D.index.get(x),v=Math.log(N/l.length);for(const i of l){const e=s.get(i)||{v:0,h:0};e.v+=v;e.h++;s.set(i,e)}}}
 const idf=w=>Math.log(N/D.index.get(w).length);
 return[...s].filter(([,e])=>e.h>1).map(([i,e])=>{const o=A[i],t=[...new Set(o.w)].reduce((a,w)=>a+idf(w),0);return{o,s:e.v*Math.sqrt(e.v/t)*(o.id?1.1:o.de?1.05:1)}}).filter(x=>x.s>4).sort((a,b)=>b.s-a.s).filter((x,i,l)=>x.s>l[0].s*.5).slice(0,max).map(x=>x.o)}
let zx;
const lib=()=>zx??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=U('./scan/zxing.js');s.onload=()=>{ZXingWASM.prepareZXingModule({overrides:{locateFile:f=>U('./scan/'+f)}});ok(ZXingWASM)};s.onerror=()=>{zx=null;no(Error('Strichcode'))};document.head.append(s)});
export async function barcode(img){const z=await lib(),r=await z.readBarcodes(img,{formats:['EAN13','EAN8','UPCA'],tryHarder:true,tryRotate:true,tryInvert:true,maxNumberOfSymbols:3});return r.filter(x=>x.isValid!==false&&x.text).map(x=>norm(x.text))[0]||null}
