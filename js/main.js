import {hitNotice} from './feedback.js'
import {scoreboard} from './results.js'
import {marketInfo,changeLabel,warning,budgetPanel,project,supplyWarning} from './budget.js'
import {defaults,presetName} from './rules.js'
import {ruleSummary,editRules,thumbnail} from './custom.js'
import {initUI,$,all,svg} from './ui.js'
import {icon} from './art.js'
import {W,H,layouts,maps,mirror} from './world.js'
import {draw} from './scene.js'
import {compatible,gunFor,newGame,apply,bot,integrity,allowed,clamp,products,sites,target,center,gunKey,
 guns,balls,kings,cap,buildLimit,burn,problem,names,ammoDetails,income} from './game.js'
import {wake,report,impact,separate,silence,durationFor,emit,rubble,step,burst} from './effects.js'
import {connect,generate} from './network.js'

initUI()
const canvas=$('#scene'),ctx=canvas.getContext('2d'),dialog=$('dialog')
canvas.width=W;canvas.height=H
const makeSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]
let config={rules:defaults,map:0,royal:false,rulers:[0,1],seed:makeSeed()},draft,mode='cpu',level=1,service=0
let cpuTurn=null
let state=newGame(config),room,pending,building=false,anim=null,autoAt=0,onlineReady=false
let muted=false,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let fx={debris:[]},inbox=[],toastTimer,endTimer,screen='',previous=0
const playing=()=>state.players[state.active]
const side=()=>mode==='local'?state.active:mode==='online'?room?.local??0:0
const user=()=>state.players[side()]
const myTurn=()=>state.active===side()&&!anim&&state.winner===null&&(mode!=='online'||onlineReady)
const fmt=v=>v.toFixed(1).replace('.',',')
const img=(name,i=0,override)=>'<img alt="" src="'+icon(name,i,override)+'">'
const money=n=>img('coin')+' '+n
const ammoPic=i=>icon('ball',0,{a:balls[i].tint,b:i?balls[i].tint:'#8995ac'})
const percent=(p,n)=>Math.round(p.slots[n].hp/cap(p)*100)
function toast(msg,notice){
 const el=$('#toast')
 el.classList.toggle('hit',!!notice)
 clearTimeout(toastTimer)
 if(notice){
  el.style.setProperty('--accent',notice.side?'#ff878e':'#64bcff')
  el.innerHTML=img(notice.icon,notice.side)+'<div><strong></strong><span></span></div>'
  el.querySelector('strong').textContent=notice.title
  el.querySelector('span').textContent=[...notice.details,msg].filter(Boolean).join(' · ')
  el.classList.add('on')
  toastTimer=setTimeout(()=>toast(''),2900)
  return
 }
 el.textContent=msg
 el.classList.toggle('on',!!msg)
 if(msg)toastTimer=setTimeout(()=>toast(''),2400)
}
function view(n){
 $('main').dataset.view=n
 all('#views button').forEach((b,i)=>b.classList.toggle('chosen',i===n))
}
all('#views button').forEach((b,i)=>b.onclick=()=>view(i))
function reset(kind,cfg,difficulty=level){
 view(1);$('main').classList.remove('firing');mode=kind;config=cfg;level=difficulty
 clearTimeout(endTimer)
 cpuTurn=null
 state=newGame(cfg);anim=null;inbox=[];building=false;fx={debris:[]}
 if(kind!=='online'){room?.close();room=null}
 close();toast('');sync()
}
function updateAim(){
 const p=user()
 for(const [id,value] of [['angle',p.angle],['charge',p.charge]]){
  const el=$('#'+id)
  if(id==='angle')[el.min,el.max]=guns[p.selected].range
  else el.max=state.rules.maxCharge
  el.value=value
  el.style.setProperty('--value',100*(value-el.min)/(el.max-el.min)+'%')
 }
 $('#degrees').textContent=p.angle+'°'
 $('#kg').textContent=p.charge+(burn(p,p.charge)===p.charge?'':'→'+burn(p,p.charge))+' kg'
 $('#charge').title='Verbrauch: '+burn(p,p.charge)+' kg'
 state.angle=playing().angle
 const reason=problem(p)
 $('#fire').title=reason||'Schießen (Leertaste)'
 if(state.winner!==null){
  $('#fire').disabled=false
  $('#fire').title='Statistik erneut öffnen'
  $('#fire span').textContent='Statistik'
  $('#fire i').innerHTML=svg('book')
  return
 }
 $('#fire span').textContent=building?'Fertig':reason?'Markt':'Feuer!'
}
function updateAlerts(p,turn){
 const alert=$('#alerts')
 const gap=turn?supplyWarning(state,p):''
 alert.replaceChildren()
 if(gap){
  const notice=document.createElement('button')
  notice.id='shortage'
  notice.classList.toggle('urgent',p.siege===state.rules.siege-1)
  notice.textContent=gap
  notice.onclick=()=>market(2)
  alert.append(notice)
 }

}
function sync(){
 const p=user(),turn=myTurn()
 $('#rule').textContent=(state.royal?'Königsduell':'Classic')+(presetName(state.rules)==='Standard'?'':' *')
 $('#opponent').textContent=({cpu:'Gegen CPU',local:'Lokal',online:'Online'})[mode]
 $('#cpuReport').hidden=mode!=='cpu'
 $('#round').textContent=state.round
 $('main').dataset.sky=maps[state.map].sky
 const wind=state.wind
 $('#wind').innerHTML=p.flag?svg('wind')+'<span>'+fmt(Math.abs(wind))+' m/s</span>'+svg(wind<0?'back':'arrow'):'<span>Fahne fehlt</span>'
 all('.score').forEach((el,i)=>{
  const q=state.players[i],hp=integrity(q)
  el.querySelector('.health b').style.width=hp+'%'
  el.querySelector('.health span').textContent=hp+'%'
  el.querySelector('.name span').textContent=state.royal?kings[q.ruler].name:names[i]
  el.querySelector('small').textContent=mode==='local'?'P'+(i+1):i===side()?'DU':mode==='cpu'?'CPU':'P'+(i+1)
 })
 $('#money').textContent=p.money;$('#supply').textContent=p.powder+' kg';$('#stones').textContent=p.stones
 $('#people').textContent=p.population
 $('#mood').textContent=p.mood+' %'
 $('#economy').classList.toggle('alert',p.mood<60||p.money<0||!!p.siege)
 $('#economy').setAttribute('aria-label',p.population+' Einwohner, '+p.mood+' % Zufriedenheit. Wirtschaft öffnen')
 $('#money').classList.toggle('down',p.money<0)
 $('#supply').classList.toggle('down',p.powder<9)
 $('#turn img').src=icon('flag',state.active)
 $('#turn span').textContent=building?'Bauen · '+(buildLimit(p)-p.placed):anim?'Im Flug':state.winner!==null?'Spielende':
  mode==='online'&&!onlineReady?'Verbinde …':mode==='local'?'Spieler '+(state.active+1):turn?'Dein Zug':mode==='cpu'?'CPU am Zug':'Gegner am Zug'
 $('#gun span').textContent=(p.slot+1)+' · '+guns[p.selected].name
 $('#ammo').classList.toggle('cluster',p.ball===2)
 $('#ammo span').textContent=balls[p.ball].name;$('#ammo em').textContent=p.ammo[p.ball]
 $('#ammo img').src=ammoPic(p.ball)
 $('#build').innerHTML=img('hammer')+(building?'Fertig':'Bauen')
 for(const el of all('#controls button,#controls input,.tools button,#economy'))el.disabled=!turn||building&&!['build','fire'].includes(el.id)
 $('#fire i').innerHTML=svg(building?'close':'target')
 if(!buildLimit(p))$('#build').disabled=true
 updateAim()
 updateAlerts(p,turn&&!building)
 fx.sites=building?sites(state,p):[]
 if(mode==='cpu'&&state.active===1&&!anim)autoAt=performance.now()+1250
}
function action(a,remote=false){
 if(anim||state.winner!==null||!remote&&!myTurn())return false
 // Terrain is replaced on impact. Keep the old mask throughout the flight.
 const {terrain,...rest}=state
 const before=a.type==='shoot'?{...structuredClone(rest),terrain}:null
 const result=apply(state,a)
 if(!result)return false
 if(mode==='online'&&!remote)room.submit(a)
 if(result.shot){
  if($('#toast').classList.contains('hit'))toast('')
  view(1)
  const p=before.players[before.active]
  before.angle=a.angle;p.angle=a.angle
  const shot=result.shot
  const ticks=shot.ticks+(shot.fragments?.at(-1).ticks||0)
  anim={before,result,ticks,start:performance.now(),duration:durationFor(ticks/3+1,reduced),landed:0}
  if(!muted)report(p)
  $('main').classList.add('firing')
  if(!reduced)emit(fx,shot.path[0].x,shot.path[0].y,18,true)
  $('#tip').hidden=true
  all('#controls button,#controls input,.tools button,#economy').forEach(el=>el.disabled=true)
  $('#turn span').textContent='Im Flug'
 }else finish(result)
 return true
}
function hitEffects(shot,events){
 if(!muted)impact({shot,events})
 if(!reduced)for(const event of events){
  if(event.radius){
   emit(fx,event.x,event.y,event.radius)
   if(shot.hit||shot.crater||event.store)burst(fx,event,shot.fragment)
  }
  if(event.broken)rubble(fx,event.broken)
 }
}
function finish(result){
 const notice=result.shot&&hitNotice(result.shot,anim.before.active)
 if(notice&&!reduced){
  const side=notice.side
  fx.labels=result.shot.losses[side].guns.map(g=>{
   const [x,y]=center(state.players[side],'gun'+(g.slot-1))
   return {x,y,age:0,loss:g.loss,destroyed:!g.hp}
  })
 }
 anim=null;fx.ball=null;fx.fragments=null;fx.recoil=0
 const msg=[...new Set(result.events.filter(e=>e.msg&&(!notice||e.market)).map(e=>e.msg))]
 if(result.shot&&!result.shot.fragments)hitEffects(result.shot,result.events)
 $('main').classList.remove('firing')
 if(result.shot||result.passed){
  const who=playing()
  if(who.money<0&&state.winner===null)msg.push('Schulden · '+Math.abs(who.money)+' Gold')
 }
 if(notice||msg.length)toast(msg.join(' · '),notice)
 sync()
 if(state.winner!==null){
  const ended=state
  // Leave the final impact visible before the results cover the field.
  if(result.shot&&!reduced)endTimer=setTimeout(()=>{if(state===ended&&!dialog.open)win()},900)
  else win()
 }
}
function fire(){
 if(state.winner!==null)return win()
 if(!myTurn()||dialog.open)return
 if(building)return build()
 const p=user(),reason=problem(p)
 if(reason){market(p.gun?0:1);return}
 action({type:'shoot',angle:p.angle,charge:p.charge})
}
function build(){
 if(!myTurn())return
 building=!building
 view(building?side()*2:1)
 if(building){
  if(!user().stones){building=false;return market()}
  toast('Gelbe Felder antippen, um Ziegel zu setzen.')
 }else toast('')
 sync()
}
function position(shot,tick){
 const pos=clamp(tick/3,0,shot.path.length-1),idx=Math.floor(pos)
 const u=shot.path[idx],v=shot.path[idx+1]||u,f=pos-idx
 return {x:u.x+(v.x-u.x)*f,y:u.y+(v.y-u.y)*f}
}
function animateCluster(shot,tick){
 if(!fx.fragments){
  fx.ball=null
  if(!muted)separate(shot.x)
  if(!reduced)emit(fx,shot.x,shot.y,11,true)
 }
 const parts=shot.fragments
 while(anim.landed<parts.length&&parts[anim.landed].ticks<=tick){
  const part=parts[anim.landed++]
  hitEffects({...part,fragment:true},part.events)
  if(part.frame)Object.assign(anim.before,part.frame)
 }
 fx.fragments=parts.slice(anim.landed).map(part=>position(part,tick))
}
function tick(t){
 const dt=Math.min(.05,(t-previous)/1000);previous=t
 if(anim){
  const {before,result,start,duration,ticks}=anim,elapsed=clamp((t-start)/duration,0,1)*ticks
  const shot=result.shot
  if(shot.fragments&&elapsed>=shot.ticks)animateCluster(shot,elapsed-shot.ticks)
  else fx.ball={...position(shot,elapsed),cluster:before.players[before.active].ball===2}
  fx.recoil=reduced?0:Math.max(0,1-(t-start)/230)
  if(elapsed>=ticks)finish(result)
 }else if(mode==='cpu'&&state.active===1&&state.winner===null&&!dialog.open&&t>autoAt){
  playCPU()
 }else if(mode==='online'&&inbox.length&&state.active!==side()&&state.winner===null){
  action(inbox.shift(),true)
 }
 step(fx,dt)
 const focusY=fx.ball?.y??Math.min(...(fx.fragments||[]).map(q=>q.y))
 const rise=reduced?0:Math.max(0,118-focusY)
 fx.rise=rise>0?rise:(fx.rise||0)*Math.exp(-dt*10)
 draw(ctx,anim?.before||state,reduced?0:t,fx)
 requestAnimationFrame(tick)
}
function place(x,y){
 const p=user()
 if(p.placed>=buildLimit(p)||!p.stones){build();toast('Keine Ziegel mehr für diesen Zug.');return}
 const q=sites(state,p).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
 if(!q||Math.hypot(q.x-x,q.y-y)>23)return
 action({type:'place',x:q.x,y:q.y})
 if(p.placed>=buildLimit(p)||!p.stones||!fx.sites.length)build()
}
function coords(e){
 const rect=canvas.getBoundingClientRect()
 return [(e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height]
}
let dragging=false
canvas.onpointerdown=e=>{
 if(!myTurn())return
 const [x,y]=coords(e),p=user()
 if(building)return place(mirror(side(),x),y)
 const u=mirror(side(),x)
 const j=p.slots.findIndex((_,j)=>Math.hypot(u-layouts[p.i]['gun'+j][0],y-p.ground-layouts[p.i]['gun'+j][1])<23)
 if(j!==-1){
  action({type:'gun',n:j})
  if(!p.gun)market(1)
  return
 }
 if(u>274&&u<686){dragging=true;canvas.setPointerCapture(e.pointerId);drag(e)}
}
function drag(e){
 const p=user(),[x,y]=coords(e),[cx,cy]=center(p,gunKey(p))
 const dx=(x-cx)*(side()?-1:1)
 p.angle=allowed(p.selected,Math.round(Math.atan2(cy-y,dx)*180/Math.PI))
 p.charge=clamp(Math.round(Math.hypot(dx,y-cy)/20),1,state.rules.maxCharge)
 updateAim()
}
canvas.onlostpointercapture=()=>{dragging=false}
canvas.onpointerup=canvas.onpointercancel=()=>{dragging=false}
canvas.onpointerleave=()=>$('#tip').hidden=true
canvas.onpointermove=e=>{
 const tip=$('#tip');tip.hidden=true
 if(dragging&&myTurn())return drag(e)
 if(anim||building||e.pointerType==='touch')return
 const [x,y]=coords(e),hit=target(state,x,y)
 if(!hit||hit.b)return
 const p=state.players[hit.i],slot=p.slots[+hit.key[3]]
 tip.textContent=slot?(+hit.key[3]+1)+' · '+guns[slot.type].name+' · '+slot.hp+' TP':({powder:'Pulverkammer',ammo:'Munitionslager',king:'König',flag:'Windfahne'})[hit.key]
 tip.hidden=false;tip.style.left=clamp(e.clientX,105,innerWidth-105)+'px';tip.style.top=e.clientY-42+'px'
}
for(let slider of all('.slider')){
 const el=slider.querySelector('input')
 el.oninput=()=>{if(myTurn()){user()[el.id]=+el.value;updateAim()}}
 slider.querySelectorAll('button').forEach((b,i)=>{
  b.onclick=()=>{i?el.stepUp():el.stepDown();el.oninput()}
 })
}
window.onkeydown=e=>{
 if(dialog.open)return
 if(e.key==='Escape'&&building)return build()
 if(!myTurn()||e.target.tagName==='BUTTON'||e.target.tagName==='INPUT'&&e.key.startsWith('Arrow'))return
 if(e.code==='Space'&&!e.repeat){e.preventDefault();if(!muted)wake();fire()}
 const delta={ArrowLeft:['angle',-1],ArrowRight:['angle',1],ArrowDown:['charge',-1],ArrowUp:['charge',1]}[e.key]
 if(delta){const el=$('#'+delta[0]);el.value=+el.value+delta[1];el.oninput()}
}
document.addEventListener('pointerdown',()=>{if(!muted)wake()})
$('#build').onclick=build
$('#fire').onclick=fire
$('#sound').onclick=()=>{
 muted=!muted;silence(muted)
 if(!muted)wake()
 $('#sound').innerHTML=svg(muted?'mute':'sound')
 $('#sound').title=muted?'Ton einschalten':'Ton ausschalten';$('#sound').setAttribute('aria-label',$('#sound').title)
}
$('#fullscreen').onclick=async()=>{
 try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}
 catch{toast('Vollbild wird hier nicht unterstützt.')}
}

