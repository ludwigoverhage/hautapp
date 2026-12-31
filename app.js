import {C,P,pr} from './produkte.js';
import {S,sn,parse,terms,term,has,hits,unknown,readable,learn,fix,inDict,PREG} from './stoffe.js';
import {dk,pd,add,today,diff,block,rank,base,suns,active,steps,wait,due,other,cs,goal,sens,isPod} from './regeln.js';
import {triggers} from './ausloeser.js';
import {rate} from './note.js';
import * as F from './suche.js';
import {item,role,ROLE,used,gaps,schedule,have,closet,zone} from './meine.js';
import {pod,POD} from './pod.js';
const FLAGS=[['atem','Schwellung im Gesicht oder Atemnot'],['wund','Offene, nässende oder eitrige Stellen'],['fieber','Fieber oder starke Schmerzen'],['mal','Muttermal, das sich verändert, juckt oder blutet'],['schnell','Ausschlag, der sich schnell ausbreitet'],['lang','Heilt oder bessert sich seit Wochen nicht'],['kind','Es geht um ein Kind unter 16']];
const NEW=()=>({v:1,g:Date.now(),step:0,tab:'heute',a:{c:[],area:'gesicht',type:null,react:null,since:null,avoid:[],other:'',flags:[],noflag:false,preg:null,rx:null,note:'',pod:false},pick:null,start:null,done:{},log:[],photos:[],day:null,pause:false,tried:[],check:null,fu:null,mine:[]});
let st=NEW(),msg='',paste='',mname='',shot=false,busy='',cur=null,found=[],q='',sub='';const opened=new Set();
const K='hautapp-v1';
let info=location.hash==='#datenschutz',inst=null;
const save=()=>{if(!st.ok)return 0;let ok=1;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){ok=0}window.claude?.hot?.snapshot(()=>({st,paste,mname,shot,cur}));return ok};
const E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=(k,o)=>pd(k).toLocaleDateString('de-DE',o||{day:'numeric',month:'long'});

