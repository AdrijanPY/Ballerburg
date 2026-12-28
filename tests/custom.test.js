import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,bot,buildLimit,burn,flight,newGame,products,supplyGap} from '../js/game.js'
import {defaults,fields,normalize,presets,presetName,validRules} from '../js/rules.js'
import {income,forecast} from '../js/economy.js'
import {supplyWarning} from '../js/budget.js'

const play=(s,type,data={})=>{
 const out=apply(s,{type,...data})
 assert.ok(out,type)
 return out
}
const wall=p=>p.blocks.reduce((a,b)=>a+b.hp,0)
const cost=(s,id)=>products(s,s.players[s.active]).find(item=>item.id===id).price

test('All presets validate and use the same flight timing and initial trajectory',()=>{
 assert.equal(new Set(fields.map(f=>f[0])).size,fields.length)
 const standard=newGame()
 assert.equal(standard.players[0].money,225)
 for(const [name,overrides] of presets){
  const s=newGame({rules:overrides})
  assert.equal(presetName(s.rules),name)
  assert.ok(validRules(s.rules))
  assert.deepEqual(flight(s,15,12,0).path,flight(standard,15,12,0).path)
 }
})
test('Guest rejects out-of-bounds, unknown, malformed and inconsistent lobby rules',()=>{
 const rules=JSON.parse(JSON.stringify(defaults))
 assert.ok(validRules(rules))
 for(const invalid of [null,[],{},...[
  {money:10000},{money:'100'},{tax:2.5},{population:400},{slot0:-1},{slot1:4},{tempo:120},{maxTax:10},{minPop:200}
 ].map(p=>({...rules,...p}))])assert.equal(validRules(invalid),false)
 const adjusted=normalize({population:500,tax:45,maxTax:30})
 assert.equal(adjusted.capacity,500)
 assert.equal(adjusted.tax,30)
 assert.equal(normalize({population:20}).minPop,19)
})
test('Starting loadout, stores, starting side and king modifiers work together',()=>{
 const rules={money:387,population:450,powder:132,stones:38,ammo0:0,ammo1:0,ammo2:5,ammo3:3,flag:0,
  slot0:1,slot1:3,slot2:3,slot3:3,first:1,maxCharge:13,burn:150,build:5}
 const s=newGame({rules,royal:true,rulers:[2,3]})
 const [p,q]=s.players
 assert.equal(s.active,1)
 assert.equal(q.money,387)
 assert.equal(q.population,450)
 assert.deepEqual(p.ammo,[8,0,0,0])
 assert.deepEqual(q.ammo,[0,0,5,3])
 assert.equal(q.ball,2)
 assert.equal(q.slot,0)
 assert.equal(q.gun,75)
 assert.equal(q.selected,1)
 assert.equal(q.slots[1].hp,0)
 assert.equal(q.flag,false)
 assert.equal(burn(q,10),12)
 assert.equal(buildLimit(p),5)
 assert.equal(apply(s,{type:'shoot',angle:45,charge:14}),null)
 play(s,'shoot',{angle:45,charge:10})
 assert.equal(q.powder,120)
 play(s,'pass')
 assert.equal(s.active,1)
 assert.equal(s.round,2)
 assert.equal(q.population,450)
})
test('Custom income and forecast agree. Prices, repair, tax cap and market cadence follow the host',()=>{
 const s=newGame({rules:{mine:2,mill:1,quarry:1,mineYield:21,mineCost:2,upkeep:10,priceGun2:250,
  repair:40,pricePowder:33,priceBall1:50,priceMine:100,stepMine:10,maxTax:30,interval:1}})
 const p=s.players[0]
 assert.equal(income(p).money,40+42-10-4-3-3)
 assert.equal(cost(s,'mine'),120)
 assert.equal(cost(s,'powder'),33)
 assert.equal(cost(s,'ball1'),50)
 p.gun=p.slots[2].hp=50
 assert.equal(cost(s,'gun2'),50)
 assert.equal(apply(s,{type:'tax',n:31}),null)
 const f=forecast(p,20,1)
 play(s,'pass');play(s,'pass')
 assert.equal(p.money,f.money)
 assert.equal(p.powder,51)
 assert.equal(p.stones,10)
 assert.ok(cost(s,'ball1')<50)
})
test('Damage, crater and wall settings have separate effects',()=>{
 function hit(rules){
  const s=newGame({rules})
  const {shot}=play(s,'shoot',{angle:32,charge:11})
  assert.equal(shot.hit.key,'wall')
  return s.players[1].startBlocks-wall(s.players[1])
 }
 assert.equal(hit({walls:0}),0)
 assert.ok(hit({damage:125})>hit({}))
 assert.ok(hit({power0:150})>hit({}))
 const s=newGame({rules:{terrain:0,wind:0}})
 const intact=s.terrain
 play(s,'shoot',{angle:15,charge:12})
 assert.equal(s.terrain,intact)
 play(s,'pass')
 assert.equal(s.wind,0)
})
function light(rules={}){
 const s=newGame({rules:{ammo2:2,...rules}})
 play(s,'ball',{n:2})
 const {shot}=play(s,'shoot',{angle:33,charge:10})
 assert.equal(shot.hit.key,'wall')
 return s
}
test('A fire moves downwind after the defender acts, damages masonry and morale and expires',()=>{
 const s=light(),p=s.players[1]
 const before=wall(p),x=p.fires[0].x
 assert.equal(p.fires[0].ttl,3)
 play(s,'pass')
 assert.equal(p.fires[0].ttl,2)
 assert.ok(p.fires[0].x>x)
 assert.ok(wall(p)<before)
 assert.equal(p.mood,73)
 for(let i=0;i<4;i++)play(s,'pass')
 assert.equal(p.fires.length,0)
 const after=wall(p)
 play(s,'pass');play(s,'pass')
 assert.equal(wall(p),after)
})
test('Quenching costs bricks but no turn and stops all further burning at that spot',()=>{
 const s=light({quench:3}),p=s.players[1],hp=wall(p)
 play(s,'quench')
 assert.equal(s.active,1)
 assert.equal(p.stones,5)
 assert.equal(apply(s,{type:'quench'}),null)
 play(s,'pass')
 assert.equal(wall(p),hp)
 assert.equal(p.mood,75)
 assert.equal(light({fireTurns:0}).players[1].fires.length,0)
 assert.equal(apply(light({stones:1}),{type:'quench'}),null)
})
test('Persistent warning, final chance, recovery, opt-out and voluntary passes',()=>{
 const rules={money:0,ammo0:0,ammo1:0,tax:0,upkeep:0,volatility:0}
 const s=newGame({rules}),p=s.players[0]
 assert.equal(supplyGap(s,p),18)
 assert.match(supplyWarning(s,p),/3 eigene Züge/)
 for(let i=0;i<4;i++)play(s,'pass')
 assert.match(supplyWarning(s,p),/Letzte Chance/)
 play(s,'tax',{n:25})
 play(s,'pass');play(s,'pass')
 assert.equal(p.siege,0)
 assert.equal(supplyWarning(s,p),'')
 assert.equal(s.winner,null)
 play(s,'pass')
 assert.equal(s.reason,'siege')
 for(const game of [newGame(),newGame({rules:{...rules,economic:0}})]){
  for(let i=0;i<12;i++)play(game,'pass')
  assert.equal(game.winner,null)
  assert.equal(game.players[0].siege,0)
 }
})
test('Host and guest replay custom ammunition, purchases, fires and CPU decisions identically',()=>{
 const config={rules:normalize({money:337,quench:1,ammo2:3,interval:1,population:398,depth:7})}
 const a=newGame(config),b=newGame(JSON.parse(JSON.stringify(config)))
 const act=input=>{
  assert.ok(apply(a,input))
  assert.ok(apply(b,JSON.parse(JSON.stringify(input))))
  assert.deepEqual(a,b)
 }
 act({type:'ball',n:2})
 act({type:'shoot',charge:10,angle:33})
 act({type:'quench'})
 for(let n=0;n<5&&a.winner===null;n++)for(const move of bot(structuredClone(a),0))act(move)
})
test('Shortfall includes unpaid debt only when supplies have to be purchased',()=>{
 const s=newGame(),p=s.players[0]
 p.money=-7
 assert.equal(supplyGap(s,p),0)
 p.ammo.fill(0)
 assert.equal(supplyGap(s,p),25)
})