function close(){
 pending?.close();pending=null
 screen='';dialog.close()
}
function panel(title,html,type=''){
 screen=type
 dialog.innerHTML='<div class="heading"><h2>'+title+'</h2><button aria-label="Schließen" id="close">'+svg('close')+'</button></div><section>'+html+'</section>'
 if(!dialog.open)dialog.showModal()
 $('#close').onclick=close
}
dialog.addEventListener('cancel',e=>{e.preventDefault();$('#close').click()})
dialog.onclick=e=>{if(e.target===dialog&&screen!=='end')$('#close').click()}
function on(id,fn){const el=$(id);if(el)el.onclick=fn}
const btn=(id,label,main=false)=>'<button id="'+id+'" class="'+(main?'primary':'')+'">'+label+'</button>'
const choices=(id,labels,current)=>'<div class="choices" id="'+id+'">'+labels.map((text,i)=>'<button data-n="'+i+'" class="'+(current===i?'chosen':'')+'">'+text+'</button>').join('')+'</div>'
const pick=(id,fn)=>all('#'+id+' button').forEach(b=>b.onclick=()=>fn(+b.dataset.n))
function select(type){
 const p=user(),gun=type==='gun'
 const elements=gun?p.slots:balls
 const hits=state.rules.gunHits
 const hint=gun?'':'<p>'+(hits===1?'Eine ganze Kugel zerstört jedes Geschütz mit einem Volltreffer.':(hits===2?'Zwei':hits)+' Volltreffer mit ganzen Kugeln zerstören ein Geschütz. Eine Reparatur setzt den Schaden zurück.')+'</p>'
 panel(gun?'Geschütz wählen':'Munition wählen',hint+'<div class="list">'+elements.map((el,i)=>{
  const a=gun?guns[el.type]:el
  const other=!gun&&!compatible(p.selected,i)
  const slot=other?gunFor(p,i):-1
  const desc=gun?a.desc+' '+a.range.join('–')+'°':other&&slot<0?'Nur mit Mörser. Zum Geschützmarkt.':other&&p.ammo[i]?'Zum Mörser auf Platz '+(slot+1)+' wechseln und laden.':ammoDetails(i,state.rules)
  const value=gun?percent(p,i)+' %':p.ammo[i]+' Stk.'
  return '<button data-n="'+i+'" class="row '+((gun?p.slot:p.ball)===i?'chosen':'')+'">'+
   (gun?img('cannon'):'<img alt="" src="'+ammoPic(i)+'">')+'<span><b>'+(gun?(i+1)+' · ':'')+a.name+'</b><small>'+desc+'</small></span><strong>'+value+'</strong></button>'
 }).join('')+'</div><div class="actions">'+btn('toMarket','Zum Markt')+'</div>')
 all('.row').forEach(b=>b.onclick=()=>{
  const n=+b.dataset.n
  if(!gun&&!compatible(p.selected,n)){
   const slot=gunFor(p,n)
   if(slot<0)return market(1)
   if(p.ammo[n]&&!action({type:'gun',n:slot}))return
  }
  if(action({type,n})&&(!gun||p.gun))close()
  else market(gun?1:0)
 })
 on('#toMarket',()=>market(gun?1:0))
}
function market(tab=0){
 const p=user(),list=products(state,p)
 const goods=tab===0?list.filter(q=>!q.bonus&&q.gun===undefined):tab===1?list.filter(q=>q.gun!==undefined):list.filter(q=>q.bonus)
 const html=goods.map(a=>{
  const g=a.gun!==undefined,full=a.max||!a.price
  let desc
  if(g)desc=a.repair?'Reparatur · '+p.gun+' / '+cap(p)+' TP':guns[a.gun].desc
  else if(a.bonus)desc=a.bonus+(a.id==='festival'?'':' · Stufe '+p[a.id]+'/3')
  else if(a.id==='flag')desc=p.flag?'Vorhanden':'Zerstört'
  else desc='Vorrat · '+(a.ball!==undefined?p.ammo[a.ball]:p[a.id]+(a.id==='powder'?' kg':''))
  if(a.ball===2||a.ball===3)desc+=' · '+ammoDetails(a.ball,state.rules)
  if(a.id==='mine'&&!full){
   const net=income({...p,mine:p.mine+1}).money-income(p).money
   desc+=' · '+(net>0?'+':'')+net+' Gold netto pro Zug'
  }
  const pic=g?'cannon':a.id==='stones'||a.id==='quarry'?'brick':a.id==='powder'||a.id==='mill'?'powder':a.id==='flag'?'flag':a.id==='festival'?'smile':'coin'
  return '<div class="row">'+(a.ball!==undefined?'<img alt="" src="'+ammoPic(a.ball)+'">':img(pic,p.i))+'<span><b>'+a.title+'</b><small>'+desc+'</small></span>'+changeLabel(a)+'<button class="price" aria-label="'+a.title+' · '+(full?'nicht verfügbar':a.price+' Gold')+'" data-id="'+a.id+'" '+(a.price>p.money||full?'disabled':'')+'>'+(full?(a.id==='festival'&&p.festival?'Gefeiert':'Max.'):money(a.price))+'</button></div>'
 }).join('')
 const issue=problem(p)
 panel('Markt <em>'+money(p.money)+'</em>',choices('tabs',['Vorräte','Geschütze','Wirtschaft'],tab)+
  warning(state,p)+marketInfo(state,p)+
  (tab===0&&issue?'<div class="risk">'+issue+'</div>':'')+
  (tab===1?'<p>Wähle einen Platz. Ein Neukauf ersetzt das dortige Geschütz.</p>'+choices('slots',p.slots.map((q,j)=>(j+1)+' · '+percent(p,j)+'%'),p.slot):'')+
  (tab===2?budgetPanel(p)+'<h3>Ausbau und Stadtleben</h3>':'')+
  '<div class="list">'+html+'</div><div class="actions">'+btn('pass','Zug aussetzen')+btn('done','Fertig',true)+'</div>','market')
 dialog.scrollTop=0
 function update(a){
  const y=dialog.scrollTop
  if(action(a)){market(tab);dialog.scrollTop=y}
 }
 pick('tabs',n=>market(n));pick('slots',n=>update({type:'gun',n}))
 if(tab===2){
  const slider=$('#tax')
  slider.disabled=!state.rules.maxTax
  slider.oninput=()=>{
   $('#percentage').textContent=slider.value+' %'
   slider.style.setProperty('--value',100*slider.value/Math.max(1,state.rules.maxTax)+'%')
   $('#projection').innerHTML=project(p,+slider.value)
  }
  slider.onchange=()=>{
   if(!action({type:'tax',n:+slider.value})){slider.value=p.tax;slider.oninput()}
  }
  slider.oninput()
 }
 all('.price').forEach(b=>b.onclick=()=>update({type:'buy',id:b.dataset.id}))
 on('#pass',()=>{close();action({type:'pass'})})
 on('#done',close)
}
function royalty(i,title){
 return '<h3>'+title+'</h3><div class="royal">'+kings.map((k,n)=>'<button class="'+(draft.rulers[i]===n?'chosen':'')+'" data-side="'+i+'" data-king="'+n+'">'+img('king',i,{l:k.hair})+k.name+'</button>').join('')+'</div>'+
  '<p><b>'+kings[draft.rulers[i]].title+'</b> · '+kings[draft.rulers[i]].plus+'<br><span class="minus">− '+kings[draft.rulers[i]].minus+'</span></p>'
}
function newMenu(){
 draft={...config,rulers:[...config.rulers],kind:mode,level}
 setup()
}
function setup(){
 const net=draft.kind==='online',cpu=draft.kind==='cpu',local=draft.kind==='local'
 panel(img('logo')+'Neues Spiel',choices('kinds',['Gegen CPU','Lokal','Online'],cpu?0:local?1:2)+
  (net?'<div class="actions">'+btn('join','Mit Code beitreten')+'</div>':'')+
  '<h3>Spielmodus</h3>'+choices('rules',['Classic','Königsduell'],+draft.royal)+
  (draft.royal?royalty(0,local?'König · Spieler 1':'Dein König')+(net?'':royalty(1,cpu?'König · CPU':'König · Spieler 2')):'')+
  ruleSummary(draft.rules)+
  '<h3>Karte</h3><div class="maps">'+maps.map((m,n)=>'<button data-map="'+n+'" class="'+(n===draft.map?'chosen':'')+'"><img src="'+thumbnail(n)+'" alt=""><span>'+m.name+'<small>'+m.title+'</small></span></button>').join('')+'</div>'+
  (cpu?'<h3>Schwierigkeit</h3>'+choices('level',['Leicht','Normal','Schwer'],draft.level):'')+
  (net?servers():'')+
  '<div class="actions">'+btn('start',net?'Lobby erstellen':'Spiel starten',true)+'</div>','setup')
 dialog.scrollTop=0
 on('#customize',()=>editRules(panel,draft.rules,setup,r=>{draft.rules=r;setup()}))
 const rerender=()=>{let y=dialog.scrollTop;setup();dialog.scrollTop=y}
 pick('kinds',n=>{draft.kind=['cpu','local','online'][n];rerender()})
 pick('rules',n=>{draft.royal=!!n;rerender()})
 pick('level',n=>{draft.level=n;rerender()})
 pick('servers',n=>{service=n;rerender()})
 all('[data-king]').forEach(b=>b.onclick=()=>{draft.rulers[+b.dataset.side]=+b.dataset.king;rerender()})
 all('[data-map]').forEach(b=>b.onclick=()=>{draft.map=+b.dataset.map;rerender()})
 on('#start',()=>{
  const conf={rules:draft.rules,map:draft.map,royal:draft.royal,rulers:draft.rulers,seed:makeSeed()}
  net?lobby(true,generate(),conf):reset(draft.kind,conf,draft.level)
 })
 on('#join',join)
}
function servers(){
 return '<h3>Vermittlungsdienst</h3>'+choices('servers',['EMQX','HiveMQ'],service)+'<p>Beide wählen denselben kostenlosen Dienst. Der öffentliche Server überträgt verschlüsselte Züge und sieht eure IP-Adressen. Teilt den Code nur privat.</p>'
}
function join(){
 panel('Lobby beitreten','<label for="code">Lobby-Code</label><input id="code" maxlength="12" placeholder="8 Zeichen" autocomplete="off" autocapitalize="characters">'+
  royalty(0,'Dein König bei Königsduellen')+servers()+'<div class="actions">'+btn('back','Zurück')+btn('enter','Beitreten',true)+'</div>')
 function redraw(){
  const code=$('#code').value;join();$('#code').value=code
 }
 pick('servers',n=>{service=n;redraw()})
 all('[data-king]').forEach(b=>b.onclick=()=>{draft.rulers[0]=+b.dataset.king;redraw()})
 on('#back',setup)
 on('#enter',()=>{
  const code=$('#code').value.trim().toUpperCase().replace(/[- ]/g,'')
  if(!/^[A-HJ-NP-Z2-9]{8}$/.test(code)){
   $('#code').setCustomValidity('Bitte den achtstelligen Code eingeben.');$('#code').reportValidity();return
  }
  lobby(false,code,{rulers:draft.rulers})
 })
 $('#code').oninput=()=>$('#code').setCustomValidity('')
 $('#code').onkeydown=e=>{if(e.key==='Enter')$('#enter').click()}
}
function lobby(host,code,options){
 panel(host?'Lobby erstellt':'Beitreten','<div class="lobby"><p>'+(host?'Teile diesen Code mit dem zweiten Spieler.':'Lobby-Code')+'</p><button id="copy">'+code+'</button><p>'+(service?'HiveMQ':'EMQX')+' · '+(host?maps[options.map].name+' · '+(options.royal?'Königsduell':'Classic'):'Gast')+'</p><strong id="status">Verbinde …</strong></div><div class="actions">'+btn('cancel','Abbrechen')+'</div>','lobby')
 on('#copy',async()=>{try{await navigator.clipboard.writeText(code);$('#copy').textContent='Kopiert!';setTimeout(()=>{if($('#copy'))$('#copy').textContent=code},1250)}catch{window.prompt('Code kopieren',code)}})
 on('#cancel',()=>{close();host?setup():join()})
 const link=connect({host,code,options,server:service,
  status:(text,ready)=>{
   if(pending===link&&$('#status'))$('#status').textContent=text
   if(room===link&&onlineReady!==ready){
    onlineReady=ready;sync();toast(ready?'Wieder verbunden':text)
   }
  },
  start:cfg=>{
   if(link!==pending)return
   room?.close();room=link;pending=null;onlineReady=true
   reset('online',cfg);toast('Verbunden · '+presetName(cfg.rules)+' · Du spielst '+names[side()])
  },
  onAction:a=>{if(link===room)inbox.push(a)}
 })
 pending=link
}
function win(){
 clearTimeout(endTimer)
 const i=state.winner
 const who=names[1-i]
 const reason={
  king:'Der König von '+who+' wurde getroffen.',
  debt:who+' ist zahlungsunfähig. Die Schulden haben die Grenze von '+state.rules.credit+' Gold erreicht.',
  population:who+' hat nur noch '+state.players[1-i].population+' Einwohner. Die Burg wurde aufgegeben.',
  siege:who+' konnte '+state.rules.siege+' Züge in Folge keinen Schuss mehr finanzieren und kapituliert.'
 }[state.reason]
 const title=mode==='local'?'Spielende':i===side()?'Sieg!':'Niederlage'
 panel(img('crown')+title,scoreboard(state,mode,side(),reason)+
  '<div class="actions">'+btn('battlefield','Spielfeld')+btn('again','Neues Spiel',true)+'</div>','end')
 dialog.scrollTop=0
 on('#battlefield',close)
 on('#again',newMenu)
}
function playCPU(){
 const p=playing()
 cpuTurn={round:state.round,start:p.money,orders:[]}
 for(const a of bot(state,level)){
  const item=a.type==='buy'?products(state,p).find(q=>q.id===a.id):null
  const spent=a.type==='shoot'?burn(p,a.charge):0
  if(!action(a,true))continue
  if(item)cpuTurn.orders.push([item.title,'−'+item.price+' Gold'])
  if(a.type==='place')cpuTurn.orders.push(['Mauer repariert','−1 Ziegel'])
  if(a.type==='shoot')cpuTurn.orders.push([balls[p.ball].name+' · '+a.angle+'°','−'+spent+' kg Pulver'])
  if(a.type==='pass')cpuTurn.orders.push(['Zug ausgesetzt',''])
 }
}
function cpuBudget(){
 if(mode!=='cpu'||anim)return
 const p=state.players[1],next=income(p)
 const line=(name,value)=>'<div><span>'+name+'</span><b>'+value+'</b></div>'
 const sign=n=>(n>0?'+':'')+n
 panel('CPU · '+(state.royal?kings[p.ruler].name:names[1]),
  '<div class="cpuBudget"><div class="vitals">'+line('Gold',money(p.money))+line('Einwohner',p.population)+line('Stimmung',p.mood+' %')+'</div>'+
  '<h3>Vorräte</h3><div class="stock">'+line(img('powder')+' Pulver',p.powder+' kg')+line(img('brick')+' Ziegel',p.stones)+
  balls.map((a,i)=>line('<img alt="" src="'+ammoPic(i)+'"> '+a.name,p.ammo[i])).join('')+'</div>'+
  '<h3>Nächste Abrechnung</h3>'+line('Steuern · '+p.tax+' %','+'+next.taxes+' Gold')+
  line('Goldmine · Stufe '+p.mine,'+'+next.gold+' Gold')+line('Unterhalt','−'+next.upkeep+' Gold')+
  line('Bilanz pro Zug',sign(next.money)+' Gold')+line('Produktion','+'+next.powder+' kg · +'+next.stones+' Ziegel')+
  (cpuTurn?'<h3>Letzter Zug · Runde '+cpuTurn.round+'</h3>'+line('Vor Einkäufen',cpuTurn.start+' Gold')+
   cpuTurn.orders.map(q=>line(...q)).join(''):'<p>Die CPU hat noch keinen Zug gespielt.</p>')+
  '</div><div class="actions">'+btn('backGame','Zurück',true)+'</div>')
 on('#backGame',close)
}
on('#cpuReport',cpuBudget)
function settings(){
 panel('Einstellungen','<h3>Animationen</h3>'+choices('motion',['Normal','Reduziert'],+reduced)+
 '<p>'+maps[state.map].name+' · '+maps[state.map].title+'</p>'+ruleSummary(state.rules,false)+
 (room?'<p>Lobby '+room.code+' · '+(onlineReady?'Verbunden':'Wiederverbindung läuft')+'</p>':'')+
 '<div class="actions">'+btn('new','Neues Spiel')+btn('resume','Zurück',true)+'</div>')
 pick('motion',n=>{reduced=!!n;settings()})
 on('#inspect',()=>editRules(panel,state.rules,settings))
 on('#new',newMenu);on('#resume',close)
}
on('#guide',()=>panel('Spielanleitung','<h3>Ziel</h3><p>Triff den König unten in der gegnerischen Burg. Die Prozentanzeige zeigt die Mauerstärke. Zerstörte Mauern allein entscheiden kein Duell.</p>'+
 '<h3>Feuer frei</h3><p>Tippe ein Geschütz an oder wähle es unten. Stelle Winkel und Ladung mit den Reglern ein oder ziehe im Tal. Beobachte deinen Schuss und korrigiere anhand des Windes. Steile Schüsse überwinden hohe Berge, bleiben aber länger im Wind. Ein Klick auf Feuer beendet deinen Zug.</p>'+
 '<p>Die Pfeiltasten ändern Winkel und Ladung, die Leertaste feuert. Auf dem Handy siehst du im Querformat mehr Details.</p>'+
 '<h3>Geschütze und Mauern</h3><p>Volltreffer pro Geschütz ohne Reparatur · '+state.rules.gunHits+'. Die Kugelarten kannst du mischen. '+ammoDetails(3,state.rules)+' Unter Bauen kannst du gelbe Stellen mit Ziegeln schließen.</p>'+
 '<h3>Gelände und Taktik</h3><p>Fels bricht leichter als Mauerwerk. Sprengkugeln reißen breite Krater, Brecher graben tiefe Löcher. Beide Seiten können die neuen Schussbahnen nutzen. Die Fundamente bleiben stehen.</p>'+
 '<p>Triff die Windfahne, um die Windanzeige auszuschalten. Pulver und Munition haben eigene Trefferzonen.</p><h3>Clusterbombe</h3><p>'+ammoDetails(2,state.rules)+' Jede Teilkugel fliegt mit dem Wind und trifft einzeln. Trifft die Bombe vorher einen Berg, bleibt sie geschlossen.</p>'+
 '<h3>Steuern und Nachschub</h3><p>Tippe auf die Einwohner oder öffne Markt → Wirtschaft. Ziehe am Steuerregler. Die Bilanz zeigt den nächsten Zug, die Vorschau den langfristigen Effekt. Unter 60 % Zufriedenheit wandern Einwohner ab. Dann sinken Steuereinnahmen und Produktion.</p>'+
 '<p>'+(state.rules.volatility?'Die Marktpreise reagieren alle '+state.rules.interval+' Runden auf Käufe und Verbrauch beider Seiten.':'Die Marktpreise sind fest.')+' Ein günstiger Vorrat hilft, birgt aber bei einem Lagertreffer mehr Risiko. Beim Aussetzen läuft dein Haushalt weiter.</p>'+
 '<h3>Wirtschaftliche Niederlage</h3><p>'+(state.rules.economic?'Bei '+state.rules.credit+' Gold Schulden oder höchstens '+state.rules.minPop+' Einwohnern verlierst du. Ebenso, wenn du zu Beginn von '+state.rules.siege+' eigenen Zügen in Folge weder schießen noch den fehlenden Nachschub bezahlen kannst. Freiwilliges Aussetzen zählt nicht.':'In dieser Partie entscheidet allein der Königstreffer.')+'</p>'+
 '<h3>Gegen die CPU</h3><p>Die CPU schätzt den Schuss und korrigiert nach dem Einschlag. Tippe auf das rote Wappen für ihren Haushalt, Vorräte und letzte Einkäufe.</p>'+
 '<h3>Online</h3><p>Öffnet oben das Spielmenü und wählt Online. Einer erstellt eine Lobby, der andere tritt mit dem Code beim gleichen Dienst bei. Lasst beide Tabs geöffnet.</p>'))
on('#economy',()=>market(2));on('#settings',settings);on('#mode',newMenu);on('#market',()=>market())
on('#gun',()=>select('gun'));on('#ammo',()=>select('ball'))
sync();newMenu();requestAnimationFrame(tick)
