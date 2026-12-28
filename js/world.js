export const W=960,H=400
export const maps=[
 {name:'Sonnental',title:'Waldgipfel · milder Wind',floor:[315,315],wind:3.2,peaks:[[497,139,.94]],sky:0},
 {name:'Glutgrat',title:'Hoher Grat · starke Böen',floor:[329,308],wind:-5.6,peaks:[[397,66,2.06],[498,153,1.32]],sky:1,gust:1.8},
 {name:'Nordfjord',title:'Offenes Wasser · Seitenwind',floor:[286,331],wind:7.1,peaks:[],sky:2},
 {name:'Zwillingspass',title:'Zwei hohe Gipfel · Fallwind',floor:[318,318],wind:4.8,peaks:[[370,92,2.33],[590,86,2.35]],sky:0,lift:-28},
 {name:'Feuerkessel',title:'Hoher Krater · Aufwind',floor:[325,325],wind:-3.1,peaks:[[413,76,1.78],[546,85,1.87]],sky:1,lift:38},
 {name:'Frostzahn',title:'Hohe Eiswand · heftige Böen',floor:[333,295],wind:-6.8,peaks:[[568,38,2.49],[394,142,1.62]],sky:2,gust:2.4}
]
export const mirror=(i,x)=>i?W-x:x
export function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}
}
export function surface(map,x){
 const i=+(x>W/2),p=mirror(i,x),y=maps[map].floor[i]
 if(p<269)return y
 if(map===0)return Math.floor(Math.min(y,139+Math.abs(x-497)*.94+Math.sin(.047*x)*6+Math.sin(x*.119)*3+Math.sin(.35*x)*1.4))
 let ridge=386
 for(const [cx,cy,k] of maps[map].peaks)ridge=Math.min(ridge,cy+Math.abs(x-cx)*k+Math.sin(x*.28)*3+Math.sin(x*.09)*4)
 return Math.floor(Math.min(y+Math.floor((p-269)/14)*18+Math.max(0,Math.sin(p*.63)*4)+5,ridge))
}
export const flagX=(i,wind)=>48+(i?-1:1)*(wind<0?-13:13)
const shared={king:[94,-15,8,11],powder:[49,-62,11,12],ammo:[142,-37,13,12],flag:[33,-154,18,10]}
export const layouts=[
 {...shared,gun0:[85,-102,14,11],gun1:[126,-66,14,11],gun2:[168,-66,14,11],gun3:[238,-42,14,11]},
 {...shared,gun0:[82,-96,14,11],gun1:[126,-66,14,11],gun2:[166,-66,14,11],gun3:[235,-54,14,11]}
]
export function height(i,x){
 if(x<62)return 14
 if(!i)return x<110?15:x<190?9:x<214?12:5
 return x<110?14:x<190?9:x<214?12:7
}
export function fort(i,map){
 const ground=maps[map].floor[i],blocks=[]
 for(let j=0;j<29;j++){
  const x=30+j*8
  const high=height(i,x)
  for(let y=0;y<high;y++){
   const cy=ground-3-y*6
   let room=Object.entries(layouts[i]).some(([key,[cx,dy,rx,ry]])=>!key.startsWith('gun')&&Math.abs(x+4-cx)<rx+3&&Math.abs(cy-ground-dy)<ry+3)
   if(!room)blocks.push({x:x+4,y:cy,hp:1})
  }
 }
 return {i,ground,blocks,king:true,flag:true,ammo:[4,1,0,0],powder:46,money:100,stones:8}
}
