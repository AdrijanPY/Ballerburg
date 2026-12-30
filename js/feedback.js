// Combine all fragments and secondary explosions into one readable result.
export function hitNotice(shot,shooter){
 const enemy=1-shooter
 const damaged=q=>q.hits||q.stones||q.guns.length||q.king||q.flag||q.powder||q.ammo
 const side=damaged(shot.losses[enemy])?enemy:shooter
 const d=shot.losses[side]
 if(!damaged(d))return null
 const destroyed=d.guns.filter(g=>!g.hp)
 const details=[]
 let icon='brick',title=''
 if(d.king){icon='crown';title='König getroffen'}
 else if(d.powder||d.ammo){
  icon=d.powder?'powder':'ball'
  title=d.powder&&d.ammo?'Beide Lager zerstört':d.powder?'Pulverkammer zerstört':'Munitionslager zerstört'
 }else if(d.flag){icon='flag';title='Windfahne zerstört'}
 else if(destroyed.length){
  icon='cannon'
  title=destroyed.length===1?'Geschütz '+destroyed[0].slot+' zerstört':destroyed.length+' Geschütze zerstört'
 }else if(d.guns.length===1){
  icon='cannon'
  const g=d.guns[0]
  title='Geschütz '+g.slot+' · −'+g.loss+' TP'
  details.push(g.hp+' TP übrig')
 }else if(d.guns.length){
  icon='cannon'
  title=d.guns.length+' Geschütze getroffen'
  details.push('−'+d.guns.reduce((sum,g)=>sum+g.loss,0)+' TP gesamt')
 }else title=d.stones?'Mauer durchbrochen':'Mauer getroffen'
 if(d.flag&&icon!=='flag')details.push('Fahne zerstört')
 if(destroyed.length&&icon!=='cannon')details.push(destroyed.length+(destroyed.length===1?' Geschütz zerstört':' Geschütze zerstört'))
 if(d.powder)details.push('−'+d.powder+' kg Pulver')
 if(d.ammo)details.push('−'+d.ammo+(d.ammo===1?' Kugel':' Kugeln'))
 if(d.stones)details.push(d.stones+(d.stones===1?' Stein':' Steine')+' zerstört')
 if(shot.fragments)details.unshift(d.hits+'/'+shot.fragments.length+' Teiltreffer')
 if(side===shooter)title='Eigene Burg · '+title
 return {side,icon,title,details}
}
