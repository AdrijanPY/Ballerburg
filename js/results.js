import {icon} from './art.js'
import {accuracy} from './stats.js'
import {names,kings} from './game.js'
import {maps} from './world.js'

const img=(name,i=0)=>'<img alt="" src="'+icon(name,i)+'">'
const num=n=>n.toLocaleString('de-DE')

// The curves share both axes, even when one side settled one more turn.
function trend(players){
 const series=players.map(p=>p.stats.population)
 const turns=Math.max(...series.map(a=>a.length))-1
 if(!turns)return ''
 const values=series.flat()
 const low=values.reduce((a,b)=>Math.min(a,b)),high=values.reduce((a,b)=>Math.max(a,b))
 const y=n=>high===low?20:35-30*(n-low)/(high-low)
 const curves=series.map((a,i)=>{
  const pts=a.map((n,t)=>(4+292*t/turns).toFixed(1)+','+y(n).toFixed(1))
  const [x,end]=pts.at(-1).split(',')
  return '<polyline points="'+pts.join(' ')+'" stroke="'+(i?'#ff898b':'#5ebcff')+'" stroke-width="'+(i?2:3)+'" '+(i?'stroke-dasharray="5 3"':'')+'/><circle cx="'+x+'" cy="'+end+'" r="'+(i?2:3)+'" fill="'+(i?'#ff898b':'#5ebcff')+'"/>'
 }).join('')
 return '<svg class="popChart" role="img" aria-label="Bevölkerung je Abrechnung, zwischen '+low+' und '+high+' Einwohnern" viewBox="0 0 300 40" preserveAspectRatio="none" fill="none">'+
  '<path d="M4 5H296M4 20H296M4 35H296" stroke="#26354e"/>'+curves+'</svg>'
}

export function scoreboard(s,mode,side,reason){
 const players=s.players,i=s.winner
 const role=n=>mode==='local'?'P'+(n+1):n===side?'Du':mode==='cpu'?'CPU':'P'+(n+1)
 const head=players.map((p,n)=>'<th scope="col">'+img('shield',n)+'<span>'+names[n]+'</span><small>'+role(n)+(s.royal?' · '+kings[p.ruler].name:'')+'</small></th>').join('')
 const row=(label,value,cls='')=>'<tr class="'+cls+'"><th scope="row">'+label+'</th>'+players.map(p=>'<td>'+value(p.stats,p)+'</td>').join('')+'</tr>'
 const rate=a=>accuracy(a)===null?'–':accuracy(a)+' %'
 return '<div class="results">'+
  '<div class="verdict">'+img('shield',i)+'<div><strong>'+names[i]+' gewinnt</strong><p>'+reason+'</p></div></div>'+
  '<table aria-label="Statistik beider Burgen"><thead><tr><th>'+maps[s.map].name+'<small>Runde '+s.round+'</small></th>'+head+'</tr></thead><tbody>'+
  row('Trefferquote',a=>rate(a)+'<div class="meter"><b style="width:'+(accuracy(a)??0)+'%"></b></div>','accuracy')+
  row('Treffer / Schüsse',a=>a.hits+' / '+a.shots)+
  row('Geschütze zerstört',a=>num(a.guns))+
  row('Steine zerstört',a=>num(a.stones))+
  row('Lager zerstört',a=>num(a.stores))+
  row('Pulver verbraucht',a=>num(a.powder)+' kg')+
  row('Ziegel verbaut',a=>num(a.placed))+
  row('Einnahmen',a=>num(a.revenue),'moneyRow')+
  row('Ausgaben',a=>num(a.purchases+a.upkeep))+
  row('Kasse',(a,p)=>num(p.money)+' G')+
  row('Einwohner',(a,p)=>num(a.population[0])+' → '+num(p.population),'popRow')+
  '</tbody></table>'+trend(players)+
  '<details><summary>Wie wird gezählt?</summary><p>Ein Schuss zählt als Treffer, wenn mindestens ein Projektil die gegnerische Burg direkt trifft. Das gilt auch für Clusterbomben. Die Ausgaben in Gold enthalten Einkäufe und Unterhalt. Die Kurven zeigen die Einwohner ab Spielbeginn je Abrechnung.</p>'+
  players.map((p,n)=>'<p>'+names[n]+' · '+num(p.stats.purchases)+' Gold für Einkäufe, '+num(p.stats.upkeep)+' für Unterhalt.</p>').join('')+'</details></div>'
}
