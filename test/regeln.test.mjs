// Start: node --test
import test from 'node:test';import assert from 'node:assert/strict';
import {C,P,pr} from '../produkte.js';import {rank,base,suns,active,steps,add,block,wait,due,other,cs,sens} from '../regeln.js';
import {triggers} from '../ausloeser.js';
import {rate} from '../note.js';
import * as M from '../meine.js';
import {pod,POD} from '../pod.js';import * as F from '../suche.js';import {readFileSync} from 'node:fs';
import {S,parse,has,hits,term,unknown,fix} from '../stoffe.js';
const A=o=>({c:'unrein',area:'gesicht',type:'normal',react:'nein',avoid:[],other:'',flags:[],preg:'nein',rx:'nein',...o}),AREA=['gesicht','koerper'];
test('unverträgliche Stoffe werden nie empfohlen, auch nicht als Pflege oder Sonnenschutz',()=>{
 for(const area of AREA)for(const c in C)for(const react of['ja','nein'])for(const [x] of S)for(const [y] of S){
  const a=A({c,area,react,avoid:[x,y]});for(const p of[...rank(a),base(a),...suns(a)].filter(Boolean))assert.ok(!p.has.includes(x)&&!p.has.includes(y),p.n)}});
test('jedes Hautproblem hat im Gesicht und am Körper eine Empfehlung, auch ohne Fettalkohole',()=>{
 for(const area of AREA){for(const c in C)assert.ok(rank(A({c,area})).length>1,c+area);for(const c of['trocken','empf'])for(const [x] of S)assert.ok(rank(A({c,area,avoid:[x]})).length,c+area+x);
  for(const [x] of S)assert.ok(suns(A({area,avoid:[x]})).length,'Sonne '+area+x)}});
test('Schwangerschaft, Rezeptmittel, Gesicht und Körper',()=>{
 for(const c in C){assert.ok(rank(A({c,preg:'ja'})).every(p=>!p.preg));assert.ok(rank(A({c,rx:'ja'})).every(p=>!p.act));assert.ok(rank(A({c,area:'koerper'})).every(p=>p.body));assert.ok(rank(A({c})).every(p=>p.face))}
 for(const p of P)if(p.list.some(x=>/^salicylic acid$|retinyl|thiazolyl/i.test(x)))assert.ok(p.preg,p.n)});
test('frei eingetippte Stoffe werden aussortiert',()=>{
 const no=(o,id)=>assert.ok(block(pr(id),A({other:o})).some(t=>t.startsWith('Enthält')),o+' '+id);
 no('Mandelöl','isana');no('Soja','sunmin');no('Panthenol','cica');no('Kamille','bhabody');no('Paraffin','bioderma');no('PEG','lipikar');no('Glycerin, Nüsse','isana');no('Linalool','linola');no('Parfüm','eff');no('Harnstoff','urea');no('Silikone','cerave');no('Zitronensäure','avene');
 assert.ok(term('Teebaumöl').known);assert.equal(hits(parse('Aqua, Glycerin, Melaleuca Alternifolia Leaf Oil'),A({other:'Teebaumöl'})).length,1);
 assert.deepEqual(unknown(A({other:'Teebaumöl, Quatschstoff und Soja'})),['Quatschstoff'])});
test('Listen von der Packung werden gelesen',()=>{
 assert.deepEqual(parse('INGREDIENTS: Aqua, 1,2-Hexanediol, Cetearyl\nAlcohol, Parfum*.'),['Aqua','1,2-Hexanediol','Cetearyl Alcohol','Parfum']);
 const h=t=>has(parse(t));
 assert.deepEqual(h('Aqua • Cetyl Alcohol • Parfum'),['duft','fett']);assert.deepEqual(h('Aqua, Glycerin, Phenoxy-\nethanol, Citric Acid'),['phen']);
 assert.deepEqual(h('Wasser\nHarnstoff\nCetylstearylalkohol\nEthanol'),['urea','fett','alk']);
 assert.deepEqual(h('Aqua, Diazolidinyl Urea, Zea Mays Starch, Triethanolamine, Formalic Acid'),[]);
 assert.deepEqual(h('AQUA, ALCOHOL, LANOLIN, METHYLPARABEN, PROPYLENE GLYCOL, CERA ALBA'),['wachs','alk','lan','par','pg'])});