const plancheck=()=>{st.check=add(today(),wait(pr(st.pick),st.a.c))};
const jar=(c1,c2)=>`<svg viewBox="0 0 96 112" aria-hidden="true"><ellipse cx="50" cy="104" rx="42" ry="6" fill="#17181a" opacity=".18"/><rect x="8" y="36" width="80" height="66" rx="14" fill="${c1}"/><path d="M62 36h12a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14H62z" fill="${c2}"/><rect x="4" y="12" width="88" height="28" rx="8" fill="#c6c8cc"/><path d="M66 12h18a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8H66z" fill="#a9acb3"/><rect x="18" y="56" width="42" height="28" rx="4" fill="#fff" opacity=".92"/><path d="M24 65h30M24 74h20" stroke="${c2}" stroke-width="4" stroke-linecap="round"/></svg>`;
const chip=(k,v,t,on)=>`<button class="chip" data-set="${k}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
const one=(t,k,o)=>`<fieldset><legend>${t}</legend><div class="chips">${o.map(([v,l])=>chip(k,v,l,st.a[k]===v)).join('')}</div></fieldset>`;
const head=r=>`<header><span>Hautapp</span>${r||''}</header>`;
const nx=(ok,l)=>`<div class="row">${st.step?'<button class="alt" data-do="back">Zurück</button>':''}<button class="go" data-do="next" ${ok?'':'disabled'}>${l||'Weiter'}</button></div>`;
const more=(k,t,h,c='card')=>`<details class="${c}" data-k="${k}" ${opened.has(k)?'open':''}><summary>${t}</summary>${h}</details>`;
const back=(t,d)=>`<button class="txt back" ${d}>‹ ${t}</button>`;
const jn=['nein','Nein'],jj=['ja','Ja'];

function start(){return head()+`<h1>Dein Hautplan aus deinem eigenen Schrank</h1><div class="card"><div class="hero">${jar('#1f5fbf','#174a96')}<p style="margin:0">Beantworte vier kurze Schritte und trag ein, was du zu Hause hast. Die App sagt dir, was du wann benutzt und was du weglassen kannst.</p></div><p>Deine Angaben sind Gesundheitsdaten. Sie bleiben nur in diesem Browser, und du kannst sie jederzeit löschen.</p><div class="row"><button class="go" data-do="ok">Ich willige ein und starte</button></div><button class="txt" data-do="info">Datenschutz lesen</button></div>`}
function privacy(){return head()+`<h1>Datenschutz</h1><div class="card"><h2>Was gespeichert wird</h2><p>Deine Antworten, dein Plan, gemeldete Reaktionen, gemerkte Produkte und Hautfotos. Fotos von Packungen und Strichcodes liest die App auf deinem Gerät und speichert sie nicht. Auch die Produktsuche läuft auf deinem Gerät. Sie liegen nur im Speicher deines Browsers. Die App überträgt sie nicht, nutzt keine Tracker und lädt keine Schriften von fremden Servern.</p><h2>Einwilligung</h2><p>Grundlage ist deine ausdrückliche Einwilligung. Du widerrufst sie, indem du hier alles löschst.</p><h2>Aufruf der Seite</h2><p>Beim Laden verarbeitet der Anbieter, bei dem die Seite liegt, technisch nötige Daten wie deine IP-Adresse. Unter einer Adresse mit „github.io“ ist das GitHub in den USA (<a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">Datenschutz bei GitHub</a>).</p><h2>Kontakt</h2><p>Dies ist eine private Testversion. Fragen beantwortet dir die Person, die dir den Link geschickt hat.</p></div><div class="row"><button class="go" data-do="info">Zurück</button>${st.ok?`<button class="alt" data-do="wipe">${st.ask?'Wirklich alles löschen':'Alles löschen'}</button>`:''}</div>`}
const TOP=['duft','urea','nia','hya','bha','alk','fett'];
function quiz(){const a=st.a,i=st.step,h=head(`<span class="s">Schritt ${i+1} von 4</span>`)+`<div class="bar"><i style="width:${(i+1)*25}%"></i></div>`;
 if(i===0)return h+`<h1>Was stört dich an deiner Haut?</h1><p class="s">Wähle alles, was zutrifft.</p><div class="grid">${Object.entries(C).map(([k,[t,d]])=>`<button class="big" data-set="c" data-v="${k}" aria-pressed="${a.c.includes(k)}"><span>${t}<small>${d}</small></span></button>`).join('')}</div>`+nx(a.c.length);
 if(i===1)return h+`<h1>Erzähl mehr über deine Haut</h1>`+one('Wo ist das Problem?','area',[['gesicht','Gesicht'],['koerper','Körper oder Hände']])+one('Seit wann hast du dieses Hautproblem? (freiwillig)','since',[['tage','Seit Tagen'],['wochen','Seit Wochen'],['monate','Länger als 3 Monate']])+one('Wie ist deine Haut sonst?','type',[['trocken','Trocken'],['normal','Normal'],['misch','Mischhaut'],['oelig','Fettig']])+one('Brennt oder rötet sich deine Haut schnell bei neuen Produkten?','react',[jj,jn])+(a.area==='koerper'?'':`<fieldset><legend>Periorale Dermatitis (POD)</legend><div class="chips">${chip('pod','1','Ich neige zu POD',a.pod)}</div><p class="s">Das ist ein Ausschlag mit kleinen Knötchen um Mund, Nase oder Augen. Tippe es an, wenn du das leicht bekommst. Du bekommst dann Cremes ohne typische Auslöser.</p></fieldset>`)+nx(a.type&&a.react);
 if(i===2)return h+`<h1>Was verträgst du nicht?</h1><p class="s">Nichts bekannt? Dann einfach weiter.</p><div class="chips">${S.filter(x=>TOP.includes(x[0])).map(([k,t])=>chip('avoid',k,t,a.avoid.includes(k))).join('')}</div><details class="card" data-k="mehrstoffe" ${opened.has('mehrstoffe')||a.avoid.some(k=>!TOP.includes(k))?'open':''}><summary>Weitere Stoffe</summary><div class="chips" style="margin:0">${S.filter(x=>!TOP.includes(x[0])).map(([k,t])=>chip('avoid',k,t,a.avoid.includes(k))).join('')}</div></details><label for="other">Etwas anderes? Mit Komma trennen</label><input type="text" id="other" data-in="other" value="${E(a.other)}" placeholder="z. B. Teebaumöl, Soja" autocomplete="off"><div id="ohint" aria-live="polite">${ohint()}</div>`+nx(true);
 return h+`<h1>Kurzer Sicherheitscheck</h1><fieldset><legend>Trifft etwas davon zu?</legend><div class="chips">${FLAGS.map(([k,t])=>chip('flags',k,t,a.flags.includes(k))).join('')}${chip('noflag','1','Nichts davon',a.noflag)}</div></fieldset>`+one('Schwanger oder stillend?','preg',[jn,jj])+one('Benutzt du verschriebene Hautmittel, etwa Cortison oder Retinoide?','rx',[jn,jj])+nx((a.flags.length||a.noflag)&&a.preg&&a.rx,'Fertig')}

function doctor(){const em=st.a.flags.includes('atem');return head()+`<h1>${em?'Hol dir jetzt sofort Hilfe':'Das sollte sich ein Arzt ansehen'}</h1><div class="card warn"><p>${em?'Atemnot oder eine Schwellung im Gesicht kann ein Notfall sein.':'Bei deinen Angaben empfehlen wir keine Creme, denn sie könnte eine nötige Behandlung verzögern.'}</p><p><b>${em?'Notruf: <a href="tel:112">112</a>':'Ärztlicher Bereitschaftsdienst: <a href="tel:116117">116 117</a>'}</b></p><p>Angegeben: ${st.a.flags.map(f=>FLAGS.find(x=>x[0]===f)[1]).join('; ')}</p></div>${report(1)}<div class="row"><button class="alt" data-do="edit">Angaben ändern</button></div>`}

function reco(){const a=st.a,r=rank(a,st.tried).sort((x,y)=>(y.id===st.pick)-(x.id===st.pick));
 const G=goal(a),fits=p=>G.some(c=>p.fit[c]),left=a.c.filter(c=>!G.includes(c)),out=P.filter(p=>fits(p)&&block(p,a).some(t=>!t.startsWith('Nur ')));
 const outs=out.length?more('aus',`Für dich aussortiert (${out.length})`,`<ul>${out.map(p=>`<li><b>${p.n}</b>: ${block(p,a).join('; ')}</li>`).join('')}</ul>`):'';
 if(!r.length){const b=base(a);return`<div class="card"><h2>Gegen dein Hautproblem passt hier nichts sicher</h2><p>Bei deinen Angaben bleibt aus unserer Liste kein Wirkstoff übrig. Lass dich in der Apotheke oder Hautarztpraxis beraten, den Bericht dafür findest du unter „Mehr“.</p>${b?`<p>Als Pflege geht trotzdem: <button class="txt" data-hit="i${b.id}">${b.n}</button></p>`:''}</div>${outs}`}
 const p=r[0],b=p.act?base(a):null,sun=p.act?suns(a)[0]:null,hc=have(st,'pflege'),hs=have(st,'sonne'),unk=unknown(a);
 const okc=G.filter(c=>p.fit[c]),y=['Passt zu: '+okc.map(c=>C[c][0]).join(', ')];if(p.act&&b&&!hc){const w=left.filter(c=>b.fit[c]);if(w.length)y.push('Die Pflege dazu passt zu: '+w.map(c=>C[c][0]).join(', '))}const free=[...a.avoid.map(sn),...terms(a.other).map(term).filter(t=>t.known&&!t.k).map(t=>E(t.t))];if(free.length)y.push('Laut Liste frei von: '+free.join(', '));if(st.tried.includes(p.id))y.push('Hast du schon probiert, etwas anderes passt nicht');if(sens(a)&&!p.has.includes('duft'))y.push('Ohne Duftstoffe, weil deine Haut schnell reagiert');
 const mine=p.id===st.pick,w=x=>`<div class="card warn">${x}</div>`,open=a.c.filter(c=>!p.fit[c]&&!(b&&b.fit[c]));
 const warn=(unk.length?w(`<b>Bitte selbst prüfen:</b> „${E(unk.join(', '))}“ kennt die App nicht. Such auf der Packung danach.`):'')+(isPod(a)&&pod(p.list).n<8?w(`<b>Bei POD-Neigung mit Vorsicht:</b> ${pod(p.list).minus.map(y=>y.text).join('; ')}.`):'')+(p.note?w(p.note):'')+(open.length?w(`<b>Noch offen: ${open.map(c=>C[c][0]).join(', ')}.</b> ${p.act?'Nimm keinen zweiten Wirkstoff dazu. Ist deine Haut nach einigen Wochen ruhig, kannst du wechseln.':'Dafür passt kein Produkt aus der Liste. Frag in der Apotheke nach.'}`):'')+(p.ask&&a.preg==='ja'?w('Schwanger oder stillend: Besprich Azelainsäure vor dem Start mit deiner Arztpraxis.'):'');
 const det=`<ul>${y.map(t=>`<li>${t}</li>`).join('')}</ul><dl><dt>Menge</dt><dd>${p.menge?p.menge:a.area==='koerper'?'Dünne Schicht':'Etwa erbsengroß'}</dd>${p.act?`<dt>Später</dt><dd>${p.freq}</dd><dt>Dein Einstieg</dt><dd>${sens(a)?'2':'3'} Abende pro Woche, nach 2 Wochen jeden 2. Abend</dd>`:''}</dl><p class="s" style="margin:12px 0 0">${[p,hc?null:b,hs?null:sun].filter(Boolean).map(q=>`<a href="${q.url}">${q.n}</a>: ${price(q)}`).join('<br>')}<br>Preise vom Herbst 2026, sie können abweichen.</p>`;
 const alt=r[1]?more('alt','Alternativen',r.slice(1,3).map(q=>`<div class="log"><b>${q.n}</b><p class="s">${q.why} ${price(q)}</p><button class="alt" data-pick="${q.id}">Damit starten</button></div>`).join('')):'';
 if(mine)return warn+more('det','Mehr zu '+p.n,det)+alt;
 return`<div class="card"><p class="s" style="margin:0 0 8px">Empfehlung für dich</p><div class="hero">${jar(p.act?'#1f5fbf':'#6f9bdc',p.act?'#174a96':'#4f7cc0')}<div><h2>${p.n}</h2><p style="margin:0">${p.why}</p></div></div><dl><dt>Wie oft</dt><dd>${p.act?`Am Anfang ${sens(a)?'2':'3'} Abende pro Woche`:p.freq}</dd>${b?`<dt>Dazu</dt><dd>${hc?E(hc.n)+', hast du schon':b.n}</dd>`:''}${p.act?`<dt>Sonne</dt><dd>${hs?E(hs.n)+', hast du schon':sun?sun.n:'LSF 30 oder höher, frag in der Apotheke'}</dd>`:''}</dl><div class="row"><button class="go" data-pick="${p.id}">Wochenplan starten</button></div><p class="s" style="margin:12px 0 0">${isPod(a)?'Ausgewählt, weil deine Haut zu POD neigt. ':''}Teste sie zuerst 24 bis 48 Stunden in der Armbeuge und vergleiche die Inhaltsstoffe mit der Packung.</p></div>${warn}${more('det','Mehr zu dieser Creme',det)}${alt}${outs}`}

// Mein Schrank: benutzen, weglassen, andere Stellen, was fehlt
const podcard=()=>isPod(st.a)?more('pod','Falls du gerade einen Ausschlag hast','<p>Nur dann gilt: Lass die Produkte im Gesicht vorübergehend weg, reinige mit warmem Wasser und geh in die Hautarztpraxis. Danach kannst du mit deinem Plan weitermachen.</p><p class="s" style="margin:0">Kortisoncremes können POD auslösen. Benutze sie im Gesicht nur nach ärztlicher Anweisung und setz verschriebene nicht auf eigene Faust ab.</p>'):'';
function result(){const c=closet(st),n=used(st).length,g=gaps(st),m=msg?`<p role="status"><b>${msg}</b></p>`:'';
 const acts=(x,spare)=>x.rec?`<button class="txt" data-do="unpick">Nicht mehr benutzen</button>`:`<label for="art${x.u}">Art des Produkts</label><select id="art${x.u}" data-art="${x.u}">${Object.entries(ROLE).concat([['andere','Etwas anderes']]).map(([k,t])=>`<option value="${k}" ${(x.art||(zone(x)&&!['gesicht','koerper'].includes(zone(x))?'andere':role(x)))===k?'selected':''}>${t}</option>`).join('')}</select><div class="chips own">${spare?`<button class="chip" data-force="${x.u}">Lieber dieses benutzen</button>`:''}<button class="chip" data-bad="${x.u}" aria-pressed="${x.ok===0}">Vertrage ich nicht</button><button class="chip" data-see="${x.u}">Inhaltsstoffe</button></div><button class="txt" data-stop="${x.u}">Aus dem Schrank nehmen</button>`;
 const row=(x,sub,body,spare)=>more('m'+x.u,`${E(x.n)}<br><span class="s">${sub}</span>`,body+acts(x,spare),'log');
 const list=(t,l,f,cls='')=>l.length?`<div class="card ${cls}"><h2>${t}</h2>${l.map(f).join('')}</div>`:'';
 const all=c.use.length+c.skip.length+c.other.length;
 const addb=`<div class="row"><button class="${n?'alt':'go'}" data-tab="produkte">${n?'Weiteres Produkt eintragen':'Produkte eintragen'}</button></div>`;
 if(!all)return head()+`<h1>Mein Schrank</h1>${m}<div class="card"><h2>Was hast du zu Hause?</h2><p>Trag alle Cremes, Seren und anderen Produkte ein. Danach siehst du, was du wann benutzt und was du weglassen kannst.</p>${addb}</div><h2 class="sec">Du hast noch nichts?</h2>${reco()}${podcard()}`;
 const hard=c.skip.filter(e=>e.hard),soft=c.skip.filter(e=>!e.hard);
 return head(`<span class="s">${all} ${all===1?'Produkt':'Produkte'}</span>`)+`<h1>Mein Schrank</h1>${m}${list('Das benutzt du',c.use,e=>row(e.x,`${e.when}${e.x.rec?', Empfehlung':''}${e.care?'. Bei POD-Neigung mit Vorsicht':e.good?'. Passt eher bei POD-Neigung':''}`,`<p>${ROLE[e.role]}. ${e.how}.</p>${e.care?`<p><b>${e.care}.</b></p>`:''}`))}${list('Besser nicht benutzen',hard,e=>row(e.x,E(e.why),''))}${list('Brauchst du gerade nicht',soft,e=>row(e.x,E(e.why),'',1))}${list('Für andere Stellen',c.other,e=>row(e.x,e.why,''))}${g.length?`<div class="card"><h2>Das fehlt dir noch</h2><ul>${g.map(x=>`<li>${x.t}${x.p?`, zum Beispiel <button class="txt" data-hit="i${x.p.id}">${x.p.n}</button>`:''}</li>`).join('')}</ul></div>`:''}${addb}<p class="s">Die Einteilung beruht auf Namen und Inhaltsstoffen. Stimmt etwas nicht, tippe das Produkt an und ändere die Art.</p>${podcard()}${st.pick?reco():more('neu','Neue Creme empfehlen lassen',reco(),'sub')}`}

function plan(){const t=today(),k=st.day||t,wd=(pd(t).getDay()+6)%7,mon=add(t,-wd),p=pr(st.pick)||{},ss=schedule(st,k);
 if(!st.pick&&!used(st).length)return head()+`<h1>Heute</h1><div class="card"><h2>Noch kein Plan</h2><p>Trag ein, was du zu Hause hast. Daraus macht die App deinen Plan.</p><div class="row"><button class="go" data-tab="produkte">Produkte eintragen</button><button class="alt" data-tab="creme">Empfehlung ansehen</button></div></div>`;
 const days=[0,1,2,3,4,5,6].map(i=>{const d=add(mon,i);return`<button class="day ${p.act&&active(st,d)?'a':''}" data-day="${d}" aria-pressed="${d===k}" aria-label="${fmt(d,{weekday:'long',day:'numeric',month:'long'})}${p.act&&active(st,d)?', Wirkstoffabend':''}">${['Mo','Di','Mi','Do','Fr','Sa','So'][i]}${p.act?'<i></i>':'<br>'}${pd(d).getDate()}</button>`}).join('');
 return head(st.pick?`<span class="s">Tag ${Math.max(1,diff(st.start,t)+1)}</span>`:'')+`<h1>${k===t?'Heute':fmt(k,{weekday:'long'})}</h1>${follow(t)}<div class="card"><div class="week">${days}</div>${p.act?'<p class="s">Blauer Punkt: Abend mit Wirkstoff.</p>':''}
 ${ss.length?ss.map(([s,w,q,x],i)=>{const on=!!st.done[k+s],f=k>t;return`${i&&ss[i-1][1]===w?'':`<h3>${w}</h3>`}<button class="step" data-done="${k+s}" aria-pressed="${on}" ${f?'disabled':''}><u>${on?'✓':''}</u><span><b>${E(q.n)}</b><span class="s">${x}</span></span></button>`}).join(''):`<p>${st.pause?'Pause: Trage die Creme vorerst nicht auf.':st.pick?'Dein Plan beginnt am '+fmt(st.start)+'.':'Für diesen Tag ist nichts eingeplant. Unter „Schrank“ siehst du, warum.'}</p>`}</div>
 ${st.pause&&st.fu!=='schlecht'?`<div class="card warn"><h2>${p.act?'Wirkstoff pausiert':'Creme pausiert'}</h2><p>Du hast eine Reaktion gemeldet. Mach erst weiter, wenn die Haut ganz ruhig ist. Klingt es nicht ab, geh zum Arzt.</p><button class="alt" style="border-color:currentColor" data-do="resume">Haut ist ruhig, langsam neu starten</button></div>`:''}
 ${st.pick?`<div class="card"><h2>Wie geht es deiner Haut?</h2><div class="chips" style="margin:0"><button class="chip" data-log="gut">Verträgt es gut</button><button class="chip" data-log="leicht">Leicht gereizt</button><button class="chip" data-log="stark">Brennt oder juckt stark</button></div>${msg?`<p role="status" style="margin:12px 0 0"><b>${msg}</b></p>`:''}${st.check&&!st.fu&&!st.pause&&!due(st,t)?`<p class="s" style="margin:12px 0 0">Ob sie hilft, fragt die App ab dem ${fmt(st.check)}.</p>`:''}</div>`:''}`}

const price=p=>`${p.preis?`ca. ${p.preis.toFixed(2).replace('.',',')} € für ${p.ml} ml`:'Preis nicht ermittelt'} (${p.wo})`;
function ohint(){const t=terms(st.a.other).map(term),k=t.filter(x=>x.known),u=t.filter(x=>!x.known);return(k.length?`<p class="s">Wird aussortiert: <b>${E(k.map(x=>x.k&&x.t.toLowerCase()!==sn(x.k).toLowerCase()?x.t+' ('+sn(x.k)+')':x.t).join(', '))}</b></p>`:'')+(u.length?`<p class="s">Kennt die App nicht: <b>${E(u.map(x=>x.t).join(', '))}</b>. Prüf die Schreibweise auf der Packung.</p>`:'')}
function pcheck(){if(!paste.trim())return'';
 const a=st.a,l=parse(paste),pd0=isPod(a)&&l.length>2?pod(l):null,kp=cur?.id&&pr(cur.id),me=mineOf(),h=hits(l,a),pg=a.preg==='ja'?l.filter(x=>PREG.test(x)):[],bad=new Set([...h.flatMap(x=>x.items),...pg]),u=unknown(a),none=!a.avoid.length&&!terms(a.other).length,ok=readable(paste,l),o=has(l);
 const r=ok&&l.length>4?rate(l):null,part=!ok&&!kp,li=(t,x)=>x.length?`<p><b>${t}</b></p><ul>${x.map(y=>`<li>${y.text}${y.items.length?`<span class="s"> (${E(y.items.slice(0,3).join(', '))}${y.items.length>3?' …':''})</span>`:''}</li>`).join('')}</ul>`:'',unsure=shot?l.filter(x=>!inDict(x)&&!bad.has(x)):[];
 return`<div class="card"><p class="verdict ${bad.size||pd0&&pd0.n<=POD?'no':''}">${h.length?'Für dich: Meiden':pg.length?'Für dich: Erst nachfragen':part?'Liste unvollständig':none?'Keine Unverträglichkeit angegeben':pd0&&pd0.n<=POD?'Für dich: Eher meiden':'Nichts Unverträgliches gefunden'}</p>`+
 h.map(x=>`<p>Enthält <b>${E(x.name)}</b>, das du nicht verträgst.</p>`).join('')+(pg.length?`<p>In Schwangerschaft und Stillzeit nur nach Rücksprache: <b>${E(pg.join(', '))}</b></p>`:'')+
 (part?'<p>Trenne die Stoffe mit Kommas und füge die ganze Liste ein.</p>':bad.size||none?'':'<p>Keiner deiner Stoffe wurde erkannt. Wirf zur Sicherheit selbst einen Blick auf die Packung.</p>')+
 (u.length?`<p><b>Nicht sicher geprüft:</b> ${E(u.join(', '))}</p>`:'')+
 (r?r.wash?'<p class="s">Reinigungsprodukte bekommen keine Note.</p>':`<div class="score"><span><b>${r.n}</b> von 10</span><span>Allgemeine Note<br><b>${r.wort}</b></span></div>`:'')+(pd0?`<div class="score"><span><b>${pd0.n}</b> von 10</span><span>Note bei POD-Neigung<br><b>${pd0.n>7?'Passt eher':pd0.n>POD?'Mit Vorsicht':'Eher meiden'}</b></span></div>${pd0.minus.length?`<ul>${pd0.minus.map(y=>`<li>${y.text}</li>`).join('')}</ul>`:''}`:'')+
 (shot?`<p class="s">Vom Foto gelesen, einzelne Wörter können falsch sein oder fehlen.</p>`:cur?.src?'<p class="s">Liste aus Open Beauty Facts, sie kann veraltet sein.</p>':'')+
 (l.length>(cur?.id?0:2)?`${cur?.n&&!shot?'':`<label for="mname">Name des Produkts</label><input type="text" id="mname" value="${E(mname)}" autocomplete="off" placeholder="z. B. Tagescreme">`}${me?.use?place(me):'<div class="row" style="margin:0 0 12px"><button class="go" data-keep="use">In meinen Schrank</button></div>'}<div class="chips" style="margin:0"><button class="chip" data-keep="1" aria-pressed="${me?.ok===1}">Gut vertragen</button><button class="chip" data-keep="0" aria-pressed="${me?.ok===0}">Nicht vertragen</button></div>`:'')+(busy?`<p role="status" style="margin:12px 0 0"><b>${E(busy)}</b></p>`:'')+'</div>'+
 (r&&!r.wash?more('note','Warum diese Note?',`${li('Gut',r.plus)}${li('Weniger gut',r.minus)}<p class="s">Die Note gilt allgemein, nicht für dich persönlich. Sie beruht nur auf der Inhaltsstoffliste und eigenen Regeln. Mengen und Wirkung kennt die App nicht.</p>`):'')+
 more('inci',`Inhaltsstoffe (${l.length})`,`${unsure.length?`<p><b>Unsicher gelesen:</b> ${E(unsure.join(', '))}</p>`:''}<p class="inci">${l.map(x=>bad.has(x)?`<mark>${E(x)}</mark>`:E(x)).join(', ')}</p>${o.length?`<p class="s">Darunter: ${o.map(sn).join(', ')}</p>`:''}${kp?`<p class="s"><a href="${kp.url}">Quelle</a>, ${price(kp)}</p>`:''}`)}
// Wo landet ein Produkt aus dem Schrank?
function place(me){const c=closet(st),e=c.use.find(e=>e.x.u===me.u),k=c.skip.find(e=>e.x.u===me.u),o=c.other.find(e=>e.x.u===me.u);
 return`<div class="note" style="margin:0 0 12px"><b>Im Schrank: ${e?'Benutzen, '+e.when[0].toLowerCase()+e.when.slice(1):k?k.hard?'Besser nicht benutzen':'Brauchst du gerade nicht':'Für andere Stellen'}</b>${k||o?`<p style="margin:4px 0 0">${E((k||o).why)}</p>`:''}</div><div class="row" style="margin:0 0 12px"><button class="go" data-do="pclear">Nächstes Produkt</button><button class="alt" data-tab="creme">Zum Schrank</button></div>`}
// Eigene Erfahrungen mit Produkten und mögliche Auslöser
const uid=()=>Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
function seen(){const m=new Map();for(const l of st.log){const p=pr(l.p);if(!p)continue;const o=['gut','hilft'].includes(l.r)?1:['leicht','stark','schlecht'].includes(l.r)?0:null;if(o===null)continue;const e=m.get(p.id);if(!e||e.ok)m.set(p.id,{n:p.n,list:p.list,ok:o})}
 st.mine.forEach((x,i)=>{const p=x.id&&pr(x.id);if(x.id&&!p||x.ok==null)return;const key=x.id||'m'+i;m.set(key,{n:p?p.n:x.n,list:p?p.list:x.list,ok:x.ok,i})});return[...m.values()]}
function cause(){const l=seen(),bad=l.filter(x=>!x.ok),good=l.filter(x=>x.ok),t=triggers(bad,good);
 const li=x=>`<div class="log"><b>${E(x.n)}</b><br><span class="s">${x.ok?'Gut vertragen':'Nicht vertragen'}</span>${x.i>=0?` <button class="txt" data-drop="${x.i}">Entfernen</button>`:''}</div>`;
 const known=x=>x.k?st.a.avoid.includes(x.k):terms(st.a.other).some(o=>o.toLowerCase()===x.name.toLowerCase());
 const row=x=>`<div class="log"><b>${E(x.name)}</b><p class="s">In ${x.bad.length} von ${bad.length} nicht vertragenen Produkten${good.length?', in keinem gut vertragenen':''}</p>${known(x)?'<span class="tag">Wird schon aussortiert</span>':`<button class="alt" data-avoid="${E(x.k?'§'+x.k:x.name)}">Künftig aussortieren</button>`}</div>`;
 return`<div class="card">${bad.length<2?`<p>Hast du mindestens zwei Produkte nicht vertragen, vergleicht die App ihre Inhaltsstoffe und zeigt, was sie gemeinsam haben.</p>`:t.sus.length?`<p>Diese Stoffe stecken in mehreren Produkten, die du nicht vertragen hast.</p>${t.sus.slice(0,5).map(row).join('')}${t.sus.length>5?`<details><summary>Weitere gemeinsame Stoffe (${t.sus.length-5})</summary>${t.sus.slice(5).map(row).join('')}</details>`:''}`:'<p>Die Produkte haben keinen auffälligen Stoff gemeinsam. Vielleicht liegt es an etwas anderem, zum Beispiel an zu vielen neuen Produkten auf einmal.</p>'}
 ${bad.length>1?`${t.ok.length?`<p class="s">Eher unverdächtig, weil auch in gut vertragenen Produkten: ${E(t.ok.map(x=>x.name).join(', '))}</p>`:''}${t.fill.length?`<p class="s">Übliche Grundstoffe, selten der Grund: ${E(t.fill.map(x=>x.name).join(', '))}</p>`:''}<p class="s">Das ist nur ein Hinweis. Auch andere Produkte, die du gleichzeitig benutzt hast, können der Grund sein. Sicherheit gibt ein Allergietest in der Hautarztpraxis.</p>`:''}
 ${l.length?`<details><summary>Deine Produkte (${l.length})</summary>${l.map(li).join('')}</details>`:''}<div class="row"><button class="alt" data-tab="produkte">Produkt hinzufügen</button></div></div>`}
// Nachfrage nach einigen Wochen
const next=()=>other(st.a,st.pick,st.tried);
function follow(t){const doc='Lass deine Haut in der Hautarztpraxis ansehen. Den Bericht dafür findest du unter „Mehr“.';
 if(st.fu==='schlecht')return`<div class="card warn"><h2>Bitte zum Arzt</h2><p>Deine Haut ist schlechter geworden. Trag die Creme nicht mehr auf. ${doc}</p></div>`;
 if(st.fu==='kaum'){const n=next();return st.tried.length||!n?`<div class="card warn"><h2>Zeit für einen Arztbesuch</h2><p>${st.tried.length?'Schon die zweite Creme hilft kaum.':'Eine andere passende Creme hat die App nicht.'} ${doc}</p></div>`:`<div class="card"><h2>Probier etwas anderes</h2><p><b>${n.n}</b><br>${n.why} ${price(n)}</p><p class="s">Teste auch diese Creme zuerst 24 bis 48 Stunden in der Armbeuge.</p><div class="row"><button class="go" data-pick="${n.id}">Damit starten</button><button class="alt" data-do="longer">Noch 2 Wochen testen</button></div></div>`}
 return due(st,t)?`<div class="card"><h2>Hilft dir die Creme?</h2><p>Du benutzt ${pr(st.pick).n} seit dem ${fmt(st.start)}.</p><div class="chips" style="margin:0"><button class="chip" data-fu="hilft">Ja, sie hilft</button><button class="chip" data-fu="kaum">Kaum ein Unterschied</button><button class="chip" data-fu="schlecht">Es ist schlechter geworden</button></div></div>`:''}

const cam=(t,c)=>`<label class="alt ${c}" for="pack">${t}</label><input type="file" id="pack" accept="image/*" multiple>`;
function prods(){if(paste.trim()&&(cur?.n||shot))return head()+back('Neue Suche','data-do="pclear"')+`<h1 class="name">${E(cur?.n||'Dein Foto')}</h1>${pcheck()}`;
 const n=used(st).length;return head()+`<h1>Scannen</h1>${n?`<div class="card inrow"><b>${n} ${n===1?'Produkt':'Produkte'} im Schrank</b><button class="alt" data-tab="creme">Plan ansehen</button></div>`:''}${msg?`<p role="status"><b>${E(msg)}</b></p>`:''}<div class="card">${cam('Produkt fotografieren','pic wide')}<p class="s" style="margin:0">Am besten den Strichcode. Name oder Inhaltsstoffe gehen auch. Aus der Galerie kannst du mehrere Strichcodes auf einmal wählen.</p><p id="ostat" role="status"><b>${E(busy)}</b></p></div><div class="card"><label for="q">Oder nach dem Namen suchen</label><input type="search" id="q" value="${E(q)}" placeholder="z. B. Nivea Creme" autocomplete="off"><div id="plist">${plist()}</div></div><details class="card" data-k="tipp" ${opened.has('tipp')||paste?'open':''}><summary>Inhaltsstoffe eintippen</summary><label for="inci">Liste von der Packung</label><textarea id="inci" rows="4" placeholder="Aqua, Glycerin, Cetearyl Alcohol …" autocomplete="off" spellcheck="false">${E(paste)}</textarea></details><div id="pcheck" aria-live="polite">${pcheck()}</div><p class="s">Produktdaten: <a href="https://world.openbeautyfacts.org">Open Beauty Facts</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>)</p>`}
const key=o=>o.id?'i'+o.id:'c'+o.code;
const prow=o=>{const k=E(key(o)),i=st.mine.some(x=>x.use&&(o.id?x.id===o.id:x.code===o.code));return`<div class="prow"><button class="hit" data-hit="${k}"><b>${E(o.n)}</b><span class="s">${o.id?'Mit Empfehlung und Preis':'Strichcode …'+E(o.code.slice(-4))}</span></button><button class="plus" data-add="${k}" aria-label="${E(o.n)} in den Schrank" ${i?'disabled':''}>${i?'✓':'+'}</button></div>`};
const putin=o=>{let m=st.mine.find(x=>o.id?x.id===o.id:o.code&&x.code===o.code);if(!m){const l=o.id?null:F.stoffe(o);if(l)learn(l);m={u:uid(),...(o.id?{id:o.id}:{n:o.n,list:l,code:o.code})};st.mine.push(m)}if(!m.use){m.use=1;m.d=today();delete m.ok}return m};
function plist(){const l=q.trim().length>1?F.find(q,10):found;return l.length?l.map(prow).join(''):q.trim().length>1?`<p class="s">${F.loaded()?'Nichts gefunden. Fotografiere die Inhaltsstoffe.':nodata?'Die Produktdaten ließen sich nicht laden. Dafür brauchst du einmal Internet.':'Produktdaten werden geladen …'}</p>`:''}
const mineOf=()=>cur&&st.mine.find(x=>cur.id?x.id===cur.id:cur.code?x.code===cur.code:x.u===cur.u);
// Produkt aus der Suche oder über den Strichcode öffnen
function open(o){cur=o.id?{id:o.id,n:o.n}:{code:o.code,n:o.n,u:o.u,src:o.l?1:0};paste=(o.id?pr(o.id).list:o.l?F.stoffe(o):o.list).join(', ');mname=o.n;shot=false;q='';found=[]}

const pn=i=>pr(i)?.n||'früheres Produkt';
const LT={gut:'Gut vertragen',leicht:'Leicht gereizt',stark:'Brennt oder juckt stark',hilft:'Creme hilft',kaum:'Creme hilft kaum',schlecht:'Haut ist schlechter geworden'};
const SUBS={fotos:'Verlauf und Fotos',ausloeser:'Mögliche Auslöser',bericht:'Bericht für die Hautarztpraxis'};
function diary(){const row=(t,x,d)=>`<button class="hit go2" ${d}><b>${t}</b><span class="s">${x}</span></button>`;
 if(!sub)return head()+`<h1>Mehr</h1><div class="card menu">${row(SUBS.fotos,'Hautfotos und gemeldete Reaktionen','data-sub="fotos"')}${row(SUBS.ausloeser,'Was haben unverträgliche Produkte gemeinsam?','data-sub="ausloeser"')}${row(SUBS.bericht,'Zum Kopieren und Mitnehmen','data-sub="bericht"')}${row('Meine Angaben ändern','Hautproblem, Unverträglichkeiten','data-do="edit"')}${inst?row('Als App installieren','Läuft dann auch ohne Internet','data-do="inst"'):''}${row('Datenschutz und Daten löschen','Alles bleibt auf deinem Gerät','data-do="info"')}</div>`;
 const h=head()+back('Mehr','data-sub=""');if(sub==='ausloeser')return h+`<h1>${SUBS.ausloeser}</h1>`+cause();if(sub==='bericht')return h+`<h1>${SUBS.bericht}</h1>`+report();
 return h+`<h1>${SUBS.fotos}</h1><div class="card"><h2>Fotos</h2><div class="ph">${st.photos.map((f,i)=>`<div><img src="${E(f.src)}" alt="Hautfoto vom ${fmt(f.d)}"><span class="s">${fmt(f.d)}</span><br><button class="txt" data-del="${i}">Löschen</button></div>`).join('')}</div><label class="alt pic" for="foto">Hautfoto hinzufügen</label><input type="file" id="foto" accept="image/*"><p class="s" style="margin:0">Zum Vergleichen, am besten bei gleichem Licht. Die App wertet sie nicht aus.</p>${msg?`<p role="status" style="margin:12px 0 0"><b>${msg}</b></p>`:''}</div>
 <div class="card"><h2>Reaktionen</h2>${st.log.length?st.log.slice().reverse().map(l=>`<div class="log"><b>${LT[l.r]}</b><br><span class="s">${fmt(l.d)}, ${pn(l.p)}</span></div>`).join(''):'<p class="s" style="margin:0">Noch nichts notiert. Das geht unter „Heute“.</p>'}</div>`}
function rtext(){const a=st.a,L={trocken:'trocken',normal:'normal',misch:'Mischhaut',oelig:'fettig',tage:'seit Tagen',wochen:'seit Wochen',monate:'länger als 3 Monate'};return[
'Hautbericht vom '+fmt(today(),{day:'numeric',month:'long',year:'numeric'}),
'Problem: '+a.c.map(c=>C[c][0]).join(', ')+' ('+(a.area==='koerper'?'Körper oder Hände':'Gesicht')+')'+(a.since?', '+L[a.since]:''),
'Hauttyp: '+L[a.type]+(a.react==='ja'?', reagiert schnell auf neue Produkte':'')+(isPod(a)?', neigt zu perioraler Dermatitis (POD)':''),
'Unverträglich (eigene Angabe): '+([...a.avoid.map(sn),a.other.trim()].filter(Boolean).join(', ')||'nichts bekannt'),
'Warnzeichen: '+(a.flags.map(f=>FLAGS.find(x=>x[0]===f)[1]).join('; ')||'keine angegeben'),
'Schwanger oder stillend: '+a.preg+', verschriebene Hautmittel: '+a.rx,
st.pick?'Benutzt seit '+fmt(st.start)+': '+pr(st.pick).n:'',
...(c=>[['Benutzt nach Plan: ',c.use.filter(e=>!e.x.rec)],['Hat zu Hause, lässt weg: ',c.skip]].filter(x=>x[1].length).map(([t,l])=>t+l.map(e=>e.x.n).join(', ')))(closet(st)),
st.tried.length?'Ohne Erfolg probiert: '+st.tried.map(pn).join(', '):'',
...st.log.map(l=>fmt(l.d)+': '+LT[l.r]+' ('+pn(l.p)+')'),...(l=>l.length?['Weitere nicht vertragene Produkte: '+l.map(x=>x.id?pr(x.id)?.n:x.n).join(', ')]:[])(st.mine.filter(x=>x.ok===0))].filter(Boolean).join('\n')}
const report=t=>`<div class="card">${t?'<h2>Bericht für die Hautarztpraxis</h2>':''}<pre id="rep">${E(rtext())}</pre><div class="row"><button class="alt" data-do="copy">Bericht kopieren</button></div></div>`;

const app=document.getElementById('app'),nv=document.getElementById('navi');
function draw(top){const w=info||!st.ok,q=st.step<4,d=!q&&st.a.flags.length,pl=!w&&!q&&!d;
 app.innerHTML=(info?privacy():!st.ok?start():q?quiz():d?doctor():{heute:plan,creme:result,produkte:prods,verlauf:diary}[st.tab]())+`<p class="s foot">Testversion für Kosmetik, nicht ärztlich geprüft. Ersetzt keinen Arzt.</p>`;
 nv.innerHTML=pl?`<nav aria-label="Bereiche">${[['heute','Heute'],['creme','Schrank'],['produkte','Scannen'],['verlauf','Mehr']].map(([k,t])=>`<button data-tab="${k}" ${st.tab===k?'aria-current="page"':''}>${t}</button>`).join('')}</nav>`:'';
 save();if(top)scrollTo(0,0);note()}
// Zurück-Taste des Handys: geht eine Ansicht zurück, statt die App zu verlassen
let last='';
const spot=()=>({gen:st.g,step:st.step,tab:st.tab,sub,info,cur,paste,mname,shot,q}),view=x=>[x.gen,x.step<4?'q'+x.step:x.tab+x.sub+(x.tab==='produkte'&&(x.cur?.n||x.shot)?x.cur?.n||'foto':''),x.info,!!st.ok].join('|');
function note(){const x=spot(),v=view(x);try{if(v===last)history.replaceState(x,'');else if(last)history.pushState(x,'');else history.replaceState(x,'')}catch(e){}last=v}
addEventListener('popstate',e=>{const x=e.state;if(!x)return;if(x.gen===st.g&&st.ok){st.step=x.step;st.tab=x.tab;({sub,info,cur,paste,mname,shot}=x);q=x.q||''}else info=false;msg='';busy='';last=view(spot());draw(1)});
// Am nächsten Tag weitergeöffnet: auf den neuen Tag springen
let shown=today();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&shown!==today()){shown=today();st.day=null;if(st.ok&&st.step===4&&st.tab==='heute'&&!info)draw()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset,a=st.a;let top=0;
 if(D.do!=='wipe')delete st.ask;
 if(D.log===undefined)msg='';if(D.keep===undefined)busy='';
 if(D.set){const k=D.set,v=D.v;if(k==='avoid'||k==='flags'||k==='c'){a[k]=a[k].includes(v)?a[k].filter(x=>x!==v):[...a[k],v];if(k==='flags')a.noflag=false}else if(k==='pod')a.pod=!a.pod;else if(k==='noflag'){a.noflag=!a.noflag;if(a.noflag)a.flags=[]}else a[k]=v}
 else if(D.do==='next'){if(st.step===0&&!a.type&&a.c.includes('fettig'))a.type=a.c.includes('trocken')?'misch':'oelig';if(st.step===2)for(const{k}of terms(a.other).map(term))if(k&&!a.avoid.includes(k))a.avoid.push(k);st.step++;top=1;if(st.step===4&&!st.pick)st.tab='creme';if(st.step===4&&st.pick){/* Angaben geändert: Plan nur behalten, wenn er noch passt */
   if(a.flags.length||!rank(a).some(p=>p.id===st.pick)){st.pick=null;st.pause=false;st.fu=null;st.check=null;st.tab='creme'}else st.tab='heute'}}
 else if(D.do==='ok'){st.ok=today();top=1;navigator.storage?.persist?.().catch(()=>{})}
 else if(D.do==='info'){info=!info;top=1}
 else if(D.do==='inst'){inst.prompt();inst=null}
 else if(D.do==='back'){st.step--;top=1}
 else if(D.do==='edit'){st.step=0;top=1}
 else if(D.pick){if(D.pick!==st.pick){if(st.pick&&['kaum','schlecht'].includes(st.fu)&&!st.tried.includes(st.pick))st.tried.push(st.pick);st.pick=D.pick;st.start=today();st.pause=false;st.fu=null;plancheck()}st.tab='heute';st.day=null;top=1}
 else if(D.sub!==undefined){sub=D.sub;top=1}
 else if(D.tab){st.tab=D.tab;sub='';if(cur?.n||shot){paste='';mname='';shot=false;cur=null}if(D.tab==='produkte')F.load().then(()=>{const o=document.getElementById('plist');if(o)o.innerHTML=plist()}).catch(()=>{});st.day=null;top=1}
 else if(D.day)st.day=D.day;
 else if(D.done){if(st.done[D.done])delete st.done[D.done];else st.done[D.done]=1}
 else if(D.log){st.log.push({d:today(),r:D.log,p:st.pick});if(D.log==='gut')msg='Notiert. Bleib bei deinem Plan.';else{st.pause=true;msg=D.log==='stark'?'Notiert. Spül das Produkt ab und trag es nicht mehr auf. Wird es schlimmer, geh zum Arzt. Bei Atemnot oder Schwellung im Gesicht ruf 112.':'Notiert. Das Produkt ist jetzt pausiert.'}}
 else if(D.do==='resume'){st.pause=false;st.start=today();st.fu=null;plancheck()}
 else if(D.do==='longer'){st.fu=null;st.check=add(today(),14)}
 else if(D.do==='pclear'){paste='';mname='';shot=false;busy='';cur=null;top=1}
 else if(D.hit){const o=D.hit[0]==='i'?{id:D.hit.slice(1),n:pr(D.hit.slice(1)).n}:F.byCode(D.hit.slice(1));if(o){open(o);busy='';st.tab='produkte';top=1}}
 else if(D.add){const o=D.add[0]==='i'?{id:D.add.slice(1)}:F.byCode(D.add.slice(1));if(o){const m=putin(o);msg=item(m).n+' ist im Schrank.'}}
 else if(D.keep){let m=mineOf();if(!m){const l=parse(paste);if(!cur?.id)learn(l);m={u:uid(),...(cur?.id?{id:cur.id}:{n:mname.trim()||'Produkt '+(st.mine.length+1),list:l,...(cur?.code?{code:cur.code}:{})})};st.mine.push(m);cur={...cur,n:item(m).n,u:m.u};shot=false}
  if(D.keep==='use'){m.use=1;m.d=today();if(m.ok===0)delete m.ok}else{const v=+D.keep;if(m.ok===v)delete m.ok;else m.ok=v}
  busy=!m.use&&m.ok!=null?'Gemerkt.':'';if(D.keep==='use')top=1;if(!m.use&&m.ok==null){st.mine.splice(st.mine.indexOf(m),1);if(!cur.id&&!cur.code)cur=null}}
 else if(D.force){const m=st.mine.find(x=>x.u===D.force),r=role(item(m));st.mine.forEach(x=>{const y=item(x);if(x.f&&y.list&&role(y)===r)delete x.f});m.f=1;if(st.pick&&role(item({id:st.pick}))===r){st.pick=null;st.pause=false;st.fu=null;st.check=null}msg=E(item(m).n)+' steht jetzt im Plan.'}
 else if(D.bad){const m=st.mine.find(x=>x.u===D.bad);if(m.ok===0)delete m.ok;else m.ok=0}
 else if(D.see){const m=st.mine.find(x=>x.u===D.see),x=item(m);cur=m.id?{id:m.id,n:x.n}:{code:m.code,n:x.n,u:m.u};paste=x.list.join(', ');mname=x.n;shot=false;st.tab='produkte';top=1}
 else if(D.do==='unpick'){st.pick=null;st.pause=false;st.fu=null;st.check=null}
 else if(D.stop){const m=st.mine.find(x=>x.u===D.stop);m.use=0;if(m.ok==null)st.mine.splice(st.mine.indexOf(m),1)}
 else if(D.drop)st.mine.splice(+D.drop,1);
 else if(D.avoid){const v=D.avoid;if(v[0]==='§'){if(!a.avoid.includes(v.slice(1)))a.avoid.push(v.slice(1))}else a.other=[a.other.trim(),v].filter(Boolean).join(', ');const old=st.pick;recheck();if(old&&!st.pick){st.tab='creme';msg='Deine bisherige Creme enthält diesen Stoff. Hier ist eine neue Empfehlung.';top=1}}
 else if(D.fu){st.log.push({d:today(),r:D.fu,p:st.pick});if(D.fu==='hilft'){plancheck();msg='Schön. Bleib bei deinem Plan.'}else{st.fu=D.fu;if(D.fu==='schlecht')st.pause=true}top=1}
 else if(D.del)st.photos.splice(+D.del,1);
 else if(D.do==='wipe'){if(st.ask){try{localStorage.removeItem(K)}catch(e){}st=NEW();paste='';mname='';shot=false;busy='';cur=null;q='';found=[];info=false;window.claude?.hot?.snapshot(()=>({st}));top=1}else st.ask=1}
 else if(D.do==='copy'){const t=rtext();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>b.textContent='Kopiert').catch(()=>{getSelection().selectAllChildren(document.getElementById('rep'));b.textContent='Text ist markiert'});return}
 else return;
 const sel=Object.entries(D).map(([k,v])=>`[data-${k}="${v}"]`).join('');draw(top);if(!top)document.querySelector('button'+sel)?.focus({preventScroll:true})});
