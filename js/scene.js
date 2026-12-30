import {W,H,random,mirror,surface,layouts,maps,height,flagX} from './world.js'
import {ROCK,HOLE,solid} from './terrain.js'
import {kings,cap} from './game.js'
import {sprite,team} from './art.js'
let c,rand
const r=n=>Math.floor(rand()*n)
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
function gradient(a,b,colors){
 let grad=c.createLinearGradient(0,a,0,b)
 colors.forEach((k,i)=>grad.addColorStop(i/(colors.length-1),k))
 return grad
}
// Scan-converted silhouettes keep hard, consistently sized pixel edges.
function poly(coords,k){
 let ys=coords.filter((v,i)=>i%2)
 for(let y=Math.min(...ys)|0;y<Math.max(...ys);y++){
  let xs=[]
  for(let i=0;i<coords.length;i+=2){
   let j=(i+2)%coords.length
   let a=coords[i+1],b=coords[j+1]
   if((y>=a)!==(y>=b))xs.push(Math.round(coords[i]+(coords[j]-coords[i])*(y-a)/(b-a)))
  }
  xs.sort((a,b)=>a-b)
  for(let i=0;i<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i],1,k)
 }
}
function oval(x,y,w,h,k){
 for(let a=-h;a<=h;a++){let d=Math.round(w*Math.sqrt(1-a*a/h/h));rect(x-d,y+a,2*d+1,1,k)}
}
const skies=[
 ['#3693e1','#6acbfa','#abebff','#fff1bf','#72b6e4','#508ac1','#5ca7ad','#468399','#397589','#284e70','#519d60','#96c552','#3d9bd3','#a1eafa'],
 ['#433c9e','#cd6cb3','#ffad76','#ffeb9c','#d58390','#aa6c88','#aa6670','#734b7b','#613964','#392c50','#ae6660','#e99543','#8a5894','#ffb57a'],
 ['#101840','#28448d','#4996bc','#8df3d8','#5379ab','#3a5082','#3c76a0','#2f557b','#233865','#19274e','#649ab3','#d1eeff','#1b3666','#6fd1f3']
]
function cloud(x,y,q,tone){
 c.save();c.translate(Math.floor(x),y);c.scale(q,q)
 const shades=[['#b6e5ff','#ddf7ff','#fffef3'],['#dc7ba1','#ffac99','#ffdfab'],['#325996','#4276a4','#5793b8']][tone]
 const cloudPuffs=[[1,0,19,3],[15,-4,12,7],[28,-9,13,11],[39,-13,14,13],[51,-9,11,10],[60,-3,15,6],[72,0,16,3]]
 cloudPuffs.forEach(([u,v,w,h])=>oval(u,v,w,h,shades[1]))
 cloudPuffs.forEach(([u,v,w,h])=>oval(u,v-1,w,h,shades[2]))
 for(let [u,v,w,h] of [[25,0,30,5],[34,-4,9,6],[46,-2,14,5],[63,1,18,3]])oval(u,v,w,h,shades[1])
 rect(-17,1,102,4,shades[1]);rect(-10,4,87,2,shades[0]);rect(25,6,42,1,shades[0]);rect(-22,-1,14,2,shades[2]);rect(91,2,18,1,shades[1]);rect(10,9,28,1,shades[1])
 c.restore()
}
function pine(x,y,h,dark,bright){
 rect(x-1,y-h,2,h,dark)
 for(let j=0;j<4;j++){
  let w=Math.floor(h*(.08+.042*j)),a=y-h+Math.floor(j*h*.17)
  let b=Math.floor(h*.36)
  for(let v=0;v<b;v++){
   let dx=(v*w/b)|0
   rect(x-dx,a+v,2*dx+1,1,dark)
   if(bright)rect(x-dx,a+v,Math.floor(dx*.9)+1,1,bright)
  }
 }
}
function backdrop(m){
 const W=720,H=300
 rand=random(254+m)
 let s=skies[m]
 rect(0,0,W,H,gradient(0,199,s.slice(0,4)))
 if(m===2)for(let j=0;j<195;j++)rect(r(W),r(140),1,1,'#ffffddae')
 const sx=m===0?449:412,sy=m===1?128:82
 for(let i=63;i>=18;i-=7)oval(sx,sy,i,i,'#ffef9e0e')
 oval(sx,sy,17,17,m===2?'#d2feff':'#fffaaf')
 oval(sx,sy,15,15,m===2?'#e6fdff':'#ffffde')
 if(m===2)oval(sx+6,sy-4,14,15,'#33639b')
 for(let i=0;i<28;i++)rect(r(W),91+r(64),r(62),1,'#fffce83b')
 ;[[-23,93,1],[132,73,1],[270,104,.6],[490,109,1],[609,77,1],[336,38,.5],[227,118,.5],[408,114,.5]].forEach(a=>cloud(...a,m))
 // Mountain ridgelines, split into sunlit and shaded faces with snow caps.
 for(let row=0;row<2;row++){
  const peaks=row?[[21,127],[108,161],[201,124],[260,166],[309,153],[390,192],[491,139],[568,159],[637,125],[717,147]]:[[30,150],[135,133],[249,109],[298,139],[337,124],[404,159],[468,132],[541,107],[656,149],[710,136]]
  const ice=m===0?['#c2ebf9','#f3fcff','#a6d4ed']:m===1?['#ffb994','#ffedc6','#f0a392']:['#78bdda','#b8eaf0','#73a8d2']
  for(let [x,y] of peaks){
   const size=94+r(25)
   const left=gradient(y,y+94,[s[4+row],'#9cd8ed80']),right=gradient(y,y+94,[s[5+row],s[4+row]])
   let edge=0
   for(let v=0;v<size;v++){
    edge=Math.max(-4,Math.min(4,edge+r(5)-2))
    let w=Math.floor(v*1.38+Math.sin(v*.37)*2+r(3)),mid=Math.floor(v*.16+Math.sin(v*.21)*3)
    rect(x-w,v+y,w+mid,1,left)
    rect(x+mid,v+y,Math.max(1,w-mid+edge),1,right)
   }
   for(let j=0;j<7;j++){
    let d=r(45)+8,dir=j%2?1:-1
    poly([x+dir*d,y+d,x+dir*(d-3),y+d-9,x+dir*(d+35),y+d+21],j%2?'#28378618':'#fff9e52a')
   }
   if(y<141){
    const h=(row?13:19)+r(6)
    poly([x,y-1,x-h*1.6,y+h+2,x-h*.66,y+h*.54,x-h*.93,y+h*.92,x-3,y+h*.5,x+5,y+h,x+8,y+h*.63,x+h*1.45,y+h,x+4,y+2],ice[1])
    poly([x,y,x+3,y+6,x+2,y+8,x+5,y+h,x+8,y+h*.63,x+h*1.45,y+h,x+3,y+1],ice[0])
    poly([x-6,y+10,x-10,y+21,x-4,y+15],ice[2])
   }
  }
 }
 // Successive valleys and belts of spruce.
 for(let layer=0;layer<4;layer++){
  const k=s[6+layer]
  let ridge=x=>Math.floor(211+layer*17-Math.abs(x-360)*.19+Math.sin(x/52+layer*2.8)*11+Math.sin(x/21)*4)
  for(let x=0;x<W;x++){
   let y=ridge(x)
   rect(x,y,1,H-y,k)
   if(r(4)===1)pine(x,y+2,3+r(4+layer*4),k)
  }
 }
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(W,0);c.scale(-1,1)}
  for(let j=0;j<3;j++){
   let y0=208+24*j
   for(let x=0;x<410;x++){
    let y=Math.round(y0+x*.14+6*Math.sin(x/39+j+i*10))
    const shade=gradient(y0+27,y0+75,[s[11],s[10],s[8]])
    rect(x,y,1,90,shade)
    if(r(7)===2)rect(x,y+r(14),3+r(12),1,'#fff0984a')
   }
   for(let n=0;n<65;n++){
    let x=r(345),y=Math.round(y0+x*.14+6*Math.sin(x/39+j+i*10))
    if(x>272&&x<320)continue
    pine(x,y+3,7+r(13),s[8],s[7])
   }
  }
  c.restore()
 }
 for(let [x,y] of [[305,254],[312,257],[409,247],[421,250],[426,252]]){
  rect(x,y,7,5,'#ffe6bf');rect(x+2,y+2,2,3,s[9]);poly([x-2,y+1,x+3,y-4,x+8,y+1],'#b65341')
 }
 rect(0,266,W,35,gradient(266,300,[s[13],s[12],s[8]]))
 for(let j=0;j<230;j++)rect(192+r(340),267+r(34),r(26)+3,1,j%2?'#fffed84f':'#24387823')
 for(let side=0;side<2;side++){
  c.save();if(side){c.translate(W,0);c.scale(-1,1)}
  for(let x=0;x<305;x++){
   let y=193+Math.floor(x*.36+Math.sin(x/13)*4+x*x*.0003)
   if(r(6)===0)pine(x,y,12+r(36),s[9],s[8])
   rect(x,y,1,100,s[9])
  }
  c.restore()
 }
}
function landscape(m){
 const canvas=document.createElement('canvas'),main=c
 canvas.width=720;canvas.height=300
 c=canvas.getContext('2d');backdrop(maps[m].sky)
 const rock=document.createElement('canvas'),trees=[]
 rock.width=W;rock.height=H
 c=rock.getContext('2d')
 const color=skies[maps[m].sky]
 const grad=m===0?gradient(140,H,['#86bc4e','#4c9556','#346755','#274d48','#2a323f']):gradient(60,H,[color[6],color[8],color[9],'#171d39'])
 // The contour is shared by the renderer and projectile collisions.
 for(let x=269;x<W-269;x++){
  const y=surface(m,x)
  if(y>380)continue
  rect(x,y,1,H-y,grad)
  const dir=surface(m,x+1)-surface(m,x-1)
  let k=maps[m].sky===2?'#ccf5ff':m===4?'#ff8536':color[11]
  if(dir<0)rect(x,y,1,H-y,'#0b153626')
  rect(x,y,1,7+r(16),m===0?'#548543':dir<0?color[8]:color[6])
  if(m===0){
   const d=315-y
   rect(x,315,1,H-315,'#322c40')
   rect(x,315,1,12+r(8),'#624438')
   rect(x,315,1,6+r(4),'#83a946')
   rect(x,315,1,3,'#bada60')
   for(let j=0;j<4;j++){
    const cy=y+r(d)
    if(cy<311&&r(6)===2)rect(x,cy,r(7)+3,1,'#c8dc704c')
   }
  }
  rect(x,y,1,3+r(6),k)
  if(m===0||m===3){
   rect(x,y+1,1,3+r(4),'#579958')

  }
 }
 if(m!==0)for(const [peak,top,slope] of maps[m].peaks){
  // Dark rock faces and stepped bands following the actual collision ridge.
  for(let j=0;j<115;j++){
   const v=r(180)+10,x=peak+Math.floor((r(v*2)-v)/slope)
   const y=top+v
   if(x<306||x>655||y<surface(m,x)+13)continue
   const h=8+r(40),dir=x<peak?-1:1
   poly([x,y,x+dir*h*.33,y+h,x+dir*h*.6,y+h*.88],j%3?'#17163427':'#ffebcb1c')
  }
  for(let x=peak-54;x<peak+55;x++){
   let y=surface(m,x),h=top+47-y
   if(h>0){
    rect(x,y,1,Math.floor(h*.68+5+Math.sin(x*.5)*4),x<peak?'#21193442':'#ffeabc31')
    const cap=m===5?(x>peak?'#edfdff':'#94c5ee'):m===3?'#cde8f2':m===1?'#ffb16f':'#ff773a'
    rect(x,y,1,Math.floor(h*.29+2+r(4)),cap)
   }
  }
 }
 if(m===0)for(let k=0;k<3;k++)for(let x=298;x<672;x+=3+r(6)){
  const y=188+k*55+Math.abs(x-490)*.46+Math.sin(x/25)*17
  if(y<312&&y>surface(m,x)+21){
   const h=8+r(20)
   trees.push([x,y,h,['#407046','#275d4b','#204f47'][k],['#619445','#487a4c','#346745'][k]])
  }
 }
 if(m===0||m===3)for(let x=328;x<631;x+=3+r(13)){
  let y=surface(m,x)
  if(y<375&&y>140){
   const h=5+r(23)
   trees.push([x,y+1,h,'#1a4946','#33734e'])
  }
 }
 for(let n=0;n<280;n++){
  let x=295+r(375),y=surface(m,x)+r(170)+13
  if(y>H||m===0&&y<315)continue
  const d=4+r(15)
  poly([x,y,x+d,y+d,x+d-6,y+d+3],n%4?'#ffffff09':'#0912333b')
 }
 for(let i=0;i<2;i++)cliff(i,m,false)
 // Keep the expensive mountain textures and sky for the whole match.
 // Recompose only on an impact, omitting trees that lost their roots.
 const front=document.createElement('canvas')
 front.width=W;front.height=H
 return terrain=>{
  c=front.getContext('2d')
  c.clearRect(0,0,W,H)
  c.drawImage(rock,0,0)
  for(const tree of trees)if(solid(terrain,tree[0],tree[1]))pine(...tree)
  if(terrain.includes(HOLE))craters(terrain,maps[m].sky)
  c=main;c.imageSmoothingEnabled=false
  c.drawImage(canvas,0,0,W,H);c.drawImage(front,0,0)
 }
}
// Cut the actual collision mask out of the foreground and give the exposed
// rock a dark inner face and a sunlit lip in the palette of each map.
function craters(cells,sky){
 const [dark,mid,light]=[
  ['#322b3a','#804f3d','#d49158'],['#392139','#914840','#ffad61'],['#1d2548','#465484','#97d1eb']
 ][sky]
 for(let i=0;i<cells.length;i++){
  if(!cells[i])continue
  if(cells[i]===HOLE){
   const from=i
   while(cells[i+1]===HOLE)i++
   c.clearRect(from%W,Math.floor(from/W),i-from+1,1)
  }else if(cells[i]===ROCK){
   for(let d=1;d<=4;d++){
    const lit=cells[i-d*W]===HOLE||cells[i-d]===HOLE
    if(!lit&&cells[i+d*W]!==HOLE&&cells[i+d]!==HOLE)continue
    const x=i%W,y=Math.floor(i/W)
    if(d<3+(x*3+y*7)%3)rect(x,y,1,1,d===1&&lit?light:d<=2?dark:mid)
    break
   }
  }
 }
}
function cliff(i,m,mid){
 c.save()
 if(i){c.translate(W,0);c.scale(-1,1)}
 const s=skies[maps[m].sky],y0=surface(m,i?720:0)
 const stone=['#232338','#333149','#484256','#605464','#806775','#ac8479']
 if(!mid){
  for(let j=0;j<4;j++){let x=j*9;pine(x,y0,[87,55,68,32][j],s[9],s[8])}
  for(let j=0;j<20;j++){let x=r(41);oval(x,y0-r(9),5+r(6),6+r(6),j%3?'#2e6150':'#59803b')}
 }
 const start=0,end=m===0?481:321
 const level=x=>m===0?315:surface(m,mirror(i,x))
 for(let x=start;x<end;x++){
  let y=level(x)
  rect(x,y,1,H-y,stone[0])
 }
 for(let x=start;x<end;x++){
  let y=level(x)
  for(let v=y+2;v<H;v+=10){
   if(r(7))continue
   let w=4+r(12),h=5+r(11),k=Math.max(1,r(3)+1-Math.floor((v-y)/39))
   if(x+w<end&&level(x+w)<=v){
    poly([x,v,x+w,v,x+w,v+h-4,x+w-4,v+h+1,x+1,v+h-1],stone[k])
    poly([x,v,x+w,v,x+w-4,v+3,x+1,v+5],stone[k+1])
   }
  }
 }
 for(let x=start;x<end;x++){
  let y=level(x),h=r(4)
  rect(x,y,1,10+r(5),'#513847');rect(x,y,1,7+h,'#915340');rect(x,y,1,5+h,'#c9824b')
  rect(x,y-1,1,5+h,s[10]);rect(x,y-1,1,3+r(2),maps[m].sky===2?'#add4fa':'#76ad39')
  rect(x,y-2,1,2,s[11]);rect(x,y-2,1,1,maps[m].sky===2?'#fff':'#d8ea68')
  if(r(3)===0)rect(x,y-2-r(4),1,4,s[11])
  if(r(16)===0){
   for(let j=0;j<7+r(12);j++){if(r(2))rect(x+r(4),y+3+j,2,2,j%3?s[10]:s[11])}
   if(!mid)rect(x,y-5,2,2,r(2)?'#fc7881':'#fff7c4')
  }
 }
 c.restore()
}
const rock=['#52516d','#787991','#9192a4','#a8a7b3','#bcb9bb','#cfc9bf','#e5dbc6','#fff4d7']
const trim=['#1b1b31','#43384a','#61434b','#89493a','#bc774a','#eda557','#ffd76a','#fffaad']
const faction=[
 ['#112249','#132d6e','#16418e','#1b56bc','#2872dc','#4199f6','#69ccff','#b6f0ff'],
 ['#48162f','#751833','#aa1e37','#d62a3f','#eb4248','#ff654f','#ff9879','#ffc39b']
]
function arch(x,y,w,h){
 rect(x-w,y-h+4,w*2,h-3,'#5a5362')
 rect(x-w+2,y-h+2,w*2-4,3,'#5a5362')
 rect(x-w+4,y-h,w*2-8,3,'#5a5362')
 for(let j=-w+1;j<w-1;j++){
  let b=Math.floor(6*(j/w)**2)
  rect(x+j,y-h+b+1,1,h-b-1,'#241e31')
  rect(x+j,y-h+b+4,1,h-b-6,'#34283b')
 }
 rect(x-w,y,w*2,1,rock[6])
}
function banner(x,y,w,l,colors){
 rect(x-w-2,y-1,2*w+4,2,trim[2]);rect(x-w-3,y-1,2,2,trim[6]);rect(x+w+1,y-1,2,2,trim[6])
 for(let a=-w;a<=w;a++){
  let h=l-Math.abs(a)
  rect(x+a,y+1,1,h,colors[0]);rect(x+a,y+1,1,h-2,trim[6])
  if(Math.abs(a)<w)rect(x+a,y+1,1,h-4,colors[a%5===0?3:4])
 }
 if(w>=6)sprite(c,'crown',x-5,y+6)
}
function flag(x,y,base,colors,t,dir){
 rect(x-1,y,2,base-y,trim[1]);rect(x,y,1,base-y,trim[5]);rect(x-1,y-2,3,3,'#ffca4e')
 for(let a=0;a<26;a++){
  const h=Math.max(2,11-Math.max(0,a-19))
  let p=y+2+Math.round(Math.sin(a*.23+t*.004)*a*.09)
  let k=Math.round(4+Math.sin(a*.34+t*.004))
  rect(x+dir*(a+1),p,1,h,colors[1]);rect(x+dir*(a+1),p,1,h-2,colors[k]);rect(x+dir*(a+1),p,1,1,colors[6])
  if(a>=6&&a<=14)rect(x+dir*(a+1),p+4,1,2,trim[6])
  if(a===9||a===10)rect(x+dir*(a+1),p+1,1,8,trim[6])
 }
}
function roof(x,y,w,h,colors){
 for(let v=0;v<h;v++){
  let d=Math.floor((v/h)**1.26*w)
  const shine=v%5===0?1:0
  rect(x-d-1,y-h+v,d*2+3,1,colors[0])
  rect(x-d,y-h+v,d*2+1,1,colors[2+shine])
  rect(x-d*.43,y-h+v,Math.ceil(d*1.4)+1,1,colors[4+shine])
  rect(x+d*.62,y-h+v,Math.floor(d*.37)+1,1,colors[5+shine])
  if(v%4===0)rect(x-d+1+r(d+1),y-h+v,2,1,colors[1])
 }
 rect(x-w,y,2*w+1,3,colors[0]);rect(x-w+1,y,2*w-1,1,colors[5])
 rect(x-1,y-h-2,3,4,trim[5])
}
function block(x,y,hue){
 rect(x,y,8,6,rock[0]);rect(x,y,7,5,rock[hue]);rect(x,y,7,1,rock[hue+1])
 rect(x,y+4,7,1,rock[hue-1])
 if(r(4)===0)rect(x+2+r(3),y+2,2,1,rock[hue-1])
}
function tower(x,y,w,h,colors){
 rect(x-w-1,y,2*w+2,h,rock[0])
 for(let j=0;j<h;j+=4){
  for(let a=-w;a<w;a++){
   let k=a<-w*.6?1:a<-w*.24?3:a<w*.55?4:5
   rect(x+a,y+j,1,3,rock[k]);rect(x+a,y+j,1,1,rock[k+1])
   if((a+Math.floor(j/4)*3)%6===0)rect(x+a,y+j,1,3,rock[k-1])
  }
 }
 for(let v of [0,13,h-4]){
  rect(x-w-1,y+v,2*w+2,3,rock[0]);rect(x-w-1,y+v,2*w+2,1,rock[6])
 }
 for(let a of [-6,1,7]){
  rect(x+a-1,y+5,3,7,rock[0]);rect(x+a,y+6,1,5,'#ffbd3b');rect(x+a,y+6,1,3,'#fff5b3')
 }
 roof(x,y,w+4,w*2+7,colors)
}
function castle(p,t,aim,recoil,active,wind){
 c.save()
 let {i,ground:g}=p
 if(i){c.translate(W,0);c.scale(-1,1)}
 const col=faction[i]
 rand=random(456)
 const parts=layouts[i]
 if(p.blocks.some(b=>b.x<62&&b.y<g-71))tower(48,g-101,14,34,col)
 if(p.flag){
  if(!p.blocks.some(b=>b.x<62&&b.y<g-71))rect(47,g-132,2,132,trim[1])
  flag(48,g-162,g-132,col,t*(.45+Math.abs(wind)*.14),Math.sign(flagX(i,wind)-48))
 }

 for(let b of p.blocks){
  let {x,y}=b
  let k=x<42||[66,114,178,194,218].includes(x)?2:[74,186,226].includes(x)?3:4
  if([74,130,170,210,250].includes(x))k=5
  block(x-4,y-3,k+r(2))
  if(b.hp<.95){
   rect(x-2,y-3,2,2,rock[0]);rect(x-1,y-1,2,3,rock[0]);rect(x+1,y,1,3,rock[0])
  }
  if(y>g-7||y===g-27||y===g-6*height(i,x)+3){
   rect(x-4,y-3,8,2,rock[1]);rect(x-4,y-3,8,1,rock[6])
  }
 }
 // Crenellations and the guards on each parapet.
 for(let [x,v] of [[48,84],[202,72]]){
  if(!p.blocks.some(b=>Math.abs(b.x-x)<12&&b.y<g-v+7))continue
  rect(x-13,g-v,26,3,rock[0])
  for(let j=-1;j<=1;j++)block(x+9*j-4,g-v-5,4)
 }
 for(let j=0;j<4;j++){
  const [x,v]=parts['gun'+j]
  if(!p.slots[j].hp)continue
  const a=x-15,b=g+v-4
  rect(a-3,b,7,8,'#202034');rect(a-2,b,5,5,col[4])
  rect(a-2,b-4,5,4,'#dc8c58');rect(a-1,b-3,4,2,'#33273b')
  rect(a-3,b-7,6,4,rock[1]);rect(a-3,b-7,5,2,rock[5]);rect(a-3,b-4,8,1,rock[3])
  rect(a-2,b-9,2,2,col[4])
 }
 // Recessed armories with thick keystones
 for(const key of ['king','powder','ammo']){
  let [x,dy,rx,ry]=parts[key]
  let y=g+dy
  arch(x,y+ry,rx+3,ry*2+4)
  if(key==='king'&&p.king)sprite(c,'king',x-13,y-13,2,{...team(i),l:kings[p.ruler]?.hair||'#804227'})
  if(key==='powder'&&p.powder)sprite(c,'powder',x-8,y-6)
  if(key==='ammo'&&p.ammo.some(Boolean)){
   for(let j=0;j<3;j++)for(let a=0;a<=j;a++){
    let u=x-j*3+a*6,v=y-5+j*5
    oval(u,v,3,3,'#131427');oval(u,v-1,2,2,'#565668');rect(u-1,v-2,2,1,'#d7ebea')
   }
  }
 }
 const intact=(x,v)=>p.blocks.some(b=>Math.abs(b.x-x)<5&&Math.abs(b.y-g+v)<4)
 if(intact(163,18)){
  arch(168,g-1,12,24)
  for(let a=-10;a<=10;a++){
   let v=Math.round((a/10)**2*6)
   rect(168+a,g-22+v,1,21-v,trim[a%3===0?2:4])
  }
  for(let v of [-15,-7])rect(158,g+v,21,2,trim[1])
  rect(168,g-22,1,22,trim[2]);rect(165,g-13,3,3,trim[6])
 }
 for(let [x,v,w,l] of [[47,40,9,31],[201,63,9,35]]){
  if(intact(x,v-15))banner(x,g-v,w,l,col)
 }
 for(let [x,v] of [[76,38],[120,14],[235,15],[200,14],[86,65]]){
  if(!intact(x,v))continue
  arch(x,g-v+6,5,14)
  rect(x-2,g-v-5,4,10,'#ffa136');rect(x-1,g-v-4,2,7,'#fff5a4')
  rect(x-3,g-v-2,6,1,trim[1])
 }
 for(let a of [78,110,149,185]){
  if(!intact(a,20))continue
  rect(a-1,g-21,2,8,trim[1]);rect(a-2,g-20,4,2,trim[3]);oval(a,g-23,2,3,'#ff7a1d');rect(a-1,g-25+Math.round(Math.sin(t*.011)),2,4,'#fff476')
 }
 for(let j=0;j<4;j++){
 const slot=p.slots[j], main=j===p.slot
 let [x,dy]=parts['gun'+j],y=g+dy
 if(main&&active){
  let v=y-34+Math.round(Math.sin(t*.005)*2)
  poly([x-8,v,x+9,v,x,v+9],'#332434')
  poly([x-6,v,x+7,v,x,v+7],'#ffcb44')
 }
 if(slot.hp>0){
  if(main)x-=Math.round(recoil*4)
  const angle=(main?aim:[32,51,31,26][j])*Math.PI/180
  const len=[24,18,30][slot.type],th=[5,6,4][slot.type]
  for(let j=-6;j<=len;j++){
   let u=x+Math.cos(angle)*j,v=y-Math.sin(angle)*j,d=th+((j>len-4||j===5||j===6)?1:0)
   oval(u,v,d,d,'#171b2c')
   oval(u,v,d-1,d-1,j>len-4?'#545567':'#3b415a')
   oval(u-1,v-1,d-2,d-2,'#646d82')
   rect(u-3,v-d+1,3,2,'#a8b5c1')
   if(j===len){oval(u+1,v-1,d-2,d-2,'#10131f')}
  }
  rect(x-18,y+5,31,5,trim[1]);rect(x-17,y+5,29,2,trim[4])
  oval(x,y+3,9,9,'#171426');oval(x,y+3,8,8,trim[4]);oval(x,y+3,6,6,trim[1])
  for(let a=-6;a<=6;a++){
   rect(x+a,y+2,1,2,trim[4]);rect(x-1,y+a+3,2,1,trim[4])
  }
  if(slot.hp<cap(p)){
   const fraction=slot.hp/cap(p)
   rect(x-12,y+12,24,5,'#161527')
   rect(x-11,y+13,22,3,'#534156')
   rect(x-11,y+13,Math.max(1,Math.round(fraction*22)),3,fraction<=.33?'#ff6357':'#ffc74f')
  }
  oval(x,y+3,4,4,'#181427');oval(x,y+3,3,3,'#f09b33');rect(x-1,y+1,2,2,'#ffe280')
 }else{
  rect(x-15,y+9,29,3,trim[2]);rect(x-5,y+4,8,6,rock[0])
  rect(x+5,y+2,7,10,rock[1])
 }
 }
 c.restore()
}
function shockwave({x,y,size,age,seeds,store}){
 const progress=Math.min(1,age/.38)
 const radius=size*(.6+1.32*(1-(1-progress)**3))
 c.save()
 for(const {dx,dy,speed} of seeds){
  const dust=size*speed*(.42+age*.9)
  c.globalAlpha=Math.max(0,.58-age*.68)
  const w=Math.round(size*(.13+.16*age))
  oval(x+dx*dust,y+dy*dust-age*23,w+2,w,store?'#49384b':'#a79989')
  if(progress===1)continue
  c.globalAlpha=1-progress
  for(let i=0;i<5;i++){
   const r=radius*speed-i*2
   rect(x+dx*r,y+dy*r+age*age*40,3,3,i>2?'#ff9c43':'#fff5bb')
  }
 }
 if(progress<1){
  c.globalAlpha=(1-progress)*.9
  for(let i=0;i<72;i++){
   const a=i*Math.PI/36
   rect(x+Math.cos(a)*radius,y+Math.sin(a)*radius,2,2,'#fff3c3')
  }
 }
 c.restore()
}