test('Wirkstoff startet langsam und pausiert nach einer Reaktion',()=>{
 const st={pick:'eff',start:'2026-12-31',pause:false,a:A()},n=f=>[...Array(7)].filter((_,i)=>active(st,add(st.start,f+i))).length;
 assert.equal(n(0),3);assert.ok(n(14)<=4);assert.equal(n(28),7);assert.ok(steps(st,st.start).find(s=>s[0]==='sun')[2].sun);
 st.pause=true;assert.equal(n(28),0);assert.ok(steps(st,st.start).every(s=>s[2].id!=='eff'));
 const m={...st,pick:'avene'};assert.equal(steps(m,st.start).length,0)});
test('Nachfrage kommt erst nach der Wartezeit und nicht in der Pause',()=>{
 const st={pick:'eff',start:'2026-12-31',check:add('2026-12-31',wait(pr('eff'),'unrein')),pause:false};
 assert.ok(!due(st,'2027-02-10'));assert.ok(due(st,'2027-02-11'));assert.ok(!due({...st,pause:true},'2027-02-11'));
 const a=A(),f=rank(a)[0];assert.notEqual(rank(a,[f.id])[0].id,f.id);assert.equal(other(a,'bha').id,'aze');assert.ok(!['bha','aze'].includes(other(a,'bha',['aze']).id))});
test('jedes Produkt ist vollständig',()=>{assert.equal(new Set(P.map(p=>p.id)).size,P.length);
 for(const p of P){assert.match(p.url,/^https:/);assert.ok(p.list.length&&p.why&&p.wo&&(p.face||p.body));assert.ok(p.sun||p.freq);assert.ok(!p.preis||p.ml);if(p.fit.trocken||p.fit.empf)assert.ok(p.am||p.pm)}});
test('mehrere Hautprobleme: Wirkstoff plus passende Pflege, immer ohne unverträgliche Stoffe',()=>{
 const k=Object.keys(C);
 for(let m=1;m<2**k.length;m++)for(const area of AREA)for(const [x] of[['-'],...S]){const c=k.filter((_,i)=>m>>i&1),a=A({c,area,avoid:x==='-'?[]:[x]}),r=rank(a),b=base(a);
  for(const p of[...r,b].filter(Boolean))assert.ok(!p.has.includes(x)&&(area==='koerper'?p.body:p.face));
  if(c.some(y=>['trocken','empf'].includes(y))||x==='-')assert.ok(r.length,c+area+x);
  if(x==='-'&&c.some(y=>['unrein','flecken','fettig'].includes(y)))assert.ok(r[0].act)}
 assert.equal(rank(A({c:['unrein','flecken']}))[0].id,'aze');assert.equal(rank(A({c:['unrein','flecken'],area:'koerper'}))[0].id,'dermbody');
 assert.ok(base(A({c:['unrein','trocken']})).fit.trocken);assert.ok(sens(A({c:['unrein','empf']})));
 assert.ok(!rank(A({c:['unrein','empf'],rx:'ja'}))[0].act);assert.deepEqual(cs({c:'empf'}),['empf'])});
test('Auslöser: gemeinsame Stoffe ohne die gut vertragenen',()=>{
 const p=(n,t)=>({n,list:parse(t)}),b=[p('A','Aqua, Glycerin, Limonene, Panthenol, Squalane'),p('B','Water, Glycerin, Parfum, Panthenol, Squalane'),p('C','Aqua, Urea, Linalool')],t=triggers(b,[p('G','Aqua, Squalane')]);
 assert.equal(t.sus[0].k,'duft');assert.equal(t.sus[0].bad.length,3);assert.deepEqual(t.sus.map(x=>x.name),['Duftstoffe / Parfum','Panthenol']);assert.ok(t.ok.some(x=>x.name==='Squalane'));assert.ok(t.fill.some(x=>x.name==='Glycerin'));
 assert.equal(triggers(b.slice(0,1),[]).sus.length,0)});
test('Lesefehler vom Foto werden korrigiert, Reizstoffe bleiben erhalten',()=>{
 assert.deepEqual(fix(['Glycerln','Cetearyl Alcoho1','Phenoxyethano','Xanthan Gurn','Linalool','Quatsch']),['Glycerin','Cetearyl Alcohol','Phenoxyethanol','Xanthan Gum','Linalool','Quatsch'])});
