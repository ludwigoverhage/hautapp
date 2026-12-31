// Start: node --test
import test from 'node:test';import assert from 'node:assert/strict';
import {C,P,pr} from '../produkte.js';import {rank,base,suns,active,steps,add,block,wait,due,other,cs,sens} from '../regeln.js';
import {triggers} from '../ausloeser.js';
import {rate} from '../note.js';
import * as M from '../meine.js';import * as F from '../suche.js';import {readFileSync} from 'node:fs';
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
test('eigene Cremes: Rollen, Warnungen und Lücken',()=>{
 assert.deepEqual([SAL,RET,PFL,SON,I('Waschgel','Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine')].map(M.role),['wirk','wirk','pflege','sonne','wasch']);
 assert.deepEqual(M.strong(I('Lotion','Aqua, Glycerin, Squalane, Panthenol, Cetearyl Alcohol, Dimethicone, Xanthan Gum, Tocopherol, Lactic Acid')),[]);
 assert.match(M.warnings(ST({},[SAL,RET])).join(),/Nimm nur eins/);assert.equal(M.warnings(ST({},[SAL,PFL,SON])).length,0);
 assert.match(M.warnings(ST({avoid:['fett']},[PFL])).join(),/verträgst du nicht/);assert.match(M.warnings(ST({preg:'ja'},[RET])).join(),/Schwangerschaft/);assert.match(M.warnings(ST({rx:'ja'},[SAL])).join(),/verschrieben/);
 assert.match(M.warnings(ST({},[SAL],{pick:'eff'})).join(),/nur die Empfehlung/);
 assert.deepEqual(M.gaps(ST({},[SAL])).map(x=>x.t),['Pflege','Sonnenschutz für tagsüber']);assert.equal(M.gaps(ST({},[SAL,PFL,SON])).length,0);
 assert.equal(M.covers(ST({},[SAL]),'unrein').length,1);assert.equal(M.covers(ST({avoid:['bha']},[SAL]),'unrein').length,0)});
test('eigene Cremes stehen im Wochenplan, unverträgliche nicht',()=>{
 const n=(s,k='2026-12-31')=>M.schedule(s,k).map(x=>x[1][0]+':'+x[2].n);
 assert.deepEqual(n(ST({},[SAL,PFL,SON])),['M:Creme','M:Sonnenfluid','A:Peeling','A:Creme']);assert.deepEqual(n(ST({avoid:['fett']},[PFL])),[]);
 const p=n(ST({},[SAL,PFL,SON],{pick:'eff'}));assert.deepEqual(p,['M:Creme','M:Sonnenfluid','A:'+pr('eff').n,'A:Creme']);
 assert.deepEqual(M.schedule(ST({},[],{pick:'eff'}),'2026-12-31').map(x=>x[2].id).sort(),steps(ST({},[],{pick:'eff'}),'2026-12-31').map(x=>x[2].id).sort());
 const keys=M.schedule(ST({},[PFL,SON]),'2026-12-31').map(x=>x[0]);assert.equal(new Set(keys).size,keys.length)});
test('Strichcode und Name finden Produkte in den lokalen Daten',async()=>{
 const f=globalThis.fetch;globalThis.fetch=async()=>({ok:true,json:async()=>JSON.parse(readFileSync(new URL('../daten/obf.json',import.meta.url)))});await F.load();globalThis.fetch=f;
 const o=F.byCode('3337875518451');assert.match(o.n,/Effaclar/);assert.ok(F.stoffe(o).includes('Niacinamide'));assert.equal(F.byCode('0072140005467').n,'Nivea Creme');assert.equal(F.byCode('4000000000000'),undefined);
 assert.equal(F.find('cerave feuchtigkeitscr')[0].id,'cerave');assert.equal(F.guess('LA ROCHE-POSAY\nEFFACLAR\nDUO+M')[0].id,'eff');assert.equal(F.find('xqzzy').length,0)});
test('Hyaluronsäure wird erkannt, auch vertippt',()=>{for(const o of['Hyaluronsäure','Hyaloronsäure','hyaluron']){assert.equal(term(o).k,'hya');assert.ok(block(pr('cerave'),A({other:o})).length)}
 assert.ok(pr('toarb').has.includes('hya'));assert.deepEqual(has(parse('Aqua, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid')),['hya'])});
