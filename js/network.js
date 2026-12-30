// Publish only encrypted, ephemeral packets. No broker registration, saved
// messages or personal details. Both peers replay the same numbered inputs.
import {validRules} from './rules.js'
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const generate=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>alphabet[b%32]).join('')
const encode=v=>new TextEncoder().encode(v)
const digest=v=>crypto.subtle.digest('SHA-256',encode(v))
const hex=bytes=>[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('')
const valid=cfg=>cfg&&validRules(cfg.rules)&&typeof cfg.royal==='boolean'&&Number.isInteger(cfg.seed)&&Number.isInteger(cfg.map)&&cfg.map>=0&&cfg.map<6&&Array.isArray(cfg.rulers)&&cfg.rulers.length===2&&cfg.rulers.every(n=>Number.isInteger(n)&&n>=0&&n<5)
const url=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']
export function connect({host,code,options,server=0,status,start,onAction}){
 const id=generate()+generate(),local=host?0:1
 let client,closed=false,ready=false,started=false,other,timer,key,topic,config
 let last=0,ack=0,remoteAck=0,packet=0,received=-1
 const backlog=[]
 const close=()=>{closed=true;clearInterval(timer);client?.end(true)}
 async function send(){
  if(!ready||closed||!client?.connected)return
  const data={id,to:other,packet:++packet,king:options.rulers[0],config:host?config:null,
   ack,base:remoteAck,actions:backlog.slice(remoteAck,remoteAck+20)}
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const body=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encode(JSON.stringify(data)))
  if(!closed&&client.connected)client.publish(topic+local,btoa(String.fromCharCode(...iv,...new Uint8Array(body))),{qos:0,retain:false})
 }
 async function receive(topic,bytes){
  if(closed||bytes.length>16000)return
  let data
  try{
   const payload=Uint8Array.from(atob(bytes.toString()),b=>b.charCodeAt(0))
   const body=await crypto.subtle.decrypt({name:'AES-GCM',iv:payload.slice(0,12)},key,payload.slice(12))
   data=JSON.parse(new TextDecoder().decode(body))
  }catch{return}
  if(closed||!data||typeof data.id!=='string'||(data.to&&data.to!==id)||(other&&data.id!==other)||
    !Number.isSafeInteger(data.packet)||data.packet<=received||!Array.isArray(data.actions)||
    !Number.isInteger(data.ack)||data.ack<0||data.ack>backlog.length||!Number.isInteger(data.base)||data.base<0)return
  if(!other){
   if(host){
    if(!Number.isInteger(data.king)||data.king<0||data.king>4)return
    config={...options,rulers:[options.rulers[0],data.king]}
   }else{
    if(!valid(data.config)||data.to!==id)return
    config=data.config
   }
   other=data.id
  }
  received=data.packet;last=Date.now();remoteAck=Math.max(remoteAck,data.ack)
  if(!started){
   started=true;start(config);send()
  }
  const before=ack
  for(let i=0;i<data.actions.length;i++){
   if(data.base+i!==ack)continue
   onAction(data.actions[i]);ack++
  }
  if(before!==ack)send()
  status('Verbunden',true)
 }
 async function open(){
  key=await crypto.subtle.importKey('raw',await digest('Ballerburg/key/10/'+code),'AES-GCM',false,['encrypt','decrypt'])
  topic='ballerburg/v10/'+hex(await digest('Ballerburg/room/10/'+code))+'/'
  if(closed)return
  client=window.mqtt.connect(url[server],{connectTimeout:9500,reconnectPeriod:3000,keepalive:25,resubscribe:false,clean:true})
  client.on('message',receive)
  client.on('error',()=>status('Vermittlung nicht erreichbar. Neuer Versuch …',false))
  client.on('offline',()=>{ready=false;status('Verbindung unterbrochen. Neuer Versuch …',false)})
  client.on('connect',()=>{
   client.subscribe(topic+(1-local),{qos:0},(err)=>{
    if(err||closed)return
    ready=true
    if(!started)status(host?'Warte auf Mitspieler …':'Suche Lobby …',false)
    send()
   })
  })
  const now=Date.now()
  timer=setInterval(()=>{
   if(!ready)return
   if(started&&Date.now()-last>12500)status('Warte auf Wiederverbindung …',false)
   if(!started&&Date.now()-now>14000)status(host?'Warte auf Mitspieler …':'Keine Antwort. Code und Dienst prüfen.',false)
   send()
  },2200)
 }
 open().catch(()=>status('Verbindung fehlgeschlagen. Bitte über HTTPS öffnen.',false))
 return {close,code,local,submit(action){backlog.push(action);send()}}
}