test('Note liegt zwischen 1 und 10 und folgt den Regeln',()=>{const n=t=>rate(parse(t)).n;
 for(const p of P){const r=rate(p.list);assert.ok(Number.isInteger(r.n)&&r.n>=1&&r.n<=10&&r.wort,p.n)}
 const g='Aqua, Glycerin, Squalane, Panthenol, Ceramide NP';assert.ok(n(g)>=8);assert.ok(n(g+', Parfum, Limonene')<n(g));
 assert.ok(n('Aqua, Alcohol Denat., Isopropyl Palmitate, Parfum, Limonene, Linalool, Methylisothiazolinone')<=2);
 assert.ok(rate(parse('Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Glycerin')).wash)});
test('fettige Haut bekommt etwas gegen Glanz und mattierenden Sonnenschutz',()=>{
 for(const area of AREA)for(const [x] of S)assert.ok(rank(A({c:['fettig'],area,avoid:[x]})).length,area+x);
 assert.equal(rank(A({c:['fettig']}))[0].id,'tonia');assert.equal(suns(A({c:['fettig']}))[0].id,'sunoil');assert.ok(rank(A({c:['fettig'],rx:'ja'})).length);assert.ok(rank(A({c:['fettig'],preg:'ja'}))[0].act)});
const I=(n,t,o={})=>({u:n,n,list:parse(t),use:1,am:0,pm:1,...o}),ST=(a,mine,o={})=>({a:A(a),mine,pick:null,start:'2026-12-31',pause:false,...o});
const SAL=I('Peeling','Aqua, Butylene Glycol, Salicylic Acid, Glycerin'),RET=I('Nachtserum','Aqua, Squalane, Glycerin, Retinol'),PFL=I('Creme','Aqua, Glycerin, Squalane, Panthenol, Cetearyl Alcohol',{am:1}),SON=I('Sonnenfluid','Aqua, Ethylhexyl Triazone, Butyl Methoxydibenzoylmethane, Glycerin',{am:1,pm:0});
const why=(s,n)=>M.closet(s).skip.find(e=>e.x.n===n)?.why||'',inUse=s=>M.closet(s).use.map(e=>e.x.n);
test('Schrank: Aufgaben, Stellen, Aussortieren und Lücken',()=>{
 assert.deepEqual([SAL,RET,PFL,SON,I('Waschgel','Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine'),I('Hyaluron Serum','Aqua, Glycerin, Sodium Hyaluronate'),I('Tonerde Maske','Aqua, Kaolin, Glycerin')].map(M.role),['wirk','wirk','pflege','sonne','wasch','serum','maske']);
 assert.deepEqual(M.strong(I('Lotion','Aqua, Glycerin, Squalane, Panthenol, Cetearyl Alcohol, Dimethicone, Xanthan Gum, Tocopherol, Lactic Acid')),[]);
 const z=n=>M.zone(I(n,'Aqua, Glycerin, Squalane'));assert.deepEqual(['Balea Bodylotion Kokos','Trend !T Up Concealer 18h','Balea Augencreme','Balea Kinder Duschgel & Shampoo','Balea Gesichtscreme','Anthelios Face & Body','Nivea Creme','Augen Make-up Entferner','Elkos Lippenpflege'].map(z),['koerper','makeup','augen','haar','gesicht',null,null,'gesicht','lippen']);
 {const k=M.closet(ST({},[SAL,RET])).skip;assert.equal(k.length,1);assert.match(k[0].why,/nur einen Wirkstoff/)}assert.deepEqual(M.closet(ST({},[SAL,PFL,SON])).skip,[]);
 assert.match(why(ST({avoid:['fett']},[PFL]),'Creme'),/verträgst du nicht/);assert.match(why(ST({preg:'ja'},[RET]),'Nachtserum'),/Schwangerschaft/);assert.match(why(ST({rx:'ja'},[SAL]),'Peeling'),/verschrieben/);
 assert.match(why(ST({},[SAL],{pick:'eff'}),'Peeling'),/nur einen Wirkstoff/);assert.match(why(ST({},[{...PFL,ok:0}]),'Creme'),/nicht vertragen/);assert.match(why(ST({c:['trocken']},[SAL,PFL]),'Peeling'),/Passt nicht/);
 assert.deepEqual(M.gaps(ST({},[SAL])).map(x=>x.t),['Pflege','Sonnenschutz für tagsüber']);assert.equal(M.gaps(ST({},[SAL,PFL,SON])).length,0);
 assert.match(M.gaps(ST({},[PFL,SON,SAL,I('Mascara','Aqua, Cera Alba, Glycerin')]))[0].t,/Reinigung/);
 assert.equal(M.covers(ST({},[SAL]),'unrein').length,1);assert.equal(M.covers(ST({avoid:['bha']},[SAL]),'unrein').length,0)});
