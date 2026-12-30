import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,apply} from '../js/game.js'
import {hitNotice} from '../js/feedback.js'

function notice(ball,angle,charge){
 const s=newGame({rules:{ammo2:1,ammo3:1}})
 if(ball===2)apply(s,{type:'gun',n:1})
 apply(s,{type:'ball',n:ball})
 const {shot}=apply(s,{type:'shoot',angle,charge})
 return hitNotice(shot,0)
}

test('The impact readout separates hit points lost from remaining health and broken masonry',()=>{
 const hit=notice(0,43,9)
 assert.equal(hit.title,'Geschütz 3 · −50 TP')
 assert.deepEqual(hit.details,['50 TP übrig','5 Steine zerstört'])
 assert.equal(hit.side,1)
 assert.equal(notice(3,34,12).title,'Geschütz 3 zerstört')
 assert.equal(notice(0,15,12),null)
})

test('Impacts summarize a whole cluster and show the exploded supply before replenishment',()=>{
 const hit=notice(2,39,11)
 assert.equal(hit.title,'2 Geschütze getroffen')
 assert.deepEqual(hit.details,['4/4 Teiltreffer','−72 TP gesamt'])
 const powder=notice(3,52,16)
 assert.equal(powder.icon,'powder')
 assert.ok(powder.details.includes('−46 kg Pulver'))
})
