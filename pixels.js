// Seven-row bitmap lettering. Keep paths on the same grid as the sprites.
const glyph = {
  A:[28,54,99,99,127,99,99],B:[126,99,99,126,99,99,126],C:[62,99,96,96,96,99,62],
  D:[124,102,99,99,99,102,124],E:[127,96,96,126,96,96,127],F:[127,96,96,126,96,96,96],
  G:[62,99,96,111,99,99,62],H:[99,99,99,127,99,99,99],I:[63,12,12,12,12,12,63],
  K:[99,102,108,120,108,102,99],L:[96,96,96,96,96,96,127],M:[99,119,127,107,99,99,99],
  N:[99,115,123,111,103,99,99],O:[62,99,99,99,99,99,62],P:[126,99,99,126,96,96,96],
  R:[126,99,99,126,108,102,99],S:[62,99,96,62,3,99,62],T:[126,24,24,24,24,24,24],
  U:[99,99,99,99,99,99,62],V:[99,99,99,99,99,54,28],W:[99,99,99,107,107,127,54],
  Y:[99,99,54,28,24,24,24],a:[0,0,62,3,63,99,63],b:[96,96,126,99,99,99,126],
  c:[0,0,62,99,96,99,62],e:[0,0,62,99,127,96,62],f:[14,27,24,126,24,24,24],
  i:[12,0,28,12,12,12,63],l:[28,12,12,12,12,12,63],n:[0,0,126,99,99,99,99],
  o:[0,0,62,99,99,99,62],r:[0,0,110,115,96,96,96],t:[24,24,126,24,24,27,14],
  u:[0,0,99,99,99,99,63],0:[62,99,103,107,115,99,62],1:[12,28,12,12,12,12,63],
  2:[62,99,3,14,56,96,127],3:[126,3,3,30,3,3,126],4:[6,14,30,54,102,127,6],
  5:[127,96,126,3,3,99,62],6:[30,48,96,126,99,99,62],7:[127,3,6,12,24,24,24],
  8:[62,99,99,62,99,99,62],9:[62,99,99,63,3,6,60],'%':[97,98,4,8,16,35,67]
};
function pixels(word) {
  let d='';
  [...word].forEach((ch,i)=>glyph[ch]?.forEach((row,y)=>{
    for(let x=0;x<7;x++) if(row & (64>>x)) d+='M'+(8*i+x)+' '+y+'h1v1h-1Z';
  }));
  return '<svg viewBox="0 0 '+(word.length*8-1)+' 7" aria-hidden="true" preserveAspectRatio="none" shape-rendering="crispEdges"><path fill="currentColor" d="'+d+'"/></svg>';
}
document.querySelectorAll('[data-pixel]').forEach(el=>{
  el.setAttribute('aria-label',el.textContent || el.dataset.pixel);
  el.innerHTML=pixels(el.dataset.pixel);
});
const folderArt = `<svg class="icon" aria-hidden="true" viewBox="0 0 34 28" shape-rendering="crispEdges">
  <path fill="#061531" d="M2 3h2V2h7V1h7v1h2v2h2v2h8v1h2v2h2v17h-2v2H3v-2H1V5h1z"/>
  <path fill="var(--tab)" d="M5 4h8V3h5v1h2v3H5z"/>
  <path fill="white" d="M16 8h14v1h2v16H16z"/>
  <g class="papers"><path fill="#061531" d="M12 7h9V5h2V4h5v1h2v2h1v19H12z"/>
  <path fill="white" d="M13 9h8V7h2V6h5v1h1v18H13z"/></g>
  <g class="cover"><path fill="#061531" d="M0 3h2V1h2V0h8v1h1v1h1v1h1v1h6v1h1v1h1v1h1v1h1v1h1v1h1v1h1v15h-1v1H3v-1H2v-1H0z"/>
  <path fill="var(--fill)" d="M2 4h1V3h2V2h6v1h1v1h1v1h1v1h7v1h1v1h1v1h1v1h1v1h1v1h1v12h-1v2H3v-1H2z"/>
  <path fill="#061531" d="M25 21h1v3h-1zM24 24h1v1h-1z"/></g>
</svg>`;
document.querySelectorAll('.folder').forEach(el=>el.insertAdjacentHTML('afterbegin',folderArt));

