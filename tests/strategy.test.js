import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,bot,flight,newGame,products,supplyGap} from '../js/game.js'
import {forecast,income,limits} from '../js/economy.js'
import {interval,quote} from '../js/market.js'
import {maps,surface} from '../js/world.js'

const play=(s,type,args={})=>{
 const result=apply(s,{type,...args})
 assert.ok(result,JSON.stringify({turn:s.turn,type,args}))
 return result
}
function wait(s,n=1){
 for(let t=0;t<2*n&&s.winner===null;t++)play(s,'pass')
}
const cost=(s,id,i=0)=>products(s,s.players[i]).find(a=>a.id===id).price

test('Five standard shots exhaust both supplies, passing is not a cash bonus',()=>{
 const s=newGame(),p=s.players[0]
 assert.deepEqual([p.money,p.powder,...p.ammo,p.stones],[145,46,4,1,0,0,8])
 const balance=income(p)
 // All shots go into the near hillside to avoid affecting the other player.
 for(let i=0;i<5;i++){
  play(s,'shoot',{angle:15,charge:i===4?10:9})
  play(s,'pass')
  if(i===0)assert.equal(p.money,145+balance.money)
 }
 assert.equal(p.powder,0)
 assert.ok(!p.ammo.some(Boolean))
 assert.equal(apply(s,{type:'shoot',angle:15,charge:1}),null)
 play(s,'buy',{id:'powder'})
 play(s,'buy',{id:'ball0'})
 play(s,'shoot',{angle:30,charge:10})
 assert.equal(p.powder,10)
})

test('Tax is an integer percentage, not a tier. A forecast matches actual settlements',()=>{
 for(const rate of [0,17,23,28,39,50]){
  const s=newGame(),p=s.players[0]
  play(s,'tax',{n:rate})
  const predicted=forecast(p)
  wait(s,5)
  for(const k of ['mood','population','money'])assert.equal(p[k],predicted[k])
  assert.equal(income(p).taxes,predicted.taxes)
 }
 const s=newGame()
 for(const n of [-1,51,.1,'35',NaN,null])assert.equal(apply(s,{type:'tax',n}),null)
})

