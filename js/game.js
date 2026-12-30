import {ledger,defenses,recordShot} from './stats.js'
import {defaults,normalize} from './rules.js'
import {newMarket,quote,demand,recordPurchase,reprice} from './market.js'
import {income,settle} from './economy.js'
export {income} from './economy.js'
import {maps,fort,layouts,flagX,mirror,W,H,random} from './world.js'
import {terrainFor,solid,excavate} from './terrain.js'

export const guns=[
 {name:'Feldkanone',speed:1,range:[5,80],length:24,desc:'Spart 15 % Pulver, auf volle kg aufgerundet.'},
 {name:'Mörser',speed:1.085,range:[38,85],length:18,desc:'Nur der Mörser verschießt Clusterbomben. 15 % größerer Explosionsradius.'},
 {name:'Langrohr',speed:1.125,range:[5,57],length:30,desc:'Flache Fernschüsse mit 12 % mehr Schaden.'}
]
export const balls=[
 {name:'Vollkugel',mass:1,power:.68,radius:17,core:14,crater:18,qty:3,desc:'Preiswert. Schlägt ein Loch in die Mauer.',tint:'#c7d4e6'},
 {name:'Sprengkugel',mass:1.12,power:.9,radius:23,core:19,carriage:18,crater:27,qty:1,desc:'Trifft mehrere Steine und sprengt breite Krater.',tint:'#ff7948'},
 {name:'Clusterbombe',mass:1.08,power:.68,radius:10,crater:13,qty:1,cluster:true,desc:'Teilt sich vor der Burg in kleine Kugeln.',tint:'#c798ff'},
 {name:'Brecher',mass:1.26,power:.95,radius:9,crater:13,qty:1,breaker:true,drill:32,
  desc:'Durchschlägt Mauerwerk und gräbt tiefe Löcher.',tint:'#64d0ff'}
]
export function ammoDetails(i,r){
 if(i===2)return 'Nur mit Mörser. Zerfällt vor der Burg in '+r.fragments+' schwächere Kugeln. Gut gegen mehrere Ziele.'
 if(i===3)return (r.oneShot?'Ein Volltreffer zerstört das Geschütz sofort. ':'')+(r.walls?'Durchschlägt bis zu '+r.depth+' Mauerstein'+(r.depth===1?'':'e')+'.':'Gräbt tiefe Löcher.')
 return balls[i].desc
}
export const kings=[
 {name:'Konrad',title:'Baumeister',plus:'Doppelt so viele Steine pro Zug',minus:'15 % weniger Steuern',hair:'#804227'},
 {name:'Aurelia',title:'Händlerin',plus:'20 % Rabatt im Markt',minus:'25 % weniger Pulver aus der Mühle',hair:'#ffc746'},
 {name:'Ragnar',title:'Eisenfaust',plus:'30 % mehr Schaden',minus:'Startet ohne Spezialmunition',hair:'#ba4831'},
 {name:'Elara',title:'Alchemistin',plus:'25 % weniger Pulververbrauch',minus:'Geschütze haben nur 75 Trefferpunkte',hair:'#bf8ada'},
 {name:'Baldur',title:'Schatzmeister',plus:'35 % mehr Steuereinnahmen',minus:'Halbes Baulimit pro Zug',hair:'#d0daf3'}
]
export const names=['Falkenstein','Rotfels']
export const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
export const cap=p=>p.ruler===3?75:100
export const buildLimit=p=>Math.ceil((p.rules||defaults).build*(p.ruler===0?2:p.ruler===4?.5:1))
export const burn=(p,n)=>Math.ceil(n*(p.rules||defaults).burn/100*(p.ruler===3?.75:1)*(p.selected===0?.85:1))
export const integrity=p=>Math.min(100,Math.round(p.blocks.reduce((s,b)=>s+b.hp,0)/p.startBlocks*100))
export const compatible=(type,ball)=>ball!==2||type===1
export const usableAmmo=(p,type)=>p.ammo.findIndex((qty,i)=>qty&&compatible(type,i))
export const gunFor=(p,ball)=>p.slots.findIndex(g=>g.hp&&compatible(g.type,ball))
export const gunKey=p=>'gun'+p.slot
export const allowed=(id,a)=>clamp(a,...guns[id].range)
const rnd=(s,salt=0)=>random((s.seed+s.turn*123457+salt)>>>0)
// Default seed provides the map reference wind. Other seeds vary the opening
// so the same first shot cannot be reused from the previous duel.
function initialWind(map,seed){
 const base=maps[map].wind
 const variation=1-((seed-1)%101)/50
 return Math.round((base<0?-1:1)*Math.abs(base)*variation*10)/10
}
export function newGame({map=0,royal=false,rulers=[0,1],seed=1,rules}={}){
 const r=normalize(rules)
 const active=r.first===2?seed&1:r.first
 const players=[0,1].map(i=>{
  const p=fort(i,map)
  p.ruler=royal?rulers[i]:-1
  const ammo=[r.ammo0,r.ammo1,r.ammo2,r.ammo3]
  if(p.ruler===2)ammo.splice(0,4,ammo.reduce((a,b)=>a+b),0,0,0)
  const slots=[r.slot0,r.slot1,r.slot2,r.slot3].map(type=>type===3?{type:0,hp:0}:{type,hp:cap(p)})
  Object.assign(p,{rules:r,ammo,slots,startBlocks:p.blocks.length,flag:!!r.flag,money:r.money,stones:r.stones,powder:r.powder,
   stats:ledger(r.population),population:r.population,mood:r.mood,tax:r.tax,siege:0,festival:false,mine:r.mine,mill:r.mill,quarry:r.quarry,placed:0,
   angle:45,charge:9,ball:Math.max(0,ammo.findIndex(Boolean)),last:null})
  readyGun(p,2)
  return p
 })
 const wind=Math.round(initialWind(map,seed)*r.wind/10)/10
 const s={map,rules:r,terrain:terrainFor(map),players,seed,market:newMarket(),active,royal,angle:45,turn:0,round:1,wind:wind||0,winner:null,reason:null}
 if(r.economic&&supplyGap(s,players[active]))players[active].siege=1
 return s
}
export function products(s,p){
 const r=s.rules
 const stock=[
  ...balls.map((a,i)=>({id:'ball'+i,title:a.qty+' × '+a.name,cost:r['priceBall'+i],ball:i,qty:a.qty})),
  {id:'powder',title:'20 kg Pulver',cost:r.pricePowder},
  {id:'stones',title:'6 Ziegel',cost:r.priceStones},
  ...guns.map((a,i)=>{
   const repair=p.selected===i&&p.gun>0,base=r['priceGun'+i]
   const cost=repair?Math.ceil(base*(cap(p)-p.gun)/cap(p)*r.repair/100):base
   return {id:'gun'+i,title:a.name,cost,gun:i,repair}
  }),
  {id:'flag',title:'Windfahne',cost:p.flag?0:r.priceFlag},
  ...[['mine','Mine','Goldmine','Gold'],['mill','Mill','Pulvermühle','kg'],['quarry','Quarry','Steinbruch','Ziegel']].map(([id,key,title,unit])=>({
   id,title,cost:r['price'+key]+r['step'+key]*p[id],bonus:'+'+r[id+'Yield']+' '+unit+' · '+r[id+'Cost']+' Unterhalt'
  })),
  {id:'festival',title:'Stadtfest',cost:r.priceFestival,bonus:'+'+r.festivalMood+' Zufriedenheit · einmal je Zug'}
 ]
 return stock.map(item=>({...item,...quote(s,item.id),price:item.cost?Math.max(1,Math.round(item.cost*quote(s,item.id).rate/100*(p.ruler===1?.8:1))):0,
  max:item.id==='festival'?p.festival||p.mood===100:!!item.bonus&&p[item.id]===3}))
}
// A replacement gun, its powder and a compatible round form one offer.
// Use the same costs for the CPU planner and the siege countdown.
export function resupply(p,offers){
 const powder=offers.find(q=>q.id==='powder').price
 return offers.filter(q=>q.gun!==undefined).map(q=>{
  const type=q.gun,owned=p.slots.some(g=>g.hp&&g.type===type)
  const refuel=p.powder<burn({...p,selected:type},1)
  const ammo=usableAmmo(p,type)>=0?0:Math.min(...offers.filter(a=>a.ball!==undefined&&compatible(type,a.ball)).map(a=>a.price))
  return {type,owned,refuel,cost:(owned?0:q.price)+(refuel?powder:0)+ammo}
 })
}
export function supplyGap(s,p){
 const need=Math.min(...resupply(p,products(s,{...p,gun:0})).map(q=>q.cost))
 return need?Math.max(0,need-p.money):0
}
function selectGun(p,i){
 p.slot=i;p.selected=p.slots[i].type;p.gun=p.slots[i].hp;p.angle=allowed(p.selected,p.angle)
 if(!p.ammo[p.ball]||!compatible(p.selected,p.ball))p.ball=Math.max(0,usableAmmo(p,p.selected))
}
function readyGun(p,i){
 // Prefer the player's gun unless another one can fire the last rounds.
 const loaded=p.slots.findIndex(g=>g.hp&&usableAmmo(p,g.type)>=0)
 if(loaded>=0&&(!p.slots[i].hp||usableAmmo(p,p.slots[i].type)<0))i=loaded
 else if(!p.slots[i].hp&&p.slots.some(g=>g.hp))i=p.slots.findIndex(g=>g.hp)
 selectGun(p,i)
}
export function sites(s,p){
 const sites=fort(p.i,s.map).blocks
 for(let j=0;j<7;j++)sites.push({x:266,y:p.ground-3-j*6,hp:1})
 return sites.filter(b=>!p.blocks.some(q=>q.x===b.x&&q.y===b.y&&q.hp===1))
}
function buy(s,p,id){
 const a=products(s,p).find(q=>q.id===id)
 if(!a||!a.price||a.price>p.money||a.max)return false
 recordPurchase(s,a)
 p.money-=a.price
 p.stats.purchases+=a.price
 if(a.gun!==undefined){
  p.slots[p.slot]={hp:cap(p),type:a.gun}
  selectGun(p,p.slot)
 }else if(a.ball!==undefined){
  p.ammo[a.ball]+=balls[a.ball].qty
  if(!p.ammo[p.ball])readyGun(p,p.slot)
 }else if(a.id==='flag')p.flag=true
 else if(id==='festival'){p.festival=true;p.mood=Math.min(100,p.mood+s.rules.festivalMood)}
 else if(a.bonus)p[id]++
 else p[id]+=id==='stones'?6:20
 return true
}
const dist=(x,y,px,py)=>Math.hypot(x-px,y-py)
export const center=(p,key,wind=0)=>[mirror(p.i,key==='flag'?flagX(p.i,wind):layouts[p.i][key][0]),p.ground+layouts[p.i][key][1]]
export function target(s,x,y){
 for(let p of s.players){
  const u=mirror(p.i,x)
  if(u>273||y<p.ground-170||y<p.ground-114&&u>83)continue
  for(let [key,[cx,dy,w,h]] of Object.entries(layouts[p.i])){
   if((key.startsWith('gun')&&!p.slots[+key[3]].hp)||(key==='flag'&&!p.flag)||(key==='powder'&&!p.powder)||(key==='ammo'&&!p.ammo.some(Boolean)))continue
   if(Math.abs((key==='flag'?flagX(p.i,s.wind):cx)-u)<=w&&Math.abs(p.ground+dy-y)<=h)return {i:p.i,key}
  }
  const b=p.blocks.find(q=>Math.abs(u-q.x)<=4&&Math.abs(y-q.y)<=3)
  if(b)return {i:p.i,key:'wall',b}
 }
 return null
}
// Units: 4 world pixels per metre, fixed 1/120 second steps. Charge is a
// game resource. Its energy increases with diminishing returns at high loads.
export function flight(s,a,charge,ball){
 const p=s.players[s.active],g=guns[p.selected],ammo=balls[ball],dir=p.i?-1:1
 if(!compatible(p.selected,ball))return null
 const rad=a*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad)
 let [x,y]=center(p,gunKey(p))
 x+=co*(g.length+4)*dir;y-=si*(g.length+4)
 const r=s.rules
 const speed=49*g.speed*Math.sqrt(charge/(ammo.mass*(1+charge*.008)))
 let vx=speed*co*dir,vy=-speed*si
 return trace(s,ammo,{x,y,vx,vy,t:0})
}
// Continue at the original simulation tick so every fragment experiences
// the same wind field, including the gust phase at separation.
function trace(s,ammo,start){
 let {x,y,vx,vy,t}=start
 const r=s.rules,enemy=s.players[1-s.active]
 const path=[],through=[],limit=5000
 let split=null,pierced=null
 const dt=1/120
 let hit=null
 for(;t<limit;t++){
  if((t-start.t)%3===0)path.push({x,y})
  if(x<-5||x>W+5||y>=H||solid(s.terrain,x,y)||s.map!==0&&y>=386)break
  // Fuse arms over the enemy approach. A mountain hit first stops the shell.
  if(ammo.cluster&&mirror(enemy.i,x)<=262+r.split&&vy>0&&y>enemy.ground-270){
   split={x,y,vx,vy,t}
   break
  }
  const h=Math.max(0,(315-y)/4)
  const gust=1+r.gust/100*(.17*(maps[s.map].gust||1)*Math.sin(t*dt*1.84+s.turn)+.08*Math.sin(x/47))
  const wind=s.wind*4*(1+.006*h)*gust
  const rel=vx-wind,drag=.00041*(r.drag/100)*Math.hypot(rel,vy)/ammo.mass
  const ax=-drag*rel,ay=39.24*(r.gravity/100)-drag*vy-(maps[s.map].lift||0)*(r.lift/100)*Math.exp(-(((x-480)/64)**2))
  x+=vx*dt+.5*ax*dt*dt;y+=vy*dt+.5*ay*dt*dt
  vx+=ax*dt;vy+=ay*dt
  const q=target(s,x,y)
  if(q){
   if(q.b&&through.includes(q.b))continue
   // The final stone breaks at impact. Only the preceding stones are pierced.
   if(q.b&&ammo.breaker&&r.walls&&through.length+1<r.depth){
    pierced=q.i;through.push(q.b);vx*=.85;vy*=.85
   }else{hit=q;break}
  }
 }
 path.push({x,y})
 const v=Math.hypot(vx,vy)
 return {path,hit,x,y,through,pierced,split,ticks:t-start.t,direction:{x:vx/v,y:vy/v},energy:clamp(ammo.mass*(vx*vx+vy*vy)/23500,.28,1.7)}
}
export function problem(p,charge=p.charge,ball=p.ball){
 if(!p.gun)return 'Geschütz zerstört – im Markt ersetzen'
 if(!compatible(p.selected,ball)||(!p.ammo[ball]&&p.ammo[2]&&usableAmmo(p,p.selected)<0))
  return 'Clusterbomben brauchen einen Mörser. Geschütz wechseln oder andere Munition kaufen.'
 if(p.ammo[ball]<1)return 'Keine Munition – im Markt nachkaufen'
 if(p.powder<burn(p,charge))return 'Zu wenig Pulver – Ladung senken oder nachkaufen'
 return ''
}
// Scale projectile damage once. Magazine explosions have their own strength.
const shotDamage=.98
function blast(s,events,x,y,radius,power,{direct,ammo,store=false}={}){
 events.push({x,y,radius,store})
 const chain=[],r=s.rules
 for(let p of s.players){
  if(mirror(p.i,x)>276+radius)continue
  // A hit on a cannon also breaks stones under its carriage. Keep
  // damage to rooms and nearby guns centred on the actual impact.
  const carriage=direct?.i===p.i&&direct.key.startsWith('gun')&&!ammo.fragment
  const [cx,cy]=carriage?center(p,direct.key):[x,y]
  const size=ammo?radius/ammo.radius:1
  const strength=ammo?r.damage*r['power'+s.players[s.active].ball]/10000:1
  const core=carriage?(ammo.carriage||14):direct?.b?ammo.core||0:0
  const inner=core*size*Math.sqrt(strength)
  const broken=[]
  for(const b of p.blocks){
   const bx=mirror(p.i,b.x)
   const d=dist(x,y,bx,b.y)
   const solidHit=b===direct?.b||inner>0&&dist(cx,cy+(carriage?9:0),bx,b.y)<=inner
   if(!solidHit&&d>=radius)continue
   const loss=solidHit?shotDamage*(ammo?.fragment ? .58 : Math.min(1.6,strength)):power*1.18*(1-d/radius)**1.25
   b.hp=Math.max(0,b.hp-r.walls/100*loss)
   if(b.hp<=.05)broken.push({x:bx,y:b.y})
  }
  if(broken.length){
   events.push({broken})
   p.blocks=p.blocks.filter(b=>b.hp>.05)
  }
  for(let key of Object.keys(layouts[p.i])){
   const [cx,cy]=center(p,key,s.wind),d=dist(x,y,cx,cy)
   const exact=direct?.i===p.i&&direct.key===key
   if(!exact&&d>radius)continue
   const damage=exact?clamp(power,.43,1.28):Math.max(0,1-d/radius)*power
   if(key==='king'&&exact){
    p.king=false
    if(s.winner===null){s.winner=1-p.i;s.reason='king'}
   }
   if(key==='flag'&&p.flag&&(exact||damage>.13)){
    p.flag=false;events.push({msg:'Windfahne zerstört!'})
   }
   if(key.startsWith('gun')){
    const slot=p.slots[+key[3]]
    if(!slot.hp)continue
    // Splash and secondary explosions retain falloff. The direct-hit
    // guarantee is independent of the damage multiplier.
    let loss=Math.ceil(damage*54)
    if(exact&&!ammo?.fragment){
     const minimum=Math.ceil(cap(p)/r.gunHits)
     loss=ammo.breaker&&r.oneShot?slot.hp:r.gunHits===2?Math.max(minimum,loss):minimum
    }
    slot.hp=Math.max(0,slot.hp-loss)
    if(!slot.hp){
     demand(s,'guns',.8)
     p.mood=Math.max(0,p.mood-r.gunMood)
     events.push({msg:'Geschütz '+(+key[3]+1)+' zerstört!'})
    }else if(exact)events.push({msg:'Geschütz '+(+key[3]+1)+' beschädigt · '+slot.hp+' TP'})
    p.gun=p.slots[p.slot].hp
   }
   if(key==='powder'&&p.powder&&(exact||damage>.60)){
    chain.push([cx,cy,13+Math.min(12,Math.sqrt(p.powder)*1.4),1.05])
    p.mood=Math.max(0,p.mood-r.storeMood);p.powder=0;events.push({msg:r.stores?'Pulverkammer explodiert!':'Pulverkammer zerstört!'})
   }
   if(key==='ammo'&&p.ammo.some(Boolean)&&(exact||damage>.6)){
    chain.push([cx,cy,14+Math.min(9,p.ammo.reduce((a,b)=>a+b)),1.05])
    p.mood=Math.max(0,p.mood-r.storeMood);p.ammo.fill(0);events.push({msg:r.stores?'Munitionslager explodiert!':'Munitionslager zerstört!'})
   }
  }
 }
 if(r.stores)for(const [cx,cy,size,force] of chain)blast(s,events,cx,cy,size*r.stores/100,force*r.stores/100,{store:true})
}
const fragment={fragment:true,mass:.64,power:.68*.48,radius:9,crater:8}
function resolveImpact(s,p,shot,ammo,events){
 const g=p.selected,r=s.rules
 if(shot.through.length)for(const q of s.players){
  const broken=q.blocks.filter(b=>shot.through.includes(b)).map(b=>({x:mirror(q.i,b.x),y:b.y}))
  if(broken.length)events.push({broken})
  q.blocks=q.blocks.filter(b=>!shot.through.includes(b))
 }
 const power=shotDamage*ammo.power*1.06*1.22*(r.damage/100)*(r['power'+p.ball]/100)*shot.energy*(p.ruler===2?1.3:1)*(g===2?1.12:1)
 const size=g===1?1.15:1
 if(r.terrain&&!shot.hit&&solid(s.terrain,shot.x,shot.y)){
  const scale=(.85+.22*shot.energy)*r.terrain/100
  const terrain=excavate(s.terrain,shot,Math.round(ammo.crater*scale*size),Math.round((ammo.drill||0)*scale))
  shot.crater=terrain!==s.terrain
  s.terrain=terrain
 }
 if(shot.x>=0&&shot.x<=W)blast(s,events,shot.x,shot.y,ammo.radius*size*r.blast/100,power,{direct:shot.hit,ammo})
 if(ammo.fragment)return
 const count=events.reduce((n,e)=>n+(e.broken?.length||0),0)
 if(count){
  events.push({msg:count+(count===1?' Mauerstein':' Mauersteine')+' durchbrochen'})
 }else if(!shot.hit)events.push({msg:shot.x<0||shot.x>W?'Über die Burg hinaus!':shot.crater?'Krater im Gelände':shot.y>=386?'Ins Wasser gefallen':'Boden getroffen'})
 else if(shot.hit.b&&!events.some(e=>e.msg))events.push({msg:'Mauer getroffen'})
}
function scatter(s,p,shot,events){
 const {vx,vy}=shot.split,count=s.rules.fragments
 const speed=Math.hypot(vx,vy),pending=[]
 for(let i=0;i<count;i++){
  const lateral=(2*i/(count-1)-1)*s.rules.fan/100*24
  pending.push({...shot.split,vx:vx+vy/speed*lateral,vy:vy-vx/speed*lateral})
 }
 shot.fragments=[]
 // Resolve in time order, recalculating the surviving paths after a hit
 // so a later fragment can pass through a newly opened breach.
 while(pending.length){
  const paths=pending.map(start=>trace(s,fragment,start))
  const first=paths.reduce((a,b)=>a.ticks<=b.ticks?a:b)
  pending.splice(paths.indexOf(first),1)
  first.events=[]
  resolveImpact(s,p,first,fragment,first.events)
  events.push(...first.events)
  if(pending.length)first.frame={players:structuredClone(s.players),terrain:s.terrain}
  shot.fragments.push(first)
 }
 const hits=shot.fragments.filter(f=>f.hit?.i===1-p.i).length
 if(!events.some(e=>e.msg))events.push({msg:'Clusterbombe · '+hits+' von '+count+' Teilkugeln treffen die Burg'})
}
function next(s,events){
 if(s.winner!==null)return
 const r=s.rules
 s.turn++;s.active=1-s.active;s.round=Math.floor(s.turn/2)+1
 const p=s.players[s.active]
 if(s.turn>=2){
  const balance=settle(p)
  p.stats.revenue+=balance.taxes+balance.gold
  p.stats.upkeep+=balance.upkeep
  p.stats.population.push(p.population)
 }
 if(s.turn%2===0&&(s.round-1)%r.interval===0){
  reprice(s)
  if(r.volatility)events.push({msg:'Neue Marktpreise',market:true})
 }
 p.siege=r.economic&&supplyGap(s,p)>0?p.siege+1:0
 if(r.economic){
  if(p.money<=-r.credit)s.reason='debt'
  else if(p.population<=r.minPop)s.reason='population'
  else if(p.siege>=r.siege)s.reason='siege'
 }
 if(s.reason)s.winner=1-p.i
 p.placed=0
 readyGun(p,p.slot)
 if(s.turn%2===0)s.wind=Math.round((rnd(s)()-.5)*[114,190,223,138,120,193][s.map]*r.wind/100)/10||0
 s.angle=p.angle
}
export function apply(s,a){
 if(!a||typeof a!=='object'||s.winner!==null)return null
 const p=s.players[s.active],events=[]
 let shot
 switch(a.type){
  case 'buy':if(!buy(s,p,a.id))return null;break
  case 'tax':if(!Number.isInteger(a.n)||a.n<0||a.n>s.rules.maxTax)return null;p.tax=a.n;break
  case 'gun':if(!Number.isInteger(a.n)||!p.slots[a.n])return null;selectGun(p,a.n);break
  case 'ball':if(!Number.isInteger(a.n)||!p.ammo[a.n]||!compatible(p.selected,a.n))return null;p.ball=a.n;break
  case 'place':{
   if(!p.stones||p.placed>=buildLimit(p))return null
   const site=sites(s,p).find(b=>b.x===a.x&&b.y===a.y)
   if(!site)return null
   const b=p.blocks.find(b=>b.x===site.x&&b.y===site.y)
   if(b)b.hp=1
   else p.blocks.push(site)
   demand(s,'stones',1);demand(s,'wood',.09)
   p.stones--;p.placed++;p.stats.placed++;break
  }
  case 'pass':events.push({msg:names[p.i]+' setzt aus'});next(s,events);break
  case 'shoot':{
   if(!Number.isInteger(a.angle)||a.angle!==allowed(p.selected,a.angle)||
     !Number.isInteger(a.charge)||a.charge<1||a.charge>s.rules.maxCharge||problem(p,a.charge))return null
   p.angle=a.angle;p.charge=a.charge
   shot=flight(s,p.angle,p.charge,p.ball)
   shot.explosive=p.ball===1
   p.last={slot:p.slot,angle:p.angle,charge:p.charge,wind:p.flag?s.wind:null,ball:p.ball,x:Math.round(shot.x),y:Math.round(shot.y)}
   const used=burn(p,p.charge)
   demand(s,'powder',used)
   demand(s,'ball'+p.ball,1)
   demand(s,'guns',.12)
   p.powder-=used;p.ammo[p.ball]--
   const before=s.players.map(defenses)
   if(shot.split){
    scatter(s,p,shot,events)
    const mean=key=>Math.round(shot.fragments.reduce((total,q)=>total+q[key],0)/shot.fragments.length)
    p.last.x=mean('x');p.last.y=mean('y')
   }else resolveImpact(s,p,shot,balls[p.ball],events)
   shot.losses=recordShot(s.players,p,shot,before,used)
   next(s,events);break
  }
  default:return null
 }
 s.angle=s.players[s.active].angle
 return {events,shot,passed:a.type==='pass'}
}

// Re-exported for existing consumers. The bot submits normal game actions.
export {bot} from './bot.js'
