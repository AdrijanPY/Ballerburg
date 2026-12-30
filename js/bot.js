import {compatible,resupply,usableAmmo,allowed,apply,balls,buildLimit,burn,clamp,guns,products,sites} from './game.js'
import {income} from './economy.js'
import {layouts,maps,mirror,random,W} from './world.js'

const skills=[
 {angle:14,charge:.91,wind:.04,tax:16,urgent:25,invest:.20,levels:1,repair:.18,special:.26},
 {angle:10,charge:.69,wind:.13,tax:20,urgent:29,invest:.36,levels:1,repair:.32,special:.41},
 {angle: 6,charge:.41,wind:.22,tax:23,urgent:32,invest:.56,levels:2,repair:.48,special:.55}
]

// The CPU estimates a broad landing zone from the visible map. It never
// tries shots in the collision engine or reads the opponent's targets.
function aim(s,p,skill,rand,ranged){
 const gun=guns[p.selected],mass=balls[p.ball].mass,r=s.rules
 const [x,y]=layouts[p.i]['gun'+p.slot],map=maps[s.map]
 const high=map.peaks.some(([,height])=>height<100)
 const last=p.last?.slot===p.slot?p.last:null
 const error=()=>rand()*2-1
 // Start at the nearer battlements and gradually work towards the keep.
 const practice=clamp((s.round-4)/18,0,1)
 const target=W-124+practice*22+65*error()
 const slope=high?54:41
 let elevation=slope+error()*skill.angle
 if(last){
  const short=mirror(p.i,last.x)<W-270
  // Raise the barrel when a previous shot went into the mountainside.
  const follow=ranged?.78:.45
  elevation=(1-follow)*elevation+follow*last.angle+(short&&last.y<p.ground-85?6:0)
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
 let estimate=units/Math.max(.65,1-.008*units)-tailwind*skill.wind
 if(last){
  const miss=target-mirror(p.i,last.x)
  const changed=p.flag&&last.wind!=null?(last.wind-s.wind)*(p.i?-1:1):0
  const previous=last.charge*mass/balls[last.ball].mass
  const adjusted=previous+clamp(miss/55,-4,4)+changed*.12
  estimate=ranged?.25*estimate+.75*adjusted:.55*estimate+.45*adjusted
 }
 // Even a practiced opponent can misjudge the charge. Opening shots and
 // shots without a flag are particularly uncertain.
 const familiar=last&&ranged
 const uncertainty=skill.charge*(p.last?1-.25*practice:1.16)*(p.flag?1:1.35)
 const spread=Math.min(.92,uncertainty*(familiar?.72:1))
 let max=r.maxCharge
 while(max&&burn(p,max)>p.powder)max--
 const charge=clamp(Math.round(estimate*(1+spread*error())),1,max)
 return {type:'shoot',angle,charge}
}

function taxRate(p,skill){
 const short=p.siege>0||p.money<35
 const preferred=short?skill.urgent:p.money>265?12:p.mood<62?16:skill.tax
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
 const s={...state,players:state.players.slice(),market:structuredClone(state.market)}
 const p=structuredClone(state.players[s.active])
 s.players[s.active]=p
 const skill=skills[level]||skills[1]
 const rand=random((s.seed^Math.imul(0x9e3779b1,s.turn+1))>>>0)
 const actions=[]
 const act=a=>{
  if(!apply(s,a))return false
  actions.push(a)
  return true
 }
 const pass=()=>actions.concat({type:'pass'})
 const buy=id=>act({type:'buy',id})
 // Prices are fixed until the next round. For empty gun slots we need
 // the full purchase quote, not the selected gun's repair price.
 const offers=products(s,{...p,gun:0})
 const price=id=>offers.find(a=>a.id===id).price
 const tax=taxRate(p,skill)
 if(p.tax!==tax)act({type:'tax',n:tax})

 // Reject combinations that cannot afford a compatible round. If the
 // only remaining rounds are clusters, prefer a working mortar.
 const plans=resupply(p,offers).filter(q=>!q.cost||q.cost<=p.money)
 if(!plans.length)return pass()
 if(!plans.some(q=>q.owned)){
  const best=plans.sort((a,b)=>a.cost-b.cost)[0]
  const empty=p.slots.findIndex(g=>!g.hp)
  if(empty>=0)act({type:'gun',n:empty})
  if(!buy('gun'+best.type))return pass()
 }
 const working=[0,1,2,3].filter(i=>p.slots[i].hp)
 const viable=working.filter(i=>plans.some(q=>q.type===p.slots[i].type))
 const ready=viable.filter(i=>usableAmmo(p,p.slots[i].type)>=0)
 const choices=ready.length?ready:viable
 const loaded=choices.filter(i=>burn({...p,selected:p.slots[i].type},1)<=p.powder)
 const slots=loaded.length?loaded:choices
 let slot=slots[Math.floor(rand()*slots.length)]
 // Only the observed landing area matters. No score for hitting a room,
 // a gun or the king is available to the planner.
 const range=p.last&&mirror(p.i,p.last.x)
 const ranged=p.last&&range>=W-265&&range<=W-20&&p.last.y<maps[s.map].floor[1-p.i]
 if(p.last&&slots.includes(p.last.slot)&&rand()<(ranged?.68:.46))slot=p.last.slot
 if(slot!==p.slot)act({type:'gun',n:slot})

 const ammo=offers.filter(q=>q.ball!==undefined&&compatible(p.selected,q.ball)).sort((a,b)=>a.price/a.qty-b.price/b.qty)
 const powder=price('powder')
 if(usableAmmo(p,p.selected)<0){
  const cash=p.money-(p.powder<burn(p,1)?powder:0)
  const pack=ammo.find(q=>q.price<=cash)
  if(!pack||!buy(pack.id))return pass()
 }
 if(p.powder<burn(p,Math.min(13,s.rules.maxCharge)))buy('powder')
 if(p.powder<burn(p,1))return pass()
 const budget=income(p)
 if(p.powder<burn(p,6)&&(budget.money>0||budget.powder>0))return pass()

 const stock=ammo.reduce((n,q)=>n+p.ammo[q.ball],0)
 const reserve=(p.powder<burn(p,24)?powder:0)+(stock<3?ammo[0].price:0)+10
 const afford=id=>p.money>=price(id)+reserve
 if(!p.flag&&afford('flag'))buy('flag')
 if(p.mood<55&&afford('festival'))buy('festival')

 // Invest only when the actual workforce, upkeep and market prices make
 // the upgrade useful. Avoid buying every turn, especially on easy.
 if(rand()<skill.invest){
  const improvements=[]
  for(const id of ['mine','mill','quarry']){
   if(p[id]>=skill.levels||!afford(id)||id==='quarry'&&p.stones>2)continue
   if(id==='mill'&&budget.powder>=burn(p,13))continue
   const after=income({...p,[id]:p[id]+1})
   const net=after.money-budget.money+(after.powder-budget.powder)*powder/20+
    (after.stones-budget.stones)*price('stones')/6
   if(net>0)improvements.push({id,value:net/price(id)})
  }
  const best=improvements.sort((a,b)=>b.value-a.value)[0]
  if(best)buy(best.id)
 }
 if(working.length<3&&rand()<(working.length===1?.6:skill.repair*.65)&&afford('gun0')){
  const vacant=[0,1,2,3].filter(i=>!p.slots[i].hp)
  const empty=vacant[Math.floor(rand()*vacant.length)]
  act({type:'gun',n:empty})
  buy('gun0')
  act({type:'gun',n:slot})
 }
 if(p.stones&&p.placed<buildLimit(p)&&rand()<skill.repair){
  const damaged=sites(s,p).filter(q=>q.x<265)
  const b=damaged[Math.floor(rand()*damaged.length)]
  if(b)act({type:'place',x:b.x,y:b.y})
 }

 let ball=usableAmmo(p,p.selected)
 if(p.last&&rand()<skill.special+Math.min(.22,s.round*.012)){
  const specials=ammo.filter(q=>q.ball&&q.ball!==p.last.ball&&(p.ammo[q.ball]||afford(q.id)))
  // After ranging in, favour a wall breach, unless the market is dear.
  const candidates=specials.map(q=>{
   const preference=q.ball===3&&s.round>=7?.62:1
   return {...q,cost:p.ammo[q.ball]?0:q.price*(.6+rand())*preference}
  })
  const choice=candidates.sort((a,b)=>a.cost-b.cost)[0]
  if(choice&&(p.ammo[choice.ball]||buy(choice.id)))ball=choice.ball
 }
 if(p.ball!==ball)act({type:'ball',n:ball})
 return actions.concat(aim(s,p,skill,rand,ranged))
}
