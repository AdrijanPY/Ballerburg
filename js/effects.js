let sound
export function wake(){
 if(!window.AudioContext)return
 if(!sound)sound=new AudioContext()
 if(sound.state==='suspended')sound.resume()
}
export function boom(vol){
 if(!sound)return
 const n=sound.sampleRate*.72,buf=sound.createBuffer(1,n,sound.sampleRate),samples=buf.getChannelData(0)
 for(let i=0;i<n;i++)samples[i]=(Math.random()*2-1)*Math.exp(-6*i/n)
 const source=sound.createBufferSource(),filter=sound.createBiquadFilter(),gain=sound.createGain()
 source.buffer=buf
 filter.type='lowpass'
 filter.frequency.setValueAtTime(1400,sound.currentTime)
 filter.frequency.exponentialRampToValueAtTime(80,sound.currentTime+.5)
 gain.gain.value=vol
 source.connect(filter).connect(gain).connect(sound.destination)
 source.start()
}
export function emit(fx,x,y,size,cannon=false){
 fx.flashes??=[]
 fx.flashes.push({x,y,radius:size,life:.28})
 for(let j=0;j<size*2;j++){
  const a=Math.random()*Math.PI*2,v=Math.random()*size*4+20
  fx.debris.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-38,life:Math.random()*.54+.15,
   w:2+Math.floor(Math.random()*5),k:(cannon?['#fefadb','#ffa941','#d1d4d9','#83848c']:['#ffd56a','#fa6923','#655269','#bbb2a9','#ffd592'])[j%(cannon?4:5)]})
 }
}
export function step(fx,dt){
 if(fx.flashes)fx.flashes=fx.flashes.filter(a=>(a.life-=dt)>0)
 for(const q of fx.debris){
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=dt*192;q.life-=dt
 }
 fx.debris=fx.debris.filter(q=>q.life>0)
}
