import {maps,fort,layouts,flagX,mirror,W,surface,random} from './world.js'

export const guns=[
 {name:'Feldkanone',cost:125,speed:1,range:[5,80],length:24,desc:'Ausgewogen, für fast jede Flugbahn.'},
 {name:'Mörser',cost:170,speed:1.04,range:[43,85],length:18,desc:'Steile Schüsse, 25 % größerer Explosionsradius.'},
 {name:'Langrohr',cost:215,speed:1.17,range:[5,57],length:30,desc:'17 % mehr Tempo, stärkere Durchschlagskraft.'}
]
export const balls=[
 {name:'Vollkugel',mass:1,power:1,radius:17,cost:32,qty:5,desc:'Günstige Eisenkugel mit hoher Wucht.',tint:'#c7d4e6'},
 {name:'Sprengkugel',mass:1.12,power:1.25,radius:31,cost:52,qty:2,desc:'Sprengt große Lücken und beschädigt Lager.',tint:'#ff7948'},
 {name:'Brandkugel',mass:.91,power:.8,radius:18,cost:45,qty:2,desc:'Brennt zwei Züge lang und kann Pulver entzünden.',tint:'#ffcb28'},
 {name:'Brecher',mass:1.26,power:1.6,radius:19,cost:66,qty:2,desc:'Durchbohrt bis zu drei Steinlagen vor dem Einschlag.',tint:'#64d0ff'}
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
export function newGame({map=0,royal=false,rulers=[0,1],seed=1}={}){
 const players=[0,1].map(i=>{
  const p=fort(i,map)
  p.ruler=royal?rulers[i]:-1
  if(p.ruler===2)p.ammo=[15,0,0,0]
  return Object.assign(p,{startBlocks:p.blocks.length,slots:[0,1,2,0].map(type=>({type,hp:cap(p)})),slot:2,gun:cap(p),selected:2,
   mood:80,tax:1,mine:0,mill:0,quarry:0,placed:0,angle:45,charge:9,ball:0,fires:[],last:null})
 })
 return {map,players,seed,active:0,royal,angle:45,turn:0,round:1,wind:maps[map].wind,winner:null}
}
export function income(p){
 let revenue=(36+p.mine*16)*[.74,1,1.46][p.tax]*(.4+p.mood*.0075)
 return {money:Math.round(revenue*(p.ruler===4?1.35:p.ruler===0?.85:1)),stones:1+p.quarry*3,
  powder:Math.floor((4+p.mill*5)*(p.ruler===1?.75:1)),mood:clamp(p.mood+[9,1,-14][p.tax],10,100)-p.mood}
}
export function products(s,p){
 const rate=[1,.85,1.15,.95,1.1][(s.round-1)%5]
 const stock=[
  ...balls.map((a,i)=>({id:'ball'+i,title:a.qty+' × '+a.name,cost:a.cost,ball:i})),
  {id:'powder',title:'20 kg Pulver',cost:36},
  {id:'stones',title:'12 Ziegel',cost:29},
  ...guns.map((a,i)=>({id:'gun'+i,title:a.name,cost:p.selected===i&&p.gun?Math.ceil(a.cost*(cap(p)-p.gun)/cap(p)*.7):a.cost,gun:i})),
  {id:'flag',title:'Windfahne',cost:p.flag?0:45},
  {id:'mine',title:'Goldmine',cost:80+45*p.mine,bonus:'+16 Gold vor Steuern'},
  {id:'mill',title:'Pulvermühle',cost:70+35*p.mill,bonus:'+5 kg Pulver'},
  {id:'quarry',title:'Steinbruch',cost:48+32*p.quarry,bonus:'+3 Ziegel'}
 ]
 return stock.map(item=>({...item,price:Math.round(item.cost*(item.bonus?1:rate)*(p.ruler===1?.8:1)),max:!!item.bonus&&p[item.id]===3}))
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
 p.money-=a.price
 if(a.gun!==undefined){
  p.slots[p.slot]={hp:cap(p),type:a.gun}
  selectGun(p,p.slot)
 }else if(a.ball!==undefined)p.ammo[a.ball]+=balls[a.ball].qty
 else if(a.id==='flag')p.flag=true
 else if(a.bonus)p[id]++
 else p[id]+=id==='stones'?12:20
 return true
}
const dist=(x,y,px,py)=>Math.hypot(x-px,y-py)
export const center=(p,key,wind=0)=>[mirror(p.i,key==='flag'?flagX(p.i,wind):layouts[p.i][key][0]),p.ground+layouts[p.i][key][1]]
export function target(s,x,y){
 for(let p of s.players){
  const u=mirror(p.i,x)
  if(u>273||y<p.ground-170)continue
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
export function flight(s,a,charge,ball,preview=false){
 const p=s.players[s.active],g=guns[p.selected],ammo=balls[ball],dir=p.i?-1:1
 const rad=a*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad)
 let [x,y]=center(p,gunKey(p))
 x+=co*(g.length+4)*dir;y-=si*(g.length+4)
 const speed=49*g.speed*Math.sqrt(charge/(ammo.mass*(1+charge*.008)))
 let vx=speed*co*dir,vy=-speed*si
 const path=[],through=[],limit=preview?230:2000
 const dt=1/120
 let hit=null
 for(let t=0;t<limit;t++){
  if(t%3===0)path.push({x,y})
  if(x<-5||x>W+5||y>=surface(s.map,x))break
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
   if(q.b&&ball===3&&through.length<3){
    through.push(q.b);vx*=.89;vy*=.89
   }else{hit=q;break}
  }
 }
 path.push({x,y})
 return {path,hit,x,y,through,energy:clamp(ammo.mass*(vx*vx+vy*vy)/23500,.28,1.7)}
}
export function problem(p,charge=p.charge,ball=p.ball){
 if(!p.gun)return 'Geschütz zerstört – im Markt ersetzen'
 if(p.ammo[ball]<1)return 'Keine Munition – im Markt nachkaufen'
 if(p.powder<burn(p,charge))return 'Zu wenig Pulver – Ladung senken oder nachkaufen'
 return ''
}
function blast(s,events,x,y,radius,power,direct=null,fire=false){
 events.push({x,y,radius,fire})
 const chain=[]
 for(let p of s.players){
  if(mirror(p.i,x)>276+radius)continue
  for(let b of p.blocks){
   const d=dist(x,y,mirror(p.i,b.x),b.y)
   if(d<radius||b===direct?.b)b.hp=Math.max(0,b.hp-(b===direct?.b?1:power*1.65*(1-d/radius)))
  }
  p.blocks=p.blocks.filter(b=>b.hp>.05)
  for(let key of Object.keys(layouts[p.i])){
   const [cx,cy]=center(p,key,s.wind),d=dist(x,y,cx,cy)
   const exact=direct?.i===p.i&&direct.key===key
   if(!exact&&d>radius)continue
   const damage=exact?1:Math.max(0,1-d/radius)*power
   if(key==='king'&&(exact||damage>.69)){
    p.king=false
    if(s.winner===null)s.winner=1-p.i
   }
   if(key==='flag'&&p.flag&&(exact||damage>.13)){
    p.flag=false;events.push({msg:'Windfahne zerstört!'})
   }
   if(key.startsWith('gun')){
    const slot=p.slots[+key[3]]
    if(!slot.hp)continue
    slot.hp=Math.max(0,slot.hp-Math.ceil(damage*115))
    if(!slot.hp)events.push({msg:'Geschütz '+(+key[3]+1)+' zerstört!'})
    p.gun=p.slots[p.slot].hp
   }
   if(key==='powder'&&p.powder&&(exact||damage>.45||fire&&d<radius)){
    chain.push([cx,cy,23+Math.min(28,Math.sqrt(p.powder)*2.7),1.55])
    p.powder=0;events.push({msg:'Pulverkammer explodiert!'})
   }
   if(key==='ammo'&&p.ammo.some(Boolean)&&(exact||damage>.46)){
    chain.push([cx,cy,24+Math.min(16,p.ammo.reduce((a,b)=>a+b)),1.35])
    p.ammo.fill(0);events.push({msg:'Munitionslager explodiert!'})
   }
  }
 }
 for(let args of chain)blast(s,events,...args)
}
function next(s,events){
 if(s.winner!==null)return
 s.turn++;s.active=1-s.active;s.round=Math.floor(s.turn/2)+1
 const p=s.players[s.active]
 if(s.turn>=2){
  const change=income(p)
  for(let id in change)p[id]+=change[id]
  for(const f of p.fires){
   blast(s,events,f.x,f.y,19,.55,null,true)
   f.ttl--
  }
  p.fires=p.fires.filter(f=>f.ttl)
 }
 p.placed=0
 if(!p.gun&&p.slots.some(q=>q.hp))selectGun(p,p.slots.findIndex(q=>q.hp))
 if(!p.ammo[p.ball])p.ball=Math.max(0,p.ammo.findIndex(Boolean))
 if(p.powder<burn(p,p.charge))p.charge=clamp(p.powder,1,20)
 if(!s.active)s.wind=Math.round((rnd(s)()-.5)*[114,190,223,138,120,193][s.map])/10
 s.angle=p.angle
}
export function apply(s,a){
 if(!a||typeof a!=='object'||s.winner!==null)return null
 const p=s.players[s.active],events=[]
 let shot
 switch(a.type){
  case 'buy':if(!buy(s,p,a.id))return null;break
  case 'tax':if(![0,1,2].includes(a.n))return null;p.tax=a.n;break
  case 'gun':if(!Number.isInteger(a.n)||!p.slots[a.n])return null;selectGun(p,a.n);break
  case 'ball':if(!Number.isInteger(a.n)||!p.ammo[a.n])return null;p.ball=a.n;break
  case 'place':{
   if(!p.stones||p.placed>=buildLimit(p))return null
   const site=sites(s,p).find(b=>b.x===a.x&&b.y===a.y)
   if(!site)return null
   const b=p.blocks.find(b=>b.x===site.x&&b.y===site.y)
   if(b)b.hp=1
   else p.blocks.push(site)
   p.stones--;p.placed++;break
  }
  case 'pass':p.money+=15;next(s,events);break
  case 'shoot':{
   if(!Number.isInteger(a.angle)||a.angle!==allowed(p.selected,a.angle)||
     !Number.isInteger(a.charge)||a.charge<1||a.charge>20||problem(p,a.charge))return null
   p.angle=a.angle;p.charge=a.charge
   shot=flight(s,p.angle,p.charge,p.ball)
   p.last={slot:p.slot,angle:p.angle,charge:p.charge,wind:s.wind,ball:p.ball}
   p.powder-=burn(p,p.charge);p.ammo[p.ball]--
   const ammo=balls[p.ball],g=p.selected
   if(shot.through.length)for(let q of s.players)q.blocks=q.blocks.filter(b=>!shot.through.includes(b))
   const power=ammo.power*shot.energy*(p.ruler===2?1.3:1)*(g===2?1.18:1)
   if(shot.x>=0&&shot.x<=W)blast(s,events,shot.x,shot.y,ammo.radius*(g===1?1.25:1),power,shot.hit,p.ball===2)
   if(p.ball===2&&shot.hit)s.players[shot.hit.i].fires.push({x:shot.x,y:shot.y,ttl:2})
   if(!shot.hit)events.push({msg:'Daneben!'})
   next(s,events);break
  }
  default:return null
 }
 s.angle=s.players[s.active].angle
 return {events,shot}
}

// CPU plans with the same simulator as the human player. It only estimates
// wind after losing its flag. Aim scatter decreases with each round.
export function bot(s,difficulty=1){
 const p=s.players[s.active],enemy=s.players[1-s.active],rand=rnd(s,7531)
 const actions=[]
 const act=a=>{if(apply(s,a))actions.push(a)}
 const buy=id=>act({type:'buy',id})
 if(!p.flag)buy('flag')
 if(!p.slots.some(q=>q.hp))buy('gun0')
 if(p.powder<17)buy('powder')
 if(!p.ammo[3])buy('ball3')
 if(!p.ammo[1])buy('ball1')
 if(!p.ammo.some(Boolean))buy('ball0')
 if(s.round===1)buy('mine')
 if(p.money>165&&p.mill<2)buy('mill')
 if(p.money>195&&p.slots.some(q=>!q.hp)){
  act({type:'gun',n:p.slots.findIndex(q=>!q.hp)});buy('gun0')
 }
 const close=sites(s,p).filter(b=>b.x<265).sort((a,b)=>dist(a.x,a.y,94,p.ground)-dist(b.x,b.y,94,p.ground))
 for(const b of close.slice(0,2))act({type:'place',x:b.x,y:b.y})
 const pass=()=>actions.concat({type:'pass'})
 if(!p.slots.some(q=>q.hp)||!p.powder||!p.ammo.some(Boolean))return pass()
 const b=[3,1,3,0,2][Math.floor(rand()*5)]
 act({type:'ball',n:p.ammo[b]?b:p.ammo.findIndex(Boolean)})
 const [tx,ty]=center(enemy,'king')
 let best=null,score=-Infinity
 const guess={...s,wind:p.flag?s.wind:0}
 const samples=[60,118,202][difficulty]
 for(let k=0;k<samples;k++){
  const j=k%4
  if(!p.slots[j].hp)continue
  selectGun(p,j)
  const angle=allowed(p.selected,Math.floor(19+rand()*59))
  const charge=Math.min(6+Math.floor(rand()*15),p.powder)
  const q=flight(guess,angle,charge,p.ball)
  if(!q.hit||q.hit.i!==enemy.i)continue
  const pts=({king:999,powder:70,ammo:36,flag:15}[q.hit.key]||0)+(q.hit.key.startsWith('gun')?30:0)-dist(q.x,q.y,tx,ty)+rand()*30
  if(pts>score){best={j,angle,charge};score=pts}
 }
 if(!best)best={j:p.slots.findIndex(q=>q.hp),angle:42,charge:Math.min(13,p.powder)}
 act({type:'gun',n:best.j})
 const error=[9,4,1][difficulty]*Math.max(.35,1-s.round*.045)
 return actions.concat({type:'shoot',angle:allowed(p.selected,Math.round(best.angle+(rand()-.5)*error)),charge:best.charge})
}
