// Auswahl- und Planregeln. Vor einem öffentlichen Start ärztlich prüfen lassen.
import {P,pr} from './produkte.js';
import {hits} from './stoffe.js';
import {pod} from './pod.js';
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
// Hautprobleme: früher eins als Text, jetzt eine Liste
export const cs=a=>Array.isArray(a.c)?a.c:a.c?[a.c]:[];
const ACT=['unrein','flecken','fettig'];
// POD betrifft das Gesicht
export const isPod=a=>!!a.pod&&a.area!=='koerper';
const pen=(p,a)=>isPod(a)?(10-pod(p.list).n)*9:0;
export const sens=a=>a.react==='ja'||isPod(a)||cs(a).includes('empf');
const fit=(p,g)=>g.reduce((s,c)=>s+(p.fit[c]||0),0);
const ORD=['tolsens','derm','avene','lipikar','cerave','ceravelot','bioderma','balea','cica','cicalfate','aquaphor','squalan'];
function sorted(a,g,tried=[]){return P.filter(p=>fit(p,g)&&!block(p,a).length).map(p=>{let s=fit(p,g)-pen(p,a);
 if(sens(a)){s-=p.sting||0;if(p.has.includes('duft'))s-=10;if(p.has.includes('alk'))s-=6}
 if((a.type==='oelig'||cs(a).includes('unrein')||cs(a).includes('fettig'))&&['cerave','bioderma','lipikar','cicalfate'].includes(p.id))s-=8;
 if((a.type==='trocken'||cs(a).includes('trocken'))&&['bha','tosal','isdin'].includes(p.id))s-=10;
 if(tried.includes(p.id))s-=1000;
 return{p,s}}).sort((x,y)=>y.s-x.s).map(x=>x.p)}
// Für welche Probleme wird die Hauptcreme gesucht? Zuerst fettige Haut, Pickel und Flecken, die Pflege übernimmt den Rest. Passt dafür nichts, bleibt die Pflege
export function goal(a){const g=cs(a).filter(c=>ACT.includes(c)),r=cs(a).filter(c=>!ACT.includes(c));return g.length&&(sorted(a,g).length||!r.length)?g:r}
export const rank=(a,tried=[])=>sorted(a,goal(a),tried);
// Pflege neben einem Wirkstoff, morgens und abends, passend zu trockener oder empfindlicher Haut
export function base(a){const r=cs(a).filter(c=>!ACT.includes(c)),l=r.length?sorted(a,r).filter(p=>p.am&&p.pm):[];return l[0]||ORD.map(pr).filter(p=>!block(p,a).length).sort((x,y)=>pen(x,a)-pen(y,a))[0]}
export function suns(a){const c=cs(a);return P.filter(p=>p.sun&&!block(p,a).length).map(p=>{let s=p.sun-pen(p,a);
 if(c.includes('unrein')||c.includes('fettig')||a.type==='oelig'||a.type==='misch')s+=p.oil||0;
 if(c.includes('trocken')||a.type==='trocken')s+=p.dry||0;
 if(c.includes('flecken'))s+=p.spot||0;
 if(sens(a)){s+=p.sens||0;if(p.has.includes('alk'))s-=20}
 return{p,s}}).sort((x,y)=>y.s-x.s).map(x=>x.p)}
const ramp=(n,a)=>sens(a)?[0,3].includes(n%7):[0,2,4].includes(n%7);
// Eigener Wirkstoff aus dem Schrank: gleicher Einstieg, danach höchstens jeden 2. Abend
export function ownActive(st,x,k){const n=diff(x.d||st.ok||st.start||k,k);return n>=0&&(n<14&&x.ok!==1?ramp(n,st.a):n%2===0)}
export function active(st,k){ // Wirkstoffabend? Langsamer Einstieg
 const n=diff(st.start,k);if(n<0||st.pause)return false;
 if(n<14)return ramp(n,st.a);
 if(n<28||sens(st.a))return n%2===0;return true}
export function steps(st,k){const p=pr(st.pick),b=p.act?base(st.a):null,o=[],how=p.how||(st.a.area==='koerper'?'Dünn auftragen':p.act?(p.menge||'Etwa erbsengroß')+', dünn verteilen, Augen aussparen':'Dünn auf die gereinigte Haut');if(diff(st.start,k)<0)return o;
 if(!p.act){if(st.pause)return o;if(p.am)o.push(['am','Morgens',p,how]);if(p.pm)o.push(['pm','Abends',p,how]);return o}
 if(b)o.push(['am','Morgens',b,'Pflege auf die gereinigte Haut']);
 const s=suns(st.a)[0];o.push(['sun','Morgens',s||{n:'Sonnenschutz LSF 30 oder höher'},s?'Als letzter Schritt, großzügig auftragen':'Als letzter Schritt. Kein geprüftes Produkt passt, frag in der Apotheke']);
 if(active(st,k))o.push(['act','Abends',p,how]);
 if(b)o.push(['pm','Abends',b,active(st,k)?'Danach als Pflege':'Nur Pflege, heute kein Wirkstoff']);return o}
// Nach wie vielen Tagen fragt die App, ob das Produkt hilft?
export const wait=(p,c)=>!p.act?21:[].concat(c).includes('flecken')?56:42;
export const due=(st,k)=>!!st.pick&&!st.pause&&!!st.check&&diff(st.check,k)>=0;
// Nächster Vorschlag, wenn eine Creme kaum hilft: zuerst ein Produkt mit anderem Hauptwirkstoff
const main=(p,c)=>{const h=r=>p.list.some(x=>r.test(x)),t=h(/thiazolyl/i);return !p.act?p.id:[].concat(c).includes('flecken')&&t?'thia':h(/^salicylic acid$/i)?'bha':t?'thia':h(/^azelaic/i)?'aze':h(/arbutin/i)?'arb':'nia'};
export function other(a,pick,tried=[]){const l=rank(a).filter(p=>p.id!==pick&&!tried.includes(p.id)),m=main(pr(pick),a.c);return l.find(p=>main(p,a.c)!==m)||l[0]}
