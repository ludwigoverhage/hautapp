// Regeln für den eigenen Schrank: Aufgabe jedes Produkts, was in den Plan kommt, was wegbleibt, was fehlt. Eigene Annahmen, fachlich zu prüfen.
import {pr} from './produkte.js';
import {hits,PREG} from './stoffe.js';
import {rate} from './note.js';
import {rank,base,suns,goal,steps,active,ownActive,cs,sens,isPod,pd,add} from './regeln.js';
import {pod,POD} from './pod.js';
const has=(l,r,n=999)=>l.slice(0,n).some(x=>r.test(x));
const UV=/triazone|methoxyphenyl triazine|butyl methoxydibenzoyl|hydroxybenzoyl hexyl benzoate|octocrylene|homosalate|ethylhexyl salicylate|methoxycinnamate|bis-diphenyltriazine|phenylbenzimidazole|zinc oxide|titanium dioxide|drometrizole/i;
export const item=x=>{const p=x.id&&pr(x.id);return p?{...x,n:p.n,list:p.list,p}:x};
// Starke Wirkstoffe. Säuren zählen nur weit vorn in der Liste, hinten regeln sie meist nur den pH-Wert
export function strong(x){const l=x.list,hint=/\b(aha|bha|peel|exfoli|salicyl|glykol|glycol|acid)/i.test(x.n),r=[];if(x.p&&!x.p.act)return r;
 if(has(l,/^salicylic acid/i,x.p?999:hint?99:14)||has(l,/^(glycolic|mandelic|lactic) acid/i,hint?12:7))r.push('Säure');
 if(has(l,/^retin(ol|al|aldehyde)\b|retinoate|tretinoin|adapalen/i))r.push('Retinoid');
 if(has(l,/^azelaic/i))r.push('Azelainsäure');if(has(l,/benzoyl peroxide/i))r.push('Benzoylperoxid');return r}
// Für welche Stelle ist das Produkt? null heißt: überall oder unbekannt
const Z=[['punkt',/(pickel|pimple|acne|spot|clear up).*patch|sos[- ]?gel/i],
['haar',/shampoo|șampon|sampon|conditioner|spülung|haar|\bhair|scalp|kopfhaut|\bbart|beard|barbe|rasier|raser|dépilat|enthaar|colorista|braid|\bsaç|włos|\bshav|after ?shave|leave-?in|elvital|els[eè]ve|elvive|fructis|schauma|\bgliss\b|syoss|pantene|head ?& ?shoulders|herbal essences|aussie|\bcurl|locken|hitzeschutz|heat protect|sprühkur|ansatz|styling|texture spray|powerwax|wachsstreifen|taft|elnett|pomade|schaumfestiger|föhn|flechtspray|glattspray|frizz|klingen|\brazor|gillette|cheveux|kerastase|kérastase|\bwax\b|coloration|preference|root/i],
['sonst',/zahn|tooth|dent(o|a|i|al)|mundsp|mundwasser|mundhyg|mouth|odol|parodon|blend.?a.?med|colgate|listerine|\bd[eé]o|g\.?u\.?m\b|anti-? ?trans?pi|anti-? ?pers?p|parf[üu]m\b|perfum|eau de|cologne|(fragrance|body) mist|nagel|\bnail|top coat|base coat|gleitgel|lubric|intim|durex|ritex|feuchttücher|wet wipes|baby ?wipes|insekt|mücken|repellent|waschmittel|household|haushalt|desinf|hygiene|ätherisch|essential oil|duft roll|adventskalender|toilett|hakle|karies|always ultra|washing up|waschlappen|pflegetücher/i],
['makeup',/make-?up|foundation|concealer|mas[ck]ara|puder|powder|lipstick|lippenstift|lidschatten|shadow|eyeliner|\bliner\b|kajal|rouge|blush|bronz(er|ing)|highlighter|primer|lip ?gloss|lipliner|wimpern|\blash|augenbrau|\bbrow|fixier|fixing|setting (spray|mist)|contour|abdeckstift|palette|glitter|illuminat/i],
['lippen',/\blip(care)?\b|\blips|lippen|labello/i],['augen',/augen|\beye|yeux/i],['haende',/\bhand|hände|pour les mains|seife|\bsoap|savon|sapone|sabun|waschstück/i],['fuss',/fuß|fuss|füße|hornhaut|\bfoot|\bfeet/i],['koerper',/körper|\bbody|corps|dusch|\bshower|douche|bad(e\w*)?\b|\bbath|massage|after ?sun|3 ?in ?1|corporal|wundschutz|melkfett|venen|muskel|tattoo|\baxe\b|old spice|original source|palmolive|treaclemoon|\bfa men/i]];
const FACE=/gesicht|\bface|visage|facial|viso|tages(creme|pflege)|nacht(creme|pflege)|day cream|night cream/i,REM=/entferner|remover|abschmink|d[ée]maquill|mizell|micell/i;
// Wenn der Name nichts verrät: Deo, Zahnpasta, Parfum, Sprays und Seifenstücke an den Inhaltsstoffen erkennen
const byList=l=>has(l,/alumin(i)?um (chlorohydrat|sesquichlorohydrat|zirconium|chloride)|zirconium.*gly/i,12)||has(l,/^sodium (mono)?fluor|stannous fluoride|olaflur/i)||has(l,/^(butane|isobutane|propane)$/i,4)&&!has(l,UV)||has(l,/^alcohol( denat)?\.?$|ethanol/i,1)&&has(l,/parfum|fragrance/i,3)?'sonst':has(l,/sodium (palmate|tallowate|cocoate|olivate|palm kernelate)/i,4)?'haende':null;
export function zone(x){if(x.p)return x.p.face&&x.p.body?null:x.p.face?'gesicht':'koerper';if(x.art==='andere')return'andere';if(x.art)return null;if(REM.test(x.n)&&!/nagel|nail|hornhaut|haar|hair/i.test(x.n))return'gesicht';
 const nm=x.n.replace(/(ohne|sans|sin|senza|zonder|without|non?|free of|0 ?%)( de)? (parf\S*|perfum\S*|fragrance)|(parf[üu]m|perfume|fragrance)[- ]?(frei|free|vrij)/gi,' '),z=Z.find(([,r])=>r.test(nm));if(FACE.test(x.n)&&(!z||['koerper','haende'].includes(z[0])))return z?null:'gesicht';return z?z[0]:SUN.test(x.n)||/\bsun(?!light|flower)|lsf|spf/i.test(x.n)?null:byList(x.list)}
