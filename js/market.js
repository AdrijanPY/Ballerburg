// A shared order book for both castles. Quantities are counted in units,
// not gold, so a ruler's personal discount cannot affect the market price.
import {defaults} from './rules.js'
export const interval=defaults.interval
// [neutral volume over three rounds, price response in percentage points]
const rules={
 powder:[68,14],stones:[7,12],ball0:[5,13],ball1:[1.5,10],ball2:[1,9],ball3:[1.5,12],
 guns:[1.4,10],wood:[1,9],industry:[1.5,11],food:[1,8]
}
const groups={gun0:'guns',gun1:'guns',gun2:'guns',flag:'wood',mine:'industry',mill:'industry',quarry:'industry',festival:'food'}
export function newMarket(){
 return Object.fromEntries(Object.keys(rules).map(key=>[key,{rate:100,volume:0,delta:0}]))
}
export function quote(s,id){return s.market[groups[id]||id]}
export function demand(s,id,amount){
 quote(s,id).volume+=amount
}
export function recordPurchase(s,item){
 const id=item.id
 if(item.ball!==undefined){
  demand(s,id,item.qty*.7)
  demand(s,'guns',.15)
 }else if(item.gun!==undefined){
  demand(s,id,item.repair?.4:1.4)
  demand(s,'wood',.3)
 }else if(id==='powder')demand(s,id,14)
 else if(id==='stones')demand(s,id,4)
 else{
  demand(s,id,1)
  if(groups[id]==='industry'){
   demand(s,'wood',.55)
   demand(s,'stones',2)
  }
 }
}
export function reprice(s){
 for(const [id,[normal,response]] of Object.entries(rules)){
  const q=s.market[id]
  // Shortages can build up over several periods. Unused premiums dissipate.
  const pressure=Math.min(1.65,q.volume/(normal*s.rules.interval/interval)-1)
  const next=Math.max(72,Math.min(158,Math.round(100+.64*(q.rate-100)+response*pressure*s.rules.volatility/100)))
  q.delta=next-q.rate;q.rate=next;q.volume=0
 }
}
