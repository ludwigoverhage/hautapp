// Auswahl- und Planregeln. Vor einem öffentlichen Start ärztlich prüfen lassen.
import {P,pr} from './produkte.js';
import {hits} from './stoffe.js';
export const dk=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const pd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
export const add=(k,n)=>{const d=pd(k);d.setDate(d.getDate()+n);return dk(d)};
export const today=()=>dk(new Date());
export const diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
// Warum passt ein Produkt nicht?
export function block(p,a){const r=hits(p.list,a).map(h=>'Enthält '+h.name);
 if(a.preg==='ja'&&p.preg)r.push('In Schwangerschaft und Stillzeit nur nach ärztlicher Rücksprache');
 if(p.act&&a.rx==='ja')r.push('Nicht zusätzlich zu verschriebenen Hautmitteln ohne ärztliche Rücksprache');
 if(a.area==='koerper'&&!p.body)r.push('Nur fürs Gesicht vorgesehen');
 if(a.area!=='koerper'&&!p.face)r.push('Nur für den Körper vorgesehen');
 return r}
export function rank(a,tried=[]){return P.filter(p=>p.fit[a.c]&&!block(p,a).length).map(p=>{let s=p.fit[a.c];
 if(a.react==='ja'){s-=p.sting||0;if(p.has.includes('duft'))s-=10;if(p.has.includes('alk'))s-=6}
 if(a.type==='oelig'&&['cerave','bioderma','lipikar','cicalfate'].includes(p.id))s-=8;
 if(a.type==='trocken'&&['bha','tosal','isdin'].includes(p.id))s-=10;
 if(tried.includes(p.id))s-=1000;
 return{p,s}}).sort((x,y)=>y.s-x.s).map(x=>x.p)}
export const base=a=>['tolsens','derm','avene','lipikar','cerave','ceravelot','bioderma','balea','cica','cicalfate','aquaphor','squalan'].map(pr).find(p=>!block(p,a).length);
export function suns(a){return P.filter(p=>p.sun&&!block(p,a).length).map(p=>{let s=p.sun;
 if(a.c==='unrein'||a.type==='oelig'||a.type==='misch')s+=p.oil||0;
 if(a.c==='trocken'||a.type==='trocken')s+=p.dry||0;
 if(a.c==='flecken')s+=p.spot||0;
 if(a.c==='empf'||a.react==='ja'){s+=p.sens||0;if(p.has.includes('alk'))s-=20}
 return{p,s}}).sort((x,y)=>y.s-x.s).map(x=>x.p)}
export function active(st,k){ // Wirkstoffabend? Langsamer Einstieg
 const n=diff(st.start,k);if(n<0||st.pause)return false;
 if(n<14)return st.a.react==='ja'?[0,3].includes(n%7):[0,2,4].includes(n%7);
 if(n<28||st.a.react==='ja')return n%2===0;return true}
export function steps(st,k){const p=pr(st.pick),b=p.act?base(st.a):null,o=[],how=p.how||(st.a.area==='koerper'?'Dünn auftragen':p.act?'Etwa erbsengroß, dünn verteilen, Augen aussparen':'Dünn auf die gereinigte Haut');if(diff(st.start,k)<0)return o;
 if(!p.act){if(st.pause)return o;if(p.am)o.push(['am','Morgens',p,how]);if(p.pm)o.push(['pm','Abends',p,how]);return o}
 if(b)o.push(['am','Morgens',b,'Pflege auf die gereinigte Haut']);
 const s=suns(st.a)[0];o.push(['sun','Morgens',s||{n:'Sonnenschutz LSF 30 oder höher'},s?'Als letzter Schritt, großzügig auftragen':'Als letzter Schritt. Kein geprüftes Produkt passt, frag in der Apotheke']);
 if(active(st,k))o.push(['act','Abends',p,how]);
 if(b)o.push(['pm','Abends',b,active(st,k)?'Danach als Pflege':'Nur Pflege, heute kein Wirkstoff']);return o}
// Nach wie vielen Tagen fragt die App, ob das Produkt hilft?
export const wait=(p,c)=>!p.act?21:c==='flecken'?56:42;
export const due=(st,k)=>!!st.pick&&!st.pause&&!!st.check&&diff(st.check,k)>=0;
// Nächster Vorschlag, wenn eine Creme kaum hilft: zuerst ein Produkt mit anderem Hauptwirkstoff
const main=(p,c)=>{const h=r=>p.list.some(x=>r.test(x)),t=h(/thiazolyl/i);return !p.act?p.id:c==='flecken'&&t?'thia':h(/^salicylic acid$/i)?'bha':t?'thia':h(/^azelaic/i)?'aze':h(/arbutin/i)?'arb':'nia'};
export function other(a,pick,tried=[]){const l=rank(a).filter(p=>p.id!==pick&&!tried.includes(p.id)),m=main(pr(pick),a.c);return l.find(p=>main(p,a.c)!==m)||l[0]}
