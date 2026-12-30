import {allowed,apply,balls,buildLimit,burn,clamp,guns,products,sites} from './game.js'
import {income} from './economy.js'
import {layouts,maps,mirror,random,W} from './world.js'

// The CPU estimates a broad landing zone from the visible map. It never
// tries shots in the collision engine or reads the opponent's targets.
function aim(s,p,level,rand){
 const gun=guns[p.selected],mass=balls[p.ball].mass,r=s.rules
 const [x,y]=layouts[p.i]['gun'+p.slot],map=maps[s.map]
 const high=map.peaks.some(([,height])=>height<100)
 const last=p.last?.slot===p.slot?p.last:null
 const error=()=>rand()*2-1
 // Start at the nearer battlements and gradually work towards the keep.
 const practice=clamp((s.round-4)/18,0,1)
 const target=W-158+practice*60+55*error()
 const slope=high?54:41
 let elevation=slope+error()*[14,10,6][level]
 if(last){
  const short=mirror(p.i,last.x)<W-270
  // Raise the barrel when a previous shot went into the mountainside.
  elevation=.55*elevation+.45*last.angle+(short&&last.y<p.ground-85?6:0)
 }
 const angle=allowed(p.selected,Math.round(elevation))
 const rad=angle*Math.PI/180
 const drop=p.ground+y-map.floor[1-p.i]+55
 const distance=target-x-drop/Math.tan(rad)
 // Invert the level-ground range formula, with rough allowances for
 // height, drag and the map's prevailing vertical current.
 const drag=.00036*distance*r.drag/100
 const lift=(map.lift||0)*r.lift/100
 const units=39.24*r.gravity/100*distance*(mass+drag)*(1-lift*.004)/
  ((49*gun.speed)**2*Math.sin(2*rad))
 const tailwind=p.flag?s.wind*(p.i?-1:1):0
 let estimate=units/Math.max(.65,1-.008*units)-tailwind*[.04,.13,.22][level]
 if(last&&last.ball===p.ball){
  const miss=target-mirror(p.i,last.x)
  const changed=p.flag&&last.wind!=null?(last.wind-s.wind)*(p.i?-1:1):0
  const adjusted=last.charge+clamp(miss/55,-4,4)+changed*.12
  estimate=.55*estimate+.45*adjusted
 }
 // Even a practiced opponent can misjudge the charge. Opening shots and
 // shots without a flag are particularly uncertain.
 const spread=[.72,.48,.25][level]*(p.last?1-.27*practice:1.35)*(p.flag?1:1.4)
 let max=r.maxCharge
 while(max&&burn(p,max)>p.powder)max--
 const charge=clamp(Math.round(estimate*(1+spread*error())),1,max)
 return {type:'shoot',angle,charge}
}

function taxRate(p,level){
 const short=p.siege>0||p.money<35
 const preferred=short?[25,29,32][level]:p.money>265?12:p.mood<62?16:[16,20,23][level]
 let tax=Math.min(preferred,p.rules.maxTax)
 // Ease off if the current tax rules drive workers away, unless facing
 // bankruptcy. The same forecast is available in the player's ledger.
 while(tax>2&&!short&&income(p,tax).migration<0)tax-=2
 return tax
}

