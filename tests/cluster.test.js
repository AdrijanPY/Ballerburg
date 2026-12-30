import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,apply,flight,products,supplyGap,bot,problem} from '../js/game.js'
import {mirror} from '../js/world.js'

function launch(rules={},angle=39,charge=11){
 const s=newGame({rules:{...rules,ammo2:1}})
 assert.ok(apply(s,{type:'gun',n:1}))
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
  assert.equal(shooter.powder,35)
  assert.equal(s.market.ball2.volume,1)
  assert.equal(s.market.powder.volume,11)
  assert.equal(products(s,shooter).find(a=>a.id==='ball2').price,31)
 }
})
test('The fuse cannot split inside the mountain and old extinguish actions are gone',()=>{
 const {s,shot}=launch({},38,6)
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

test('Only a mortar can load or fire clusters, including after a weapon change',()=>{
 for(const slot of [0,2,3]){
  const s=newGame({rules:{ammo2:2}}),p=s.players[0]
  apply(s,{type:'gun',n:1})
  assert.ok(apply(s,{type:'ball',n:2}))
  apply(s,{type:'gun',n:slot})
  assert.equal(p.ball,0)
  assert.equal(apply(s,{type:'ball',n:2}),null)
  assert.equal(flight(s,45,12,2),null)
  p.ball=2
  const copy=structuredClone(s)
  assert.match(problem(p),/Mörser/)
  assert.equal(apply(s,{type:'shoot',angle:45,charge:12}),null)
  assert.deepEqual(s,copy)
 }
})

test('Cluster-only supply needs a mortar or an affordable alternative round',()=>{
 const rules={slot1:3,ammo0:0,ammo1:0,ammo2:1,money:0,priceBall2:1}
 const s=newGame({rules}),p=s.players[0]
 assert.equal(supplyGap(s,p),24)
 assert.equal(p.siege,1)
 assert.equal(bot(s).at(-1).type,'pass')
 p.money=24
 assert.equal(supplyGap(s,p),0)
 for(const move of bot(s))assert.ok(apply(s,move))
 assert.equal(p.last.ball,1)
 assert.equal(p.ammo[2],1)
 const cheap=newGame({rules:{...rules,priceGun1:20,money:20}}),q=cheap.players[0]
 assert.equal(supplyGap(cheap,q),0)
 for(const move of bot(cheap))assert.ok(apply(cheap,move))
 assert.equal(q.selected,1)
 assert.equal(q.last.ball,2)
})

test('A stocked mortar is selected when the last standard round is spent',()=>{
 const s=newGame({rules:{ammo0:1,ammo1:0,ammo2:2}}),p=s.players[0]
 apply(s,{type:'shoot',angle:15,charge:9})
 apply(s,{type:'pass'})
 assert.equal(p.selected,1)
 assert.equal(p.ball,2)
 assert.equal(p.angle,38)
})
