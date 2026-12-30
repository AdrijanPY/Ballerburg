// Reproducible end-to-end game simulation. Normal game actions only.
// Run with npm run playtest. No browser or external service needed.
import assert from 'node:assert/strict'
import {newGame,apply,bot} from '../js/game.js'
import {fields,presets} from '../js/rules.js'
import {maps,random} from '../js/world.js'

function turn(s,level){
 const p=s.players[s.active],start=s.turn
 let result
 for(const a of bot(s,level)){
  result=apply(s,a)
  assert.ok(result,JSON.stringify({seed:s.seed,map:s.map,turn:start,a}))
 }
 assert.ok(s.turn===start+1||s.winner!==null)
 assert.ok(p.ammo.every(q=>q>=0)&&p.powder>=0&&p.stones>=0&&p.gun===p.slots[p.slot].hp)
 assert.ok(p.population>=0&&p.population<=s.rules.capacity&&p.mood>=0&&p.mood<=100)
 const hits=new Set()
 if(result.shot)for(const q of result.shot.fragments||[result.shot]){
  assert.ok(Number.isFinite(q.x+q.y))
  if(q.hit?.i===1-p.i)hits.add(q.hit.key.startsWith('gun')?'gun':q.hit.key)
 }
 return {shot:!!result.shot,hits}
}

for(let level=0;level<3;level++){
 const totals={level,shots:0,hits:0,gun:0,powder:0,ammo:0,flag:0,king:0,wall:0}
 for(let map=0;map<maps.length;map++)for(let trial=1;trial<=20;trial++){
  const s=newGame({map,seed:((trial*99197)^(map*3523))>>>0})
  for(let n=0;n<12&&s.winner===null;n++){
   apply(s,{type:'pass'})
   if(s.winner!==null)break
   const {shot,hits}=turn(s,level)
   if(shot)totals.shots++
   if(hits.size)totals.hits++
   for(const hit of hits)totals[hit]++
  }
 }
 console.log('Zieltest',JSON.stringify(totals))
}
for(const [name,rules] of presets){
 const totals={name,games:0,king:0,debt:0,population:0,siege:0,unfinished:0,wins:[0,0]},lengths=[]
 for(let map=0;map<maps.length;map++)for(let i=0;i<15;i++){
  const seed=((i+17)*3237913^(map*937+7))>>>0
  const s=newGame({map,seed,rules:{...rules,first:i%2}})
  totals.games++
  for(let j=0;j<200&&s.winner===null;j++)turn(s,1)
  if(s.winner===null)totals.unfinished++
  else{
   totals[s.reason]++
   totals.wins[s.winner]++
   lengths.push(s.round)
  }
 }
 lengths.sort((a,b)=>a-b)
 totals.median=(lengths[Math.floor((lengths.length-1)/2)]+lengths[Math.floor(lengths.length/2)])/2
 console.log('Duelle',JSON.stringify(totals))
}
const rand=random(45678),int=n=>Math.floor(rand()*n)
let turns=0,shots=0
for(let i=0;i<400;i++){
 const rules=Object.fromEntries(fields.map(([key,,base,min,max])=>[key,
  rand()<.7?base:Array.isArray(min)?int(min.length):[min,max,min+int(max-min+1)][int(3)]]))
 const s=newGame({map:int(6),royal:!!int(2),rulers:[int(5),int(5)],seed:int(1<<30),rules})
 for(let n=0;n<26&&s.winner===null;n++){
  if(turn(s,int(3)).shot)shots++
  turns++
 }
}
console.log('400 individuelle Partien',JSON.stringify({turns,shots}))