document.addEventListener('input',e=>{if(e.target.id==='other'){st.a.other=e.target.value;save();document.getElementById('ohint').innerHTML=ohint()}if(e.target.id==='mname')mname=e.target.value;if(e.target.id==='inci'){paste=e.target.value;cur=cur?.code&&!cur.src?cur:null;if(!paste.trim())shot=false;document.getElementById('pcheck').innerHTML=pcheck()}if(e.target.id==='q'){q=e.target.value;found=[];note();const u=()=>{const o=document.getElementById('plist');if(o)o.innerHTML=plist()};u();if(!F.loaded()){nodata=false;F.load().then(u).catch(()=>{nodata=true;u()})}}});
document.addEventListener('change',e=>{const u=e.target.dataset?.art;if(!u)return;const m=st.mine.find(x=>x.u===u);m.art=e.target.value;delete m.f;draw()});
let nodata=false,reading=false;
// Strichcode suchen, bei Bedarf noch einmal aufgehellt und gedreht
async function scan(T,c){const g=x=>F.barcode(x.getContext('2d').getImageData(0,0,x.width,x.height)).catch(e=>(console.warn(e),null));let r=await g(c);if(r)return r;const b=T.bright(c);return await g(b)||await g(T.turn(b,90))}
// Mehrere Fotos auf einmal: nur Strichcodes, der Rest wird einzeln fotografiert
async function many(fs){reading=true;msg='';let ok=0,no=0,i=0;const T=await import('./foto.js'),say=t=>{busy=t;const o=document.getElementById('ostat');if(o)o.innerHTML=`<b>${E(t)}</b>`};
 try{await F.load();for(const f of fs){say(`Foto ${++i} von ${fs.length} wird geprüft …`);try{const c=await T.shrink(f),code=await scan(T,c),m=code&&st.mine.find(x=>x.code===code),o=code&&F.byCode(code);if(m||o){if(m){m.use=1;m.d??=today()}else putin(o);ok++}else no++}catch(x){console.warn(x);no++}}
  busy=`${ok} von ${fs.length} Fotos erkannt.`+(no?` ${no===1?'Eins fehlt':no+' fehlen'} noch. Fotografiere sie einzeln, am besten die Inhaltsstoffe.`:'')}
 catch(x){busy='Die Produktdaten ließen sich nicht laden. Prüf deine Internetverbindung.'}
 reading=false;save();if(st.tab==='produkte'&&!info&&st.step===4)draw(1)}
