import test from 'node:test'
import assert from 'node:assert/strict'
import {allowed,apply,burn,flight,newGame} from '../js/game.js'
import {maps} from '../js/world.js'

test('The field cannon saves powder without changing the charge or rounding discounts twice',()=>{
 for(const [ruler,paid] of [[-1,17],[3,13]]){
  const s=newGame({royal:ruler===3,rulers:[ruler,0],rules:{powder:paid}})
  const p=s.players[0]
  assert.ok(apply(s,{type:'gun',n:0}))
  assert.equal(burn(p,20),paid)
  if(ruler===3)assert.equal(burn(p,17),11)
  const trial=flight(s,45,20,0)
  const {shot}=apply(s,{type:'shoot',angle:45,charge:20})
  assert.equal(shot.x,trial.x)
  assert.equal(p.powder,0)
  assert.equal(s.market.powder.volume,paid)
 }
})

test('A mortar can clear the highest passes from either side against a 6 m/s headwind',()=>{
 assert.equal(allowed(1,35),38)
 assert.equal(allowed(1,89),85)
 assert.equal(allowed(2,65),57)
 for(let map=0;map<maps.length;map++)for(let side=0;side<2;side++){
  const s=newGame({map,rules:{first:side}})
  assert.ok(apply(s,{type:'gun',n:1}))
  s.wind=side?6:-6
  const shot=flight(s,65,20,0)
  assert.equal(shot.hit?.i,1-side,maps[map].name+' / '+side)
 }
})

test('With the same gun position and load, the mortar has a wider blast and the long gun more reach',()=>{
 const results=[0,1,2].map(type=>{
  const s=newGame({map:2,rules:{slot1:type,wind:0}})
  apply(s,{type:'gun',n:1})
  const {events,shot}=apply(s,{type:'shoot',angle:45,charge:12})
  return {x:shot.x,radius:events.find(e=>e.radius).radius}
 })
 const [field,mortar,long]=results
 assert.ok(field.x<mortar.x&&mortar.x<long.x)
 assert.ok(Math.abs(mortar.radius/field.radius-1.15)<1e-6)
 assert.equal(long.radius,field.radius)
})

test('The long gun adds 12% damage after accounting for impact energy and whole HP rounding',()=>{
 // These two loads reach the same cannon with almost identical energy.
 // Use 120% damage to avoid the minimum damage rule on a direct hit.
 function rate(type,charge){
  const s=newGame({rules:{slot2:type,damage:120}})
  const {shot}=apply(s,{type:'shoot',angle:32,charge})
  assert.equal(shot.hit?.key,'gun0')
  const damage=100-s.players[1].slots[0].hp
  return damage/shot.energy
 }
 assert.ok(Math.abs(rate(2,12)/rate(0,17)-1.12)<.02)
})
