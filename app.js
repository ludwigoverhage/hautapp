import {C,P,pr} from './produkte.js';
import {S,sn,parse,terms,term,has,hits,unknown,readable,PREG} from './stoffe.js';
import {dk,pd,add,today,diff,block,rank,base,suns,active,steps,wait,due,other} from './regeln.js';
const FLAGS=[['atem','Schwellung im Gesicht oder Atemnot'],['wund','Offene, nässende oder eitrige Stellen'],['fieber','Fieber oder starke Schmerzen'],['mal','Muttermal, das sich verändert, juckt oder blutet'],['schnell','Ausschlag, der sich schnell ausbreitet'],['lang','Heilt oder bessert sich seit Wochen nicht'],['kind','Es geht um ein Kind unter 16']];
const NEW=()=>({v:1,step:0,tab:'heute',a:{c:null,area:'gesicht',type:null,react:null,since:null,avoid:[],other:'',flags:[],noflag:false,preg:null,rx:null,note:''},pick:null,start:null,done:{},log:[],photos:[],day:null,pause:false,tried:[],check:null,fu:null});
let st=NEW(),msg='',paste='';
const K='hautapp-v1';
let info=location.hash==='#datenschutz',inst=null;
const save=()=>{if(!st.ok)return 0;let ok=1;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){ok=0}window.claude?.hot?.snapshot(()=>({st}));return ok};
const E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=(k,o)=>pd(k).toLocaleDateString('de-DE',o||{day:'numeric',month:'long'});

