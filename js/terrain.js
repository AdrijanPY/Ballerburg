import {W,H,surface} from './world.js'

// One byte per world pixel. A hole is distinct from sky so the renderer
// can shade freshly exposed rock. Only the two castle foundations are fixed.
export const ROCK=1,HOLE=2
const left=269,right=W-left
export function terrainFor(map){
 const cells=new Uint8Array(W*H)
 for(let x=0;x<W;x++){
  const top=surface(map,x)
  if(top>380&&x>=321&&x<W-321)continue // open water
  for(let y=top;y<H;y++)cells[y*W+x]=ROCK
 }
 return cells
}
export function solid(cells,x,y){
 return x>=0&&x<W&&y>=0&&y<H&&cells[Math.floor(y)*W+Math.floor(x)]===ROCK
}

// Keep rock connected to the valley floor or either foundation. Run once
// per impact, never while the CPU is sampling possible trajectories.
function collapse(cells){
 const queue=new Uint32Array((right-left)*H)
 let count=0
 const anchor=i=>{
  if(cells[i]!==ROCK)return
  cells[i]=3
  queue[count++]=i
 }
 for(let x=left;x<right;x++)anchor((H-1)*W+x)
 for(let y=0;y<H;y++){
  if(cells[y*W+left-1]===ROCK)anchor(y*W+left)
  if(cells[y*W+right]===ROCK)anchor(y*W+right-1)
 }
 for(let n=0;n<count;n++){
  const i=queue[n],x=i%W
  if(x>left)anchor(i-1)
  if(x<right-1)anchor(i+1)
  anchor(i-W);anchor(i+W)
 }
 for(let y=0;y<H;y++)for(let i=y*W+left;i<y*W+right;i++){
  if(cells[i]===ROCK)cells[i]=HOLE
  else if(cells[i]===3)cells[i]=ROCK
 }
}

// Cut a capsule along the incoming velocity. A round crater is a capsule
// of length zero. Snap to the same grid on both peers before excavating.
export function excavate(terrain,shot,radius,depth){
 const cx=Math.floor(shot.x),cy=Math.floor(shot.y)
 if(cx<left||cx>=right||!solid(terrain,cx,cy))return terrain
 const cells=terrain.slice()
 const dx=Math.round(shot.direction.x*depth),dy=Math.round(shot.direction.y*depth)
 const length2=dx*dx+dy*dy
 const minX=Math.max(left,cx+Math.min(0,dx)-radius-1),maxX=Math.min(right-1,cx+Math.max(0,dx)+radius+1)
 const minY=Math.max(0,cy+Math.min(0,dy)-radius-1),maxY=Math.min(H-1,cy+Math.max(0,dy)+radius+1)
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
  const i=y*W+x
  if(cells[i]!==ROCK)continue
  const u=x-cx,v=y-cy
  const t=length2?Math.max(0,Math.min(1,(u*dx+v*dy)/length2)):0
  const edge=radius+(((x>>2)*17+(y>>1)*7)%3)-1
  if((u-t*dx)**2+(v-t*dy)**2<=edge*edge)cells[i]=HOLE
 }
 collapse(cells)
 return cells
}