test('Schrank: Deo, Seife, Haarpflege und Zahnpasta landen nie im Gesichtsplan',()=>{
 const z=(n,l='Aqua, Glycerin, Squalane')=>M.zone(I(n,l));
 assert.deepEqual(['Nivea Anti-Perspirant','Colgate Sensation White','Cremeseife Milch','L’Oréal Elvital Leave-In Serum','Balea Kräuterbad','Fußmaske Hornhaut Entferner','Balea Anti-Pickel Patches','Naturreines ätherisches Öl','Hyaluron Gesichtsseife','Balea Waschgel'].map(n=>z(n)),['sonst','sonst','haende','haar','koerper','fuss','punkt','sonst',null,null]);
 assert.equal(z('Playboy VIP','Alcohol Denat., Parfum, Aqua'),'sonst');assert.equal(z('Dry Comfort','Aqua, Aluminum Chlorohydrate, Glycerin'),'sonst');assert.equal(z('Stück','Sodium Palmate, Sodium Cocoate, Aqua'),'haende');
 const uv='Aqua, Octocrylene, Ethylhexyl Salicylate, Glycerin';assert.deepEqual(['Tagescreme LSF 15','Gesichtscreme LSF 30','Sonnencreme LSF 20'].map(n=>M.role(I(n,uv))),['pflege','sonne','sonne']);assert.equal(M.role(I('AHA Tuchmaske','Aqua, Glycolic Acid, Glycerin')),'maske')});
test('Schrank: jede Aufgabe nur einmal, jedes Produkt landet genau an einer Stelle',()=>{
 const TAG=I('Tagescreme','Aqua, Glycerin, Panthenol'),NACHT=I('Nachtcreme','Aqua, Glycerin, Squalane, Ceramide NP'),all=[SAL,RET,PFL,SON,TAG,NACHT,I('Sonnenmilch LSF 50','Aqua, Ethylhexyl Triazone, Octocrylene'),I('Bodylotion','Aqua, Glycerin'),I('Tonerde Maske','Aqua, Kaolin, Glycerin')];
 for(const c of Object.keys(C))for(const react of['ja','nein'])for(const pod of[false,true])for(const area of AREA)for(const pick of[null,'eff']){const s=ST({c:[c],react,pod,area},all,{pick:area==='gesicht'?pick:null}),r=M.closet(s);
  assert.equal(r.use.filter(e=>!e.x.rec).length+r.skip.length+r.other.length,all.length);for(const o of['wasch','serum','wirk','sonne','maske'])assert.ok(r.use.filter(e=>e.role===o).length<2);
  for(let i=0;i<28;i++){const d=M.schedule(s,add('2026-12-31',i)),k=d.map(x=>x[0]);assert.equal(new Set(k).size,k.length);const n=d.map(x=>x[2].n);assert.ok(!(n.includes('Tonerde Maske')&&(n.includes('Peeling')||n.includes('Nachtserum')||n.includes(pr('eff').n))))}}
 const s=ST({},all);assert.ok(why(s,'Sonnenfluid').includes('Körper aufbrauchen'));assert.ok(inUse(ST({},[TAG,{...PFL,f:1}])).includes('Creme'));
 const w=i=>M.schedule(ST({},[SAL,PFL]),add('2026-12-31',i)).some(x=>x[2].n==='Peeling');assert.deepEqual([0,1,2,3,4,5,6].map(w),[true,false,true,false,true,false,false]);
 const m=[...Array(28)].filter((_,i)=>M.schedule(ST({},all),add('2026-12-31',i)).some(x=>x[2].n==='Tonerde Maske')).length;assert.ok(m>=3&&m<=5,'Maske '+m)});