const ZT={punkt:'Nur punktuell auf einzelne Pickel, bei Bedarf',haar:'Für Haare und Bart',sonst:'Hat mit dem Hautplan nichts zu tun',makeup:'Make-up, abends immer gründlich abnehmen',lippen:'Nur für die Lippen',augen:'Nur um die Augen, wenig und sanft auftupfen',haende:'Für Hände und Körper',fuss:'Für die Füße',koerper:'Für den Körper, nicht fürs Gesicht',gesicht:'Fürs Gesicht, nicht für den Körper',andere:'Von dir so eingeordnet'};
// Tagescreme mit niedrigem oder unbekanntem Schutz bleibt Pflege, Sonnenschutz fehlt dann trotzdem
const low=x=>spf(x)<30&&/cr[eè]me|cream|pflege|moistur|falten|wrinkle|\bq10|\btag/i.test(x.n)&&!/sonne|\bsun|solaire|\buv|anthelios|photoderm/i.test(x.n);
// Nennt sich das Produkt selbst Sonnenschutz, auch wenn die Filter in der Liste fehlen oder nur einer drinsteht
const SUN=/sonnen(creme|schutz|milch|fluid|gel|spray|lotion|stick)|sun ?(screen|cream|lotion|milk|fluid|stick|block)|cr[eè]me solaire|soleil|solaire/i,NOSUN=/after|apr[eè]s|selbstbr|self.?tan|autobronz|cleans|reinig|dusch|shower/i;
export function role(x){if(x.art&&x.art!=='andere')return x.art;if(x.p)return x.p.sun?'sonne':x.p.act?'wirk':'pflege';const l=x.list;
 if(SUN.test(x.n)&&!NOSUN.test(x.n)&&(l.some(y=>UV.test(y))||/screen|schutz|(lsf|spf|fps|ip) ?\d/i.test(x.n)))return'sonne';
 if(l.filter(y=>UV.test(y)).length>1&&(has(l,UV,12)||/spf|lsf|sun|sonne|solaire/i.test(x.n)))return low(x)?'pflege':'sonne';
 if(REM.test(x.n)||rate(l).wash||/shampoo|dusch|shower|waschgel|\bwash(?!out)|wash\b|waschlotion|waschcreme|cleans|reinigung|nettoya|lavant|foaming|deep clean|\bpore.*foam|démaquill|limpiador|detergente|seife|soap/i.test(x.n))return'wasch';
 if(/mask/i.test(x.n))return'maske';
 if(strong(x).length||has(l,/thiazolyl|^alpha-arbutin/i))return'wirk';
 if(/maske?\b|peeling|scrub|patch/i.test(x.n))return'maske';
 return/serum|toner|tonic|tonikum|gesichtswasser|essen[cz]e?\b|ampulle|booster|\bpads\b|konzentrat|concentrate/i.test(x.n)?'serum':'pflege'}