test('High tax erodes the tax base. Relief and a town festival can reverse emigration',()=>{
 const s=newGame(),p=s.players[0]
 play(s,'tax',{n:40})
 const original=income(p).taxes
 wait(s,5)
 assert.ok(p.population<200&&p.mood<60&&income(p).taxes<original)
 const low=p.population
 play(s,'tax',{n:10})
 play(s,'buy',{id:'festival'})
 assert.equal(apply(s,{type:'buy',id:'festival'}),null)
 wait(s,7)
 assert.ok(p.population>low&&p.mood>=70)
})
test('Debt and mass emigration independently end a game with a living king',()=>{
 for(const [n,reason] of [[0,'debt'],[50,'population']]){
  const s=newGame()
  play(s,'tax',{n})
  wait(s,32)
  assert.equal(s.winner,1);assert.equal(s.reason,reason)
  assert.ok(s.players[0].king)
  assert.equal(apply(s,{type:'pass'}),null)
 }
})
test('An insolvent and unarmed castle gets three turns to recover before capitulation',()=>{
 for(const recover of [false,true]){
  const s=newGame(),p=s.players[0]
  p.money=0;p.ammo.fill(0);p.powder=0
  play(s,'tax',{n:11})
  wait(s,limits.siege-1)
  assert.equal(p.siege,3)
  assert.ok(supplyGap(s,p)>0)
  assert.equal(s.winner,null)
  if(recover)play(s,'tax',{n:40})
  wait(s)
  assert.equal(s.reason,recover?null:'siege')
  if(recover)assert.equal(p.siege,0)
 }
})
test('Purchases affect both kingdoms at the next global price change, never mid-period',()=>{
 const quiet=newGame(),busy=newGame()
 for(let i=0;i<interval*2;i++){
  if(i<4)play(busy,'buy',{id:'powder'})
  assert.equal(cost(busy,'powder'),39)
  play(busy,'shoot',{angle:15,charge:19})
  play(quiet,'pass')
 }
 assert.ok(cost(quiet,'powder')<39)
 assert.ok(cost(busy,'powder')>39)
 assert.equal(cost(busy,'powder',0),cost(busy,'powder',1))
 assert.ok(cost(busy,'ball0')>cost(quiet,'ball0'))
 assert.ok(cost(busy,'ball2')<busy.rules.priceBall2)
 assert.equal(quote(busy,'powder').volume,0)
 const previous=cost(busy,'powder')
 wait(busy,3)
 assert.ok(cost(busy,'powder')<previous)
})
test('Construction and weapons affect related markets and prices are bounded',()=>{
 const s=newGame()
 play(s,'buy',{id:'mine'});play(s,'pass')
 play(s,'buy',{id:'mill'});play(s,'pass')
 wait(s,2)
 assert.ok(quote(s,'mine').rate>100)
 assert.ok(quote(s,'flag').rate>100)
 assert.ok(s.players[1].powder>46)
 assert.equal(income(s.players[1]).upkeep,21+Math.floor((s.players[1].population-200)/10))
 wait(s,40)
 for(const q of Object.values(s.market))assert.ok(q.rate>=72&&q.rate<=158)
})
test('Flat volleys are blocked on four high maps. Each side has a viable steep shot',()=>{
 for(const i of [1,3,4,5]){
  const s=newGame({map:i})
  assert.ok(maps[i].peaks.some(([x])=>surface(i,x)<100))
  for(let j=0;j<2;j++){
   s.active=j
   for(let slot=0;slot<4;slot++){
    play(s,'gun',{n:slot})
    if(slot!==1)assert.notEqual(flight(s,25,20,0).hit?.i,1-j)
    let found=false
    for(let angle=45;angle<=(slot===2?57:80)&&!found;angle+=2){
     for(let charge=8;charge<=20;charge++){
      if(flight(s,angle,charge,0).hit?.i===1-j){found=true;break}
     }
    }
    assert.ok(found,maps[i].name+' / '+j+' / '+slot)
   }
  }
 }
})
test('A standard hit is repairable. Non-magazine hits leave the castle standing',()=>{
 const s=newGame(),enemy=s.players[1]
 const r=play(s,'shoot',{angle:43,charge:9})
 assert.equal(r.shot.hit.key,'gun2')
 assert.ok(enemy.gun>0&&enemy.gun<100)
 play(s,'buy',{id:'gun2'})
 assert.equal(enemy.gun,100)
 for(const ball of [0,1,2,3]){
  for(let angle=ball===2?38:28;angle<58;angle+=3){
   const state=newGame()
   if(ball===2)play(state,'gun',{n:1})
   if(ball>1)play(state,'buy',{id:'ball'+ball})
   play(state,'ball',{n:ball})
   const result=play(state,'shoot',{angle,charge:14}),other=state.players[1]
   if(!result.events.some(e=>e.store)){
    const lost=other.startBlocks-other.blocks.length
    assert.ok(lost<=other.startBlocks*.12)
    assert.equal(lost,result.events.reduce((sum,e)=>sum+(e.broken?.length||0),0))
   }
  }
 }
})
test('Identical order books and wallets after playing across a market update',()=>{
 const s=newGame({royal:true,rulers:[1,4]}),copy=structuredClone(s)
 for(let i=0;i<8;i++){
  for(const input of bot(structuredClone(s),0)){
   assert.ok(apply(s,input))
   assert.ok(apply(copy,JSON.parse(JSON.stringify(input))))
  }
 }
 assert.deepEqual(s,copy)
})

test('Market labels show a premium or discount relative to the base price',async()=>{
 const {changeLabel}=await import('../js/budget.js')
 assert.match(changeLabel({rate:114,price:44,delta:14}),/\+14%/)
 assert.match(changeLabel({rate:90,price:22,delta:-10}),/−10%/)
 assert.equal(changeLabel({rate:100,price:39,delta:0}),'')
})

test('Buying a different type into an empty magazine immediately enables fire',()=>{
 const s=newGame(),p=s.players[0]
 p.ammo.fill(0)
 play(s,'buy',{id:'ball2'})
 assert.equal(p.ball,2)
 assert.equal(p.selected,1)
 play(s,'shoot',{angle:40,charge:10})
 assert.equal(p.ammo[2],0)
})
