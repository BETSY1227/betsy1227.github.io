import test from 'node:test'
import assert from 'node:assert/strict'
import {seed,judge,stats,gate,baseline,parse} from './engine.js'
const q=seed()[1]
const run={questions:[q],metric:'Pass@k',mode:'http',limit:85,k:2,done:true,rows:[true,false].map(pass=>({id:q.id,pass}))}
test('必过集逐次把关，区分两种聚合方式',()=>{
 const s=stats(run)
 assert.equal(s.rate,1)
 assert.equal(gate(run,s).verdict,'暂缓上线')
 assert.equal(stats({...run,metric:'Pass^k'}).rate,0)
})
test('异常不计分，不能放行',()=>{
 const r={...run,rows:[run.rows[0],{id:q.id,error:'timeout',pass:null}]}
 assert.equal(stats(r).graded,1)
 assert.equal(gate(r,stats(r)).verdict,'待补充验证')
})
test('复评覆盖判定，保留原始证据',()=>{
 const r=structuredClone(run)
 r.rows[1].review={pass:true}
 assert.equal(stats(r).agreement,0)
 assert.equal(stats(r).blocked,0)
 assert.equal(r.rows[1].pass,false)
})
test('判据变更和试跑不作为基线',()=>{
 const changed={...run,questions:[{...q,must:'修改'}]}
 assert.equal(baseline(changed,[changed,run]),null)
 assert.equal(baseline(run,[run,{...run,trial:true}]),null)
 assert.equal(baseline(run,[run,{...run}]).limit,85)
})
test('解析与否决',()=>{
 assert.throws(()=>parse('# 无问题'))
 assert.equal(judge(q,{output:q.must+q.deny}).veto,true)
})
import {asScenes} from './engine.js'
test('拒绝模型返回的无效结构',()=>{
 assert.throws(()=>asScenes('不是 JSON'))
 assert.throws(()=>asScenes('[{"name":"只有场景"}]'))
})
