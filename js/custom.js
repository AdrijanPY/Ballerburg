import {maps,surface} from './world.js'
import {sections,defaults,normalize,presets,presetName,validRules} from './rules.js'
import {icon} from './art.js'
import {$,all,svg} from './ui.js'

const picture=name=>'<img alt="" src="'+icon(name)+'">'
const key='ballerburg-rules-1'
function saved(){
 try{
  const values=JSON.parse(localStorage.getItem(key))
  if(validRules(values))return values
  // Keep previously saved local templates when a rule is added or retired.
  if(values&&typeof values==='object'&&'fireTurns' in values){
   const next=normalize(values)
   if(values.priceBall2===18)next.priceBall2=defaults.priceBall2
   return next
  }
 }catch{} // Private browsing may disable local storage.
}
export function ruleSummary(r,edit=true){
 return '<button id="'+(edit?'customize':'inspect')+'" class="ruleLink">'+picture('logo')+
  '<span><b>Spielregeln'+(edit?' anpassen':'')+'</b><small>'+r.money+' Gold · '+r.population+' Einwohner · '+r.powder+' kg Pulver</small></span>'+
  '<em>'+presetName(r)+'</em>'+svg('arrow')+'</button>'
}
const options=(values,selected)=>values.map((label,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+label+'</option>').join('')
function fieldRow([id,label,,lo,hi,unit=''],r,view){
 const value=r[id],choice=Array.isArray(lo)
 const attrs='min="'+lo+'" max="'+hi+'" step="1" value="'+value+'"'
 const control=choice?'<select id="rule-'+id+'">'+options(lo,value)+'</select>':
  '<input type="range" aria-label="'+label+'" '+attrs+'><input id="rule-'+id+'" type="number" inputmode="numeric" '+attrs+'>'
 return '<div class="ruleField" data-field="'+id+'"><label for="rule-'+id+'">'+label+
  (choice||view?'':'<small>'+lo+' – '+hi+' '+unit+'</small>')+'</label>'+
  (view?'<strong>'+(choice?lo[value]:value+' '+unit)+'</strong>':control)+'</div>'
}
export function editRules(panel,initial,back,apply){
 const view=!apply
 let r={...initial},tab=0
 const custom=saved()
 const templates=custom?[...presets,['Meine',custom]]:presets
 const navigation=sections.map(([name,img],i)=>'<button data-tab="'+i+'">'+picture(img)+name+'</button>').join('')
 panel(view?'Spielregeln · '+presetName(r):'Spielregeln anpassen',
  '<div class="editor'+(view?' readonly':'')+'">'+
  (view?'':'<div class="choices" id="presets">'+templates.map(([name],i)=>'<button data-preset="'+i+'">'+name+'</button>').join('')+'</div>')+
  '<div class="editorBody"><div class="ruleNav">'+navigation+'</div>'+
  '<select id="ruleSection" aria-label="Kategorie">'+options(sections.map(([n])=>n),0)+'</select>'+
  '<div class="ruleList"></div></div>'+
  '<div class="editorActions">'+(view?'':'<button id="restore">Standardwerte</button>')+
  '<button id="takeRules" class="primary">'+(view?'Zurück':'Übernehmen')+'</button></div></div>',view?'inspect':'custom')
 $('#close').onclick=back
 function sync(skip){
  const name=presetName(r)
  if(!view&&tab===0){
   $('.ruleList p').textContent=({
    'Bedächtig':'Knappe Vorräte und widerstandsfähige Mauern. Ein Geschütz hält zwei Volltreffer aus.',
    'Schnell':'Mehr Vorräte und größere Krater. Ein Volltreffer zerstört jedes Geschütz.',
    'Individuell':'Beide Seiten spielen nach deinen Regeln. Beim Übernehmen wird die Vorlage auf diesem Gerät als „Meine“ gespeichert.'
   })[name]||sections[0][2]
  }
  all('[data-preset]').forEach((btn,i)=>{
   const match=i===presets.length?Object.keys(r).every(k=>custom[k]===r[k]):templates[i][0]===name
   btn.classList.toggle('chosen',match)
   btn.setAttribute('aria-pressed',match)
  })
  all('[data-tab]').forEach((btn,i)=>{
   btn.classList.toggle('chosen',i===tab)
   btn.classList.toggle('changed',sections[i][3].some(([id])=>r[id]!==defaults[id]))
   btn.setAttribute('aria-pressed',i===tab)
  })
  for(const row of all('[data-field]')){
   const id=row.dataset.field
   row.classList.toggle('changed',r[id]!==defaults[id])
   for(const input of row.querySelectorAll('input,select')){
    if(input!==skip)input.value=r[id]
    if(input.type==='range')input.style.setProperty('--value',100*(r[id]-input.min)/(input.max-input.min)+'%')
   }
  }
 }
 function show(n){
  tab=n
  $('#ruleSection').value=n
  const [name,,help,fields]=sections[tab]
  const list=$('.ruleList')
  list.innerHTML='<h3>'+name+'</h3><p>'+help+'</p>'+fields.map(f=>fieldRow(f,r,view)).join('')
  list.scrollTop=0
  for(const input of all('.ruleField input,.ruleField select')){
   const id=input.closest('[data-field]').dataset.field
   let initial
   input.onfocus=()=>{initial=r}
   input.oninput=()=>{
    if(input.value==='')return
    r=normalize({...((input.type==='number'&&initial)||r),[id]:Number(input.value)},id)
    sync(input.type==='number'?input:null)
   }
   input.onblur=()=>sync()
   input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
  }
  sync()
 }
 all('[data-tab]').forEach(b=>b.onclick=()=>show(+b.dataset.tab))
 $('#ruleSection').onchange=e=>show(+e.target.value)
 all('[data-preset]').forEach(b=>b.onclick=()=>{
  r=normalize(templates[+b.dataset.preset][1]);sync()
 })
 if(!view)$('#restore').onclick=()=>{r={...defaults};show(0)}
 $('#takeRules').onclick=()=>{
  if(view)return back()
  if(presetName(r)==='Individuell')try{localStorage.setItem(key,JSON.stringify(r))}catch{}
  apply(r)
 }
 show(0)
}

// Miniatures share the collision contour with the large landscape.
const thumbs=[]
export function thumbnail(n){
 if(thumbs[n])return thumbs[n]
 const canvas=document.createElement('canvas')
 canvas.width=90;canvas.height=52
 const c=canvas.getContext('2d')
 const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const [sky,haze,water,far,rock,sun]=[
  ['#449ff6','#fff0bc','#448eca','#699b9e','#225752','#fffdc7'],
  ['#733f99','#ffb661','#a15864','#93546d','#412e50','#ffed93'],
  ['#182b67','#64c5e7','#366495','#4476a4','#21375e','#d0ffff']
 ][maps[n].sky]
 const gradient=c.createLinearGradient(0,0,0,41)
 gradient.addColorStop(0,sky);gradient.addColorStop(1,haze)
 rect(gradient,0,0,90,52)
 const sx=[65,61,50,45,25,26][n]
 for(let i=-5;i<=5;i++){
  const w=Math.round(Math.sqrt(26-i*i))
  rect(sun,sx-w,13+i,2*w+1,1)
 }
 for(let x=0;x<90;x++){
  const y=Math.floor(27+5*Math.sin(x*.17+n)+2*Math.sin(x*.41))
  rect(far,x,y,1,25);rect(water,x,43,1,9)
  const top=Math.floor(surface(n,170+x*6.9)/8)+2
  if(top>=50)continue
  rect(rock,x,top,1,52-top)
  const k=['#88c749','#f59958','#b3e6ff','#d7f1eb','#ff783b','#e1fbff'][n]
  rect(k,x,top,1,top<18?4:2)
  if(x%3===0)rect('#ffffff22',x,top+4,1,5)
 }
 for(const x of [8,78]){
  rect('#22213e',x-3,32,10,11);rect('#cbc6c0',x-2,33,8,7)
  rect('#242438',x,34,2,4);rect('#22213e',x+1,24,1,9)
  rect(x===8?'#2058ea':'#f52c46',x+2,24,7,4)
 }
 return thumbs[n]=canvas.toDataURL()
}
