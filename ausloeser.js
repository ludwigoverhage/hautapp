// Sucht Stoffe, die in schlecht vertragenen Produkten gemeinsam vorkommen. Nur ein Hinweis, kein Allergietest.
import {S,sn,has} from './stoffe.js';
// Häufige Grundstoffe, die selten der Grund sind. Sie werden nachrangig gezeigt
const FILL=/^(aqua|water|wasser|eau)\b|spring water|^(glycerin|xanthan gum|carbomer|sodium hydroxide|potassium hydroxide|citric acid|sodium citrate|sodium chloride|cellulose gum|microcrystalline cellulose|silica|magnesium sulfate|mannitol|xylitol)$|edta|ethylenediamine/i;
const norm=x=>x.toLowerCase().replace(/[*[\]]|\(.*?\)/g,'').replace(/\s+/g,' ').trim();
// bad und good: [{n, list}]
export function triggers(bad,good){const m=new Map(),put=(p,ok)=>{const seen=new Set();
  for(const k of has(p.list))seen.add('§'+k);
  for(const x of p.list)if(!has([x]).length){const n=norm(x);if(n){seen.add(n);if(!m.has(n))m.set(n,{name:x,bad:[],good:[]})}}
  for(const s of seen){if(!m.has(s))m.set(s,{k:s.slice(1),name:sn(s.slice(1)),bad:[],good:[]});m.get(s)[ok?'good':'bad'].push(p.n)}};
 bad.forEach(p=>put(p,0));good.forEach(p=>put(p,1));
 const c=[...m.values()].filter(x=>x.bad.length>1).sort((a,b)=>b.bad.length-a.bad.length||!!b.k-!!a.k);
 return{sus:c.filter(x=>!x.good.length&&!FILL.test(x.name)),fill:c.filter(x=>!x.good.length&&FILL.test(x.name)),ok:c.filter(x=>x.good.length)}}
