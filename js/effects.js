let sound,master
const samples={}
for(const name of ['cannon','impactstone','magazine']){
 const url=new URL('../assets/'+name+'.mp3',import.meta.url)
 samples[name]=fetch(url).then(r=>r.arrayBuffer()).catch(()=>null)
}
export function wake(){
 if(!window.AudioContext)return
 if(!sound){
  sound=new AudioContext()
  master=sound.createGain()
  const limiter=sound.createDynamicsCompressor()
  limiter.threshold.value=-6;limiter.ratio.value=6;limiter.knee.value=6
  master.connect(limiter).connect(sound.destination)
  for(const name in samples){
   samples[name]=samples[name].then(bytes=>bytes&&sound.decodeAudioData(bytes)).catch(()=>null)
  }
 }
 if(sound.state==='suspended')sound.resume()
}
export function silence(muted){
 if(master)master.gain.setTargetAtTime(muted?0:1,sound.currentTime,.015)
}
async function play(name,volume,rate,pan){
 if(!sound)return
 const buffer=await samples[name]
 if(!buffer)return
 const source=sound.createBufferSource(),gain=sound.createGain()
 source.buffer=buffer;source.playbackRate.value=rate
 gain.gain.value=volume
 source.connect(gain)
 if(sound.createStereoPanner){
  const stereo=sound.createStereoPanner()
  stereo.pan.value=pan
  gain.connect(stereo).connect(master)
 }else gain.connect(master)
 source.start()
}
export function report(p){
 const weight=p.charge/20
 play('cannon',.69+.31*weight,[.93,.78,1.06][p.selected]-.06*weight,p.i?.32:-.32)
}
export function separate(x){
 play('impactstone',.43,1.62,(x/960-.5)*.8)
}
export function impact(result){
 const hit=result.shot
 if(!hit||!result.events.some(e=>e.radius))return
 const pan=(hit.x/960-.5)*.8
 play('impactstone',hit.fragment?.4:hit.hit?.72:.40,hit.fragment?1.17:hit.hit?1:.82,pan)
 if(result.events.some(e=>e.store))play('magazine',.88,.91,pan)
 else if(hit.explosive)play('magazine',.46,1.19,pan)
}
export const durationFor=(length,reduced=false)=>Math.max(1100,Math.min(6300,length*(reduced?12:18)))
export function emit(fx,x,y,size,cannon=false){
 fx.flashes??=[]
 fx.flashes.push({x,y,radius:size,life:.28})
 for(let j=0;j<size*2;j++){
  const a=Math.random()*Math.PI*2,v=Math.random()*size*4+20
  fx.debris.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-38,life:Math.random()*.54+.15,
   w:2+Math.floor(Math.random()*5),k:(cannon?['#fefadb','#ffa941','#d1d4d9','#83848c']:['#ffd56a','#fa6923','#655269','#bbb2a9','#ffd592'])[j%(cannon?4:5)]})
 }
}
export function rubble(fx,blocks){
 for(const b of blocks){
  for(let i=0;i<3;i++){
   fx.debris.push({x:b.x+i*2-2,y:b.y,vx:(Math.random()-.5)*95,vy:-12-Math.random()*61,
    life:.47+Math.random()*.35,w:2+Math.floor(Math.random()*4),k:['#cbbead','#77758c','#524c61'][i]})
  }
 }
}
export function step(fx,dt){
 if(fx.bursts)fx.bursts=fx.bursts.filter(q=>(q.age+=dt)<.86)
 if(fx.labels)fx.labels=fx.labels.filter(q=>(q.age+=dt)<1.4)
 if(fx.flashes)fx.flashes=fx.flashes.filter(a=>(a.life-=dt)>0)
 for(const q of fx.debris){
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=dt*192;q.life-=dt
 }
 fx.debris=fx.debris.filter(q=>q.life>0)
}

// Short-lived pixel sparks and dust expand from the actual impact point.
// A magazine blast throws more material than a single cluster fragment.
export function burst(fx,event,part){
 const {x,y,radius,store}=event
 const size=Math.min(38,radius),count=store?14:part?4:8
 fx.bursts??=[]
 fx.bursts.push({x,y,size,age:0,store,seeds:Array.from({length:count},(_,j)=>{
  const a=(j+Math.random()*.65)*2*Math.PI/count
  return {dx:Math.cos(a),dy:Math.sin(a),speed:.7+Math.random()*.6}
 })})
}
