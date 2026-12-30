// One settlement occurs at the start of each player's next turn. The budget
// panel and the bot use this same pure projection, including migration.
import {defaults} from './rules.js'
export const limits={credit:defaults.credit,population:defaults.minPop,siege:defaults.siege,capacity:defaults.capacity,maxTax:defaults.maxTax}
const bound=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))

// Preserve the old relief at 15% and below and the crisis rates from 40%.
// Between those rates, 20% holds the starting mood and 28% leads to
// gradual emigration. The host's stress setting scales both effects.
export function taxMorale(tax,r=defaults){
 const load=tax*r.taxStress/100
 if(load<=15)return Math.round(100-.5*load)
 if(load<=20)return Math.round(75+3.5*(20-load))
 if(load<=24)return Math.round(75-(load-20))
 if(load<=28)return Math.round(71-3*(load-24))
 if(load<=40)return Math.round(59-14*(load-28)/12)
 return Math.max(0,Math.round(45-3*(load-40)))
}

export function income(p,tax=p.tax){
 const r=p.rules||defaults
 const workforce=Math.min(1,p.population/r.workforce)
 // The taxable output of ten residents is eleven gold at a 100% levy.
 const rulerRate=p.ruler===4?135:p.ruler===0?85:100
 const taxes=Math.round(p.population*11*tax*r.taxYield*rulerRate/10_000_000)
 const gold=Math.floor(p.mine*r.mineYield*workforce)
 const housing=r.upkeep?Math.floor(Math.max(0,p.population-200)/10):0
 const upkeep=r.upkeep+housing+r.mineCost*p.mine+r.millCost*p.mill+r.quarryCost*p.quarry
 const money=taxes+gold-upkeep
 const cash=p.money+money
 const gap=taxMorale(tax,r)-p.mood
 // Round toward the target so morale cannot get stuck a point away from
 // the immigration or emigration threshold when tax rates change.
 // A meaningful tax cut offers quick relief even late in a siege.
 const load=tax*r.taxStress/100
 const relief=gap>0?bound((30-load)/15,0,1):0
 const recovery=Math.sign(gap)*Math.ceil(Math.abs(gap)*(.3+.25*relief))
 const mood=bound(p.mood+recovery-(cash<0?r.debtMood:0),0,100)
 // Even after a festival, higher taxes make the town less attractive.
 const potential=Math.min(2+(mood-70)/6,Math.max(1,22-load))
 const arrivals=mood>=70?Math.round(potential*r.growth/100):0
 const departures=mood<60?Math.ceil((60-mood)*.002*p.population*r.migration/100):0
 const population=bound(p.population+arrivals-departures,0,r.capacity)
 const powder=Math.round(p.mill*r.millYield*workforce*(p.ruler===1?.75:1))
 const stones=Math.floor(r.quarryYield*p.quarry*workforce)
 return {taxes,gold,housing,upkeep,money,cash,powder,stones,mood,population,migration:population-p.population}
}

export function forecast(p,tax=p.tax,rounds=5){
 const q={...p,tax},r=p.rules||defaults
 for(let i=0;i<rounds;i++){
  settle(q)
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