export const ROLE={wasch:'Reinigung',serum:'Serum oder Toner',wirk:'Wirkstoff',pflege:'Pflege',sonne:'Sonnenschutz',maske:'Maske oder Peeling'};
export const used=st=>st.mine.filter(x=>x.use).map(item).filter(x=>x.list);
const bad=(x,a)=>x.ok===0||hits(x.list,a).length||(a.preg==='ja'&&(x.p?x.p.preg:has(x.list,PREG)))||(a.rx==='ja'&&strong(x).length);
const TREAT={unrein:/^salicylic|^azelaic|niacinamide|benzoyl peroxide|^retin(ol|al)\b/i,fettig:/niacinamide|^salicylic|zinc pca/i,flecken:/thiazolyl|^azelaic|arbutin|niacinamide|^ascorbic|ascorbyl glucoside|tranexamic|^retin(ol|al)\b/i};
// Eigenes Produkt mit dieser Aufgabe, das im Plan steht
export const have=(st,r)=>closet(st).use.find(e=>e.role===r&&!e.x.rec)?.x;
// Passt schon etwas Eigenes zu diesem Hautproblem?
export const covers=(st,c)=>used(st).filter(x=>!bad(x,st.a)&&(TREAT[c]?role(x)!=='wasch'&&has(x.list,TREAT[c],25):role(x)==='pflege'&&rate(x.list).n>=5));
const RICH=/petrolatum|paraffin|mineral oil|butyrospermum|lanolin|cera (alba|micro)|theobroma/i,DU=/parf[uü]m|fragrance|limonene|linalool|citronellol|geraniol/i;
const spf=x=>+((x.n.match(/(?:lsf|spf|\bip|fps)\s*(100|[1-6][05])(?!\d)/i)||x.n.match(/(?:^|[^\p{L}\d.,-])(100|[1-6][05])(?!\d|[.,]\d|\s*(?:%|ml\b|g\b|h\b|x\b))/iu))?.[1]||0);
const night=x=>/nacht|night|nuit/i.test(x.n)&&!/tag|day/i.test(x.n),day=x=>(low(x)||/\btag|day|jour/i.test(x.n))&&!/nacht|night/i.test(x.n);
const cares=x=>x.ok===1?3:0;
function score(x,r,a){const c=cs(a),l=x.list,dry=c.includes('trocken')||a.type==='trocken',oily=c.includes('unrein')||c.includes('fettig')||a.type==='oelig';
 let s=cares(x)+(isPod(a)?pod(l).n/1.5:0)-(sens(a)&&has(l,DU)?2:0);
 if(r==='sonne')return s+spf(x)/10;
 if(r==='wirk'||r==='serum')return s+c.filter(k=>TREAT[k]&&has(l,TREAT[k],25)).length*4+(rate(l).n||0)/3-(sens(a)&&strong(x).some(t=>t!=='Azelainsäure')?2:0);
 if(r==='wasch')return s-(has(l,/sodium (lauryl|laureth|coco) ?sulfate/i)?3:0)-(has(l,DU)?1:0);
 s+=rate(l).n||0;if(dry)s+=(has(l,RICH,8)?2:0)+(has(l,/ceramid|^urea\b/i)?1:0);if(oily)s-=(has(l,RICH,8)?2:0)-(has(l,/niacinamid/i)?1:0);return s}