// Original 36 x 47 rover. Separate moving treads, chassis, antenna and visor.
const robot = `<svg class="bot" viewBox="0 0 36 47" shape-rendering="crispEdges" aria-hidden="true">
<path opacity=".13" fill="#254268" d="M4 43h27v1h4v2h-5v1H6v-1H1v-2h3z"/>
<g class="body">
<path fill="#07132c" d="M10 30h16v3h5v2h2v2h2v6h-2v2h-2v1h-7v-1h-2v-1H10z"/>
<path fill="#152e61" d="M24 35h6v1h2v2h1v4h-2v2h-5v-2h-2z"/>
<path fill="#315693" d="M28 36h2v1h1v2h-2v-1h-1zm2 5h2v2h-2z"/>
<path fill="#fafdff" d="M12 33h10v1h2v1h1v5h-2v1h-6v-3h-5z"/>
<path fill="#94b8e3" d="M16 35h4v1h2v3h2v1h-7z"/>
<path fill="#07132c" d="M5 34h12v1h2v2h2v6h-2v2h-2v1H4v-1H2v-2H1v-6h2v-2h2z"/>
<path fill="#203e77" d="M5 36h11v1h2v2h1v3h-2v2H5v-1H3v-5h2z"/>
<g class="tread"><path fill="#0c224d" d="M7 37h7v6H7zm8 0h2v6h-2z"/>
<path fill="#648ccb" d="M5 37h2v1h1v4H7v1H5v-1H4v-4h1zm7 0h2v1h1v4h-1v1h-2v-1h-1v-4h1z"/>
<path fill="#081733" d="M5 39h2v2H5zm7 0h2v2h-2z"/></g>
</g>
<g class="head">
<path fill="#07132c" d="M17 4h2v9h-2zM16 0h4v1h1v5h-1v1h-4V6h-1V1h1z"/>
<path class="light" fill="#ff8a2b" d="M16 2h1V1h2v1h1v3h-4z"/><path fill="#ffe4a6" d="M17 2h1v2h-1z"/>
<path fill="#07132c" d="M7 11h21v1h2v2h2v2h1v12h-1v2h-2v2h-3v1H8v-1H6v-2H4v-2H2V16h2v-2h2v-2h1z"/>
<path fill="#739bce" d="M8 13h20v2h2v2h1v10h-2v2h-2v2H8v-1H6v-2H4V17h2v-2h2z"/>
<path fill="#abc9ed" d="M8 13h18v2H15v1h-2v13h-2V16H7v-1h1z"/>
<path fill="#f8fcff" d="M10 13h17v1h2v2h2v11h-1v2h-2v1H16v-1h-2V16h-1v-1h-3z"/>
<path fill="#c5ddfa" d="M14 17h2v10h2v2h10v1H16v-1h-2z"/>
<path fill="#203c69" d="M6 19h2v-1h2v1h2v7h-2v1H8v-1H6v-1H5v-5h1z"/>
<path fill="#5684bf" d="M7 20h3v1h1v3h-1v1H7v-1H6v-3h1z"/>
<g class="screen"><path fill="#081936" d="M18 16h12v1h1v1h1v8h-1v1h-1v1H18v-1h-1V17h1z"/>
<path fill="#142e5c" d="M18 18h12v2H20v5h-2z"/>
<g class="eyes"><path fill="#f9ffff" d="M21 20h2v4h-2zm6 0h2v4h-2z"/><path fill="#9feaff" d="M21 24h1v1h-1zm6 0h1v1h-1z"/></g></g>
<g class="rear"><path fill="#85a7d1" d="M18 17h11v1h1v9H18z"/><path fill="#3f5c84" d="M20 20h8v1h-8zm0 3h8v1h-8z"/></g>
</g></svg>`;
document.querySelectorAll('.rover').forEach(el=>el.innerHTML=robot);
