// Keep counters on each player so a new game, planning copy or replay
// always has its own ledger. Only committed purchases and turns count.
export function ledger(population){
 return {shots:0,hits:0,powder:0,stones:0,guns:0,stores:0,placed:0,
  purchases:0,upkeep:0,revenue:0,population:[population]}
}

// Sample after payment for the shot and before any turn income. That keeps
// spent ammunition and a mill's next delivery out of magazine losses.
export function defenses(p){
 return {walls:p.blocks.length,hp:p.slots.map(g=>g.hp),flag:p.flag,king:p.king,
  powder:p.powder,ammo:p.ammo.reduce((n,q)=>n+q,0)}
}

export function recordShot(players,shooter,shot,before,used){
 const parts=shot.fragments||[shot]
 const losses=players.map((p,i)=>{
  const old=before[i],now=defenses(p)
  const guns=now.hp.flatMap((hp,n)=>old.hp[n]>hp?[{slot:n+1,hp,loss:old.hp[n]-hp}]:[])
  const hits=parts.filter(f=>f.hit?.i===i||f.pierced===i).length
  return {hits,guns,stones:old.walls-now.walls,flag:old.flag&&!now.flag,king:old.king&&!now.king,
   powder:old.powder-now.powder,ammo:old.ammo-now.ammo}
 })
 const enemy=losses[1-shooter.i],stats=shooter.stats
 stats.shots++
 if(enemy.hits)stats.hits++
 stats.powder+=used
 stats.stones+=enemy.stones
 stats.guns+=enemy.guns.filter(g=>!g.hp).length
 stats.stores+=Number(enemy.powder>0)+Number(enemy.ammo>0)
 return losses
}

export function accuracy(stats){
 return stats.shots?Math.round(stats.hits/stats.shots*100):null
}
