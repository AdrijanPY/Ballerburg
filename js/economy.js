// One settlement occurs at the start of each player's next turn. The budget
// panel and the bot use this same pure projection, including migration.
export const limits = {credit:60, population:50, siege:4, capacity:260, maxTax:50}
const bound=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))

export function income(p,tax=p.tax){
 const workforce=Math.min(1,p.population/200)
 const taxes=Math.round(p.population*tax/100*(p.ruler===4?1.35:p.ruler===0?.85:1))
 const gold=Math.floor(p.mine*13*workforce)
 const upkeep=22+4*p.mine+3*(p.mill+p.quarry)
 const money=taxes+gold-upkeep
 const cash=p.money+money
 // Happiness approaches a tax-dependent equilibrium. The treasury can run
 // a temporary deficit but arrears keep draining morale while in debt.
 const target=bound(118-2.3*tax,0,100)
 const mood=bound(p.mood+Math.round((target-p.mood)*.32)-(cash<0?5:0),0,100)
 const migration=mood<60?-Math.ceil((60-mood)*.002*p.population):mood>=80?3:mood>=70?1:0
 const population=bound(p.population+migration,0,limits.capacity)
 const powder=Math.round(p.mill*5*workforce*(p.ruler===1?.75:1))
 const stones=Math.floor(2*p.quarry*workforce)
 return {taxes,gold,upkeep,money,cash,powder,stones,mood,population,migration:population-p.population}
}

export function forecast(p,tax=p.tax,rounds=5){
 const q={...p,tax}
 for(let i=0;i<rounds;i++){
  const a=income(q)
  q.money=a.cash;q.population=a.population;q.mood=a.mood
  if(q.money<=-limits.credit||q.population<=limits.population)break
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