test('Schrank: Was als überflüssig gilt, lässt sich stattdessen in den Plan holen',()=>{
 const all=[SAL,RET,PFL,SON,I('Leichte Creme','Aqua, Glycerin, Panthenol'),I('Nachtcreme','Aqua, Glycerin, Squalane'),I('Vitamin Serum','Aqua, Ascorbic Acid'),I('Hyaluron Serum','Aqua, Sodium Hyaluronate'),I('Ton Maske','Aqua, Kaolin'),I('Honig Maske','Aqua, Honey')];
 for(const c of Object.keys(C))for(const react of['ja','nein'])for(const p of[false,true]){const o={c:[c],react,pod:p};for(const e of M.closet(ST(o,all)).skip.filter(e=>!e.hard)){const s=ST(o,all.map(x=>x.n===e.x.n?{...x,f:1}:x));assert.ok(inUse(s).includes(e.x.n),c+react+p+e.x.n)}}});
test('eigene Cremes stehen im Wochenplan, unverträgliche nicht',()=>{
 const n=(s,k='2026-12-31')=>M.schedule(s,k).map(x=>x[1][0]+':'+x[2].n);
 assert.deepEqual(n(ST({},[SAL,PFL,SON])),['M:Creme','M:Sonnenfluid','A:Peeling','A:Creme']);assert.deepEqual(n(ST({avoid:['fett']},[PFL])),[]);
 const p=n(ST({},[SAL,PFL,SON],{pick:'eff'}));assert.deepEqual(p,['M:Creme','M:Sonnenfluid','A:'+pr('eff').n,'A:Creme']);
 assert.deepEqual(M.schedule(ST({},[],{pick:'eff'}),'2026-12-31').map(x=>x[2].id).sort(),steps(ST({},[],{pick:'eff'}),'2026-12-31').map(x=>x[2].id).sort())});
test('POD-Neigung: weiter Cremes, aber ohne typische Auslöser, eigene Note',()=>{
 const l=t=>pod(parse(t)).n;assert.equal(l('Aqua, Glycerin, Squalane, Panthenol'),10);assert.ok(l('Aqua, Petrolatum, Paraffinum Liquidum, Glycerin')<=6);assert.ok(l('Aqua, Paraffinum Liquidum, Glycerin, Parfum')<=POD);assert.ok(l('Aqua, Glycerin, Titanium Dioxide')<10);
 const V=I('Fettcreme','Aqua, Paraffinum Liquidum, Cera Microcristallina, Glycerin, Parfum'),s=ST({pod:true},[V,PFL,SAL,SON,I('Hyaluron Serum','Aqua, Glycerin, Sodium Hyaluronate'),I('Foundation','Aqua, Dimethicone, Talc')]);
 assert.deepEqual(inUse(s),['Hyaluron Serum','Creme','Sonnenfluid']);assert.match(why(s,'Fettcreme'),/POD/);assert.match(why(s,'Peeling'),/POD/);assert.match(M.closet(s).other[0].why,/selten/);
 assert.match(M.gaps(ST({pod:true},[V,SON])).map(g=>g.t).join(),/Pflege, die zu deiner POD/);
 for(const c of Object.keys(C))for(const react of['ja','nein'])for(const [x] of S){const o={c:[c],react,avoid:[x]},a=A({...o,pod:true});assert.equal(rank(a).length,rank(A(o)).length);assert.ok(base(a),c+x+' ohne Pflege')}
 for(const c of Object.keys(C)){const a=A({c:[c],pod:true});assert.ok(pod(base(a).list).n>7&&pod(suns(a)[0].list).n>7,c)}
 for(const c of Object.keys(C)){const a=A({c:[c],pod:true});for(const p of[rank(a)[0],base(a),suns(a)[0]])assert.ok(pod(p.list).n>POD,c+' '+p.id+' '+pod(p.list).n)}
 assert.equal(rank(A({c:['unrein'],pod:true}))[0].id,'aze')});