function damageLabel({x,y,age,loss,destroyed}){
 c.save()
 c.globalAlpha=Math.min(1,(1.4-age)*3)
 c.textAlign='center'
 c.font='23px Jersey, sans-serif'
 c.strokeStyle='#181729'
 c.lineWidth=4
 c.lineJoin='round'
 c.fillStyle=destroyed?'#ff977c':'#ffdb64'
 const label='−'+loss,top=Math.round(y-23-18*(1-Math.exp(-age*4)))
 c.strokeText(label,x,top)
 c.fillText(label,x,top)
 c.restore()
}
let cache,mapId,renderedTerrain,compose
export function draw(ctx,state,t,fx={}){
 const {players,map,active,angle}=state
 if(!cache||mapId!==map){
  cache=document.createElement('canvas');cache.width=W;cache.height=H;mapId=map
  c=cache.getContext('2d');compose=landscape(map)
  renderedTerrain=null
 }
 if(renderedTerrain!==state.terrain){
  renderedTerrain=state.terrain
  compose(renderedTerrain)
 }
 c=ctx;c.save()
 const rise=Math.round(fx.rise||0)
 if(rise){
  c.translate(0,rise)
  const tone=maps[map].sky
  rect(0,-rise,W,rise,gradient(-440,0,[['#102458','#191438','#050a20'][tone],skies[tone][0]]))
  for(let j=0;j<39;j++){
   const y=-22-j*53%570,x=(172*j+t*.004)%1080-75
   if(tone===2)rect(x,y,1,1,'#fffdccab')
   else{rect(x,y,16+j%5*6,1,'#fffbe349');rect(x+12,y+3,15,1,'#fffbe32a')}
  }
 }
 c.drawImage(cache,0,0)
 // Thin, drifting veils of cloud. The bright sun and mountains stay fixed.
 const streak=['#fffff67a','#ffceae65','#b8d1e849'][maps[map].sky]
 for(let j=0;j<8;j++){
  const x=(j*237+t*.005)%1100-70,y=87+(j*41)%78
  if(!solid(state.terrain,x+20,y+3)){rect(x,y,22+j*2,1,streak);rect(x+13,y+2,16,1,streak)}
 }
 for(let j=0;j<15;j++){
  let x=360+(j*71+t*.009)%233,y=360+j*13%37
  if(!solid(state.terrain,x,y))rect(x,y,2+Math.round(2*Math.sin(t*.002+j)),1,'#fffee7b0')
 }
 for(let j=0;j<4;j++){
  let x=(450+t*.006+j*11)%1040-25,y=114+Math.floor(6*Math.sin(t*.001+j*.45))+j%3*4
  let v=Math.round(Math.cos(t*.009+j)*1.2)
  if(solid(state.terrain,x,y+1))continue
  rect(x-1,y,3,1,'#293859');rect(x-3,y-v,2,1,'#293859');rect(x+2,y-v,2,1,'#293859');rect(x,y+1,1,1,'#293859')
 }
 for(let i=0;i<2;i++)castle(players[i],t,i===active?angle:players[i].angle||36,fx.recoil&&i===active?fx.recoil:0,i===active,state.wind)
 for(let b of fx.sites||[]){
   const x=mirror(active,b.x),y=b.y
   rect(x-4,y-3,8,6,'#17243dcc');rect(x-3,y-2,6,4,'#ffce57')
 }
 for(const q of fx.bursts||[])shockwave(q)
 for(let a of fx.flashes||[]){
  const radius=Math.ceil(a.radius*(1-a.life*3))
  c.globalAlpha=a.life*3
  oval(a.x,a.y,radius,radius,'#ff962e')
  oval(a.x,a.y,Math.ceil(radius*.72),Math.ceil(radius*.72),'#fff4a9')
  c.globalAlpha=1
 }
 for(let a of fx.debris||[])rect(a.x,a.y,a.w,a.w,a.k)
 for(const q of fx.labels||[])damageLabel(q)
 if(fx.ball){
  const {x,y}=fx.ball
  if(y+rise<0)poly([x,2,x-6,10,x+6,10],'#ffdf7c')
  else if(fx.ball.cluster){
   oval(x,y,8,8,'#d5a1ff88');oval(x,y,6,6,'#261839')
   for(const [u,v] of [[-2,-2],[2,-2],[-2,2],[2,2]])oval(x+u,y+v,2,2,'#e0aeff')
  }else{oval(x,y,6,6,'#ffdaa897');oval(x,y,5,5,'#171a24');oval(x-1,y-1,3,3,'#52576b');rect(x-3,y-3,2,2,'#fff')}
 }
 for(const {x,y} of fx.fragments||[]){
  oval(x,y,6,6,'#dfb4ff77');oval(x,y,4,4,'#27183d')
  oval(x,y,2,2,'#d29afe');rect(x-2,y-2,2,2,'#fff3bc')
 }
 c.restore()
}
