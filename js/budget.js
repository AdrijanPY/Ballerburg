import {forecast,income,taxMorale} from './economy.js'
import {supplyGap} from './game.js'
import {icon} from './art.js'

const delta=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'±0'
const trend=n=>'<small class="'+(n<0?'down':n>0?'up':'')+'">'+delta(n)+'</small>'
const resource=(pic,value)=>'<img alt="" src="'+icon(pic)+'"> '+value
export function marketInfo(s,p){
 const {interval,volatility}=s.rules
 const remaining=interval-(s.round-1)%interval
 const notice=p.ruler===1?' · 20 % Rabatt':''
 if(!volatility)return '<p class="rates">Feste Marktpreise'+notice+'</p>'
 return '<details class="rates"><summary>Weltmarkt · Neue Preise in '+remaining+' Runde'+(remaining===1?'':'n')+notice+'</summary>'+
  '<p>Beide Burgen beeinflussen den Preis. Beim Preiswechsel werden oft gekaufte oder stark verbrauchte Waren teurer, wenig gefragte günstiger. Die Prozentzahl zeigt die Abweichung vom Grundpreis. Der Pfeil vergleicht mit der letzten Periode.</p>'+
  '<p>Auch der Bau braucht Material. Ausbauten erhöhen die Nachfrage nach Holz und Ziegeln. Zum Beispiel kann Holz dadurch die Windfahne verteuern.</p></details>'
}
export function changeLabel(a){
 if(!a.price||a.max||a.rate===100&&!a.delta)return ''
 const arrow=a.delta>0?'↑':a.delta<0?'↓':''
 return '<span class="rate '+(a.rate>100?'down':'up')+'" title="Abweichung vom Grundpreis">'+arrow+' '+delta(a.rate-100)+'%</span>'
}
export function supplyWarning(s,p){
 const {economic,siege}=s.rules
 if(!economic||s.winner!==null)return ''
 const gap=supplyGap(s,p)
 if(!gap)return ''
 const left=siege-p.siege
 const message=left===1?'Letzte Chance! Ohne Nachschub verlierst du zu Beginn deines nächsten Zugs.':
  'Ohne Nachschub · Noch '+left+' eigene Züge bis zur Niederlage.'
 return message+' Es fehlen '+gap+' Gold.'
}
export function warning(s,p){
 const r=s.rules
 const risks=[supplyWarning(s,p)]
 if(p.money<0)risks.push('Schulden senken die Zufriedenheit.'+(r.economic?' Bei −'+r.credit+' Gold verlierst du.':''))
 if(r.economic&&p.population<r.minPop+50)risks.push('Bei nur noch '+r.minPop+' Einwohnern gibt die Burg auf.')
 return risks.some(Boolean)?'<div class="risk">'+risks.join(' ')+'</div>':''
}
export function budgetPanel(p){
 return '<section class="ledger"><label for="tax">Steuersatz<output id="percentage">'+p.tax+' %</output></label>'+
  '<input type="range" min="0" max="'+p.rules.maxTax+'" step="1" value="'+p.tax+'" id="tax">'+
  '<div class="bounds"><span>0 %</span><span>'+p.rules.maxTax/2+' %</span><span>'+p.rules.maxTax+' %</span></div>'+
  '<div id="projection" aria-live="polite"></div></section>'
}
export function project(p,tax){
 const now=income(p,tax),later=forecast(p,tax),r=p.rules
 const item=(name,value,change)=>'<div><span>'+name+'</span><strong>'+value+'</strong> '+trend(change)+'</div>'
 const line=(name,value)=>'<div><span>'+name+'</span><b>'+value+'</b></div>'
 const loss=!r.economic?'':later.money<=-r.credit?'Zahlungsunfähig innerhalb von fünf Zügen.':later.population<=r.minPop?'Die Burg verliert in den nächsten fünf Zügen zu viele Einwohner.':''
 const full=now.population===r.capacity
 const outlook='In fünf Zügen · '+later.population+' Einwohner'+(later.population===r.capacity?' (Limit)':'')+', '+later.mood+' % Zufriedenheit, '+later.money+' Gold in der Kasse und '+later.taxes+' Gold Steuern pro Zug.'
 const costs=['Burg '+r.upkeep,'Stadt '+now.housing,'Goldmine '+p.mine*r.mineCost,'Pulvermühle '+p.mill*r.millCost,'Steinbruch '+p.quarry*r.quarryCost]
 return '<div class="vitals">'+item('Einwohner',p.population,now.migration)+item('Zufriedenheit',p.mood+' %',now.mood-p.mood)+
   item('Kasse',resource('coin',p.money),now.money)+'</div>'+
  '<div class="balance">'+line('Steuern','+'+now.taxes)+line('Goldmine','+'+now.gold)+line('Unterhalt','−'+now.upkeep)+
  line('Netto / Zug',delta(now.money))+'</div>'+
  '<div class="yield"><b>Nächster Zug</b>'+resource('coin',now.cash)+resource('powder','+'+now.powder+' kg')+resource('brick','+'+now.stones)+'</div>'+
  '<p class="outlook '+(loss?'down':'')+'">'+(loss||outlook)+(full?' Die Stadt ist voll. Weiterer Zuzug ist erst unter '+r.capacity+' Einwohnern möglich.':'')+'</p>'+
  '<details><summary>Bilanz und Steuern im Detail</summary><p>Unterhalt in Gold pro Zug · '+costs.join(' · ')+'. '+(r.upkeep?'Je zehn weitere Einwohner über 200 kosten ein Gold pro Zug.':'')+'</p>'+
  '<p>Die Goldmine bringt nach Unterhalt '+delta(now.gold-p.mine*r.mineCost)+' Gold pro Zug. Bei weniger als '+r.workforce+' Einwohnern produzieren die Betriebe weniger.</p>'+
  '<p>Bei '+tax+' % Steuern nähert sich die Zufriedenheit ohne Schulden und Schäden einem Wert von '+taxMorale(tax,r)+' %. Unter 60 % wandern Menschen ab, ab 70 % ziehen sie zu. Niedrige Steuern beschleunigen die Erholung. Die Prognose gilt ohne weitere Ausgaben oder Treffer.</p></details>'
}
