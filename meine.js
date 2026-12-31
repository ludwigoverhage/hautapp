// Regeln für die eigenen Produkte: Rolle, starke Wirkstoffe, Warnungen, Lücken. Eigene Annahmen, fachlich zu prüfen.
import {pr} from './produkte.js';
import {hits,PREG} from './stoffe.js';
import {rate} from './note.js';
import {rank,base,suns,goal,steps,active,cs} from './regeln.js';
const has=(l,r,n=999)=>l.slice(0,n).some(x=>r.test(x));
const UV=/triazone|methoxyphenyl triazine|butyl methoxydibenzoyl|hydroxybenzoyl hexyl benzoate|octocrylene|homosalate|ethylhexyl salicylate|methoxycinnamate|bis-diphenyltriazine|phenylbenzimidazole|zinc oxide|titanium dioxide|drometrizole/i;
export const item=x=>{const p=x.id&&pr(x.id);return p?{...x,n:p.n,list:p.list,p}:x};
// Starke Wirkstoffe. Säuren zählen nur weit vorn in der Liste, hinten regeln sie meist nur den pH-Wert
export function strong(x){const l=x.list,hint=/\b(aha|bha|peel|exfoli|salicyl|glykol|glycol|acid)/i.test(x.n),r=[];if(x.p&&!x.p.act)return r;
 if(has(l,/^salicylic acid/i,x.p?999:hint?99:14)||has(l,/^(glycolic|mandelic|lactic) acid/i,hint?12:7))r.push('Säure');
 if(has(l,/^retin(ol|al|aldehyde)\b|retinoate|tretinoin|adapalen/i))r.push('Retinoid');
 if(has(l,/^azelaic/i))r.push('Azelainsäure');if(has(l,/benzoyl peroxide/i))r.push('Benzoylperoxid');return r}
export function role(x){if(x.p)return x.p.sun?'sonne':x.p.act?'wirk':'pflege';const l=x.list;
 if(l.filter(y=>UV.test(y)).length>1&&(has(l,UV,12)||/spf|lsf|sun|sonne|solaire/i.test(x.n)))return'sonne';
 if(rate(l).wash||/shampoo|duschgel|shower|waschgel|cleanser|reinigung|seife|soap/i.test(x.n))return'wasch';
 return strong(x).length||has(l,/thiazolyl|^alpha-arbutin/i)?'wirk':'pflege'}
export const ROLE={sonne:'Sonnenschutz',wirk:'Wirkstoff',wasch:'Reinigung',pflege:'Pflege'};
export const times=x=>({sonne:{am:1,pm:0},wirk:{am:0,pm:1}}[role(x)]||{am:1,pm:1});
export const used=st=>st.mine.filter(x=>x.use).map(item).filter(x=>x.list);
const bad=(x,a)=>hits(x.list,a).length||(a.preg==='ja'&&(x.p?x.p.preg:has(x.list,PREG)))||(a.rx==='ja'&&strong(x).length);
const TREAT={unrein:/^salicylic|^azelaic|niacinamide|benzoyl peroxide|^retin(ol|al)\b/i,fettig:/niacinamide|^salicylic|zinc pca/i,flecken:/thiazolyl|^azelaic|arbutin|niacinamide|^ascorbic|ascorbyl glucoside|tranexamic|^retin(ol|al)\b/i};
// Eigenes Produkt mit dieser Aufgabe, das in den Plan passt
export const have=(st,r)=>used(st).find(x=>x.id!==st.pick&&role(x)===r&&!bad(x,st.a)&&(x.am||x.pm));
// Passt schon etwas Eigenes zu diesem Hautproblem?
export const covers=(st,c)=>used(st).filter(x=>!bad(x,st.a)&&(TREAT[c]?role(x)!=='wasch'&&has(x.list,TREAT[c],25):role(x)==='pflege'&&rate(x.list).n>=5));
export function warnings(st){const a=st.a,u=used(st),w=[],p=st.pick&&pr(st.pick);
 for(const x of u){const h=hits(x.list,a);if(h.length)w.push(`${x.n} enthält ${h.map(y=>y.name).join(', ')}. Das verträgst du nicht, deshalb steht es nicht im Plan.`);
  else if(a.preg==='ja'&&(x.p?x.p.preg:has(x.list,PREG)))w.push(`${x.n}: In Schwangerschaft und Stillzeit nur nach ärztlicher Rücksprache. Es steht nicht im Plan.`);
  else if(a.rx==='ja'&&strong(x).length)w.push(`${x.n}: Nicht zusätzlich zu verschriebenen Hautmitteln ohne ärztliche Rücksprache. Es steht nicht im Plan.`)}
 const s=[...(p?.act?[{n:p.n,p,list:p.list,plan:1}]:[]),...u.filter(x=>x.id!==st.pick&&!bad(x,a))].filter(x=>strong(x).length);
 if(s.length>1)w.push(`${s.map(x=>x.n+' ('+strong(x).join(', ')+')').join(' und ')}: Nimm nur eins davon. Zusammen reizen sie die Haut leicht.${s[0].plan?' Im Plan steht nur die Empfehlung.':''}`);
 if(p&&!p.act){const c=u.filter(x=>x.id!==st.pick&&role(x)==='pflege'&&!bad(x,a));if(c.length)w.push(`Eine Pflege reicht meist. Im Plan steht ${p.n} statt ${c.map(x=>x.n).join(', ')}.`)}
 return w}
export function gaps(st){const a=st.a,u=used(st).filter(x=>!bad(x,a)),p=st.pick&&pr(st.pick),g=[];if(!u.length)return g;
 if(!p){for(const c of cs(a))if(TREAT[c]&&!covers(st,c).length&&goal(a).includes(c)){const r=rank(a)[0];if(r?.act&&!u.some(x=>strong(x).length)){g.push({t:'Gegen dein Hautproblem',p:r});break}}
  if(!u.some(x=>role(x)==='pflege')&&base(a))g.push({t:'Pflege',p:base(a)})}
 if(!u.some(x=>role(x)==='sonne')&&!p?.act&&suns(a)[0])g.push({t:'Sonnenschutz für tagsüber',p:suns(a)[0]});return g}
// Wochenplan aus Empfehlung und eigenen Produkten
export function schedule(st,k){const a=st.a,p=st.pick&&pr(st.pick),u=used(st).filter(x=>x.id!==st.pick&&!bad(x,a)),ps=p?.act&&strong({n:p.n,p,list:p.list}).length,o=[],W={am:'Morgens',pm:'Abends'};
 const rec=p?steps(st,k):[],put=(t,x,h)=>o.push([t[0]==='p'?'u'+x.u+'p':'u'+x.u+'a',W[t],x,h]);
 for(const t of['am','pm']){const m=r=>u.filter(x=>x[t]&&role(x)===r),care=m('pflege');
  m('wasch').forEach(x=>put(t,x,'Deine Reinigung'));
  if(t==='pm')o.push(...rec.filter(s=>s[0]==='act'));
  m('wirk').filter(x=>!(ps&&strong(x).length)).forEach(x=>put(t,x,'Dein Wirkstoff, so wie du ihn benutzt'));
  if(p?.act&&care.length||!p)care.forEach(x=>put(t,x,'Deine Pflege'));else o.push(...rec.filter(s=>s[0]===t));
  if(t==='am'){const s=m('sonne');if(s.length)s.forEach(x=>put(t,x,'Dein Sonnenschutz, als letzter Schritt'));else o.push(...rec.filter(s=>s[0]==='sun'))}}
 return o}