test('Strichcode und Name finden Produkte in den lokalen Daten',async()=>{
 const f=globalThis.fetch;globalThis.fetch=async u=>({ok:true,json:async()=>JSON.parse(readFileSync(new URL(u)))});await F.load();globalThis.fetch=f;
 const o=F.byCode('3337875518451');assert.match(o.n,/Effaclar/);assert.ok(F.stoffe(o).includes('Niacinamide'));assert.equal(F.byCode('0072140005467').n,'Nivea Creme');assert.equal(F.byCode('4000000000000'),undefined);
 assert.equal(F.find('cerave feuchtigkeitscr')[0].id,'cerave');assert.equal(F.guess('LA ROCHE-POSAY\nEFFACLAR\nDUO+M')[0].id,'eff');assert.equal(F.find('xqzzy').length,0);
 // Nur der Name ist bekannt: keine Stoffe, hinter Produkten mit Liste, und nie als ähnliches Produkt vorgeschlagen
 const b=F.byCode('4005808856695');assert.ok(b.bare&&/Nivea/.test(b.n));assert.deepEqual(F.stoffe(b),[]);assert.ok(!F.similar(b).some(x=>x.bare));const r=F.find('nivea',400),i=r.findIndex(x=>x.bare);assert.ok(i<0||r.slice(i).every(x=>x.bare));
 assert.ok(F.byCode('4005800366307').foto&&!F.byCode('0072140005467').foto);
 // Herkunft und Land werden gelesen: deutsche Produkte zuerst
 const z=F.find('balea creme',300).filter(x=>!x.id&&!x.bare);assert.ok(z.some(x=>x.de)&&z.some(x=>!x.de));assert.ok(z.findIndex(x=>!x.de)>z.findLastIndex(x=>x.de));
 // Listen ohne Kommas und überlange Einträge gehen nicht verloren
 assert.ok(F.stoffe(F.byCode('4066447970173')).includes('Urea'))});
test('Hyaluronsäure wird erkannt, auch vertippt',()=>{for(const o of['Hyaluronsäure','Hyaloronsäure','hyaluron']){assert.equal(term(o).k,'hya');assert.ok(block(pr('cerave'),A({other:o})).length)}
 assert.ok(pr('toarb').has.includes('hya'));assert.deepEqual(has(parse('Aqua, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid')),['hya'])});

test('Schrank: Waschprodukte zum Abspülen gelten nie als Pflege, Tagescreme ohne LSF nie als Sonnenschutz',()=>{
 const L=['Aqua','Glycerin','Cetyl Alcohol','Panthenol'],U=['Aqua','Glycerin','Butyl Methoxydibenzoylmethane','Ethylhexyl Salicylate','Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine'];
 for(const n of ['Clinique for Men Face Wash','Nivea Refreshing Wash Gel','La Roche Posay gel nettoyant','Neutrogena Oil-Free Acne Wash'])assert.equal(M.role({n,list:L}),'wasch',n);
 for(const n of ['Balea Men Sensitive Tagescreme','Nivea Q10 Anti-Falten Power','Day Cream SPF 15','Night Cream 50ml','Creme 50 g'])assert.equal(M.role({n,list:U}),'pflege',n);
 for(const n of ['Sundance Sonnencreme','Eucerin Pflege 50+','Nivea Q10 Tagescreme LSF 30','Anthelios UVmune Creme'])assert.equal(M.role({n,list:U}),'sonne',n);
});

test('Schreibweisen und einzelne Duftstoffe werden erkannt, Verwandtes nicht',()=>{
 const J=[['duft','Linalyl Acetate'],['duft','Geranyl Acetate'],['duft','Limonène'],['duft','Eugenia Caryophyllus Oil'],['duft','Tetramethyl Acetyloctahydronaphthalenes'],['alk','Ethyl Alcohol'],['pg','Propylène Glycol'],['bha','Salicyclic Acid'],['bha','Benzyl Salicilate'],['hya','Ácido Hialurônico'],['phen','Phenoxy Ethanol'],['shea','Butyrospernum Parkii Butter']],
  N=[['alk','Cetyl Alcohol'],['alk','Phenethyl Alcohol'],['pg','Dipropylene Glycol'],['pg','Butylene Glycol'],['bha','Salicornia Herbacea Extract'],['shea','Sodium Butyroyl Hyaluronate'],['duft','Citrus Limon Fruit Extract'],['urea','Diazolidinyl Urea'],['fett','Cetyl Palmitate']];
 for(const[k,n]of J)assert.ok(hits([n],{avoid:[k],other:''}).length,k+' '+n);for(const[k,n]of N)assert.equal(hits([n],{avoid:[k],other:''}).length,0,k+' '+n)});

