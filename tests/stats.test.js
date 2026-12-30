import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,bot,flight,newGame,sites} from '../js/game.js'
import {accuracy} from '../js/stats.js'

function play(s,type,args={}){
 const result=apply(s,{type,...args})
 assert.ok(result)
 return result
}

test('A cluster counts once, even when several pellets hit different guns',()=>{
 const s=newGame({rules:{ammo2:1}})
 const stats=s.players[0].stats
 assert.equal(accuracy(stats),null)
 play(s,'gun',{n:1})
 play(s,'ball',{n:2})
 flight(s,39,11,2)
 assert.equal(stats.shots,0)
 const {shot}=play(s,'shoot',{angle:39,charge:11})
 const losses=shot.losses[1]
 assert.equal(losses.hits,4)
 assert.deepEqual(losses.guns.map(g=>[g.slot,g.hp,g.loss]),[[3,76,24],[4,52,48]])
 assert.deepEqual([stats.shots,stats.hits,stats.guns,stats.powder,accuracy(stats)],[1,1,0,11,100])
 play(s,'pass')
 play(s,'shoot',{angle:38,charge:6})
 assert.deepEqual([stats.shots,stats.hits,accuracy(stats)],[2,1,50])
})

test('A replacement or repair cannot erase the damage from a previous shot',()=>{
 const s=newGame({rules:{ammo3:1}})
 const [p,q]=s.players
 play(s,'ball',{n:3})
 const {shot}=play(s,'shoot',{angle:34,charge:12})
 assert.deepEqual(shot.losses[1].guns,[{slot:3,hp:0,loss:100}])
 assert.equal(p.stats.stones,5)
 play(s,'gun',{n:2})
 play(s,'buy',{id:'gun0'})
 const {x,y}=sites(s,q)[0]
 play(s,'place',{x,y})
 assert.deepEqual([p.stats.guns,p.stats.stones,q.stats.placed,q.stats.purchases],[1,5,1,80])
 assert.equal(shot.losses[1].guns[0].hp,0)
})

test('Magazine losses exclude powder spent by the shooter and output of the next turn',()=>{
 const s=newGame({rules:{ammo3:1,mill:1}})
 play(s,'pass')
 play(s,'pass')
 play(s,'ball',{n:3})
 const {shot}=play(s,'shoot',{angle:47,charge:15})
 assert.equal(shot.losses[0].powder,0)
 assert.equal(shot.losses[1].powder,46)
 assert.equal(s.players[1].powder,9)
 assert.equal(s.players[0].stats.stores,1)
})

test('Only successful purchases count and both ledgers reconcile through a market change',()=>{
 const s=newGame({royal:true,rulers:[1,3],rules:{interval:1,mine:1}})
 assert.equal(apply(s,{type:'buy',id:'flag'}),null)
 assert.equal(s.players[0].stats.purchases,0)
 play(s,'buy',{id:'ball2'})
 assert.equal(s.players[0].stats.purchases,25)
 for(let i=0;i<20&&s.winner===null;i++){
  const copy=structuredClone(s)
  const moves=bot(s)
  assert.deepEqual(s,copy)
  for(const move of moves)assert.ok(apply(s,move))
  for(const p of s.players){
   const a=p.stats
   assert.equal(p.money,s.rules.money+a.revenue-a.upkeep-a.purchases)
   assert.equal(a.population.at(-1),p.population)
  }
 }
})

test('A winning shot is included without a phantom settlement. A new match resets both ledgers',()=>{
 const s=newGame({rules:{wind:0}})
 for(let i=0;i<4;i++){
  play(s,'shoot',{angle:35,charge:11})
  if(i<3)play(s,'pass')
 }
 assert.equal(s.reason,'king')
 const a=s.players[0].stats
 assert.deepEqual([a.hits,a.shots,a.guns,a.stones,a.powder],[4,4,1,10,44])
 assert.deepEqual(a.population,[200,202,204,206])
 assert.deepEqual(s.players[1].stats.population,[200,202,204])
 assert.equal(apply(s,{type:'pass'}),null)
 for(const p of newGame().players)assert.equal(p.stats.shots,0)
})

test('Economic defeat includes the last settlement and works without shots',()=>{
 const s=newGame({rules:{money:0,tax:0,credit:18}})
 play(s,'pass');play(s,'pass')
 const a=s.players[0].stats
 assert.equal(s.reason,'debt')
 assert.equal(accuracy(a),null)
 assert.equal(a.upkeep,18)
 assert.deepEqual(a.population,[200,s.players[0].population])
})