// Der ganze Schrank: use = im Plan, skip = weglassen (hard: besser nicht, sonst nur überflüssig), other = für andere Stellen
export function closet(st){const a=st.a,P0=isPod(a),face=a.area!=='koerper',use=[],skip=[],other=[],R={},no=(x,why,hard)=>skip.push({x,why,hard:!!hard});
 const rec=st.pick&&pr(st.pick)?[{u:'pick',id:st.pick,n:pr(st.pick).n,p:pr(st.pick),list:pr(st.pick).list,rec:1}]:[];
 for(const x of[...rec,...used(st).filter(x=>x.id!==st.pick)]){const h=hits(x.list,a),z=zone(x),d=pod(x.list);
  if(x.ok===0){no(x,'Hast du nicht vertragen.',1);continue}
  if(h.length){no(x,`Enthält ${h.map(y=>y.name).join(', ')}, das verträgst du nicht.`,1);continue}
  if(a.preg==='ja'&&(x.p?x.p.preg:has(x.list,PREG))){no(x,'In Schwangerschaft und Stillzeit nur nach ärztlicher Rücksprache.',1);continue}
  if(a.rx==='ja'&&strong(x).length){no(x,'Nicht zusätzlich zu verschriebenen Hautmitteln, frag erst in der Arztpraxis.',1);continue}
  if(z&&z!==(face?'gesicht':'koerper')){other.push({x,why:P0&&z==='makeup'&&/make-?up|foundation|primer/i.test(x.n)?'Bei POD-Neigung lieber selten, Foundation über Creme gilt als Risiko. Abends gründlich abnehmen':ZT[z]});continue}
  if(P0&&!x.rec&&d.n<=POD){no(x,`Kann POD auslösen oder reizen: ${d.minus.map(y=>y.text).join('; ')}.`,1);continue}
  (R[role(x)]??=[]).push(x)}
 const order=r=>(R[r]||[]).sort((x,y)=>(y.rec||0)-(x.rec||0)||(y.f||0)-(x.f||0)||score(y,r,a)-score(x,r,a));
 const put=(x,r,am,pm,when,how)=>{const d=P0?pod(x.list):0;use.push({x,role:r,am,pm,when,how,good:!!d&&d.n>7,care:d&&d.n<8?`Bei POD-Neigung mit Vorsicht: ${d.minus.map(y=>y.text).join('; ')}`:''})};
 const oily=a.type==='oelig'||cs(a).includes('unrein')||cs(a).includes('fettig');
 {const[w,...o]=order('wasch');if(w){const am=oily;put(w,'wasch',am,1,am?'Morgens und abends':'Abends','Kurz einmassieren, mit lauwarmem Wasser gut abspülen')}o.forEach(x=>no(x,`Eine Reinigung reicht. ${w.n} ist dafür die bessere Wahl.`))}
 let act;{const fits=x=>x.rec||x.f||goal(a).some(c=>TREAT[c]&&has(x.list,TREAT[c],25)),l=order('wirk'),f=l.filter(x=>fits(x)&&!(P0&&!x.rec&&strong(x).some(t=>t!=='Azelainsäure')));act=f[0];
  if(act)put(act,'wirk',0,1,act.ok===1?'Jeden 2. Abend':`Abends, am Anfang ${sens(a)?2:3}-mal pro Woche, nach 2 Wochen ${act.rec?act.p.freq.toLowerCase().startsWith('1')?'öfter':'jeden 2. Abend':'jeden 2. Abend'}`,act.p?.how||'Etwa erbsengroß, dünn verteilen, Augen aussparen');
  l.filter(x=>x!==act).forEach(x=>f.includes(x)?no(x,`Nimm nur einen Wirkstoff, zusammen reizen sie die Haut leicht. ${act.n} passt besser.`):no(x,P0&&strong(x).length?'Starker Wirkstoff, der bei POD-Neigung reizen kann.':'Passt nicht zu dem, was dich an deiner Haut stört.',P0&&strong(x).length))}
 {const l=order('serum');{const[w,...o]=l;if(w)put(w,'serum',1,!act,act?'Morgens':'Morgens und abends','Wenige Tropfen, vor der Creme');o.forEach(x=>no(x,`Ein Serum reicht. ${w.n} passt besser zu dir.`))}}
 {const l=order('pflege'),one=l[0]?.rec,am=l.find(x=>one||!night(x))||l[0],pm=one?am:l.find(x=>!day(x))||l[0],how=face?'Dünn verteilen':'Dünn auftragen, am besten nach dem Duschen';
  if(am===pm){if(am)put(am,'pflege',1,1,am.rec&&!am.p.pm?'Morgens':am.rec&&!am.p.am?'Abends':'Morgens und abends',how)}else{put(am,'pflege',1,0,'Morgens',how);put(pm,'pflege',0,1,'Abends',how)}
  l.filter(x=>x!==am&&x!==pm).forEach(x=>no(x,`Eine Pflege reicht. ${(night(x)?pm:am).n} passt besser zu dir.`))}
 {const[w,...o]=order('sonne');if(w)put(w,'sonne',1,0,'Morgens',`Als letzter Schritt, großzügig auftragen${spf(w)&&spf(w)<30?'. Der Schutz ist eher niedrig, besser ist LSF 30 oder höher':''}`);o.forEach(x=>no(x,`Eine Sonnencreme reicht. ${w.n} ist die bessere Wahl.${face&&!FACE.test(x.n)&&!/creme|cream/i.test(x.n.replace(/sonnencreme|sun ?cream/i,''))?' Diese hier kannst du für den Körper aufbrauchen.':''}`))}
 {const l=order('maske');if(sens({...a,pod:0}))l.forEach(x=>no(x,'Deine Haut reagiert schnell, lass Masken und Peelings lieber weg.',1));else{const[w,...o]=l;if(w)put(w,'maske',0,1,'Höchstens 1-mal pro Woche','Am Wochenende abends nach der Reinigung, nicht am selben Abend wie ein Wirkstoff');o.forEach(x=>no(x,`Einmal pro Woche reicht. Nimm ${w.n}.`))}}
 const O=['wasch','serum','wirk','pflege','sonne','maske'];use.sort((x,y)=>O.indexOf(x.role)-O.indexOf(y.role));skip.sort((x,y)=>y.hard-x.hard);return{use,skip,other}}
