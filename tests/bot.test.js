import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,bot,burn,income,newGame,products} from '../js/game.js'

function play(s,move){
 const result=apply(s,move)
 assert.ok(result,JSON.stringify(move))
 return result
}
const pass=s=>play(s,{type:'pass'})

test('The CPU pays quoted prices and real upkeep, powder and ammunition on every turn',()=>{
 const s=newGame({rules:{burn:135,interval:1,ammo0:1,ammo1:0,powder:8,maxCharge:15}})
 let bought=0
 for(let n=0;n<7;n++){
  const p=s.players[1],next=income(p)
  pass(s)
  if(n)assert.deepEqual([p.money,p.population,p.mood],[next.cash,next.population,next.mood])
  const snapshot=structuredClone(s),actions=bot(s)
  assert.deepEqual(s,snapshot)
  assert.deepEqual(bot(s),actions)
  for(const move of actions){
   const {money,powder,ball}=p
   const count=p.ammo[ball]
   const price=products(s,p).find(q=>q.id===move.id)?.price
   play(s,move)
   if(move.type==='buy'){
    assert.equal(p.money,money-price)
    assert.ok(p.money>=0)
    bought++
   }
   if(move.type==='shoot'){
    assert.equal(p.powder,powder-burn(p,move.charge))
    assert.equal(p.ammo[ball],count-1)
    assert.ok(p.powder>=0&&p.ammo[ball]>=0&&move.charge<=15)
   }
  }
  if(s.winner!==null)break
 }
 assert.ok(bought>=2)
 assert.ok(s.market.powder.rate!==100)
})

test('A penniless CPU on either side can lose to a blockade',()=>{
 for(const first of [0,1]){
  const s=newGame({rules:{first,money:0,maxTax:0,powder:0,upkeep:0,siege:3}})
  while(s.winner===null&&s.turn<8){
   const moves=bot(s,2)
   assert.equal(moves.at(-1).type,'pass')
   for(const move of moves)play(s,move)
   if(s.winner===null)pass(s)
  }
  assert.equal(s.reason,'siege')
  assert.equal(s.winner,1-first)
  assert.deepEqual(bot(s),[])
 }
})

test('Market prices change CPU purchases with the same purse and ammo shortage',()=>{
 for(const [rate,expected] of [[72,'ball0'],[158,'ball1']]){
  const s=newGame({rules:{money:60,ammo0:0,ammo1:0,priceBall0:60,priceBall1:17,priceBall2:60,priceBall3:60}})
  s.market.ball0.rate=rate
  const moves=bot(s)
  assert.equal(moves.find(a=>a.type==='buy').id,expected)
  for(const move of moves)play(s,move)
 }
})

test('No enemy data or hidden wind is used for aiming, but visible impacts change the correction',()=>{
 const s=newGame({rules:{first:1,flag:0,money:0,slot0:3,slot1:3,slot3:3,ammo1:0}})
 const p=s.players[1]
 p.last={x:555,y:156,angle:40,charge:11,wind:null,slot:2,ball:0}
 s.wind=-9
 const short=bot(s)
 s.wind=9
 s.players[0].blocks=[]
 s.players[0].slots.forEach(g=>g.hp=0)
 s.players[0].money=5000
 assert.deepEqual(bot(s),short)
 p.last.x=-2;p.last.y=287
 const long=bot(s)
 assert.ok(short.at(-1).angle>long.at(-1).angle)
 assert.ok(short.at(-1).charge>=long.at(-1).charge)
})

test('Seeded openings leave room for misses on all skill levels',()=>{
 const hits=[]
 for(let level=0;level<3;level++){
  let count=0
  for(let map=0;map<6;map++)for(let i=1;i<=10;i++){
   const s=newGame({map,seed:i*99197^map*3523})
   pass(s)
   for(const move of bot(s,level)){
    const {shot}=play(s,move)
    if(shot?.hit?.i===0)count++
   }
  }
  hits.push(count)
 }
 assert.ok(hits[0]>5&&hits[0]<32,hits.join(','))
 assert.ok(hits[1]>12&&hits[1]<43,hits.join(','))
 assert.ok(hits[2]>hits[1]&&hits[2]<57,hits.join(','))
})
