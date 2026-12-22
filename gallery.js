// Warp the two lines in opposite directions, sampling the letterforms on a dot grid.
function signature(){
  const out=$('#signature'), box=out.getBoundingClientRect();
  if(!box.width)return;
  const ratio=Math.min(devicePixelRatio,2);
  out.width=Math.round(box.width*ratio);out.height=Math.round(box.height*ratio);
  const ctx=out.getContext('2d');
  ctx.scale(out.width/600,out.height/300);
  ctx.fillStyle='#568ed7';
  const letters=document.createElement('canvas');letters.width=600;letters.height=140;
  const ink=letters.getContext('2d',{willReadFrequently:true});
  ink.font='1000 154px Arial Black, Arial, sans-serif';ink.lineWidth=5;
  ['BETSY','HWANG'].forEach((text,line)=>{
    ink.clearRect(0,0,600,140);
    ink.save();ink.scale(585/ink.measureText(text).width,1.12);ink.fillText(text,4,116);ink.strokeText(text,4,116);ink.restore();
    const mask=ink.getImageData(0,0,600,140).data;
    ctx.beginPath();
    for(let x=0;x<600;x+=3){
      const u=x/600, wave=Math.sin(u*6.28-1.08);
      const seam=150-wave*23;
      for(let y=0;y<140;y+=3){
        if(mask[4*(y*600+x)+3]<100)continue;
        const a=line?y/140:1-y/140;
        const height=110+(line?1:-1)*wave*6;
        const px=19+x*.94+Math.cos(u*6.28-1)*a*17;
        const py=seam+(line?1:-1)*(a*height+1);
        ctx.moveTo(px+1.14,py);ctx.arc(px,py,1.14,0,Math.PI*2);
      }
    }
    ctx.fill();
  });
}

const entries=[...projects,...notes];
function art(i){
  const item=entries[i];
  if(item.cover) return `<img class="project-cover" alt="" src="${item.cover}">`;
  const bird='<path d="M0 0q17-8 25 6 7-13 23-10-13 1-23 17Q16 2 0 0" fill="#102548"/>';
  const scenes=[
    `<rect width="640" height="360" fill="#497ab5"/><circle cx="495" cy="99" r="59" fill="#ffb34b"/><path d="M0 237Q150 211 300 237T640 222V360H0Z" fill="#c8e1ed"/><path d="M0 285Q177 249 311 280T640 248V360H0Z" fill="#14365c"/><path d="M120 226h246l-38 43H157Z" fill="#081b3a"/><path d="M240 43v188" stroke="#102548" stroke-width="6"/><path d="M229 69L131 213h98z" fill="#ff9a44"/><path d="M253 87v126h87z" fill="#ffcc61"/><g transform="translate(363 102)">${bird}</g>`,
    `<rect width="640" height="360" fill="#f1a87b"/><circle cx="250" cy="180" r="149" fill="#ffda75"/><circle cx="388" cy="180" r="149" fill="#365f92" style="mix-blend-mode:multiply"/><g fill="#fff4d8"><circle cx="224" cy="181" r="44"/><circle cx="419" cy="181" r="44"/></g><g fill="#122647"><circle cx="236" cy="181" r="25"/><circle cx="407" cy="181" r="25"/></g>`,
    `<rect width="640" height="360" fill="#9fbfe3"/><circle cx="320" cy="185" r="144" fill="#fdf2c7"/><path d="M0 273h640v87H0z" fill="#4c79a2"/><path d="M0 291h640" stroke="#102548" stroke-width="5" stroke-dasharray="26 17"/><g transform="translate(64,74) scale(.56)">${robot}</g><g transform="translate(576,74) scale(-.56)">${robot}</g>`
  ];
  return `<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[i-projects.length]}</svg>`;
}

