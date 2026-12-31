import {designAI,semantic,sets,example,parse,seed,validate,answer,judge,result,stats,baseline,gate} from './engine.js'
const $=s=>document.querySelector(s),view=$('#view'),modal=$('dialog')
const e=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const btn=(s,a,id='',c='',disabled=false)=>'<button data-a="'+a+'" data-id="'+e(id)+'" class="'+c+'" '+(disabled?'disabled':'')+'>'+e(s)+'</button>'
const tag=(s,c='')=>'<span class="tag '+c+'">'+e(s)+'</span>'
const opts=(list,v)=>list.map(t=>'<option '+(t===v?'selected':'')+'>'+e(t)+'</option>').join('')
const field=(label,id,v='',type='text',attr='')=>'<label>'+label+'<input autocomplete="off" id="'+id+'" type="'+type+'" value="'+e(v)+'" '+attr+'></label>'
const sel=(label,id,items,v)=>'<label>'+label+'<select id="'+id+'">'+opts(items,v)+'</select></label>'
const box=s=>'<div class="card">'+s+'</div>',note=s=>'<div class="note">'+s+'</div>'
const row=s=>'<div class="row">'+s+'</div>',actions=s=>'<div class="actions">'+s+'</div>'
const title=(h,s,a='')=>'<div class="between"><div><h1>'+h+'</h1><p>'+s+'</p></div>'+a+'</div>'
const item=(h,s,a='')=>'<div class="item between"><div class="fill"><b>'+h+'</b><p>'+s+'</p></div>'+a+'</div>'
const panel=(h,s)=>'<div class="panel"><small>'+h+'</small><strong>'+s+'</strong></div>'
const pc=x=>x==null?'—':+(x*100).toFixed(1)+'%'
const delta=(x,y)=>x==null||y==null?'—':(x>y?'+':'')+((x-y)*100).toFixed(1)+' pp'
const label=p=>p==null?'未计分':p?'通过':'未通过'
const badge=p=>tag(label(p),p==null?'warm':p?'good':'bad')
const get=id=>$('#'+id).value.trim()
let timeout
function tell(msg){
 const el=modal.open?$('#error'):$('#toast')
 el.textContent=msg;el.hidden=false
 if(!modal.open){clearTimeout(timeout);timeout=setTimeout(()=>el.hidden=true,3800)}
}
function dialog(h,s){
 modal.innerHTML='<div class="between"><h2 id="dt">'+e(h)+'</h2>'+btn('关闭','close')+'</div><div class="pad">'+s+'</div><p role="alert" id="error" class="bad" hidden></p>'
 if(!modal.open)modal.showModal()
}
const pages=['Agent 接入','评测设计','评测集库','执行评测','报告中心','抽查复核','问题与回归','历史记录']
const types={demo:'合成演示',http:'自定义 HTTP',chat:'Chat Completions'}
const defaultCfg=mode=>({mode,name:mode==='demo'?'书店小助理':'我的 Agent',version:'v1.0',url:'',field:'message',session:'',model:'',path:mode==='chat'?'choices.0.message.content':'reply',auth:'Bearer'})
let cfg=defaultCfg('demo'),key='',verified=true,bank=seed(),version=1,picked=new Set(bank.map(q=>q.id)),filter='',draft=example,step=0,scenes=[],questions=[],page=0,log=[],run,busy=false,stopper
const versions=[structuredClone(bank)]
let evaluator=null,evaluatorKey='',useModel=false,generation
const judgeName=()=>useModel&&cfg.mode!=='demo'&&evaluator?evaluator.model:''
function evaluationSettings(){
 dialog('配置评测模型',note('可选的 Chat Completions 接口，独立于被测 Agent。仅在你选择 AI 拆解或语义判分时向它发送相应内容。')+
  field('评测接口','evalUrl',evaluator?.url)+field('模型名称','evalModel',evaluator?.model)+field('Bearer 密钥（使用本机代理时留空）','evalKey','','password')+
  actions(btn('清除配置','unsetEval')+btn('保存配置','setEval','','primary')))
}
let prefs={metric:'Pass^k',k:2,sample:20,limit:85,trial:2}
const choose=()=>bank.filter(q=>picked.has(q.id))
function saveBank(){
 version++;versions.push(structuredClone(bank))
}
const shuffle=list=>list.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
function render(n=page){
 if(busy&&n!==3)return tell('请等待批次结束或先停止执行。')
 const changed=page!==n;page=n
 $('nav').innerHTML=pages.map((s,i)=>(i===4?'<small>分析与改进</small>':'')+'<button data-a="nav" data-id="'+i+'" '+(i===page?'class="active" aria-current="page"':'')+'><b>0'+(i+1)+'</b>'+s+'</button>').join('')
 $('header').innerHTML=row(tag(types[cfg.mode],cfg.mode==='demo'?'warm':'good')+'<b>'+e(cfg.name)+'</b><small>'+e(cfg.version)+'</small>')+btn('使用说明','help','','link')
 view.innerHTML=[agent,design,library,execute,report,review,issues,historyPage][page]()
 if(changed){$('nav .active').scrollIntoView({block:'nearest',inline:'nearest'});scrollTo(0,0)}
}
function agent(){
 return title('接入被测 Agent','选择演示数据体验完整流程，或接入自己的测试接口。')+
 box('<div class="grid">'+Object.entries(types).map(([m,t],i)=>'<button aria-pressed="'+(cfg.mode===m)+'" data-a="mode" data-id="'+m+'" class="choice '+(cfg.mode===m?'selected':'')+'"><span>0'+(i+1)+'　'+(cfg.mode===m?'✓ 已选择':'')+'</span><b>'+t+'</b><small>'+['内置 8 道书店客服题，离线演示','映射 JSON 请求字段和回答路径','适用于兼容 OpenAI 的对话接口'][i]+'</small></button>').join('')+'</div>')+
 (cfg.mode==='demo'?'<div class="hero"><div class="sub">示例项目　 /　 在线书店</div><h2>客服助手能准确处理售后请求吗？</h2><p>4 个业务场景　 ·　 8 道测试题　 ·　 关键词与一票否决</p>'+actions(btn('从需求开始设计','nav',1)+btn('使用示例题库 →','nav',3,'selected'))+'</div>'+note('演示使用合成回答，不调用模型。真实调用请选择上方接口，并使用有权限的测试环境。'):
 box('<h2>连接设置</h2><div class="two pad">'+field('Agent 名称','name',cfg.name)+field('版本','version',cfg.version)+field('POST 地址','url',cfg.url,'url','placeholder="https://example.com/api/chat"')+(cfg.mode==='chat'?field('模型名称','model',cfg.model):field('输入字段','field',cfg.field))+field('回答路径','path',cfg.path)+(cfg.mode==='http'?field('会话 ID 字段（可选）','session',cfg.session):'')+sel('鉴权方式','auth',['Bearer','X-API-Key'],cfg.auth)+field('密钥（可选，仅保留在内存）','key','','password','placeholder="'+(key?'已设置，输入可替换':'免密或本机代理可留空')+'"')+'</div>'+
 note('请使用隔离的测试接口，真实调用可能产生费用或外部操作。接口需允许跨域，生产密钥请通过本机代理配置。切换地址会清空密钥。')+
 '<div class="pad">'+field('连通测试内容','ping','你好，请简单介绍你的功能。')+'</div><div id="connection" role="status"></div>'+actions(btn('发送 1 次测试请求','ping','','primary')+btn('评测设计 →','nav',1,'',!verified)+btn('使用题库','nav',2,'',!verified))))
}
function design(){
 const head=title('评测设计','逐步确认业务范围、流程和期望结果。')+box(row(['确认核心场景','设计业务流程','拆解测试用例','确认入库'].map((x,i)=>'<span class="step '+(i===step?'on':'')+'">'+(i+1)+'　'+x+'</span>').join('')))
 let body=''
 if(step===0){
  body='<h2>需求或测试问卷</h2><p>按标题和换行提取。用 # 标场景，→ 串联步骤，每行一题，格式为「输入 | 必含词 | 禁用词」。可在后续补全标准。</p><textarea class="pad" id="prd" rows="10">'+e(draft)+'</textarea>'+actions(btn('清空文本','blank')+btn('恢复样例','example')+btn(evaluator?'评测模型 · '+evaluator.model:'配置评测模型','evalSettings')+(evaluator?btn('AI 拆解需求','askDesign'):'')+btn('提取场景','parse','','primary'))
  if(scenes.length)body+='<h2 class="pad">选择核心场景</h2>'+scenes.map((s,i)=>'<label class="item row"><input type="checkbox" data-sc="'+i+'" '+(s.on?'checked':'')+'>'+e(s.name)+tag(s.items.length+' 题')+'</label>').join('')+actions(btn('确认场景，设计流程 →','next','','primary',!scenes.some(s=>s.on)))
 }else{
  if(step===1)body='<h2>流程画板</h2><p>点击节点编辑或删除，使用加号插入后续节点。</p>'+scenes.map((s,i)=>!s.on?'':'<h3 class="pad">'+e(s.name)+'</h3><div class="flow row pad">'+s.nodes.map((v,j)=>row(btn(v,'node',i+','+j)+btn('＋','addnode',i+','+j,'link'))).join(' → ')+'</div>').join('')
  else body='<h2>'+(step===2?'核对输入与标准':'确认写入评测集库')+'</h2>'+(step===3?note('相同场景与输入将更新原题，历史版本保留。'): '')+questions.map((q,i)=>item(e(q.scene)+' · '+e(q.input),rules(q),row('<select aria-label="第 '+(i+1)+' 题所属集" data-set="'+i+'">'+opts(sets,q.set)+'</select>'+btn('编辑','draft',i)))).join('')
  body+=actions(btn('上一步','prev')+btn(['','确认流程，拆解用例 →','确认用例 →','确认入库并选中'][step],'next','','primary'))
 }
 return head+box(body)
}
const rules=q=>'必含 '+e(q.must||'—')+'　·　否决 '+e(q.deny||'—')
function library(){
 const list=bank.filter(q=>!filter||q.set===filter)
 return title('评测集库','v'+version+'　·　切换标签只筛选，保留跨集勾选。',row(btn('版本记录','versions')+btn('导入题库','upload')+btn('导出题库','bank')+btn('＋ 新增用例','new','','primary')))+
 box('<div class="tabs">'+['',...sets].map(v=>btn((v||'全部')+'  '+bank.filter(q=>!v||q.set===v).length,'filter',v,v===filter?'active':'')).join('')+'</div>'+
 '<div class="between pad">'+row(btn('全选当前','all')+btn('清空选择','none'))+btn('执行所选 · '+picked.size+' 题 →','nav',3,'primary',!picked.size)+'</div>'+
 (list.map(q=>item('<label class="row"><input type="checkbox" data-q="'+q.id+'" '+(picked.has(q.id)?'checked':'')+'>'+e(q.id)+'　'+e(q.input)+'</label>',e(q.scene)+'　·　'+rules(q),row(tag(q.set)+btn('编辑','edit',q.id,'link')))).join('')||note('当前筛选无用例，请切换标签或新增。')))
}
function edit(q,kind,id){
 dialog(kind==='reg'?'补充错题回归':'编辑用例',field('场景','scene',q.scene)+field('输入','input',q.input)+field('必含词（多个用逗号分隔）','must',q.must)+field('一票否决词','deny',q.deny)+sel('所属评测集','set',sets,kind==='reg'?'错题集':q.set)+actions(btn('保存'+(kind==='draft'?'':'到题库'),'save',kind+':'+id,'primary')))
}
function execute(){
 const count=picked.size
 return title('执行评测','已选 '+count+' 题　·　题库 v'+version,busy?'':btn('调整选题','nav',2))+
 (busy?'':box('<div class="stats" style="margin-top:0">'+sel('整题判定','metric',['Pass@k','Pass^k'],prefs.metric)+field('每题次数 k','k',prefs.k,'number','min="1" max="10"')+field('抽检 %','sample',prefs.sample,'number','min="0" max="100"')+field('上线达标线 %','limit',prefs.limit,'number','min="0" max="100"')+'</div>'+
 '<p>Pass@k 任一次通过即达标，Pass^k 全部通过才达标。必过集单独要求次次通过。</p>'+
 (cfg.mode==='demo'?note('合成演示 · 仅内置问题有合成回答，其他输入会标记未计分。'):note('真实接口 · '+e(cfg.url)+'。每次独立调用，可能产生费用。'))+
 (cfg.mode!=='demo'?row(btn('配置评测模型','evalSettings','','link')+(evaluator?'<label class="row"><input type="checkbox" id="semantic" '+(useModel?'checked':'')+'>使用语义裁判 · '+e(evaluator.model)+'</label>':'默认关键词判分')):'')+
 actions(sel('随机试跑','trial',[1,2],prefs.trial)+btn('开始试跑','start','trial','',!count||!verified)+btn('全量执行','start','full','primary',!count||!verified))+
 (!verified?btn('请先完成接口连通测试','nav',0,'link'):'')))+
 (run?box('<div class="between"><h2>'+runName(run)+'</h2>'+row(busy?btn('停止批次','stop'):btn('查看报告 →','nav',4,'primary'))+'</div>'+progress(run)+results(run.rows.slice().reverse())):'')
}
const runName=r=>e(r.name)+' · '+e(r.version)+'　'+tag(types[r.mode])+' '+tag(r.trial?'试跑':r.metric.replace('k',r.k),'warm')
function progress(r){
 const s=stats(r),n=r.questions.length*r.k
 return '<div class="track pad"><i style="display:block;width:'+r.rows.length/n*100+'%"></i></div>'+row('已完成 '+r.rows.length+' / '+n+' 次'+tag('通过 '+s.wins,'good')+tag('未通过 '+(s.graded-s.wins),'bad')+tag('异常 '+s.errors,'warm')+tag('整题已判 '+s.decided+' / '+s.cases.length))
}
function results(rows){
 return rows.map(x=>item(e(x.id)+' · #'+x.n+'　'+e(x.input),e((x.output||x.error||'').slice(0,110)),row(badge(result(x))+btn('查看依据','detail',x.index,'link')))).join('')
}
function summary(r){
 const s=stats(r),prior=baseline(r,log),base=prior&&stats(prior),g=gate(r,s,base)
 const tasks=[...new Set(s.cases.map(q=>q.scene))].map(name=>{
  const list=s.cases.filter(q=>q.scene===name),valid=list.filter(q=>q.pass!=null),wins=list.filter(q=>q.pass).length
  const rate=valid.length?wins/valid.length:null
  const before=base?base.cases.filter(q=>q.scene===name&&q.pass).length/list.length:null
  return {name,rate,before,change:delta(rate,before),wins,total:list.length,unknown:list.length-valid.length}
 })
 const changes=base?s.cases.flatMap((q,i)=>q.pass==null||base.cases[i].pass===q.pass?[]:[q.id+(q.pass?' 改善':' 退化')]):[]
 return {s,prior,base,g,tasks,changes}
}
const empty=()=>box('<h2>暂无评测结果</h2><p>完成一次试跑或全量执行后即可查看。</p>'+actions(btn('去执行评测','nav',3,'primary')))
function report(){
 if(!run)return empty()
 const {s,prior,base,g,tasks,changes}=summary(run)
 return title('评测报告',runName(run),row(btn('导出 JSON','export')+btn('打印 / PDF','print')+btn('抽查复核','nav',5,'primary')))+
 (s.errors?note(e(run.rows.find(x=>x.error).error)+' · 本批次已停止，修正后请重新执行。'):'')+'<div class="hero"><div class="between"><div><div class="sub">发布建议　 /　 '+(run.mode==='demo'?'合成演示，仅供体验':run.judgeModel?'语义裁判 · '+e(run.judgeModel):'基于关键词规则')+'　 ·　 '+e(run.time)+'</div><h2>'+g.verdict+'</h2><p>'+e(g.reasons.join('　·　')||'未触发阻断项')+'</p></div>'+btn('查看问题 →','nav',6,'selected')+'</div></div>'+
 '<div class="stats">'+panel('整题达标率',pc(s.rate))+panel('单次通过',s.wins+' / '+s.graded)+panel('P95 耗时',s.p95!=null?s.p95+' ms':'—')+panel('与上次相比',delta(s.rate,base?.rate))+'</div>'+
 box('<div class="between"><h2>任务表现</h2>'+tag('题库 v'+run.bank+' · 达标线 '+run.limit+'%')+'</div><p>'+(prior?'基线 '+e(prior.name+' '+prior.version+' · '+prior.time)+'　'+pc(base.rate)+' → '+pc(s.rate)+'　'+e(changes.join('，')||'无已判定题目变化'):'暂无同口径基线。需Agent 名称、题面、判据、顺序、接口类型、裁判、指标和 k 一致的完整批次。')+'</p><p>本次变更　'+e(run.note||'未记录')+'</p>'+
 '<div class="two pad">'+tasks.map(t=>'<div class="panel"><div class="between"><b>'+e(t.name)+'</b><b>'+pc(t.rate)+'</b></div><div class="track"><i style="width:'+(t.rate||0)*100+'%"></i></div><small>达标 '+t.wins+' / '+t.total+'　未判 '+t.unknown+'　基线 '+pc(t.before)+'　'+t.change+'</small></div>').join('')+'</div>')+
 box('<h2>判分与复核</h2>'+progress(run)+'<p>必过集 '+s.must+' 题　·　未达标 '+s.blocked+' 题　·　否决 '+s.veto+' 次　·　抽检 '+run.sampleIds.length+' 次　·　人机一致率 '+pc(s.agreement)+'</p><p>整题达标率按已判题计算。异常和无证据不计入单次分母，未完成判分不能放行。pp 表示百分点。</p>')+
 box('<h2>逐题证据</h2>'+s.cases.map(q=>'<details class="item"><summary>'+badge(q.pass)+'　'+e(q.id+' · '+q.input)+'　'+tag(q.set)+'　'+q.ok+' / '+run.k+'</summary><p>'+rules(q)+'</p>'+results(q.parts)+'</details>').join(''))
}
function review(){
 if(!run)return empty()
 const list=run.rows.filter(x=>run.sampleIds.includes(x.index))
 return title('抽查复核','按有效判定随机抽取 '+run.sample+'%　·　已复评 '+list.filter(x=>x.review).length+' / '+list.length,btn('返回报告','nav',4))+
 box('<h2>抽检清单</h2><p>先阅读原始回答，再查看判定或重新打分。复评会重算报告。</p>'+(list.map(x=>item(e(x.id+' · '+x.input),e(x.output),btn(x.review?'已复评 · 查看':'开始复评','detail',x.index))).join('')||note('暂无抽样，可从报告查看每次判定。')))
}
function issues(){
 if(!run)return empty()
 const list=stats(run).cases.filter(q=>q.no||q.parts.some(x=>result(x)==null))
 return title('问题与回归','逐题归集异常、否决与标准缺失。修订只对新批次生效。',btn('打开题库','nav',2))+
 box('<h2>需关注 '+list.length+' 题</h2>'+(list.map(q=>{
 const x=q.parts.find(x=>result(x)!==true)
 return item(tag(q.id)+'　'+e(q.input),e([...new Set(q.parts.filter(x=>result(x)!==true).map(x=>x.review?.reason||x.why))].join(' / ')),row(btn('查看依据','detail',x.index)+btn('改标准','edit',q.id)+btn('补充回归题','reg',q.id,'primary')))
 }).join('')||note('本轮已执行的记录中没有失败或异常。')))
}
function historyPage(){
 return title('历史记录','仅保留当前标签页的批次。关闭或刷新前，请先导出。')+(log.length?box(log.map((r,i)=>item(runName(r),e(r.time)+'　·　'+r.questions.length+' 题　·　'+(r.done?pc(stats(r).rate):'未完成'),btn('查看报告','open',i))).join('')):empty())
}
function detail(i){
 const x=run.rows[i],q=run.questions.find(q=>q.id===x.id)
 dialog(q.id+' · 第 '+x.n+' 次',tag(q.scene)+' '+tag(q.set)+'<h3 class="pad">输入</h3><pre>'+e(q.input)+'</pre><h3>实际回答 · '+types[run.mode]+'</h3><pre>'+e(x.output||x.error)+'</pre><p>'+rules(q)+'</p>'+
 '<details class="item" '+(page===5?'':'open')+'><summary>自动判定与依据</summary>'+badge(x.pass)+' '+e(x.why)+'<p>耗时 '+(x.ms??'—')+' ms　·　Token '+(x.tokens??'—')+'</p></details>'+
 (x.review?note('复评 '+label(x.review.pass)+'　'+e(x.review.reason)):'')+
 (!busy&&(!x.error||x.output)&&!x.unmatched?'<div class="pad">'+field('复评理由','reason',x.review?.reason||'')+'</div>'+actions(btn('改标准','edit',q.id)+btn('判为未通过','fail',i)+btn('判为通过','pass',i,'primary')):''))
}
async function launch(trial,change){
 const qs=structuredClone(trial?shuffle(choose()).slice(0,prefs.trial):choose())
 run={name:cfg.name,version:cfg.version,mode:cfg.mode,judgeModel:judgeName(),time:new Date().toLocaleString('zh-CN',{hour12:false}),note:change,bank:version,questions:qs,rows:[],...prefs,trial,k:trial?1:prefs.k,sampleIds:[],done:false}
 log.unshift(run);busy=true;stopper=new AbortController();render()
 try{
  outer:for(let n=1;n<=run.k;n++)for(const q of qs){
   if(stopper.signal.aborted)break outer
   let a
   try{a=await answer(cfg,q,key,stopper.signal)}catch(err){a={error:err.message}}
   let scored=judge(q,a)
   if(run.judgeModel){
    try{scored=await semantic(evaluator,evaluatorKey,q,scored,stopper.signal)}
    catch(err){const error='裁判异常 · '+err.message;scored={...scored,error,why:error,pass:null}}
   }
   run.rows.push({...scored,id:q.id,n,input:q.input,index:run.rows.length})
   if(scored.error)break outer
   if(cfg.mode!=='demo')view.innerHTML=execute()
  }
  run.done=run.rows.length===qs.length*run.k&&!stopper.signal.aborted
  const valid=run.rows.filter(x=>result(x)!==null)
  run.sampleIds=shuffle(valid).slice(0,Math.ceil(valid.length*run.sample/100)).map(x=>x.index)
 }finally{
  busy=false;modal.close();render(4)
 }
}
function download(name,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function insert(q){
 const id='Q'+String(bank.length+1).padStart(2,'0')
 bank.push({...q,id});picked.add(id)
}
function checkQ(q){
 if(!q.input||!q.scene||!(q.must+q.deny).replace(/[,，\s]/g,''))throw Error('请输入场景、问题和至少一个有效判据。')
}
let connecting=false
async function act(a,id,t){
 const i=Number(id)
 if(connecting&&a!=='close')return tell('正在检查接口，请稍候。')
 switch(a){
 case 'nav':return render(i)
 case 'close':return modal.close()
 case 'help':return dialog('使用说明','<p>选择接口或体验示例 → 逐步设计或直接选择题库 → 试跑与全量评测 → 查看任务表现 → 复核并补题。</p>'+note('公开版无账户，所有数据只在当前页面。请勿使用生产密钥、真实订单或敏感资料。真实接口由用户提供，平台不会替第三方隔离写操作。')+'<p>关键词规则仅检查文本，不验证外部系统是否真实执行。百分比按有效判定计算。</p>')
 case 'mode':if(id!==cfg.mode){cfg=defaultCfg(id);key='';verified=id==='demo';render()}return
 case 'ping':{
  if(!cfg.name||!cfg.version||!get('ping'))throw Error('请填写名称、版本和测试内容。')
  if(cfg.session&&cfg.session===cfg.field)throw Error('会话字段和输入字段必须不同。')
  validate(cfg);connecting=true;t.disabled=true;$('#connection').textContent='连接中…'
  try{
   const conf=JSON.stringify([cfg,key])
   const r=await answer(cfg,{input:get('ping')},key,new AbortController().signal)
   if(conf!==JSON.stringify([cfg,key]))throw Error('配置已更改，请重新连接。')
   verified=true;render();$('#connection').innerHTML='<pre>'+e('已连接 · '+r.ms+' ms\n'+r.output)+'</pre>'
  }catch(err){verified=false;$('#connection').textContent=err.message}
  finally{connecting=false;t.disabled=false}
  return
 }
 case 'evalSettings':return evaluationSettings()
 case 'setEval':{
  const next={...defaultCfg('chat'),url:get('evalUrl'),model:get('evalModel')}
  validate(next);evaluator=next;evaluatorKey=get('evalKey');useModel=false;modal.close();return render()
 }
 case 'unsetEval':evaluator=null;evaluatorKey='';useModel=false;modal.close();return render()
 case 'askDesign':
  if(!draft.trim())throw Error('请填写需求内容。')
  return dialog('确认 AI 拆解',note('向 '+e(evaluator.url)+' 发送当前需求全文，可能产生费用。请先移除敏感信息。')+actions(btn('取消','close')+btn('生成候选场景','doDesign','','primary')))
 case 'doDesign':{
  const current=generation=new AbortController()
  t.disabled=true;t.textContent='正在拆解…'
  try{
   const next=await designAI(evaluator,evaluatorKey,draft,current.signal)
   if(current.signal.aborted||!modal.open)return
   scenes=next;questions=[];modal.close();render();view.querySelector('[data-sc]').focus()
  }catch(err){if(!current.signal.aborted)throw err}
  finally{t.disabled=false;t.textContent='生成候选场景'}
  return
 }
 case 'blank':case 'example':draft=a==='blank'?'':example;scenes=[];questions=[];return render()
 case 'parse':scenes=parse(draft);render();return view.querySelector('[data-sc]').focus()
 case 'prev':step--;return render()
 case 'next':
  if(step===1){
   const prev=questions
   questions=scenes.filter(x=>x.on).flatMap(s=>s.items.map(q=>{
    const match=bank.find(b=>b.input===q.input&&b.scene===s.name)
    return {...q,set:match?.set||q.set,scene:s.name,...prev.find(p=>p.origin===q),origin:q,nodes:[...s.nodes]}
   }))
  }
  if(step===2){
   questions.forEach(checkQ)
   if(new Set(questions.map(q=>JSON.stringify([q.scene,q.input]))).size!==questions.length)throw Error('同一场景存在重复输入，请修改后入库。')
  }
  if(step===3){
   picked.clear()
   for(const {origin,...q} of questions){
    const existing=bank.find(x=>x.input===q.input&&x.scene===q.scene)
    if(existing){Object.assign(existing,q);picked.add(existing.id)}else insert(q)
   }
   saveBank();filter='';step=0;return render(2)
  }
  step++;return render()
 case 'node':case 'addnode':{
  const [s,j]=id.split(',').map(Number)
  return dialog('编辑流程',field('节点名称','node',a==='node'?scenes[s].nodes[j]:'')+actions((a==='node'&&scenes[s].nodes.length>1?btn('删除节点','remove',id):'')+btn('保存节点',a==='node'?'rename':'insert',id,'primary')))
 }
 case 'remove':case 'rename':case 'insert':{
  const [s,j]=id.split(',').map(Number),v=get('node')
  if(a!=='remove'&&!v)throw Error('请填写名称。')
  scenes[s].nodes.splice(j+(a==='insert'?1:0),a==='insert'?0:1,...(a==='remove'?[]:[v]))
  modal.close();return render()
 }
 case 'edit':case 'new':case 'reg':case 'draft':
  if(a==='edit'&&page!==2){
   const source=run.questions.find(q=>q.id===id)
   if(!bank.some(x=>x.id===id&&x.input===source?.input&&x.scene===source.scene))throw Error('当前题库已变更，无法定位原题，请补充回归题。')
  }
  return edit(a==='draft'?questions[i]:a==='reg'?run.questions.find(q=>q.id===id):bank.find(q=>q.id===id)||{},a,id)
 case 'save':{
  const [kind,num]=id.split(':'),q=Object.fromEntries(['scene','input','must','deny','set'].map(k=>[k,get(k)]))
  checkQ(q)
  if(kind==='draft')Object.assign(questions[num],q)
  else{
   if(kind==='edit')Object.assign(bank.find(v=>v.id===num),q)
   else insert({...q,source:kind==='reg'?num:undefined})
   saveBank()
  }
  modal.close();render();return tell(kind==='draft'?'草稿已更新':'已保存至题库 v'+version)
 }
 case 'versions':return dialog('题库版本记录',versions.map((v,j)=>item('v'+(j+1),v.length+' 题',btn('下载快照','snapshot',j))).reverse().join(''))
 case 'upload':return dialog('导入题库',note('可导入蜂晓导出的 JSON 数组。确认后会替换当前题库并全选，旧版本可在版本记录中下载。')+'<label class="pad">选择 JSON 文件<input type="file" id="file" accept=".json"></label>'+actions(btn('取消','close')+btn('确认导入','import','','primary')))
 case 'import':{
  const file=$('#file').files[0]
  if(!file||file.size>2000000)throw Error('请选择不超过 2 MB 的 JSON 文件。')
  let data
  try{data=JSON.parse(await file.text())}catch{throw Error('文件内容不是有效的 JSON。')}
  if(!modal.open||$('#file')?.files[0]!==file)return
  if(!Array.isArray(data)||!data.length||data.length>500)throw Error('题库应包含 1–500 道题。')
  const next=data.map((q,j)=>{
   if(!q||!sets.includes(q.set)||!['scene','input','must','deny'].every(k=>typeof q[k]==='string'))throw Error('第 '+(j+1)+' 题字段不完整。')
   const item={id:'Q'+String(j+1).padStart(2,'0'),scene:q.scene.trim(),input:q.input.trim(),must:q.must.trim(),deny:q.deny.trim(),set:q.set}
   if(Array.isArray(q.nodes)&&q.nodes.every(x=>typeof x==='string'))item.nodes=q.nodes
   checkQ(item);return item
  })
  bank=next;picked=new Set(bank.map(q=>q.id));filter='';saveBank()
  modal.close();return render(2)
 }
 case 'snapshot':return download('suite-v'+(i+1),versions[i])
 case 'bank':return download('suite-v'+version,bank)
 case 'filter':filter=id;return render()
 case 'all':bank.filter(q=>!filter||q.set===filter).forEach(q=>picked.add(q.id));return render()
 case 'none':picked.clear();return render()
 case 'start':{
  if(!verified||!picked.size||busy)return
  for(const k of ['k','sample','limit'])if(!$('#'+k).reportValidity()||!get(k))return tell('请核对执行参数')
  const trial=id==='trial',n=trial?Math.min(prefs.trial,picked.size):picked.size*prefs.k
  return dialog('确认'+(trial?'随机试跑':'全量执行'),note(cfg.mode==='demo'?'合成演示 · '+n+' 次本地判分，不发出请求。':'即将向 '+e(cfg.url)+' 发送最多 '+n+' 次真实请求。仅使用有权限的隔离测试接口。'+(judgeName()?' 同时将输入、标准和回答交给 '+e(evaluator.url)+' 的 '+e(judgeName())+' 判分，最多另调 '+n+' 次。':''))+'<div class="pad">'+field('本次改动说明（可选）','change')+'</div>'+actions(btn('取消','close')+btn('确认执行','go',id,'primary')))
 }
 case 'go':{const note=get('change');modal.close();return launch(id==='trial',note)}
 case 'stop':return stopper.abort()
 case 'open':run=log[i];return render(4)
 case 'detail':return detail(i)
 case 'pass':case 'fail':{
  if(!get('reason'))throw Error('请填写复评理由。')
  const x=run.rows[i]
  x.review={pass:a==='pass',reason:get('reason'),time:new Date().toISOString()}
  ;(x.audit??=[]).push(x.review)
  modal.close();render();return tell('复评已生效，报告已重算')
 }
 case 'print':return print()
 case 'export':{
  const {s,prior,base,g,tasks,changes}=summary(run)
  return download('fengxiao-report',{run,summary:s,comparison:{time:prior?.time,rate:base?.rate,changes},gate:g,tasks})
 }
 }
}
modal.addEventListener('close',()=>generation?.abort())
document.addEventListener('click',ev=>{
 const t=ev.target.closest('[data-a]')
 if(t)act(t.dataset.a,t.dataset.id,t).catch(err=>tell(err.message))
})
document.addEventListener('input',({target:t})=>{
 if(page===0&&view.contains(t)){
  if(t.id==='url'||t.id==='auth'){key='';$('#key').value=''}
  if(t.id==='key')key=t.value.trim()
  if(Object.hasOwn(cfg,t.id))cfg[t.id]=t.value.trim()
  if(t.id!=='ping'){
   verified=false;$('#connection').textContent=''
   view.querySelectorAll('[data-a=nav]').forEach(x=>x.disabled=true)
  }
 }
 if(t.id==='prd'){draft=t.value;scenes=[];questions=[];view.querySelectorAll('[data-sc]').forEach(x=>x.disabled=true);const n=view.querySelector('[data-a=next]');if(n)n.disabled=true}
 if(Object.hasOwn(prefs,t.id))prefs[t.id]=t.id==='metric'?t.value:Number(t.value)
})
document.addEventListener('change',({target:t})=>{
 const {sc,q,set}=t.dataset
 if(sc!=null){scenes[sc].on=t.checked;view.querySelector('[data-a=next]').disabled=!scenes.some(s=>s.on)}
 if(q){t.checked?picked.add(q):picked.delete(q);render();view.querySelector('[data-q="'+q+'"]').focus({preventScroll:true})}
 if(set!=null)questions[set].set=t.value
 if(t.id==='semantic')useModel=t.checked
})
render()
