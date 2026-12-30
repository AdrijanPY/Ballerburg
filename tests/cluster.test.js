import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,apply,flight,products} from '../js/game.js'
import {mirror} from '../js/world.js'

function launch(rules={},angle=43,charge=9){
 const s=newGame({rules:{...rules,ammo2:1}})
 assert.ok(apply(s,{type:'ball',n:2}))
 const shooter=s.players[s.active],other=s.players[1-s.active]
 const plan=flight(s,angle,charge,2)
 const {shot,events}=apply(s,{type:'shoot',angle,charge})
 assert.equal(plan.x,shot.x)
 return {s,shooter,other,shot,events}
}

test('Cluster bursts once, follows three or four distinct paths, charges supplies and passes only once',()=>{
 for(const fragments of [3,4])for(const first of [0,1]){
  const {s,shooter,shot}=launch({fragments,first,wind:0})
  assert.equal(shot.fragments.length,fragments)
  assert.ok(Math.abs(mirror(1-first,shot.x)-362)<2)
  assert.equal(new Set(shot.fragments.map(q=>q.x)).size,fragments)
  let time=0
  for(const part of shot.fragments){
   assert.deepEqual(part.path[0],{x:shot.x,y:shot.y})
   assert.ok(part.ticks>=time&&part.split===null)
   time=part.ticks
  }
  assert.equal(s.turn,1)
  assert.equal(s.active,1-first)
  assert.equal(shooter.ammo[2],0)
  assert.equal(shooter.powder,37)
  assert.equal(s.market.ball2.volume,1)
  assert.equal(s.market.powder.volume,9)
  assert.equal(products(s,shooter).find(a=>a.id==='ball2').price,31)
 }
})
test('The fuse cannot split inside the mountain and old extinguish actions are gone',()=>{
 const {s,shot}=launch({},15,12)
 assert.ok(!shot.split&&!shot.fragments&&shot.crater)
 assert.equal(apply(s,{type:'quench'}),null)
})
test('Each pellet can hit a different target and does less damage than a full cannon hit',()=>{
 const {shot,other}=launch()
 const guns=shot.fragments.map(f=>f.hit?.key).filter(k=>k?.startsWith('gun'))
 assert.ok(new Set(guns).size>=2)
 for(const k of guns.filter(k=>guns.indexOf(k)===guns.lastIndexOf(k))){
  const hp=other.slots[+k[3]].hp
  assert.ok(hp>50&&hp<100)
 }
})
test('Wind, opening distance and scatter affect the individual landing points reproducibly',()=>{
 const landing=r=>launch(r).shot.fragments.map(q=>q.x.toFixed(2))
 assert.deepEqual(landing({}),landing({}))
 for(const r of [{wind:0},{fan:45},{split:50}])assert.notDeepEqual(landing({}),landing(r))
})
