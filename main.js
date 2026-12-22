const $ = selector=>document.querySelector(selector);
const player=$('#player'), desk=$('#desktop'), inside=$('#inside'), pane=$('#pane'), dialog=$('dialog');
const folders=[...document.querySelectorAll('.folder')];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const keys=new Set();
const directions={KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
let pos={x:.323,y:.30}, destination=null, active=null, lastFrame=0, frameId, entering=false;
let bounds, playerSize, zones;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function position(){
  const {width:w,height:h}=bounds;
  const {width:rw,height:rh}=playerSize;
  pos.x=clamp(pos.x,rw/2/w,1-rw/2/w);
  pos.y=clamp(pos.y,rh/2/h,1-rh/2/h);
  player.style.transform='translate('+Math.round(pos.x*w-rw/2)+'px,'+Math.round(pos.y*h-rh/2)+'px)';
}
function resize(){
  bounds=desk.getBoundingClientRect();
  playerSize=player.getBoundingClientRect();
  zones=folders.map(el=>el.querySelector('.icon').getBoundingClientRect());
  position();
  if(!inside.hidden) signature();
}
function stop(){
  keys.clear();destination=null;cancelAnimationFrame(frameId);frameId=null;
  player.classList.remove('rolling');
}
function steer(time){
  frameId=null;
  const dt=Math.min(.04,(time-lastFrame)/1000);lastFrame=time;
  const {width:w,height:h}=bounds;
  let dx=0,dy=0;
  if(destination){
    dx=destination.x*w-pos.x*w;dy=destination.y*h-pos.y*h;
  }else{
    for (const code of keys){dx+=directions[code][0];dy+=directions[code][1];}
  }
  const length=Math.hypot(dx,dy);
  if(length<.01){stop();return;}
  const speed=destination?destination.speed:Math.max(175,Math.min(w*.28,h*.55));
  const step=destination?Math.min(speed*dt,length):speed*dt;
  player.classList.add('rolling');
  if(Math.abs(dx)>.01) player.classList.toggle('left',dx<0);
  player.classList.toggle('away',dy<0 && Math.abs(dy)>Math.abs(dx)*1.35);
  pos.x+=dx/length*step/w;pos.y+=dy/length*step/h;
  position();
  const hit=zones.findIndex((z,i)=> (!destination?.folder||destination.folder===folders[i]) &&
    Math.abs(pos.x*w-z.x-z.width/2)<z.width*.41 && Math.abs(pos.y*h+playerSize.height*.19-z.y-z.height/2)<z.height*.43);
  if(hit>=0){enter(folders[hit]);return;}
  if(destination && step>=length){stop();return;}
  frameId=requestAnimationFrame(steer);
}
function start(){
  if(!frameId){lastFrame=performance.now()-16;steer(performance.now());}
}
function go(x,y,folder){
  if(entering || !inside.hidden)return;
  const distance=Math.hypot(pos.x*bounds.width-x,pos.y*bounds.height-y);
  if(folder && (reduced.matches || distance<2)){enter(folder);return;}
  const half=playerSize.width/2,high=playerSize.height/2;
  destination={x:clamp(x,half,bounds.width-half)/bounds.width,y:clamp(y,high,bounds.height-high)/bounds.height,
    speed:Math.max(distance/.58,bounds.width*.45,350),folder};
  start();
}
folders.forEach((el,i)=>el.onclick=()=>{
  const z=zones[i];go(z.x+z.width/2,z.y+z.height/2,el);
});
desk.onclick=e=>{if(e.target===desk)go(e.clientX,e.clientY)};
function enter(el){
  if(entering)return;
  stop();entering=true;active=el;
  el.classList.add('hit');
  setTimeout(()=>{
    desk.inert=true;inside.hidden=false;
    const id=el.dataset.id;
    pane.className='';
    if(id==='work') gallery();
    else if(id==='about'){
      pane.innerHTML=`<div class="bio"><img src="portrait.webp" alt="黄小曼和小鹿的黑白合影">
        <div class="eyebrow">Betsy Hwang</div><h2>你好，我是黄小曼</h2>
        <p>我是一名 AI 产品经理，关注如何让日常工作更省力。我擅长把复杂的 AI 技术做成顺手的工具。用户不用研究提示词，也能解决手头的难题。</p>
        <p>做产品时，我会先看用户怎么完成一件事，找出最费时、最容易出错的那一步，再用原型验证 AI 能帮上什么忙。产品上线后，我会回到用户身边，看看这一步是不是真的变简单了。</p>
        <p class="stats">2 年 AI 产品经验，主导 12+ 款产品，服务 1000+ 用户，协作过 10+ 个团队。</p>
        <button class="pill" id="works">查看作品与产品思考 →</button></div>`;
      $('#works').onclick=()=>{gallery();inside.scrollTop=0;$('#back').focus({preventScroll:true})};
    }else{
      pane.innerHTML=`<div class="contact"><svg aria-hidden="true" viewBox="0 0 50 38" shape-rendering="crispEdges">
        <path fill="#091b39" d="M0 4h50v34H0z"/><path fill="#ffc344" d="M2 6h46v30H2z"/>
        <path stroke="#091b39" stroke-width="2" fill="#ffe49f" d="M1 5h48L25 24z"/>
        <path fill="#091b39" d="M19 15h5v2h2v-2h5v2h2v5h-2v2h-2v2h-2v2h-4v-2h-2v-2h-2v-2h-2v-5h2z"/>
        <path fill="#ff7957" d="M19 17h4v2h4v-2h4v4h-2v2h-2v2h-4v-2h-2v-2h-2z"/></svg>
        <div class="eyebrow">Contact Me</div><h2>给我写封信吧</h2><a href="mailto:${email}">${email}</a>
        <button class="pill" id="copy" aria-live="polite">复制邮箱</button></div>`;
      $('#copy').onclick=async e=>{
        const btn=e.currentTarget;
        try{await navigator.clipboard.writeText(email);btn.textContent='已复制 ✓'}
        catch{const range=document.createRange();range.selectNodeContents($('.contact a'));const s=getSelection();s.removeAllRanges();s.addRange(range);
          btn.textContent=document.execCommand('copy')?'已复制 ✓':'请手动复制选中的邮箱'}
      };
    }
    inside.scrollTop=0;signature();$('#back').focus({preventScroll:true});entering=false;
  },reduced.matches?0:210);
}
function back(){
  if(dialog.open){dialog.close();return;}
  if(inside.hidden)return;
  inside.hidden=true;desk.inert=false;
  pane.replaceChildren();pane.className='';pane.onwheel=pane.ontouchstart=pane.ontouchend=null;
  active.classList.remove('hit');
  const z=zones[folders.indexOf(active)];
  pos={x:(z.x+z.width/2)/bounds.width,y:(z.y-playerSize.height*.65)/bounds.height};
  player.classList.remove('away');position();
  active.focus({preventScroll:true});active=null;
}
$('#back').onclick=back;
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
window.addEventListener('keydown',e=>{
  if(dialog.open || entering || e.ctrlKey || e.metaKey || e.altKey)return;
  if(!inside.hidden){
    if(e.code==='Escape')back();
    else if(pane.classList.contains('gallery') && e.code.startsWith('Arrow')){
      e.preventDefault();turn(['ArrowLeft','ArrowUp'].includes(e.code)?-1:1);
    }
    return;
  }
  if(!directions[e.code])return;
  e.preventDefault();if(e.repeat)return;
  destination=null;keys.add(e.code);start();
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',stop);
window.addEventListener('resize',resize);resize();
const boot=$('#boot'),begin=performance.now();
function loadFrame(t){
  if(!boot.isConnected)return;
  const progress=Math.min(1,Math.max(0,(t-begin)/760));
  $('#percent').innerHTML=pixels(Math.round(progress*100)+'%');
  $('.meter b').style.transform='scaleX('+progress+')';
  if(reduced.matches || t-begin>930){boot.remove();desk.classList.add('enter')}
  else requestAnimationFrame(loadFrame);
}
boot.onclick=()=>boot.remove();
requestAnimationFrame(loadFrame);
