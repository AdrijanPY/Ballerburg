import {newMarket,quote,demand,recordPurchase,reprice,interval} from './market.js'
import {income,limits,settle} from './economy.js'
export {income} from './economy.js'
import {maps,fort,layouts,flagX,mirror,W,H,random} from './world.js'
import {terrainFor,solid,excavate} from './terrain.js'

export const guns=[
 {name:'Feldkanone',cost:80,speed:1,range:[5,80],length:24,desc:'Ausgewogen, für fast jede Flugbahn.'},
 {name:'Mörser',cost:115,speed:1.04,range:[43,85],length:18,desc:'Steile Schüsse, 15 % größerer Explosionsradius.'},
 {name:'Langrohr',cost:145,speed:1.17,range:[5,57],length:30,desc:'17 % mehr Tempo, stärkere Durchschlagskraft.'}
]
export const balls=[
 {name:'Vollkugel',mass:1,power:.68,radius:11,crater:15,cost:27,qty:3,desc:'Preiswert. Beschädigt eine kleine Stelle.',tint:'#c7d4e6'},
 {name:'Sprengkugel',mass:1.12,power:.9,radius:18,crater:24,cost:24,qty:1,desc:'Trifft mehrere Steine und sprengt breite Krater.',tint:'#ff7948'},
 {name:'Brandkugel',mass:.91,power:.42,radius:10,crater:12,cost:18,qty:1,desc:'Brennt zwei Züge lang und kann Pulver entzünden.',tint:'#ffcb28'},
 {name:'Brecher',mass:1.26,power:.95,radius:9,crater:13,cost:31,qty:1,breaksGun:true,wallDepth:5,drill:32,
  desc:'Ein Volltreffer zerstört das Geschütz sofort. Bricht bis zu fünf Steine in Schussrichtung.',tint:'#64d0ff'}
]
export const kings=[
 {name:'Konrad',title:'Baumeister',plus:'Doppelt so viele Steine pro Zug',minus:'15 % weniger Steuern',hair:'#804227'},
 {name:'Aurelia',title:'Händlerin',plus:'20 % Rabatt im Markt',minus:'25 % weniger Pulver aus der Mühle',hair:'#ffc746'},
 {name:'Ragnar',title:'Eisenfaust',plus:'30 % mehr Schaden',minus:'Startet ohne Spezialmunition',hair:'#ba4831'},
 {name:'Elara',title:'Alchemistin',plus:'25 % weniger Pulververbrauch',minus:'Geschütze haben nur 75 Trefferpunkte',hair:'#bf8ada'},
 {name:'Baldur',title:'Schatzmeister',plus:'35 % mehr Steuereinnahmen',minus:'Nur drei Steine pro Zug',hair:'#d0daf3'}
]
export const names=['Falkenstein','Rotfels']
export const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
export const cap=p=>p.ruler===3?75:100
export const buildLimit=p=>p.ruler===0?12:p.ruler===4?3:6
export const burn=(p,n)=>p.ruler===3?Math.ceil(.75*n):n
export const integrity=p=>Math.min(100,Math.round(p.blocks.reduce((s,b)=>s+b.hp,0)/p.startBlocks*100))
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
export function newGame({map=0,royal=false,rulers=[0,1],seed=1}={}){
 const players=[0,1].map(i=>{
  const p=fort(i,map)
  p.ruler=royal?rulers[i]:-1
  if(p.ruler===2)p.ammo=[5,0,0,0]
  return Object.assign(p,{startBlocks:p.blocks.length,slots:[0,1,2,0].map(type=>({type,hp:cap(p)})),slot:2,gun:cap(p),selected:2,
   population:200,mood:75,tax:20,siege:0,festival:false,mine:0,mill:0,quarry:0,placed:0,angle:45,charge:9,ball:0,fires:[],last:null})
 })
 return {map,terrain:terrainFor(map),players,seed,market:newMarket(),active:0,royal,angle:45,turn:0,round:1,wind:initialWind(map,seed),winner:null,reason:null}
}
export function products(s,p){
 const stock=[
  ...balls.map((a,i)=>({id:'ball'+i,title:a.qty+' × '+a.name,cost:a.cost,ball:i,qty:a.qty})),
  {id:'powder',title:'20 kg Pulver',cost:39},
  {id:'stones',title:'6 Ziegel',cost:24},
  ...guns.map((a,i)=>({id:'gun'+i,title:a.name,cost:p.selected===i&&p.gun?Math.ceil(a.cost*(cap(p)-p.gun)/cap(p)*.7):a.cost,gun:i,repair:p.selected===i&&p.gun>0})),
  {id:'flag',title:'Windfahne',cost:p.flag?0:45},
  {id:'mine',title:'Goldmine',cost:75+50*p.mine,bonus:'+13 Gold · 4 Unterhalt'},
  {id:'mill',title:'Pulvermühle',cost:67+40*p.mill,bonus:'+5 kg · 3 Unterhalt'},
  {id:'quarry',title:'Steinbruch',cost:52+35*p.quarry,bonus:'+2 Ziegel · 3 Unterhalt'},
  {id:'festival',title:'Stadtfest',cost:32,bonus:'+12 Zufriedenheit · einmal je Zug'}
 ]
 return stock.map(item=>({...item,...quote(s,item.id),price:Math.round(item.cost*quote(s,item.id).rate/100*(p.ruler===1?.8:1)),
  max:item.id==='festival'?p.festival||p.mood===100:!!item.bonus&&p[item.id]===3}))
}
// Only count a blockade when even the cheapest immediate resupply is
// unaffordable. A rich player who voluntarily saves ammunition is safe.
export function supplyGap(s,p){
 const offers=products(s,p)
 let need=0
 if(!p.slots.some(q=>q.hp))need+=Math.min(...offers.filter(q=>q.gun!==undefined).map(q=>q.price))
 if(!p.ammo.some(Boolean))need+=Math.min(...offers.filter(q=>q.ball!==undefined).map(q=>q.price))
 if(!p.powder)need+=offers.find(q=>q.id==='powder').price
 return Math.max(0,need-Math.max(0,p.money))
}
function selectGun(p,i){
 p.slot=i;p.selected=p.slots[i].type;p.gun=p.slots[i].hp;p.angle=allowed(p.selected,p.angle)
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
 if(a.gun!==undefined){
  p.slots[p.slot]={hp:cap(p),type:a.gun}
  selectGun(p,p.slot)
 }else if(a.ball!==undefined){
  p.ammo[a.ball]+=balls[a.ball].qty
  if(!p.ammo[p.ball])p.ball=a.ball
 }else if(a.id==='flag')p.flag=true
 else if(id==='festival'){p.festival=true;p.mood=Math.min(100,p.mood+12)}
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
 const rad=a*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad)
 let [x,y]=center(p,gunKey(p))
 x+=co*(g.length+4)*dir;y-=si*(g.length+4)
 const speed=49*g.speed*Math.sqrt(charge/(ammo.mass*(1+charge*.008)))
 let vx=speed*co*dir,vy=-speed*si
 const path=[],through=[],limit=2000
 const dt=1/120
 let hit=null
 for(let t=0;t<limit;t++){
  if(t%3===0)path.push({x,y})
  if(x<-5||x>W+5||y>=H||solid(s.terrain,x,y)||s.map!==0&&y>=386)break
  const h=Math.max(0,(315-y)/4)
  const gust=1+.17*(maps[s.map].gust||1)*Math.sin(t*dt*1.84+s.turn)+.08*Math.sin(x/47)
  const wind=s.wind*4*(1+.006*h)*gust
  const rel=vx-wind,drag=.00041*Math.hypot(rel,vy)/ammo.mass
  const ax=-drag*rel,ay=39.24-drag*vy-(maps[s.map].lift||0)*Math.exp(-(((x-480)/64)**2))
  x+=vx*dt+.5*ax*dt*dt;y+=vy*dt+.5*ay*dt*dt
  vx+=ax*dt;vy+=ay*dt
  const q=target(s,x,y)
  if(q){
   if(q.b&&through.includes(q.b))continue
   // The final stone breaks at impact. Only the preceding stones are pierced.
   if(q.b&&through.length+1<(ammo.wallDepth??1)){
    through.push(q.b);vx*=.85;vy*=.85
   }else{hit=q;break}
  }
 }
 path.push({x,y})
 const v=Math.hypot(vx,vy)
 return {path,hit,x,y,through,direction:{x:vx/v,y:vy/v},energy:clamp(ammo.mass*(vx*vx+vy*vy)/23500,.28,1.7)}
}
export function problem(p,charge=p.charge,ball=p.ball){
 if(!p.gun)return 'Geschütz zerstört – im Markt ersetzen'
 if(p.ammo[ball]<1)return 'Keine Munition – im Markt nachkaufen'
 if(p.powder<burn(p,charge))return 'Zu wenig Pulver – Ladung senken oder nachkaufen'
 return ''
}
function blast(s,events,x,y,radius,power,{direct,ammo,fire=false,store=false}={}){
 events.push({x,y,radius,fire,store})
 const chain=[]
 for(let p of s.players){
  if(mirror(p.i,x)>276+radius)continue
  for(let b of p.blocks){
   const d=dist(x,y,mirror(p.i,b.x),b.y)
   if(d<radius||b===direct?.b){
    const core=direct?.b===b||direct?.b&&radius>=18&&d<7
    b.hp=Math.max(0,b.hp-(core?1:power*1.18*(1-d/radius)**1.25))
   }
  }
  p.blocks=p.blocks.filter(b=>b.hp>.05)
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
    // A direct hit removes at least half the original HP, even after a
    // low-energy flight. Fire, splash and secondary blasts retain falloff.
    let loss=Math.ceil(damage*54)
    if(exact)loss=ammo.breaksGun?slot.hp:Math.max(Math.ceil(cap(p)/2),loss)
    slot.hp=Math.max(0,slot.hp-loss)
    if(!slot.hp){
     demand(s,'guns',.8)
     p.mood=Math.max(0,p.mood-3)
     events.push({msg:'Geschütz '+(+key[3]+1)+' zerstört!'})
    }else if(exact)events.push({msg:'Geschütz '+(+key[3]+1)+' beschädigt · ein weiterer Volltreffer genügt'})
    p.gun=p.slots[p.slot].hp
   }
   if(key==='powder'&&p.powder&&(exact||damage>.60||fire&&d<radius)){
    chain.push([cx,cy,13+Math.min(12,Math.sqrt(p.powder)*1.4),1.05])
    p.mood=Math.max(0,p.mood-5);p.powder=0;events.push({msg:'Pulverkammer explodiert!'})
   }
   if(key==='ammo'&&p.ammo.some(Boolean)&&(exact||damage>.6)){
    chain.push([cx,cy,14+Math.min(9,p.ammo.reduce((a,b)=>a+b)),1.05])
    p.mood=Math.max(0,p.mood-5);p.ammo.fill(0);events.push({msg:'Munitionslager explodiert!'})
   }
  }
 }
 for(let args of chain)blast(s,events,...args,{store:true})
}
function next(s,events){
 if(s.winner!==null)return
 s.turn++;s.active=1-s.active;s.round=Math.floor(s.turn/2)+1
 const p=s.players[s.active]
 if(s.turn>=2){
  settle(p)
  for(const f of p.fires){
   blast(s,events,f.x,f.y,10,.28,{fire:true})
   f.ttl--
  }
  p.fires=p.fires.filter(f=>f.ttl)
 }
 if(!s.active&&(s.round-1)%interval===0){
  reprice(s)
  events.push({msg:'Neue Marktpreise'})
 }
 p.siege=supplyGap(s,p)>0?p.siege+1:0
 if(p.money<=-limits.credit)s.reason='debt'
 else if(p.population<=limits.population)s.reason='population'
 else if(p.siege>=limits.siege)s.reason='siege'
 if(s.reason)s.winner=1-p.i
 p.placed=0
 if(!p.gun&&p.slots.some(q=>q.hp))selectGun(p,p.slots.findIndex(q=>q.hp))
 if(!p.ammo[p.ball])p.ball=Math.max(0,p.ammo.findIndex(Boolean))
 if(!s.active)s.wind=Math.round((rnd(s)()-.5)*[114,190,223,138,120,193][s.map])/10
 s.angle=p.angle
}
export function apply(s,a){
 if(!a||typeof a!=='object'||s.winner!==null)return null
 const p=s.players[s.active],events=[]
 let shot
 switch(a.type){
  case 'buy':if(!buy(s,p,a.id))return null;break
  case 'tax':if(!Number.isInteger(a.n)||a.n<0||a.n>limits.maxTax)return null;p.tax=a.n;break
  case 'gun':if(!Number.isInteger(a.n)||!p.slots[a.n])return null;selectGun(p,a.n);break
  case 'ball':if(!Number.isInteger(a.n)||!p.ammo[a.n])return null;p.ball=a.n;break
  case 'place':{
   if(!p.stones||p.placed>=buildLimit(p))return null
   const site=sites(s,p).find(b=>b.x===a.x&&b.y===a.y)
   if(!site)return null
   const b=p.blocks.find(b=>b.x===site.x&&b.y===site.y)
   if(b)b.hp=1
   else p.blocks.push(site)
   demand(s,'stones',1);demand(s,'wood',.09)
   p.stones--;p.placed++;break
  }
  case 'pass':events.push({msg:names[p.i]+' setzt aus'});next(s,events);break
  case 'shoot':{
   if(!Number.isInteger(a.angle)||a.angle!==allowed(p.selected,a.angle)||
     !Number.isInteger(a.charge)||a.charge<1||a.charge>20||problem(p,a.charge))return null
   p.angle=a.angle;p.charge=a.charge
   shot=flight(s,p.angle,p.charge,p.ball)
   shot.explosive=p.ball===1
   p.last={slot:p.slot,angle:p.angle,charge:p.charge,wind:s.wind,ball:p.ball}
   demand(s,'powder',burn(p,p.charge))
   demand(s,'ball'+p.ball,1)
   demand(s,'guns',.12)
   p.powder-=burn(p,p.charge);p.ammo[p.ball]--
   const ammo=balls[p.ball],g=p.selected
   if(shot.through.length)for(let q of s.players)q.blocks=q.blocks.filter(b=>!shot.through.includes(b))
   const power=ammo.power*shot.energy*(p.ruler===2?1.3:1)*(g===2?1.08:1)
   const size=g===1?1.15:1
   if(!shot.hit&&solid(s.terrain,shot.x,shot.y)){
    const scale=.85+.22*shot.energy
    const terrain=excavate(s.terrain,shot,Math.round(ammo.crater*scale*size),Math.round((ammo.drill||0)*scale))
    shot.crater=terrain!==s.terrain
    s.terrain=terrain
   }
   if(shot.x>=0&&shot.x<=W)blast(s,events,shot.x,shot.y,ammo.radius*size,power,{direct:shot.hit,ammo,fire:p.ball===2})
   if(p.ball===2&&shot.hit)s.players[shot.hit.i].fires.push({x:shot.x,y:shot.y,ttl:2})
   if(shot.through.length){
    const count=shot.through.length+(shot.hit?.b?1:0)
    events.push({msg:count+(count===1?' Mauerstein':' Mauersteine')+' durchbrochen'})
   }else if(!shot.hit)events.push({msg:shot.x<0||shot.x>W?'Über die Burg hinaus!':shot.crater?'Krater im Gelände':shot.y>=386?'Ins Wasser gefallen':'Fundament getroffen'})
   else if(shot.hit.b&&!events.some(e=>e.msg))events.push({msg:'Mauer getroffen'})
   next(s,events);break
  }
  default:return null
 }
 s.angle=s.players[s.active].angle
 return {events,shot,passed:a.type==='pass'}
}