test('Eigene deutsche Begriffe treffen die Namen auf der Packung',()=>{
 for(const[w,n]of[['Pfefferminze','Mentha Piperita Oil'],['Zimt','Cinnamomum Cassia Leaf Oil'],['Milch','Hydrolyzed Milk Protein'],['SLS','Sodium Lauryl Sulfate'],['MIT','Methylisothiazolinone'],['Perubalsam','Myroxylon Pereirae Resin'],['Kolophonium','Glyceryl Rosinate'],['Rizinusöl','Ricinus Communis Seed Oil'],['Zitrone','Citrus Limon Peel Oil']]){assert.ok(hits([n],{avoid:[],other:w}).length,w);assert.deepEqual(unknown({other:w}),[],w)}
 assert.equal(hits(['Tyrosine'],{avoid:[],other:'Kolophonium'}).length,0);assert.equal(hits(['Ethylhexyl Methoxycinnamate'],{avoid:[],other:'Zimt'}).length,0);assert.deepEqual(unknown({other:'Nickel'}),['Nickel'])});

test('Mineralischer Sonnenschutz zählt als Sonnenschutz, After Sun nicht',()=>{const L=['Aqua','Zinc Oxide','Glycerin','Squalane'];
 for(const n of['Bepanthen Soleil Crème Minérale bébé','Shiseido Clear Sunscreen Stick'])assert.equal(M.role({n,list:L}),'sonne',n);for(const n of['After Sun Lotion','Après Soleil Lait'])assert.notEqual(M.role({n,list:L}),'sonne',n)});

test('Suche verzeiht Tippfehler und schlägt bei Unsinn nichts vor',async()=>{await F.load();
 for(const[q,r]of[['maybeline',/maybelline/i],['niveacreme',/^nivea creme$/i],['nievea creme',/^nivea creme$/i],['cetafil',/cetaphil/i],['bepanten',/bepanthen/i],['sebamet',/sebamed/i],['la roche possay',/la roche-posay/i],['garnier mizellenwasser',/garnier.*micell/i]]){assert.equal(F.find(q).length,0,q);assert.match(F.suggest(q)[0].n,r,q)}
 for(const q of['xyzqwert','qqqq wwww'])assert.deepEqual(F.suggest(q),[],q)});
test('Gegen Flecken und Unreinheiten am Körper gibt es auch ohne Salicylsäure etwas',()=>{
 for(const c of['unrein','flecken','fettig'])for(const o of[{preg:'ja'},{avoid:['bha']},{avoid:['phen']}]){const r=rank(A({c:[c],area:'koerper',...o}));assert.ok(r[0]?.act,c+JSON.stringify(o));assert.ok(r.every(p=>!block(p,A({c:[c],area:'koerper',...o})).length))}
 assert.ok(rank(A({c:['flecken'],avoid:['phen']}))[0].act)});

test('Parfum mit UV-Filter ist kein Sonnenschutz, Creme ohne Parfum kein Duft',()=>{const z=(n,l)=>{const x={n,list:l.split(', ')};return M.zone(x)||M.role(x)};
 assert.equal(z('Miss Dior','Alcohol, Parfum, Aqua, Ethylhexyl Methoxycinnamate, Butyl Methoxydibenzoylmethane'),'sonst');
 assert.equal(z('Karitébutter sans parfum','Butyrospermum Parkii Butter, Tocopherol'),'pflege');
 assert.equal(z('Déodorant sans parfum','Aqua, Glycerin, Zinc Ricinoleate'),'sonst');
 assert.equal(z('Sundance Sonnenspray LSF 30','Alcohol, Octocrylene, Parfum, Butyl Methoxydibenzoylmethane'),'sonne')});

test('Überschrift ohne Doppelpunkt zählt nicht als Inhaltsstoff',()=>{assert.deepEqual(parse('Inhaltsstoffe /\\ Aqua, Glycerin, Parfum'),['Aqua','Glycerin','Parfum']);assert.deepEqual(parse('Ingredients: Aqua, Glycerin, Parfum'),['Aqua','Glycerin','Parfum'])});
