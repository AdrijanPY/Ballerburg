// Shared by the setup screen, match simulation and lobby validator.
// Each numeric entry is [key, label, default, minimum, maximum, unit].
// For choices, the fourth element contains the possible labels.
const yes=['Aus','An']
const armament=['Feldkanone','Mörser','Langrohr','Leer']
const percent=(key,label,min=0,max=250)=>[key,label,100,min,max,'%']
const cost=(key,title,n)=>[key,title,n,1,500,'Gold']
export const sections=[
 ['Startwerte','coin','Beide Burgen starten mit den gleichen Grundwerten. Im Königsduell gelten zusätzlich die Eigenschaften der Könige.',[
  ['money','Startgold',225,0,5000,'Gold'],
  ['population','Einwohner',200,1,2000],
  ['mood','Zufriedenheit',75,0,100,'%'],
  ['tax','Steuersatz',20,0,100,'%'],
  ['powder','Schwarzpulver',46,0,1000,'kg'],
  ['stones','Ziegel',8,0,200],
  ['flag','Windfahne',1,yes],
  ['first','Erster Zug',0,['Blau','Rot','Zufall']]
 ]],
 ['Bewaffnung','cannon','Jeder Platz kann ein anderes Geschütz tragen. Leere Plätze lassen sich im Markt bestücken.',[
  ['ammo0','Vollkugeln',4,0,100],['ammo1','Sprengkugeln',1,0,100],
  ['ammo2','Brandkugeln',0,0,100],['ammo3','Brecher',0,0,100],
  ...[0,1,2,0].map((gun,i)=>['slot'+i,'Platz '+(i+1),gun,armament])
 ]],
 ['Zerstörung','brick','100 % entspricht der normalen Wirkung. Bei 0 % bleibt das jeweilige Material intakt. Volltreffer auf den König entscheiden das Duell.',[
  percent('damage','Kugelschaden',10,300),percent('blast','Explosionsradius',25,200),
  percent('walls','Mauerschaden',0,300),percent('terrain','Geländeabtrag',0,200),
  percent('stores','Lagerexplosionen',0,200),
  ['gunHits','Volltreffer je Geschütz',2,1,6],
  ['depth','Brecher · Mauersteine',5,1,12],
  ['oneShot','Brecher · Sofortzerstörung von Geschützen',1,yes],
  ['build','Ziegel pro Zug',6,0,40]
 ]],
 ['Kugeln & Feuer','ball','Der Schaden jeder Sorte wirkt zusätzlich zum allgemeinen Kugelschaden. Ein Brand wandert am Zugende der betroffenen Burg zum nächsten Stein.',[
  ...['Vollkugel','Sprengkugel','Brandkugel','Brecher'].map((name,i)=>percent('power'+i,name+' · Schaden',10,300)),
  ['fireTurns','Brenndauer',3,0,8,'Züge'],['spread','Ausbreitung',10,0,25,'px'],
  percent('heat','Brandschaden',10,250),['fireMood','Stimmungsverlust bei Feuer',2,0,10],['quench','Löschen pro Brand',2,0,10,'Ziegel']
 ]],
 ['Wind & Flug','flag','Wind, Schwerkraft und Luftwiderstand beeinflussen die Flugbahn.',[
  percent('wind','Windstärke'),percent('gust','Böen'),percent('lift','Auf- und Fallwind'),
  percent('gravity','Schwerkraft',60,150),percent('drag','Luftwiderstand',30,200),
  percent('burn','Pulververbrauch',25,200),
  ['maxCharge','Maximale Ladung',20,10,35,'kg'],
 ]],
 ['Bevölkerung','people','Wenn du die Startbevölkerung oder die Steuergrenze änderst, passen sich davon abhängige Werte automatisch an.',[
  ['capacity','Max. Einwohner',360,1,5000],
  ['maxTax','Max. Steuersatz',50,0,100,'%'],
  percent('taxYield','Steuereinnahmen'),percent('taxStress','Steuerbelastung der Stimmung'),
  percent('migration','Abwanderung'),percent('growth','Zuwanderung'),
  ['debtMood','Stimmungsverlust bei Schulden',5,0,30],
  ['gunMood','Stimmungsverlust je Geschütz',3,0,30],
  ['storeMood','Stimmungsverlust je Lager',5,0,30],
  ['festivalMood','Stadtfest · Zufriedenheit',12,1,50]
 ]],
 ['Wirtschaft','shop','Ertrag und Unterhalt gelten pro Stufe und eigenem Zug. Unterhalb der vollen Belegschaft produzieren Betriebe weniger.',[
  ['upkeep','Burgunterhalt',18,0,200,'Gold'],
  ['workforce','Volle Belegschaft',200,1,2000],
  ...[['mine','Goldmine',20,4,'Gold'],['mill','Pulvermühle',9,3,'kg'],['quarry','Steinbruch',2,3,'Ziegel']].flatMap(([key,label,n,c,unit])=>[
   [key,label+' · Startstufe',0,0,3],[key+'Yield',label+' · Ertrag',n,0,100,unit],[key+'Cost',label+' · Unterhalt',c,0,50,'Gold']
  ])
 ]],
 ['Weltmarkt','powder','Bei 0 % Preisschwankung gelten feste Preise. Eine Packung enthält drei Vollkugeln oder je eine Spezialkugel.',[
  ['interval','Preiswechsel alle',3,1,12,'Runden'],percent('volatility','Preisschwankung'),
  cost('pricePowder','20 kg Pulver',39),cost('priceStones','6 Ziegel',24),
  ...['3 Vollkugeln','Sprengkugel','Brandkugel','Brecher'].map((label,i)=>cost('priceBall'+i,label,[27,24,18,31][i])),
  cost('priceFlag','Windfahne',45),cost('priceFestival','Stadtfest',32)
 ]],
 ['Baupreise','hammer','Der Zuschlag erhöht den Kaufpreis jeder weiteren Betriebsstufe. Die Reparatur kostet einen Anteil des beschädigten Geschützes.',[
  ...armament.slice(0,3).map((label,i)=>cost('priceGun'+i,label,[80,115,145][i])),
  ['repair','Reparaturanteil',70,1,100,'%'],
  cost('priceMine','Goldmine',75),['stepMine','Zuschlag je Stufe',50,0,200,'Gold'],
  cost('priceMill','Pulvermühle',67),['stepMill','Zuschlag je Stufe',40,0,200,'Gold'],
  cost('priceQuarry','Steinbruch',52),['stepQuarry','Zuschlag je Stufe',35,0,200,'Gold']
 ]],
 ['Siegbedingungen','crown','Ein direkter Königstreffer gewinnt immer. Ohne wirtschaftliche Niederlage läuft das Spiel trotz Schulden, Abwanderung und Nachschubmangel weiter.',[
  ['economic','Wirtschaftliche Niederlage',1,yes],
  ['credit','Schuldengrenze',60,1,1000,'Gold'],
  ['minPop','Niederlage bei höchstens',50,0,1999,'Einw.'],
  ['siege','Züge ohne Nachschub',4,2,20]
 ]]
]
export const fields=sections.flatMap(section=>section[3])
export const defaults=Object.freeze(Object.fromEntries(fields.map(([id,,v])=>[id,v])))
export const presets=[
 ['Bedächtig',{money:175,ammo0:3,powder:36,damage:85,walls:80,terrain:75,depth:4,gunHits:3,oneShot:0,build:8}],
 ['Standard',{}],
 ['Schnell',{money:450,ammo0:9,ammo1:3,ammo2:2,ammo3:1,powder:140,damage:135,walls:140,terrain:135,depth:6,gunHits:1,build:3,interval:2}]
]
export function normalize(values={},edited){
 const r={}
 for(const [id,,base,min,max] of fields){
  const n=Number.isFinite(values[id])?Math.round(values[id]):base
  r[id]=Array.isArray(min)?Math.max(0,Math.min(min.length-1,n)):Math.max(min,Math.min(max,n))
 }
 if(edited==='capacity')r.population=Math.min(r.population,r.capacity)
 if(edited==='minPop')r.population=Math.max(r.population,r.minPop+1)
 r.capacity=Math.max(r.capacity,r.population)
 r.minPop=Math.min(r.minPop,r.population-1)
 if(edited==='tax')r.maxTax=Math.max(r.maxTax,r.tax)
 r.tax=Math.min(r.maxTax,r.tax)
 return r
}
export function validRules(r){
 if(!r||typeof r!=='object'||Object.keys(r).length!==fields.length)return false
 const safe=normalize(r)
 return fields.every(([id])=>r[id]===safe[id])
}
export function presetName(r){
 return presets.find(([,v])=>fields.every(([k])=>r[k]===(v[k]??defaults[k])))?.[0]||'Individuell'
}
