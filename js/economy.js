// One settlement occurs at the start of each player's next turn. The budget
// panel and the bot use this same pure projection, including migration.
import {defaults} from './rules.js'
export const limits={credit:defaults.credit,population:defaults.minPop,siege:defaults.siege,capacity:defaults.capacity,maxTax:defaults.maxTax}
const bound=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))

// Small increases are easy to bear. Beyond 30% the same increase puts
// twice as much pressure on morale. The host can scale the entire curve.
export function taxMorale(tax,r=defaults){
 const load=tax*r.taxStress/100
 return Math.max(0,Math.round(100-.5*load-Math.max(0,load-20)-1.5*Math.max(0,load-30)))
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
 const relief=gap>0?bound((30-tax*r.taxStress/100)/15,0,1):0
 const recovery=Math.sign(gap)*Math.ceil(Math.abs(gap)*(.3+.25*relief))
 const mood=bound(p.mood+recovery-(cash<0?r.debtMood:0),0,100)
 const arrivals=mood>=70?Math.round((2+(mood-70)/6)*r.growth/100):0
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
