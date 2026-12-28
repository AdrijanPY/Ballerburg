// One settlement occurs at the start of each player's next turn. The budget
// panel and the bot use this same pure projection, including migration.
import {defaults} from './rules.js'
export const limits={credit:defaults.credit,population:defaults.minPop,siege:defaults.siege,capacity:defaults.capacity,maxTax:defaults.maxTax}
const bound=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))

export function income(p,tax=p.tax){
 const r=p.rules||defaults
 const workforce=Math.min(1,p.population/r.workforce)
 const taxes=Math.round(p.population*tax/100*(r.taxYield/100)*(p.ruler===4?1.35:p.ruler===0?.85:1))
 const gold=Math.floor(p.mine*r.mineYield*workforce)
 const upkeep=r.upkeep+r.mineCost*p.mine+r.millCost*p.mill+r.quarryCost*p.quarry
 const money=taxes+gold-upkeep
 const cash=p.money+money
 // Happiness approaches a tax-dependent equilibrium. The treasury can run
 // a temporary deficit but arrears keep draining morale while in debt.
 const target=bound(118-2.3*tax*(r.taxStress/100),0,100)
 const mood=bound(p.mood+Math.round((target-p.mood)*.32)-(cash<0?r.debtMood:0),0,100)
 const migration=mood<60?-Math.ceil((60-mood)*.002*p.population*r.migration/100):Math.round((mood>=80?3:mood>=70?1:0)*r.growth/100)
 const population=bound(p.population+migration,0,r.capacity)
 const powder=Math.round(p.mill*r.millYield*workforce*(p.ruler===1?.75:1))
 const stones=Math.floor(r.quarryYield*p.quarry*workforce)
 return {taxes,gold,upkeep,money,cash,powder,stones,mood,population,migration:population-p.population}
}

export function forecast(p,tax=p.tax,rounds=5){
 const q={...p,tax},r=p.rules||defaults
 for(let i=0;i<rounds;i++){
  const a=income(q)
  q.money=a.cash;q.population=a.population;q.mood=a.mood
  if(r.economic&&(q.money<=-r.credit||q.population<=r.minPop))break
 }
 return {...q,taxes:income(q).taxes}
}

export function settle(p){
 const a=income(p)
 p.money=a.cash
 p.population=a.population
 p.mood=a.mood
 p.stones+=a.stones
 p.powder+=a.powder
 p.festival=false
 return a
}
