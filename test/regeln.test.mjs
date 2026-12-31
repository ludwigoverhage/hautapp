// Start: node --test
import test from 'node:test';import assert from 'node:assert/strict';
import {S,C,P} from '../produkte.js';import {rank,base,active,steps,add} from '../regeln.js';
const A=o=>({c:'unrein',area:'gesicht',type:'normal',react:'nein',avoid:[],flags:[],preg:'nein',rx:'nein',...o});
test('unverträgliche Stoffe werden nie empfohlen, auch nicht als Begleitpflege',()=>{
 for(const c in C)for(const type of['trocken','normal','misch','oelig'])for(const react of['ja','nein'])for(const [x] of S)for(const [y] of S){
  const a=A({c,type,react,avoid:[x,y]});for(const p of[...rank(a),base(a)].filter(Boolean))assert.ok(!p.has.includes(x)&&!p.has.includes(y),p.n)}});
test('Schwangerschaft, Rezeptmittel und Körper',()=>{
 for(const c in C){assert.ok(rank(A({c,preg:'ja'})).every(p=>!p.preg));assert.ok(rank(A({c,rx:'ja'})).every(p=>!p.act));assert.ok(rank(A({c,area:'koerper'})).every(p=>p.body))}});
test('Wirkstoff startet langsam und pausiert nach einer Reaktion',()=>{
 const st={pick:'eff',start:'2026-12-31',pause:false,a:A()},n=f=>[...Array(7)].filter((_,i)=>active(st,add(st.start,f+i))).length;
 assert.equal(n(0),3);assert.ok(n(14)<=4);assert.equal(n(28),7);
 st.pause=true;assert.equal(n(28),0);assert.ok(steps(st,st.start).every(s=>s[2].id!=='eff'));
 const m={...st,pick:'avene'};assert.equal(steps(m,st.start).length,0)});
test('jedes Produkt ist vollständig',()=>{for(const p of P){assert.match(p.url,/^https:/);assert.ok(p.has.every(h=>S.some(s=>s[0]===h)));assert.ok(p.freq&&p.why)}});
