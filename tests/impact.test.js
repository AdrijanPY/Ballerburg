import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,cap,flight,newGame} from '../js/game.js'
import {terrainFor,solid,excavate,HOLE} from '../js/terrain.js'
import {W} from '../js/world.js'

function fire(s,ball,angle,charge){
 const p=s.players[s.active]
 if(!p.ammo[ball])assert.ok(apply(s,{type:'buy',id:'ball'+ball}))
 assert.ok(apply(s,{type:'ball',n:ball}))
 const result=apply(s,{type:'shoot',angle,charge})
 assert.ok(result)
 return result
}

test('Any two full-sized direct hits, including mixed ammunition, destroy the same gun unless repaired',()=>{
 for(const royal of [false,true])for(const first of [0,1])for(const second of [0,1]){
  const s=newGame({royal,rulers:[2,3]}),defender=s.players[1],gun=defender.slots[2]
  const one=fire(s,first,34,[10,11][first])
  assert.equal(one.shot.hit.key,'gun2')
  assert.ok(gun.hp>0&&gun.hp<=cap(defender)/2)
  apply(s,{type:'pass'})
  const two=fire(s,second,40,[9,10][second])
  assert.equal(two.shot.hit.key,'gun2')
  assert.equal(gun.hp,0)
  assert.notEqual(defender.slot,2)
  assert.ok(two.events.some(e=>e.msg==='Geschütz 3 zerstört!'))
 }
})
test('One Brecher destroys a fresh gun. It can be replaced in the same slot',()=>{
 const s=newGame(),enemy=s.players[1]
 const result=fire(s,3,34,12)
 assert.equal(result.shot.hit.key,'gun2')
 assert.equal(enemy.slots[2].hp,0)
 assert.ok(enemy.slots.every((slot,i)=>i===2||slot.hp===100))
 apply(s,{type:'gun',n:2})
 assert.ok(apply(s,{type:'buy',id:'gun0'}))
 assert.deepEqual(enemy.slots[2],{hp:100,type:0})
})
test('Wall hits open broad gaps while a breaker penetrates five layers',()=>{
 for(const [ball,angle,charge,lost] of [[0,39,11,5],[1,42,12,7],[3,33,15,5]]){
  const s=newGame(),enemy=s.players[1],ground=s.terrain
  const {shot}=fire(s,ball,angle,charge)
  assert.equal(shot.hit.key,'wall')
  assert.equal(enemy.startBlocks-enemy.blocks.length,lost)
  assert.equal(shot.through.length,ball===3?4:0)
  assert.equal(s.terrain,ground)
 }
})
test('Both sides can excavate all five mountain maps. Trial shots leave the ground intact',()=>{
 for(const map of [0,1,3,4,5])for(const active of [0,1]){
  const s=newGame({map}),intact=s.terrain
  s.active=active
  const trial=flight(s,15,12,0)
  assert.ok(!intact.includes(HOLE))
  const {shot}=fire(s,0,15,12)
  assert.ok(shot.crater&&solid(intact,trial.x,trial.y))
  assert.ok(!solid(s.terrain,trial.x,trial.y))
  const repeat=flight({...s,active,turn:0},15,12,0)
  assert.ok(Math.abs(repeat.x-trial.x)>10)
  assert.ok(!newGame({map}).terrain.includes(HOLE))
 }
})
test('A shot that hits the summit can open a firing line all the way to the enemy',()=>{
 const s=newGame()
 const {shot}=fire(s,0,28,14)
 assert.ok(shot.crater&&!shot.hit)
 const sameWind=flight({...s,active:0,turn:0},28,14,0)
 assert.equal(sameWind.hit?.i,1)
})
test('All ammunition cuts rock faster than a wall. Explosives spread and the Brecher drills deeper',()=>{
 const cut=[]
 for(let ball=0;ball<4;ball++){
  const s=newGame()
  if(ball===2)apply(s,{type:'gun',n:1})
  const [angle,charge]=ball===2?[38,6]:[15,12]
  const {shot}=fire(s,ball,angle,charge)
  const another=flight({...s,active:0,turn:0},angle,charge,ball)
  const depth=another.x-shot.x
  const area=s.terrain.filter(a=>a===HOLE).length
  assert.ok(depth>8&&area>8*6)
  cut.push({area,depth})
 }
 assert.ok(cut[1].area>cut[0].area*2)
 assert.ok(cut[3].depth>40&&cut[3].depth>cut[1].depth)
})
test('Detached rock collapses, while foundations and open water are preserved',()=>{
 const start=terrainFor(0)
 const shot={x:460,y:188,direction:{x:1,y:0}}
 const cut=excavate(start,shot,16,90)
 assert.ok(solid(start,497,150)&&!solid(cut,497,150))
 assert.ok(solid(cut,497,225))
 assert.equal(excavate(cut,{...shot,x:260,y:320},25,40),cut)
 const fjord=newGame({map:2}),water=fjord.terrain
 const {shot:splash}=fire(fjord,0,15,4)
 assert.ok(splash.y>=386)
 assert.equal(fjord.terrain,water)
 assert.ok(!solid(water,W/2,390))
})
test('Replaying shots and purchases produces identical craters and game state',()=>{
 const host=newGame({map:5,seed:24}),guest=structuredClone(host)
 for(const move of [{type:'buy',id:'ball3'},{type:'ball',n:3},{type:'shoot',angle:22,charge:14},
   {type:'ball',n:1},{type:'shoot',angle:19,charge:12},{type:'shoot',angle:22,charge:14}]){
  assert.ok(apply(host,move))
  assert.ok(apply(guest,JSON.parse(JSON.stringify(move))))
  assert.deepEqual(host,guest)
 }
 assert.ok(host.terrain.includes(HOLE))
})

test('A cannon hit tears through its mounting, respecting the wall toggle',()=>{
 for(const walls of [100,0]){
  const s=newGame({rules:{walls}}),q=s.players[1]
  const {shot,events}=fire(s,0,43,9)
  assert.equal(shot.hit.key,'gun2')
  const lost=q.startBlocks-q.blocks.length
  if(walls)assert.ok(lost>=3&&events.some(e=>e.broken))
  else assert.equal(lost,0)
  assert.ok(q.king)
 }
})

test('Both sides can open a path to the king on every map without a first-shot kill',()=>{
 // Calibrated long gun volleys. Each pair contains [angle, charge] for
 // the left and right side. No wind or repairs so we isolate wall depth.
 const volleys=[
  [[35,11],[35,11]], [[52,12],[50,11]], [[33,10],[49,12]],
  [[49,13],[49,13]], [[51,9],[51,9]], [[51,12],[51,11]]
 ]
 for(const [map,sides] of volleys.entries())for(const [first,[angle,charge]] of sides.entries()){
  const s=newGame({map,rules:{first,wind:0,powder:100,ammo0:8}})
  for(let i=1;i<=8;i++){
   const {shot}=fire(s,0,angle,charge)
   if(i===1)assert.equal(s.winner,null)
   if(s.winner!==null){
    assert.equal(shot.hit.key,'king')
    break
   }
   assert.ok(apply(s,{type:'pass'}))
  }
  assert.equal(s.winner,first,'map '+map+', side '+first)
  assert.equal(s.reason,'king')
 }
})
