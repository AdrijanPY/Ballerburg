import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,apply} from '../js/game.js'
import {income,forecast,settle,taxMorale} from '../js/economy.js'

function turns(s,n){
 for(let i=0;i<n*2;i++)assert.ok(apply(s,{type:'pass'}))
}

test('Moderate taxes support the opening treasury and attract residents immediately',()=>{
 const p=newGame().players[0]
 for(const tax of [10,15,18,19]){
  const a=income(p,tax)
  assert.ok(a.money>0&&a.mood>=p.mood&&a.migration>=3)
 }
 const a=income(p,15)
 assert.deepEqual([a.taxes,a.upkeep,a.money,a.population,a.mood],[33,18,15,205,85])
 assert.equal(income(p,20).taxes,44)
 assert.ok(taxMorale(40)<60)
})

test('Standard tax holds morale and higher rates slow immigration before emigration',()=>{
 const p=newGame().players[0]
 for(const [tax,mood,growth] of [[19,77,3],[20,75,2],[21,74,1],[24,73,1],[25,72,1],[28,69,0]]){
  const a=income(p,tax)
  assert.deepEqual([a.mood,a.migration],[mood,growth])
 }
 assert.equal(forecast(p,20,10).population,220)
 assert.equal(forecast(p,24,10).population,210)
 const high=forecast(p,25,10)
 assert.deepEqual([high.population,high.mood],[202,67])
 for(let tax=1;tax<=100;tax++)assert.ok(taxMorale(tax)<=taxMorale(tax-1))
})

test('A short levy at 28% funds purchases, a prolonged one costs residents',()=>{
 const s=newGame({rules:{tax:28}}),p=s.players[0]
 assert.ok(income(p).money>income(p,20).money)
 const prediction=forecast(p)
 turns(s,5)
 assert.equal(p.mood,prediction.mood)
 assert.equal(p.population,prediction.population)
 assert.equal(p.mood,58)
 assert.equal(income(p).migration,-2)
 turns(s,5)
 assert.deepEqual([p.population,p.mood],[189,56])
 assert.ok(apply(s,{type:'tax',n:15}))
 turns(s,1)
 assert.ok(p.mood>=70&&p.population>189)
})

test('Host tax stress scales the effect on growth as well as morale',()=>{
 const normal=newGame().players[0]
 for(const [taxStress,tax] of [[0,0],[50,10],[100,20],[120,24],[140,28]]){
  const custom=newGame({rules:{taxStress}}).players[0]
  const a=forecast(custom,20),b=forecast(normal,tax)
  assert.deepEqual([a.mood,a.population],[b.mood,b.population])
  assert.equal(income(custom).taxes,44)
 }
})

test('Population can still grow in round 20 and stops at the configured capacity',()=>{
 const s=newGame({rules:{tax:15}}),p=s.players[0]
 turns(s,19)
 assert.equal(s.round,20)
 assert.ok(p.population>=300&&income(p).migration>=5)
 turns(s,15)
 assert.equal(p.population,360)
 assert.equal(income(p).migration,0)
 const small=newGame({rules:{capacity:202}}).players[0]
 assert.equal(income(small).migration,2)
 assert.equal(forecast(small).population,202)
})

test('After 19 rounds of punitive taxes, cutting to 15% reverses the crisis',()=>{
 const s=newGame({rules:{tax:40}}),p=s.players[0]
 turns(s,19)
 const pop=p.population
 assert.ok(pop<150&&p.mood<60&&income(p).migration<0)
 assert.ok(apply(s,{type:'tax',n:15}))
 const projected=forecast(p)
 turns(s,1)
 assert.ok(p.mood>=70&&p.population>pop)
 turns(s,4)
 assert.ok(p.mood>=90&&p.population>=pop+20)
 for(const k of ['mood','population','money','powder','stones'])assert.equal(p[k],projected[k])
})

test('Gold and powder production pay off, scale with staffing and respect royal modifiers',()=>{
 const base=newGame().players[0]
 const p=newGame({rules:{mine:1,mill:1,quarry:1}}).players[0]
 assert.equal(income({...base,mine:1}).money-income(base).money,16)
 const plan=forecast(p)
 for(let i=0;i<5;i++)settle(p)
 assert.equal(p.powder-base.powder,45)
 assert.equal(p.stones-base.stones,10)
 assert.equal(p.powder,plan.powder)
 assert.equal(p.stones,plan.stones)
 assert.equal(income({...p,population:100}).gold,10)
 assert.equal(income({...p,ruler:1}).powder,7)
 assert.ok(income({...p,ruler:4}).taxes>income(p).taxes)
})

test('Housing is charged per complete group of ten over 200, with an upkeep opt-out',()=>{
 for(const [population,housing] of [[190,0],[200,0],[209,0],[210,1],[360,16]]){
  const p=newGame({rules:{population,upkeep:18}}).players[0]
  assert.equal(income(p).housing,housing)
  assert.equal(income(p).upkeep,18+housing)
 }
 const s=newGame({rules:{upkeep:0,population:350,growth:0,taxYield:0}})
 assert.equal(income(s.players[0]).upkeep,0)
 assert.equal(income(s.players[0]).money,0)
 assert.equal(income(s.players[0]).migration,0)
})

test('A sustained premium barrage strains the market, with both upgrades extending supply',()=>{
 function campaign(upgrades){
  // Fixed terrain keeps the battlefield stable while both sides consume
  // and purchase supplies through the real trade and shot actions.
  const s=newGame({map:5,rules:{terrain:0}}),count=[0,0]
  for(let turn=0;turn<40;turn++){
   const p=s.players[s.active]
   if(turn<2)for(const id of upgrades)assert.ok(apply(s,{type:'buy',id}))
   if(p.powder<15)apply(s,{type:'buy',id:'powder'})
   if(!p.ammo[3])apply(s,{type:'buy',id:'ball3'})
   if(p.ammo[3]&&p.powder>=15){
    assert.ok(apply(s,{type:'ball',n:3}))
    assert.ok(apply(s,{type:'shoot',angle:16,charge:15}))
    count[p.i]++
   }else assert.ok(apply(s,{type:'pass'}))
  }
  assert.equal(count[0],count[1])
  return count[0]
 }
 const base=campaign([]),mine=campaign(['mine']),mill=campaign(['mill'])
 const both=campaign(['mine','mill'])
 assert.ok(base<20&&mine>base&&mill>base)
 assert.ok(both>Math.max(mine,mill))
})