const plancheck=()=>{st.check=add(today(),wait(pr(st.pick),st.a.c))};
const jar=(c1,c2)=>`<svg viewBox="0 0 96 112" aria-hidden="true"><ellipse cx="50" cy="104" rx="42" ry="6" fill="#17181a" opacity=".18"/><rect x="8" y="36" width="80" height="66" rx="14" fill="${c1}"/><path d="M62 36h12a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14H62z" fill="${c2}"/><rect x="4" y="12" width="88" height="28" rx="8" fill="#c6c8cc"/><path d="M66 12h18a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8H66z" fill="#a9acb3"/><rect x="18" y="56" width="42" height="28" rx="4" fill="#fff" opacity=".92"/><path d="M24 65h30M24 74h20" stroke="${c2}" stroke-width="4" stroke-linecap="round"/></svg>`;
const skin={trocken:'<rect width="200" height="110" fill="#e9b397"/><path d="M0 34l38 10 24-22 34 20 40-16 64 18M38 44l10 34 42 8 6-44M90 86l-14 24M136 26l8 44 56 12M144 70l-26 40M48 78L0 92" fill="none" stroke="#b9745a" stroke-width="4" stroke-linejoin="round"/><path d="M52 50l36-4 2 34-34-6z" fill="#f5cdb6"/><path d="M150 38l50 12v24l-48-10z" fill="#f5cdb6"/>',
empf:'<rect width="200" height="110" fill="#f2bfa8"/><path d="M20 70c0-40 50-56 84-40s76 4 80 40-50 40-84 34-80 6-80-34z" fill="#e88d84"/><path d="M52 68c2-24 34-30 56-22s44 6 44 24-30 20-50 18-50 2-50-20z" fill="#d9605f"/>',
unrein:'<rect width="200" height="110" fill="#edb99d"/><g fill="#d86c62"><circle cx="52" cy="40" r="17"/><circle cx="138" cy="68" r="21"/><circle cx="92" cy="88" r="10"/></g><g fill="#fbe6cd"><circle cx="49" cy="36" r="6"/><circle cx="133" cy="62" r="8"/></g><g fill="#6b3a2e"><circle cx="102" cy="28" r="4"/><circle cx="172" cy="26" r="4"/><circle cx="24" cy="80" r="4"/><circle cx="80" cy="62" r="3"/></g>',
flecken:'<rect width="200" height="110" fill="#d79b78"/><g fill="#9c5d42"><path d="M30 36c8-18 44-14 46 4s-14 24-28 20-24-8-18-24z"/><path d="M112 66c10-16 52-14 54 6s-22 24-36 20-26-10-18-26z"/><circle cx="118" cy="26" r="9"/><circle cx="66" cy="86" r="7"/><circle cx="178" cy="34" r="6"/></g>'};
const chip=(k,v,t,on)=>`<button class="chip" data-set="${k}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
const one=(t,k,o)=>`<fieldset><legend>${t}</legend><div class="chips">${o.map(([v,l])=>chip(k,v,l,st.a[k]===v)).join('')}</div></fieldset>`;
const head=r=>`<header><span>Hautapp</span>${r||''}</header>`;
const nx=(ok,l)=>`<div class="row">${st.step?'<button class="alt" data-do="back">Zurück</button>':''}<button class="go" data-do="next" ${ok?'':'disabled'}>${l||'Weiter'}</button></div>`;
const jn=['nein','Nein'],jj=['ja','Ja'];

function start(){return head()+`<h1>Finde die Creme, die du verträgst</h1><div class="card"><div class="hero">${jar('#1f5fbf','#174a96')}<div><h2>In vier Schritten</h2><p style="margin:0">Du beschreibst deine Haut und was du nicht verträgst. Du bekommst eine passende Creme und einen Plan, wann du sie benutzt.</p></div></div><ul><li>Unverträgliche Stoffe werden aussortiert.</li><li>Bei Warnzeichen verweist die App an den Arzt.</li></ul></div><div class="card"><h2>Deine Angaben bleiben bei dir</h2><p>Angaben zu Haut, Unverträglichkeiten und Schwangerschaft sind Gesundheitsdaten. Die App speichert sie nur in diesem Browser. Du kannst sie jederzeit unter „Datenschutz“ löschen.</p><button class="txt" data-do="info">Datenschutz lesen</button><div class="row"><button class="go" data-do="ok">Ich willige ein und starte</button></div></div>`}
function privacy(){return head()+`<h1>Datenschutz</h1><div class="card"><h2>Was gespeichert wird</h2><p>Deine Antworten, dein Plan, gemeldete Reaktionen und Hautfotos. Sie liegen nur im Speicher deines Browsers. Die App überträgt sie nicht, nutzt keine Tracker und lädt keine Schriften von fremden Servern.</p><h2>Einwilligung</h2><p>Grundlage ist deine ausdrückliche Einwilligung. Du widerrufst sie, indem du hier oder unter „Verlauf“ alles löschst.</p><h2>Aufruf der Seite</h2><p>Beim Laden verarbeitet der Hosting-Anbieter technisch nötige Daten wie deine IP-Adresse.</p><h2>Verantwortlich</h2><p>Name: noch einzutragen<br>Anschrift: noch einzutragen<br>E-Mail: noch einzutragen</p><p class="s">Entwurf. Vor der Veröffentlichung rechtlich prüfen lassen und um den Hosting-Anbieter ergänzen.</p></div><div class="row"><button class="go" data-do="info">Zurück</button>${st.ok?`<button class="alt" data-do="wipe">${st.ask?'Wirklich alles löschen':'Alles löschen'}</button>`:''}</div>`}
function quiz(){const a=st.a,i=st.step,h=head(`<span class="s">Schritt ${i+1} von 4</span>`)+`<div class="bar"><i style="width:${(i+1)*25}%"></i></div>`;
 if(i===0)return h+`<h1>Was stört dich am meisten?</h1><p class="s">Danach geht es um deine Haut, Unverträglichkeiten und Warnzeichen.</p><div class="grid">${Object.entries(C).map(([k,[t,d]])=>`<button class="big" data-set="c" data-v="${k}" aria-pressed="${a.c===k}"><svg viewBox="0 0 200 110" aria-hidden="true">${skin[k]}</svg><span>${t}<small>${d}</small></span></button>`).join('')}</div>`+nx(a.c);
 if(i===1)return h+`<h1>Erzähl mehr über deine Haut</h1>`+one('Wo ist das Problem?','area',[['gesicht','Gesicht'],['koerper','Körper oder Hände']])+one('Wie ist deine Haut sonst?','type',[['trocken','Trocken'],['normal','Normal'],['misch','Mischhaut'],['oelig','Ölig']])+one('Brennt oder rötet sie sich schnell bei neuen Produkten?','react',[jj,jn])+one('Seit wann?','since',[['tage','Seit Tagen'],['wochen','Seit Wochen'],['monate','Länger als 3 Monate']])+nx(a.type&&a.react&&a.since);
 if(i===2)return h+`<h1>Was verträgst du nicht?</h1><p class="s">Produkte mit diesen Stoffen werden nie empfohlen. Nichts bekannt? Dann einfach weiter.</p><div class="chips">${S.map(([k,t])=>chip('avoid',k,t,a.avoid.includes(k))).join('')}</div><label for="other">Andere Stoffe, mit Komma getrennt</label><input type="text" id="other" data-in="other" value="${E(a.other)}" placeholder="z. B. Teebaumöl, Soja" autocomplete="off"><div id="ohint" aria-live="polite">${ohint()}</div><p class="s">Zitronensäure steckt in fast jeder Creme und zählt nicht zu AHA. Trag sie hier ein, wenn du sie nicht verträgst.</p>`+nx(true);
 return h+`<h1>Kurzer Sicherheitscheck</h1><fieldset><legend>Trifft etwas davon zu?</legend><div class="chips">${FLAGS.map(([k,t])=>chip('flags',k,t,a.flags.includes(k))).join('')}${chip('noflag','1','Nichts davon',a.noflag)}</div></fieldset>`+one('Schwanger oder stillend?','preg',[jn,jj])+one('Benutzt du verschriebene Hautmittel, etwa Cortison oder Retinoide?','rx',[jn,jj])+nx((a.flags.length||a.noflag)&&a.preg&&a.rx,'Empfehlung zeigen')}

function doctor(){const em=st.a.flags.includes('atem');return head()+`<h1>${em?'Hol dir jetzt sofort Hilfe':'Das sollte sich ein Arzt ansehen'}</h1><div class="card warn"><p>${em?'Atemnot oder eine Schwellung im Gesicht kann ein Notfall sein.':'Bei deinen Angaben empfehlen wir keine Creme, denn sie könnte eine nötige Behandlung verzögern.'}</p><p><b>${em?'Notruf: <a href="tel:112">112</a>':'Ärztlicher Bereitschaftsdienst: <a href="tel:116117">116 117</a>'}</b></p><p>Angegeben: ${st.a.flags.map(f=>FLAGS.find(x=>x[0]===f)[1]).join('; ')}</p></div>${report()}<div class="row"><button class="alt" data-do="edit">Angaben ändern</button></div>`}

function result(){const a=st.a,r=rank(a,st.tried).sort((x,y)=>(y.id===st.pick)-(x.id===st.pick));
 const out=P.filter(p=>p.fit[a.c]&&block(p,a).some(t=>!t.startsWith('Nur ')));
 const outs=out.length?`<details class="card"><summary>Für dich aussortiert (${out.length})</summary><ul>${out.map(p=>`<li><b>${p.n}</b>: ${block(p,a).join('; ')}</li>`).join('')}</ul></details>`:'';
 if(!r.length)return head()+`<h1>Kein geprüftes Produkt passt sicher zu dir</h1><div class="card"><p>Bei deinen Angaben bleibt aus unserer Liste nichts übrig. Lass dich in der Apotheke oder Hautarztpraxis beraten und nimm den Bericht mit.</p></div>${outs}${report()}<div class="row"><button class="alt" data-do="edit">Angaben ändern</button></div>`;
 const p=r[0],b=p.act?base(a):null,sun=p.act?suns(a)[0]:null,unk=unknown(a);
 const y=['Passt zu: '+C[a.c][0]];const free=[...a.avoid.map(sn),...terms(a.other).map(term).filter(t=>t.known&&!t.k).map(t=>E(t.t))];if(free.length)y.push('Laut Liste frei von: '+free.join(', '));if(st.tried.includes(p.id))y.push('Hast du schon probiert, etwas anderes passt nicht');if(a.react==='ja'&&!p.has.includes('duft'))y.push('Ohne Duftstoffe, weil deine Haut schnell reagiert');
 return head()+`<h1>Deine Creme</h1><div class="card"><div class="hero">${jar(p.act?'#1f5fbf':'#6f9bdc',p.act?'#174a96':'#4f7cc0')}<div><h2>${p.n}</h2><p style="margin:0">${p.why}</p></div></div><ul>${y.map(t=>`<li>${t}</li>`).join('')}</ul><dl><dt>Menge</dt><dd>${p.menge?p.menge:a.area==='koerper'?'Dünne Schicht':'Etwa erbsengroß'}</dd><dt>Wie oft</dt><dd>${p.freq}</dd>${p.act?`<dt>Dein Einstieg</dt><dd>${a.react==='ja'?'2':'3'} Abende pro Woche, nach 2 Wochen jeden 2. Abend</dd>`:''}${b?`<dt>Dazu</dt><dd>${b.n} als Pflege</dd>`:''}${p.act?`<dt>Sonnenschutz</dt><dd>${sun?sun.n:'LSF 30 oder höher, frag in der Apotheke'}</dd>`:''}<dt>Preis</dt><dd>${price(p)}</dd></dl>${b||sun?`<p class="s" style="margin:12px 0 0">${[b,sun].filter(Boolean).map(q=>`<a href="${q.url}">${q.n}</a>: ${price(q)}`).join('<br>')}</p>`:''}<p class="s" style="margin:10px 0 0">Preise von Händlerseiten, Stand Herbst 2026. Sie können abweichen.</p></div>
 ${unk.length?`<div class="card warn"><b>Bitte selbst prüfen:</b> „${E(unk.join(', '))}“ kennt die App nicht und konnte es nicht aussortieren. Such auf der Packung danach.</div>`:''}${p.note?`<div class="card warn">${p.note}</div>`:''}${p.ask&&a.preg==='ja'?'<div class="card warn">Schwanger oder stillend: Besprich Azelainsäure vor dem Start mit deiner Arztpraxis.</div>':''}
 <div class="card"><h2>Vor dem ersten Auftragen</h2><p>Teste eine kleine Menge in der Armbeuge und warte 24 bis 48 Stunden. Vergleiche die Inhaltsstoffe mit der Packung, denn Rezepturen können sich ändern.</p><a href="${p.url}">Produktseite mit Inhaltsstoffen</a></div>
 <div class="row" style="margin-bottom:14px"><button class="go" data-pick="${p.id}">${p.id===st.pick?'Zum Wochenplan':'Wochenplan starten'}</button></div>
 ${r[1]?`<div class="card"><h2>Alternativen</h2>${r.slice(1,3).map(q=>`<div class="log"><b>${q.n}</b><p class="s">${q.why} ${price(q)}</p><button class="alt" data-pick="${q.id}">Damit starten</button></div>`).join('')}</div>`:''}${outs}<div class="row"><button class="alt" data-do="edit">Angaben ändern</button></div>`}

function plan(){const t=today(),k=st.day||t,wd=(pd(t).getDay()+6)%7,mon=add(t,-wd),p=pr(st.pick),ss=steps(st,k);
 const days=[0,1,2,3,4,5,6].map(i=>{const d=add(mon,i);return`<button class="day ${p.act&&active(st,d)?'a':''}" data-day="${d}" aria-pressed="${d===k}" aria-label="${fmt(d,{weekday:'long',day:'numeric',month:'long'})}${p.act&&active(st,d)?', Wirkstoffabend':''}">${['Mo','Di','Mi','Do','Fr','Sa','So'][i]}${p.act?'<i></i>':'<br>'}${pd(d).getDate()}</button>`}).join('');
 return head(`<span class="s">Tag ${diff(st.start,t)+1}</span>`)+`<h1>${k===t?'Heute':fmt(k,{weekday:'long'})}</h1>${follow(t)}<div class="card"><div class="week">${days}</div>${p.act?`<p class="s">Gefüllter Punkt: Abend mit ${p.n}.</p>`:''}
 ${ss.length?ss.map(([s,w,q,x])=>{const on=!!st.done[k+s],f=k>t;return`<button class="step" data-done="${k+s}" aria-pressed="${on}" ${f?'disabled':''}><u>${on?'✓':''}</u><span><span class="s">${w}</span><b>${q.n}</b><span class="s">${x}</span></span></button>`}).join(''):`<p>${st.pause?'Pause: Trage die Creme vorerst nicht auf.':'Dein Plan beginnt am '+fmt(st.start)+'.'}</p>`}</div>
 ${st.pause&&st.fu!=='schlecht'?`<div class="card warn"><h2>${p.act?'Wirkstoff pausiert':'Creme pausiert'}</h2><p>Du hast eine Reaktion gemeldet. Mach erst weiter, wenn die Haut ganz ruhig ist. Klingt es nicht ab, geh zum Arzt.</p><button class="alt" style="border-color:currentColor" data-do="resume">Haut ist ruhig, langsam neu starten</button></div>`:''}
 <div class="card"><h2>Wie geht es deiner Haut?</h2><div class="chips" style="margin:0"><button class="chip" data-log="gut">Verträgt es gut</button><button class="chip" data-log="leicht">Leicht gereizt</button><button class="chip" data-log="stark">Brennt oder juckt stark</button></div>${msg?`<p role="status" style="margin:12px 0 0"><b>${msg}</b></p>`:''}${st.check&&!st.fu&&!st.pause&&!due(st,t)?`<p class="s" style="margin:12px 0 0">Ab dem ${fmt(st.check)} fragt dich die App hier, ob die Creme hilft.</p>`:''}</div>`}

const price=p=>`${p.preis?`ca. ${p.preis.toFixed(2).replace('.',',')} € für ${p.ml} ml`:'Preis nicht ermittelt'} (${p.wo})`;
function ohint(){const t=terms(st.a.other).map(term),k=t.filter(x=>x.known),u=t.filter(x=>!x.known);return(k.length?`<p class="s">Wird aussortiert: <b>${E(k.map(x=>x.k&&x.t.toLowerCase()!==sn(x.k).toLowerCase()?x.t+' ('+sn(x.k)+')':x.t).join(', '))}</b></p>`:'')+(u.length?`<p class="s">Kennt die App nicht: <b>${E(u.map(x=>x.t).join(', '))}</b>. Prüf die Schreibweise auf der Packung.</p>`:'')}
function pcheck(){if(!paste.trim())return'<p class="s">Die App markiert, was du nicht verträgst.</p>';
 const a=st.a,l=parse(paste),h=hits(l,a),pg=a.preg==='ja'?l.filter(x=>PREG.test(x)):[],bad=new Set([...h.flatMap(x=>x.items),...pg]),u=unknown(a),none=!a.avoid.length&&!terms(a.other).length,ok=readable(paste,l),o=has(l);
 return`<p style="margin-top:12px"><span class="tag ${bad.size?'no':''}">${h.length?'Meiden':pg.length?'Erst nachfragen':!ok?'Liste unvollständig?':'Nichts gefunden'}</span></p>`+
 h.map(x=>`<p><b>${E(x.name)}</b>: ${E(x.items.join(', '))}</p>`).join('')+(pg.length?`<p><b>In Schwangerschaft und Stillzeit nur nach Rücksprache</b>: ${E(pg.join(', '))}</p>`:'')+
 (!ok?'<p>Das sieht nicht nach einer vollständigen Liste aus. Trenne die Stoffe mit Kommas und füge alles ein.</p>':bad.size?'':`<p>${none?'Du hast keine Unverträglichkeiten angegeben, deshalb gibt es nichts abzugleichen.':'Keiner der Stoffe, die du nicht verträgst, wurde erkannt.'} Tippfehler und seltene Schreibweisen kann die App übersehen, vergleiche also noch einmal selbst.</p>`)+
 (u.length?`<p><b>Nicht sicher geprüft:</b> ${E(u.join(', '))}</p>`:'')+`<p class="s">${l.length} Stoffe gelesen${o.length?', darunter '+o.map(sn).join(', '):''}.</p><p class="inci">${l.map(x=>bad.has(x)?`<mark>${E(x)}</mark>`:E(x)).join(', ')}</p><button class="alt" data-do="pclear">Leeren</button>`}
// Nachfrage nach einigen Wochen
const next=()=>other(st.a,st.pick,st.tried);
function follow(t){const doc='Lass deine Haut in der Hautarztpraxis ansehen. Den Bericht dafür findest du unter „Verlauf“.';
 if(st.fu==='schlecht')return`<div class="card warn"><h2>Bitte zum Arzt</h2><p>Deine Haut ist schlechter geworden. Trag die Creme nicht mehr auf. ${doc}</p></div>`;
 if(st.fu==='kaum'){const n=next();return st.tried.length||!n?`<div class="card warn"><h2>Zeit für einen Arztbesuch</h2><p>${st.tried.length?'Schon die zweite Creme hilft kaum.':'Eine andere passende Creme hat die App nicht.'} ${doc}</p></div>`:`<div class="card"><h2>Probier etwas anderes</h2><p><b>${n.n}</b><br>${n.why} ${price(n)}</p><p class="s">Teste auch diese Creme zuerst 24 bis 48 Stunden in der Armbeuge.</p><div class="row"><button class="go" data-pick="${n.id}">Damit starten</button><button class="alt" data-do="longer">Noch 2 Wochen testen</button></div></div>`}
 return due(st,t)?`<div class="card"><h2>Hilft dir die Creme?</h2><p>Du benutzt ${pr(st.pick).n} seit dem ${fmt(st.start)}.</p><div class="chips" style="margin:0"><button class="chip" data-fu="hilft">Ja, sie hilft</button><button class="chip" data-fu="kaum">Kaum ein Unterschied</button><button class="chip" data-fu="schlecht">Es ist schlechter geworden</button></div></div>`:''}

function prods(){const a=st.a;return head()+`<h1>Produkt prüfen</h1><div class="card"><h2>Liste von der Packung</h2><label for="inci">Inhaltsstoffe einfügen oder abtippen</label><textarea id="inci" rows="5" placeholder="Aqua, Glycerin, Cetearyl Alcohol …" autocomplete="off" spellcheck="false">${E(paste)}</textarea><div id="pcheck" aria-live="polite">${pcheck()}</div></div><h2>Bekannte Produkte</h2><p class="s">Tippe einen Namen ein und sieh, ob das Produkt zu deinem Profil passt. ${P.length} Produkte sind hinterlegt.</p><label for="q">Produkt oder Marke</label><input type="text" id="q" placeholder="z. B. Eucerin" autocomplete="off"><div id="plist">${plist('')}</div>`}
function plist(q){const a=st.a,r=P.filter(p=>p.n.toLowerCase().includes(q.trim().toLowerCase()));
 return r.length?r.map(p=>{const b=block(p,a),f=p.fit[a.c]||p.sun,g=b.length?['no','Meiden']:f?['yes','Passt']:['','Nicht für dein Ziel'];return`<div class="card"><span class="tag ${g[0]}">${g[1]}</span><h2 style="margin-top:9px">${p.n}</h2><p>${b.length?b.join('; '):p.why}</p><p class="s" style="margin:0">${price(p)}. ${p.has.length?'Enthält: '+p.has.map(sn).join(', ')+'.':'Enthält keinen der Stoffe aus der Auswahl.'} <a href="${p.url}">Quelle</a></p></div>`}).join(''):'<div class="card">Dieses Produkt kennt die App nicht. Füge oben die Inhaltsstoffe von der Packung ein.</div>'}

const LT={gut:'Gut vertragen',leicht:'Leicht gereizt',stark:'Brennt oder juckt stark',hilft:'Creme hilft',kaum:'Creme hilft kaum',schlecht:'Haut ist schlechter geworden'};
function diary(){return head()+`<h1>Verlauf</h1><div class="card"><h2>Fotos</h2><p class="s">Zum Vergleichen, möglichst gleiches Licht. Die App wertet Fotos nicht aus.</p><div class="ph">${st.photos.map((f,i)=>`<div><img src="${E(f.src)}" alt="Hautfoto vom ${fmt(f.d)}"><span class="s">${fmt(f.d)}</span><br><button class="txt" data-del="${i}">Löschen</button></div>`).join('')}</div><label for="foto" style="margin-top:8px">Foto hinzufügen</label><input type="file" id="foto" accept="image/*" style="max-width:100%">${msg?`<p role="status" style="margin:12px 0 0"><b>${msg}</b></p>`:''}</div>
 <div class="card"><h2>Reaktionen</h2>${st.log.length?st.log.slice().reverse().map(l=>`<div class="log"><b>${LT[l.r]}</b><br><span class="s">${fmt(l.d)}, ${pr(l.p).n}</span></div>`).join(''):'<p class="s">Noch nichts notiert. Unter „Heute“ kannst du melden, wie deine Haut reagiert.</p>'}</div>${report()}
 ${inst?'<div class="card"><h2>Als App installieren</h2><p>Dann startet sie vom Startbildschirm und läuft auch ohne Internet.</p><button class="go" data-do="inst">Installieren</button></div>':''}
 <div class="card"><h2>Deine Daten</h2><p>Alles bleibt in diesem Browser und wird nicht an einen Server gesendet.</p><div class="row"><button class="alt" data-do="edit">Angaben ändern</button><button class="alt" data-do="wipe">${st.ask?'Wirklich alles löschen':'Alles löschen'}</button></div></div>`}
function rtext(){const a=st.a,L={trocken:'trocken',normal:'normal',misch:'Mischhaut',oelig:'ölig',tage:'seit Tagen',wochen:'seit Wochen',monate:'länger als 3 Monate'};return[
'Hautbericht vom '+fmt(today(),{day:'numeric',month:'long',year:'numeric'}),
'Problem: '+C[a.c][0]+' ('+(a.area==='koerper'?'Körper oder Hände':'Gesicht')+'), '+(L[a.since]||''),
'Hauttyp: '+L[a.type]+(a.react==='ja'?', reagiert schnell auf neue Produkte':''),
'Unverträglich (eigene Angabe): '+([...a.avoid.map(sn),a.other.trim()].filter(Boolean).join(', ')||'nichts bekannt'),
'Warnzeichen: '+(a.flags.map(f=>FLAGS.find(x=>x[0]===f)[1]).join('; ')||'keine angegeben'),
'Schwanger oder stillend: '+a.preg+', verschriebene Hautmittel: '+a.rx,
st.pick?'Benutzt seit '+fmt(st.start)+': '+pr(st.pick).n:'',
st.tried.length?'Ohne Erfolg probiert: '+st.tried.map(i=>pr(i).n).join(', '):'',
...st.log.map(l=>fmt(l.d)+': '+LT[l.r]+' ('+pr(l.p).n+')')].filter(Boolean).join('\n')}
const report=()=>`<div class="card"><h2>Bericht für die Hautarztpraxis</h2><pre id="rep">${E(rtext())}</pre><div class="row"><button class="alt" data-do="copy">Bericht kopieren</button></div></div>`;

const app=document.getElementById('app'),nv=document.getElementById('navi');
function draw(top){const w=info||!st.ok,q=st.step<4,d=!q&&st.a.flags.length,pl=!w&&!q&&!d&&st.pick;
 app.innerHTML=(info?privacy():!st.ok?start():q?quiz():d?doctor():!st.pick?result():{heute:plan,creme:result,produkte:prods,verlauf:diary}[st.tab]())+`<p class="s" style="margin-top:22px">Testversion. Sie berät zu Kosmetik, stellt keine Diagnose und ersetzt keinen Arzt. Die Auswahlregeln sind noch nicht ärztlich geprüft.${info?'':' <button class="txt" data-do="info">Datenschutz</button>'}</p>`;
 nv.innerHTML=pl?`<nav aria-label="Bereiche">${[['heute','Heute'],['creme','Creme'],['produkte','Prüfen'],['verlauf','Verlauf']].map(([k,t])=>`<button data-tab="${k}" ${st.tab===k?'aria-current="page"':''}>${t}</button>`).join('')}</nav>`:'';
 save();if(top)scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset,a=st.a;let top=0;
 if(D.do!=='wipe')delete st.ask;
 if(D.log===undefined)msg='';
 if(D.set){const k=D.set,v=D.v;if(k==='avoid'||k==='flags'){a[k]=a[k].includes(v)?a[k].filter(x=>x!==v):[...a[k],v];if(k==='flags')a.noflag=false}else if(k==='noflag'){a.noflag=!a.noflag;if(a.noflag)a.flags=[]}else a[k]=v}
 else if(D.do==='next'){if(st.step===2)for(const{k}of terms(a.other).map(term))if(k&&!a.avoid.includes(k))a.avoid.push(k);st.step++;top=1;if(st.step===4&&st.pick){/* Angaben geändert: Plan nur behalten, wenn er noch passt */
   if(a.flags.length||!rank(a).some(p=>p.id===st.pick)){st.pick=null;st.pause=false;st.fu=null;st.check=null}else st.tab='heute'}}
 else if(D.do==='ok'){st.ok=today();top=1;navigator.storage?.persist?.().catch(()=>{})}
 else if(D.do==='info'){info=!info;top=1}
 else if(D.do==='inst'){inst.prompt();inst=null}
 else if(D.do==='back'){st.step--;top=1}
 else if(D.do==='edit'){st.step=0;top=1}
 else if(D.pick){if(D.pick!==st.pick){if(st.pick&&['kaum','schlecht'].includes(st.fu)&&!st.tried.includes(st.pick))st.tried.push(st.pick);st.pick=D.pick;st.start=today();st.pause=false;st.fu=null;plancheck()}st.tab='heute';st.day=null;top=1}
 else if(D.tab){st.tab=D.tab;st.day=null;top=1}
 else if(D.day)st.day=D.day;
 else if(D.done){if(st.done[D.done])delete st.done[D.done];else st.done[D.done]=1}
 else if(D.log){st.log.push({d:today(),r:D.log,p:st.pick});if(D.log==='gut')msg='Notiert. Bleib bei deinem Plan.';else{st.pause=true;msg=D.log==='stark'?'Notiert. Spül das Produkt ab und trag es nicht mehr auf. Wird es schlimmer, geh zum Arzt. Bei Atemnot oder Schwellung im Gesicht ruf 112.':'Notiert. Das Produkt ist jetzt pausiert.'}}
 else if(D.do==='resume'){st.pause=false;st.start=today();st.fu=null;plancheck()}
 else if(D.do==='longer'){st.fu=null;st.check=add(today(),14)}
 else if(D.do==='pclear')paste='';
 else if(D.fu){st.log.push({d:today(),r:D.fu,p:st.pick});if(D.fu==='hilft'){plancheck();msg='Schön. Bleib bei deinem Plan.'}else{st.fu=D.fu;if(D.fu==='schlecht')st.pause=true}top=1}
 else if(D.del)st.photos.splice(+D.del,1);
 else if(D.do==='wipe'){if(st.ask){try{localStorage.removeItem(K)}catch(e){}st=NEW();paste='';info=false;window.claude?.hot?.snapshot(()=>({st}));top=1}else st.ask=1}
 else if(D.do==='copy'){const t=rtext();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>b.textContent='Kopiert').catch(()=>{getSelection().selectAllChildren(document.getElementById('rep'));b.textContent='Text ist markiert'});return}
 else return;
 const sel=Object.entries(D).map(([k,v])=>`[data-${k}="${v}"]`).join('');draw(top);if(!top)document.querySelector('button'+sel)?.focus({preventScroll:true})});
document.addEventListener('input',e=>{if(e.target.id==='other'){st.a.other=e.target.value;save();document.getElementById('ohint').innerHTML=ohint()}if(e.target.id==='inci'){paste=e.target.value;document.getElementById('pcheck').innerHTML=pcheck()}if(e.target.id==='q')document.getElementById('plist').innerHTML=plist(e.target.value)});
document.addEventListener('change',e=>{const f=e.target.id==='foto'&&e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const z=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*z;c.height=im.height*z;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);st.photos.push({d:today(),src:c.toDataURL('image/jpeg',.75)});msg=save()?'Foto gespeichert.':'Foto ist nur bis zum Schließen da, der Speicher ist voll oder gesperrt.';draw()};
 im.onerror=()=>{msg='Dieses Bild konnte nicht gelesen werden.';draw()};im.src=u});
function boot(d){try{const s=d?.st||JSON.parse(localStorage.getItem(K));if(s?.v===1)st={...NEW(),...s}}catch(e){}
 // Ältere Stände ergänzen. Passt die Creme nach den neuen Regeln nicht mehr, kommt eine neue Empfehlung
 if(st.pick&&(!pr(st.pick)||block(pr(st.pick),st.a).length)){st.pick=null;st.pause=false;st.fu=null;st.check=null}
 if(st.pick&&!st.check)st.check=add(st.start,wait(pr(st.pick),st.a.c));draw()}
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if(st.tab==='verlauf')draw()});
addEventListener('hashchange',()=>{info=location.hash==='#datenschutz';draw(1)});
// Offline-Betrieb nur auf eigener Adresse, nicht in einer eingebetteten Vorschau
if('serviceWorker'in navigator&&self===top)navigator.serviceWorker.register('./sw.js').catch(()=>{});
