// Auswahl- und Planregeln. Vor einem öffentlichen Start ärztlich prüfen lassen.
import {S,sn,P,pr} from './produkte.js';
export const dk=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const pd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
export const add=(k,n)=>{const d=pd(k);d.setDate(d.getDate()+n);return dk(d)};
export const today=()=>dk(new Date());
export const diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
/* Regeln: warum passt ein Produkt nicht? */
export function block(p,a){const r=[];
 p.has.filter(h=>a.avoid.includes(h)).forEach(h=>r.push('Enthält '+sn(h)));
 if(p.act&&a.preg==='ja'&&p.preg)r.push('In Schwangerschaft und Stillzeit nur nach ärztlicher Rücksprache');
 if(p.act&&a.rx==='ja')r.push('Nicht zusätzlich zu verschriebenen Hautmitteln ohne ärztliche Rücksprache');
 if(a.area==='koerper'&&!p.body)r.push('In dieser App nur fürs Gesicht vorgesehen');
 return r}
export function rank(a){return P.filter(p=>p.fit[a.c]&&!block(p,a).length).map(p=>{let s=p.fit[a.c];
 if(a.react==='ja'){s-=p.sting||0;if(p.has.includes('duft'))s-=10}
 if(a.type==='oelig'&&(p.id==='cerave'||p.id==='bioderma'))s-=8;
 if(a.type==='trocken'&&p.id==='bha')s-=10;
 return{p,s}}).sort((x,y)=>y.s-x.s).map(x=>x.p)}
export const base=a=>['derm','avene','cerave','bioderma'].map(pr).find(p=>!block(p,a).length);
export function active(st,k){ /* Wirkstoffabend? langsamer Einstieg */
 const n=diff(st.start,k);if(n<0||st.pause)return false;
 if(n<14)return st.a.react==='ja'?[0,3].includes(n%7):[0,2,4].includes(n%7);
 if(n<28||st.a.react==='ja')return n%2===0;return true}
export function steps(st,k){const p=pr(st.pick),b=p.act?base(st.a):null,o=[];if(diff(st.start,k)<0)return o;
 if(!p.act){if(st.pause)return o;if(p.am)o.push(['am','Morgens',p,'Dünn auf die gereinigte Haut']);if(p.pm)o.push(['pm','Abends',p,'Dünn auf die gereinigte Haut']);
  return o}
 if(b)o.push(['am','Morgens',b,'Pflege auf die gereinigte Haut']);
 o.push(['sun','Morgens',{n:'Sonnenschutz LSF 30 oder höher'},'Als letzter Schritt. Unverträgliche Stoffe auf der Packung prüfen']);
 if(active(st,k))o.push(['act','Abends',p,p.liquid?'Wattepad leicht tränken, nicht abspülen, Augen aussparen':'Etwa erbsengroß, dünn verteilen, Augen aussparen']);
 if(b)o.push(['pm','Abends',b,active(st,k)?'Danach als Pflege':'Nur Pflege, heute kein Wirkstoff']);return o}