// All changes, including purchases, are queued only if the ordinary game
// action succeeds. A private planning copy leaves both players' real state
// untouched until the caller plays the returned actions in order.
export function bot(state,level=1){
 if(state.winner!==null)return []
 const s={...state,...structuredClone({players:state.players,market:state.market})}
 const p=s.players[s.active],rand=random((s.seed+s.turn*123457+7531)>>>0)
 const actions=[]
 const act=a=>{
  if(!apply(s,a))return false
  actions.push(a)
  return true
 }
 const pass=()=>actions.concat({type:'pass'})
 const buy=id=>act({type:'buy',id})
 const offers=()=>products(s,p)
 const price=id=>offers().find(a=>a.id===id).price
 const tax=taxRate(p,level)
 if(p.tax!==tax)act({type:'tax',n:tax})

 // Keep one working gun. Don't pay for idle replacements while short on
 // ammunition. Selecting a different type can change powder consumption.
 if(!p.slots.some(g=>g.hp)){
  const cheapest=offers().filter(q=>q.gun!==undefined).sort((a,b)=>a.price-b.price)[0]
  if(!buy(cheapest.id))return pass()
 }
 const slots=[0,1,2,3].filter(i=>p.slots[i].hp)
 let slot=slots[Math.floor(rand()*slots.length)]
 if(p.last&&slots.includes(p.last.slot)&&rand()<.55)slot=p.last.slot
 if(slot!==p.slot)act({type:'gun',n:slot})

 const ammo=offers().filter(q=>q.ball!==undefined).sort((a,b)=>a.price/a.qty-b.price/b.qty)
 const powder=price('powder')
 if(!p.ammo.some(Boolean)){
  const cash=p.money-(p.powder<burn(p,1)?powder:0)
  const pack=ammo.find(q=>q.price<=cash)
  if(!pack||!buy(pack.id))return pass()
 }
 if(p.powder<burn(p,Math.min(13,s.rules.maxCharge)))buy('powder')
 if(p.powder<burn(p,1))return pass()
 const budget=income(p)
 if(p.powder<burn(p,6)&&(budget.money>0||budget.powder>0))return pass()

 const stock=p.ammo.reduce((a,b)=>a+b,0)
 const reserve=(p.powder<burn(p,24)?powder:0)+(stock<3?ammo[0].price:0)+10
 const afford=id=>p.money>=price(id)+reserve
 if(!p.flag&&afford('flag'))buy('flag')
 if(p.mood<55&&afford('festival'))buy('festival')

 // Invest only when the actual workforce, upkeep and market prices make
 // the upgrade useful. Avoid buying every turn, especially on easy.
 if(rand()<[.20,.36,.56][level]){
  const improvements=[]
  for(const id of ['mine','mill','quarry']){
   if(p[id]>=(level===2?2:1)||!afford(id)||id==='quarry'&&p.stones>2)continue
   if(id==='mill'&&budget.powder>=burn(p,13))continue
   const after=income({...p,[id]:p[id]+1})
   const net=after.money-budget.money+(after.powder-budget.powder)*powder/20+
    (after.stones-budget.stones)*price('stones')/6
   if(net>0)improvements.push({id,value:net/price(id)})
  }
  const best=improvements.sort((a,b)=>b.value-a.value)[0]
  if(best)buy(best.id)
 }
 if(slots.length<3&&rand()<.5){
  const empty=p.slots.findIndex(g=>!g.hp)
  act({type:'gun',n:empty})
  if(afford('gun0'))buy('gun0')
  act({type:'gun',n:slot})
 }
 if(p.stones&&p.placed<buildLimit(p)&&rand()<[.18,.32,.48][level]){
  const damaged=sites(s,p).filter(q=>q.x<265)
  const b=damaged[Math.floor(rand()*damaged.length)]
  if(b)act({type:'place',x:b.x,y:b.y})
 }

 let ball=p.ammo[0]?0:p.ammo.findIndex(Boolean)
 if(p.last&&rand()<[.26,.41,.55][level]+Math.min(.22,s.round*.012)){
  const specials=ammo.filter(q=>q.ball&&q.ball!==p.last.ball&&(p.ammo[q.ball]||afford(q.id)))
  const preference=q=>q.ball===3&&s.round>=7?.62:1
  const choice=specials.map(q=>({...q,cost:p.ammo[q.ball]?0:q.price*(.6+rand())*preference(q)})).sort((a,b)=>a.cost-b.cost)[0]
  if(choice&&(p.ammo[choice.ball]||buy(choice.id)))ball=choice.ball
 }
 if(p.ball!==ball)act({type:'ball',n:ball})
 return actions.concat(aim(s,p,level,rand))
}