let current=0, wheelTime=0;
function turn(delta){
  const cards=[...document.querySelectorAll('.card')];
  if(!cards.length)return;
  const previous=current;
  current=(current+delta+entries.length)%entries.length;
  const item=entries[current];
  $('.caption h2').textContent=item.tag||item.title;
  $('.caption .eyebrow').textContent=(item.category||'产品思考')+'  /  0'+(current+1);
  $('.open').textContent=item.tag?'阅读摘录 ↗':'查看项目 ↗';
  cards.forEach((card,i)=>{
    const order=(i-current+cards.length)%cards.length;
    card.classList.toggle('front',!order);
    card.tabIndex=order?-1:0;
    card.style.setProperty('--lift',order*18.8+'%');
    card.style.setProperty('--scale',1-order*.076);
    card.style.zIndex=cards.length-order;
    const dot=$('#dots').children[i];
    dot.setAttribute('aria-current',String(i===current));
    clearTimeout(card.exitTimer);
    card.classList.remove('flying');
    if(delta===1 && previous===i && !reduced.matches){
      card.style.zIndex=10;card.classList.add('flying');
      card.exitTimer=setTimeout(()=>{
        card.style.zIndex=1;card.style.transition='none';card.classList.remove('flying');
        card.getBoundingClientRect();card.style.transition='';
      },260);
    }
  });
}
function gallery(){
  current=0;
  pane.className='gallery';
  pane.innerHTML=`<div class="caption" aria-live="polite"><div class="eyebrow"></div><h2></h2></div>
  <div id="stack">${entries.map((item,i)=>`<button class="card" aria-label="${item.title}">${art(i)}</button>`).join('')}</div>
  <nav id="dots" aria-label="所有项目和文章">${entries.map(item=>`<button title="${item.title}" aria-label="${item.title}"></button>`).join('')}</nav>
  <div class="turn"><button aria-label="上一个">←</button><button class="open"></button><button aria-label="下一个">→</button></div>`;
  [...$('#stack').children].forEach((card,i)=>{
    card.onclick=()=>i===current?detail():turn(i-current);
    $('#dots').children[i].onclick=()=>turn(i-current);
  });
  $('.turn button:first-child').onclick=()=>turn(-1);
  $('.turn button:last-child').onclick=()=>turn(1);
  $('.open').onclick=detail;
  pane.onwheel=e=>{
    if(e.ctrlKey || dialog.open || inside.scrollHeight>inside.clientHeight+1)return;
    e.preventDefault();
    if(Math.abs(e.deltaY)>8 && performance.now()-wheelTime>520){
      wheelTime=performance.now();turn(Math.sign(e.deltaY));
    }
  };
  let startPoint;
  pane.ontouchstart=e=>{startPoint=e.touches[0]};
  pane.ontouchend=e=>{
    if(!startPoint)return;
    const end=e.changedTouches[0],dy=startPoint.clientY-end.clientY,dx=startPoint.clientX-end.clientX;
    const distance=Math.abs(dx)>Math.abs(dy)?dx:dy;
    if(Math.abs(distance)>36){e.preventDefault();turn(Math.sign(distance))}
    startPoint=null;
  };
  turn(0);
}
function detail(){
  const item=entries[current];
  const body=item.tag?
    `<p>${item.paragraphs.join('</p><p>')}</p><blockquote>${item.quote}${item.continuation||''}</blockquote>
    <a class="pill" href="${item.originalUrl}" target="_blank" rel="noopener noreferrer">阅读原文 ↗</a>`:
    `<p>${item.intro}</p>
    <div class="project-actions">
      <a class="pill" href="https://betsy1227.github.io/${item.repo}/" target="_blank" rel="noopener noreferrer">${item.action} ↗</a>
      <a class="pill" href="https://github.com/BETSY1227/${item.repo}" target="_blank" rel="noopener noreferrer">GitHub 仓库 ↗</a>
    </div>
    <h3>设计思路</h3><p>${item.focus}</p><h3>体验说明</h3><p>${item.preview}</p>`;
  $('article').innerHTML=art(current)+`<div class="eyebrow">${item.tag?'曼曼争途 / '+item.tag:item.category}</div><h2 id="detailTitle">${item.title}</h2>`+body;
  dialog.showModal();dialog.scrollTop=0;
}
