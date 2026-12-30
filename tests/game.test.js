import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,bot,flight,center,products,newGame,income,sites,burn,buildLimit,cap,integrity} from '../js/game.js'
import {maps} from '../js/world.js'

function action(s,type,a={}){
 const result=apply(s,{type,...a})
 assert.ok(result,type+' rejected')
 return result
}
test('An unloaded or destroyed cannon cannot shoot, and invalid actions do not change a turn',()=>{
 const s=newGame({rules:{money:100}}),p=s.players[0]
 for(const a of [{type:'shoot',angle:-1,charge:8},{type:'shoot',angle:60,charge:9},{type:'buy',id:'__proto__'},{type:'place',x:20,y:90},{type:'gun',n:4},{type:'tax',n:-1}])assert.equal(apply(s,a),null)
 p.gun=0;p.slots[p.slot].hp=0
 const fire={type:'shoot',angle:45,charge:9}
 assert.equal(apply(s,fire),null)
 assert.equal(apply(s,{type:'buy',id:'gun2'}),null)
 action(s,'buy',{id:'gun0'})
 assert.equal(p.gun,100)
 p.powder=3
 assert.equal(apply(s,fire),null)
 p.powder=100;p.ammo[0]=0
 assert.equal(apply(s,fire),null)
 assert.equal(s.turn,0)
})
test('Projectile integrates altitude, drag, wind, mass and charge, checking mountain collision',()=>{
 const s=newGame()
 const first=flight(s,45,9,0)
 assert.equal(first.hit.key,'gun2')
 const short=flight(s,20,5,0)
 assert.ok(short.x<500&&!short.hit)
 assert.ok(flight(s,45,10,0).x>first.x)
 assert.notEqual(flight(s,45,9,3).x,first.x)
 s.wind=-10
 assert.ok(flight(s,45,9,0).x<first.x)
})
test('Flag and powder are separate targets and can be replenished',()=>{
 for(const [angle,charge,slot,ball,target] of [[40,20,0,0,'flag'],[50,15,2,3,'powder']]){
  const s=newGame(),enemy=s.players[1]
  action(s,'gun',{n:slot})
  if(!s.players[0].ammo[ball])action(s,'buy',{id:'ball'+ball})
  action(s,'ball',{n:ball})
  const result=action(s,'shoot',{angle,charge})
  assert.equal(result.shot.hit.key,target)
  assert.ok(!enemy[target])
  assert.ok(enemy.ammo[0])
  if(target==='powder'){
   assert.ok(result.events.some(e=>e.msg?.includes('Pulver')))
   assert.ok(tilesLost(enemy))
  }
  action(s,'buy',{id:target})
  assert.ok(enemy[target])
 }
 function tilesLost(p){return p.blocks.length<p.startBlocks}
})
test('A breached magazine explodes, missing stones can be restored and a direct king hit wins',()=>{
 for(const key of ['ammo','king']){
  const s=newGame(),enemy=s.players[1]
  enemy.blocks=enemy.blocks.filter(b=>b.x>200)
  enemy.slots.forEach(a=>a.hp=0)
  const [x,y]=center(enemy,key)
  let shot
  for(let a=12;a<=57&&!shot;a++)for(let c=7;c<=20;c++){
   const trial=flight(s,a,c,0)
   if(trial.hit?.key===key){shot={angle:a,charge:c};break}
  }
  assert.ok(shot,key+' '+x+' '+y)
  action(s,'shoot',shot)
  if(key==='king'){
   assert.equal(s.winner,0);assert.equal(apply(s,{type:'pass'}),null)
  }else{
   assert.ok(!enemy.ammo.some(Boolean))
   const b=sites(s,enemy)[0],before=enemy.stones
   action(s,'place',b)
   assert.equal(enemy.stones,before-1)
   assert.equal(apply(s,{type:'place',...b}),null)
  }
 }
})
test('Tax, upgrades, royal modifiers and building limits',()=>{
 const s=newGame({royal:true,rulers:[0,1]}),p=s.players[0],q=s.players[1]
 assert.equal(buildLimit(p),12)
 assert.ok(products(s,p)[0].price>products(s,q)[0].price)
 const a=income(p)
 action(s,'buy',{id:'mine'});action(s,'tax',{n:40})
 assert.ok(income(p).money>a.money)
 assert.ok(income(p).mood<p.mood)
 action(s,'pass');action(s,'pass')
 assert.ok(p.mood<75)
 assert.equal(s.round,2)
 assert.equal(burn({ruler:3},12),9);assert.equal(cap({ruler:3}),75)
 assert.equal(integrity(q),100)
})
test('Both clients resolve the same actions on every map',()=>{
 for(let map=0;map<maps.length;map++){
  const a=newGame({map}),b=newGame({map})
  for(const s of [a,b])action(s,'shoot',{angle:45,charge:9})
  for(const input of bot(structuredClone(a),0)){
   assert.ok(apply(a,input))
   assert.ok(apply(b,JSON.parse(JSON.stringify(input))))
  }
  assert.deepEqual(a,b)
  assert.equal(a.round,2)
 }
})
