import test from 'node:test';
import assert from 'node:assert/strict';
import {motion,collision,fall,spring,friction,circuit,lens,photo,spectrum,relativity} from '../dist/physics.js';
import {lessons,units} from '../dist/content.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
test('curriculum: all 18 unique standards, complete learning content and valid questions',()=>{assert.equal(lessons.length,18);assert.equal(new Set(lessons.map(l=>l.code)).size,18);for(const u of units)assert.equal(lessons.filter(l=>l.unit===u.id).length,6);for(const l of lessons){assert.equal(l.blocks.length,3);assert.equal(l.steps.length,3);assert.equal(l.quiz.length,2);for(const q of l.quiz)assert.ok(q.answer>=0&&q.answer<q.options.length);assert.ok(l.model&&l.formula&&l.mis);}});
test('Newton motion example and negative force direction change',()=>{assert.deepEqual(motion(4,2,0,3),{a:2,v:6,x:9});assert.equal(motion(-4,2,2,2).v,-2);});
test('elastic and sticking collision conserve momentum across parameter space',()=>{for(let m1=1;m1<=5;m1++)for(let m2=1;m2<=5;m2++)for(const u1 of [1,3,5])for(const u2 of [-3,-1,0])for(const kind of ['elastic','stick']){const r=collision(m1,m2,u1,u2,kind);near(m1*r.v1+m2*r.v2,r.p);if(kind==='elastic')near(r.after,r.before);else{near(r.v1,r.v2);assert.ok(r.after<=r.before+1e-9);}}});
test('free fall and springs conserve mechanical energy',()=>{for(const t of [0,.2,.5,1,3,10]){const r=fall(2,5,t);near(r.U+r.K,r.total);assert.ok(r.y>=0);const s=spring(2,40,.5,t);near(s.U+s.K,s.total);}});
test('friction energy budget and stopping distance',()=>{const r=friction(2,.25,5,10);near(r.v,0);near(r.heat,25);near(r.K+r.heat,r.total);assert.ok(friction(2,.5,5,10).x<r.x);});
test('series/parallel Ohm and power consistency',()=>{const s=circuit(12,6,6,'series'),p=circuit(12,6,6,'parallel');near(s.I,1);near(s.P,12);near(p.I,4);near(p.P,48);for(const r of [s,p]){near(r.P,r.P1+r.P2);near(r.V1,r.I1*6);}});
test('lens real/virtual/focal cases',()=>{near(lens(12,24).v,24);near(lens(12,24).m,-1);assert.ok(lens(12,6).v<0);assert.equal(lens(12,12).v,Infinity);});
test('photoelectric threshold and hydrogen spectral lines',()=>{assert.equal(photo(800).emits,false);assert.equal(photo(400).emits,true);near(photo(400).K,.9);assert.ok(Math.abs(spectrum(3,2).lambda-656)<1);assert.ok(spectrum(3,1).lambda<380);});
test('relativity rest and 0.8c clocks/length',()=>{near(relativity(0).ratio,1);near(relativity(.8).ratio,.6);near(10*relativity(.8).ratio,6);assert.ok(relativity(.95).ratio>0);});

import {params, configs, missions} from '../dist/simulations.js'
import {period,models} from '../dist/scenes.js'
import {bank,correct} from '../dist/questions.js'
import {series,graphs} from '../dist/graphs.js'
test('every question has a valid key; retry, multiple and numerical grading',()=>{
 const list=lessons.flatMap(bank)
 assert.ok(list.length>=96)
 assert.equal(new Set(list.map(q=>q.question)).size,list.length)
 for(const q of list){
  assert.ok(q.question&&q.explain)
  assert.ok(correct(q,q.answer))
  assert.ok(!correct(q,null))
  if(q.unit){
   assert.ok(correct(q,String(q.answer)))
   assert.ok(!correct(q,q.answer+.05))
  }else{
   for(const i of [q.answer].flat())assert.ok(q.options[i])
   if(Array.isArray(q.answer)){
    assert.ok(!correct(q,q.answer.slice(1)))
    assert.ok(correct(q,q.answer.slice().reverse()))
   }else assert.ok(!correct(q,(q.answer+1)%q.options.length))
  }
 }
})
test('each lab renders all controls at both ends and every select value without invalid coordinates',()=>{
 for(const {id} of lessons){
  const def=params(id)
  const options=configs[id].flatMap(c=>(c.options?c.options.map(([v])=>v):[c.min,c.max]).map(v=>({...def,[c.key]:v})))
  for(const p of [def,...options]){
   assert.deepEqual(params(id,new URLSearchParams(p)),p)
   const d=period(id,p)
   for(const t of [0,d*.5,d]){
    const r=models[id](p,t)
    assert.ok(r.reason&&Object.keys(r.values).length>=2)
    assert.doesNotMatch(JSON.stringify(r),/undefined|NaN|Infinity|(?:width|height|rx|ry)="-/,id)
   }
   if(graphs[id]){
    const {rows,value,current}=series(id,p,configs[id])
    assert.ok(rows.length>1&&rows.every(([x,y])=>isFinite(x)&&isFinite(y)))
    near(rows.find(([x])=>x===current)[1],value)
   }
  }
 }
})
test('18 missions can be solved, but none are complete initially',()=>{
 const cases={balance:{ml:4,mr:2,rl:1,rr:2},motion:{F:-4,v0:4},momentum:{kind:'stick',m1:1,u2:-3},energy:{mode:'spring',A:1},thermal:{m:4},engine:{Q:300,eta:40},charge:{V:-4,sign:'negative'},circuit:{mode:'parallel'},capacitor:{mode:'discharge'},magnetism:{type:'dia'},motor:{mode:'motor',I:-1},induction:{},interference:{lambda:500},lens:{u:6},duality:{intensity:10,lambda:700},spectrum:{high:4},semiconductor:{V:-1},relativity:{beta:.6}}
 for(const {id} of lessons){
  const p=params(id,new URLSearchParams(cases[id])),t=({induction:3,capacitor:1,relativity:10})[id]||0
  assert.ok(!missions[id][2](params(id),0))
  assert.ok(missions[id][2](p,t),id)
 }
})
test('shared conditions reject out of range and arbitrary text',()=>{
 assert.deepEqual(params('circuit',new URLSearchParams('mode=invalid&V=300&R1=4.5')),params('circuit'))
})