// CPU plans with the same simulator as the human player. It only estimates
// wind after losing its flag. Aim scatter decreases with each round.
export function bot(s,difficulty=1){
 const p=s.players[s.active],enemy=s.players[1-s.active],rand=rnd(s,7531)
 const actions=[]
 const act=a=>{if(apply(s,a))actions.push(a)}
 const buy=id=>act({type:'buy',id})
 const price=id=>products(s,p).find(a=>a.id===id).price
 const tax=p.mood<58?15:p.siege||p.money<30&&p.mood>=69?27:p.population<180?16:23
 if(p.tax!==tax)act({type:'tax',n:tax})
 const pass=()=>actions.concat({type:'pass'})
 if(!p.slots.some(q=>q.hp))buy('gun0')
 if(!p.slots.some(q=>q.hp))return pass()
 if(!p.ammo.some(Boolean))buy('ball0')
 if(p.powder<burn(p,13))buy('powder')
 if(!p.ammo.some(Boolean)||p.powder<burn(p,7))return pass()
 if(!p.flag&&p.money>=price('flag')+18)buy('flag')
 if(p.mood<60&&p.money>=70)buy('festival')
 // Keep a buffer for the next shot. Productive investments pay off over time.
 const rounds=p.ammo.reduce((a,b)=>a+b)
 const reserve=(p.powder<17?price('powder'):0)+(rounds<2?price('ball0'):0)+5
 if(!p.mine&&p.money>=price('mine')+reserve)buy('mine')
 else if(p.mill<2&&p.money>=price('mill')+Math.max(0,reserve-income(p).money))buy('mill')
 else if(p.mine<2&&p.money>=price('mine')+reserve)buy('mine')
 if(p.money>=price('gun0')+reserve&&p.slots.filter(q=>q.hp).length<3){
  act({type:'gun',n:p.slots.findIndex(q=>!q.hp)});buy('gun0')
 }
 if(p.stones&&s.round%2===0){
  const close=sites(s,p).filter(b=>b.x<265&&dist(b.x,b.y,94,p.ground)<42)
  close.sort((a,b)=>dist(a.x,a.y,94,p.ground)-dist(b.x,b.y,94,p.ground))
  if(close.length)act({type:'place',x:close[0].x,y:close[0].y})
 }
 const specials=[1,2,3].sort((a,b)=>quote(s,'ball'+a).rate-quote(s,'ball'+b).rate)
 const b=rand()<.58?(rand()<.55?3:specials[Math.floor(rand()*2)]):0
 if(b&&!p.ammo[b]&&p.money>=price('ball'+b)+reserve+(p.mill?0:60))buy('ball'+b)
 act({type:'ball',n:p.ammo[b]?b:p.ammo.findIndex(Boolean)})
 const [tx,ty]=center(enemy,'king')
 let best=null,score=-Infinity
 const guess={...s,wind:p.flag?s.wind:0}
 const maxCharge=Array.from({length:20},(_,i)=>20-i).find(n=>burn(p,n)<=p.powder)
 const samples=[65,120,200][difficulty]+Math.min(80,Math.max(0,s.round-25)*3)
 for(let k=0;k<samples;k++){
  const j=k%4
  if(!p.slots[j].hp)continue
  selectGun(p,j)
  const high=![0,2].includes(s.map)
  const angle=allowed(p.selected,Math.floor(high?37+rand()*36:19+rand()*58))
  const charge=Math.min(6+Math.floor(rand()*15),maxCharge)
  const q=flight(guess,angle,charge,p.ball)
  if(!q.hit||q.hit.i!==enemy.i)continue
  const pts=({king:999,powder:55,ammo:36,flag:15}[q.hit.key]||0)+(q.hit.key.startsWith('gun')?30:0)-dist(q.x,q.y,tx,ty)-charge*(p.money<65?3:1)+rand()*20
  if(pts>score){best={j,angle,charge};score=pts}
 }
 if(!best&&maxCharge<12)return pass()
 if(!best)best={j:p.slots.findIndex(q=>q.hp),angle:45,charge:Math.min(13,maxCharge)}
 act({type:'gun',n:best.j})
 const error=[9,4,1][difficulty]*Math.max(.2,1-s.round*.045)
 return actions.concat({type:'shoot',angle:allowed(p.selected,Math.round(best.angle+(rand()-.5)*error)),charge:best.charge})
}