export function gaps(st){const a=st.a,c=closet(st),u=c.use.map(e=>e.x),is=r=>c.use.some(e=>e.role===r),p=st.pick&&pr(st.pick),g=[];if(!u.length&&!c.skip.length)return g;
 if(!p){for(const k of cs(a))if(TREAT[k]&&goal(a).includes(k)&&!u.some(x=>role(x)!=='wasch'&&has(x.list,TREAT[k],25))){const r=rank(a)[0];if(r?.act&&!is('wirk')){g.push({t:'Gegen dein Hautproblem',p:r});break}}
  const b=base(a),e=c.use.find(e=>e.role==='pflege'),ok=b&&isPod(a)&&pod(b.list).n>7;if(!e&&b)g.push({t:ok?'Pflege, die zu deiner POD-Neigung passt':'Pflege',p:b});else if(e?.care&&ok)g.push({t:'Eine Pflege, die besser zu deiner POD-Neigung passt',p:b})}
 if(!is('sonne')&&!p?.act&&suns(a)[0])g.push({t:'Sonnenschutz für tagsüber',p:suns(a)[0]});
 if(!is('wasch')&&c.other.some(o=>zone(o.x)==='makeup'))g.push({t:'Eine milde Reinigung ohne Duftstoffe, um das Make-up abzunehmen'});return g}
// Wochenplan aus dem Schrank und, falls gestartet, der Empfehlung
export function schedule(st,k){const c=closet(st),p=st.pick&&pr(st.pick),o=[],W={am:'Morgens',pm:'Abends'},rec=p?steps(st,k):[],R=t=>rec.filter(s=>s[0]===t);
 const put=(t,r)=>{const e=c.use.find(e=>e.role===r&&e[t]&&!e.x.rec);if(e)o.push(['u'+e.x.u+t[0],W[t],e.x,e.how]);return!!e},own=c.use.find(e=>e.role==='wirk'&&!e.x.rec),on=d=>p?.act?active(st,d):!!own&&ownActive(st,own.x,d);
 put('am','wasch');put('am','serum');if(p&&!p.act||!put('am','pflege'))o.push(...R('am'));if(!put('am','sonne'))o.push(...R('sun'));
 put('pm','wasch');const wd=pd(k).getDay(),act=on(k);
 // Maske am Sonntag, fällt dort ein Wirkstoffabend hin, dann am Samstag
 if(wd===0&&!act||wd===6&&!act&&on(next(k)))put('pm','maske');
 o.push(...R('act'));if(own&&act)put('pm','wirk');put('pm','serum');if(p&&!p.act||!put('pm','pflege'))o.push(...R('pm'));return o}
const next=k=>add(k,1);