// Ein Foto, drei Wege: erst Strichcode, dann Inhaltsstoffe, dann Name der Vorderseite
document.addEventListener('change',async e=>{const f=e.target.id==='pack'&&e.target.files[0];if(!f||reading)return;if(e.target.files.length>1)return many([...e.target.files]);reading=true;const say=t=>{busy=t;const o=document.getElementById('ostat');if(o)o.innerHTML=`<b>${E(t)}</b>`};say('Foto wird geprüft …');
 const keepcode=cur?.code&&!cur.src&&!cur.n?cur.code:null;paste='';cur=null;found=[];q='';mname='';shot=false;
 try{const T=await import('./foto.js'),c=await T.shrink(f),data=F.load().catch(()=>null),code=await scan(T,c);await data;
  if(code){const m=st.mine.find(x=>x.code===code),o=m||F.byCode(code);if(o){open(m?{...m}:o);say('')}else{cur={code,n:''};say(F.loaded()?'Strichcode erkannt, aber das Produkt ist noch nicht dabei. Fotografiere jetzt die Inhaltsstoffe, dann merkt es sich die App.':'Die Produktdaten ließen sich nicht laden. Prüf deine Internetverbindung.')}}
  else{const p=n=>say(n?`Foto wird gelesen, ${Math.round(n*100)} %`:'Texterkennung wird geladen …');const good=l=>l.length>4&&l.filter(x=>inDict(x)||has([x]).length).length>=l.length*.25,w=T.skew(c);let t=await T.read(w?T.turn(c,w):c,p),l=fix(parse(t));if(w&&!good(l)){const t2=await T.read(c,p),l2=fix(parse(t2));if(good(l2)){t=t2;l=l2}else t+='\n'+t2}
   if(good(l)){paste=l.join(', ');shot=true;if(keepcode)cur={code:keepcode,n:''};say('')}
   else{found=F.guess(t);if(found.length<3){t+='\n'+await T.read(c,p,'11');found=F.guess(t)}if(keepcode)cur={code:keepcode,n:''};say(found.length?'Meinst du eins davon? Tippe es an.':'Darauf konnte die App nichts erkennen. Geh näher ran, achte auf Licht und fotografiere den Strichcode oder nur die Inhaltsstoffe.')}}}
 catch(x){console.warn(x);say(x.message==='Bild'?'Dieses Bild konnte nicht geöffnet werden.':'Das Foto ließ sich nicht lesen. Prüf deine Internetverbindung oder such den Namen.')}
 reading=false;if(st.tab==='produkte'&&!info&&st.step===4)draw(!!cur?.n||shot)});
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)opened[e.target.open?'add':'delete'](k)},true);
document.addEventListener('change',e=>{const f=e.target.id==='foto'&&e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const z=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*z;c.height=im.height*z;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);st.photos.push({d:today(),src:c.toDataURL('image/jpeg',.75)});msg=save()?'Foto gespeichert.':'Foto ist nur bis zum Schließen da, der Speicher ist voll oder gesperrt.';draw()};
 im.onerror=()=>{msg='Dieses Bild konnte nicht gelesen werden.';draw()};im.src=u});
function recheck(){if(st.pick&&(!pr(st.pick)||block(pr(st.pick),st.a).length)){st.pick=null;st.pause=false;st.fu=null;st.check=null;st.tab='creme'}}
function boot(d){try{const s=d?.st||JSON.parse(localStorage.getItem(K));if(s?.v===1)st={...NEW(),...s,day:null}}catch(e){}
 if(d?.paste){paste=d.paste;mname=d.mname||'';shot=!!d.shot;cur=d.cur||null}
 st.a.c=cs(st.a);st.mine.forEach(x=>{x.u??=uid();if(x.list)learn(x.list)});
 // Ältere Stände ergänzen. Passt die Creme nach den neuen Regeln nicht mehr, kommt eine neue Empfehlung
 recheck();
 if(st.pick&&!st.check)st.check=add(st.start,wait(pr(st.pick),st.a.c));draw()}
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if(st.tab==='verlauf')draw()});
addEventListener('hashchange',()=>{info=location.hash==='#datenschutz';draw(1)});
// Offline-Betrieb nur auf eigener Adresse, nicht in einer eingebetteten Vorschau
if('serviceWorker'in navigator&&self===top)navigator.serviceWorker.register('./sw.js').catch(()=>{});
