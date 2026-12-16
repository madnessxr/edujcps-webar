const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const photo = id => `photos/${id}.webp`;
const number = n => String(n).padStart(2, '0');
const cardsLink = '<a href="cards.html" target="_blank" rel="noopener">查看掃描卡</a>';

$('#cards').innerHTML = species.map((s,i) => `
  <a class="card animal${i}" href="#life/${i}/0">
    <span class="group"><b>${number(i+1)}</b>${s.group}</span>
    <div class="specimen"><div class="orbit"></div><img src="${photo(s.cut)}" alt=""></div>
    <div class="cardText">
      <h2>${s.name}</h2>
      <i lang="la">${s.latin}</i>
      <div class="count">${icon('cycle')}${s.stages.length} 個成長階段<span class="round">${icon('arrow')}</span></div>
    </div>
  </a>`).join('');

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
}
$('#guide').onclick = () => $('#info').showModal();

let photos = [], pos = 0;
const viewer = $('#viewer');
function showPhoto(index) {
  pos = (index + photos.length) % photos.length;
  const [id,caption] = photos[pos];
  const multiple = photos.length > 1;
  for (const node of [$('#gallery'), $('#large')]) {
    const zoom = node.id === 'large';
    const image = `<img src="${photo(id)}" alt="${caption}">`;
    node.innerHTML = `
      <div class="frame">
        ${zoom ? image : `<button class="zoom" aria-label="放大：${caption}">${image}<span>${icon('expand')}</span></button>`}
        ${multiple ? `<button class="round previous" aria-label="上一張">${icon('arrow')}</button>
        <button class="round following" aria-label="下一張">${icon('arrow')}</button>` : ''}
      </div>
      <div class="caption">${multiple ? `<b>${pos+1} / ${photos.length}</b>` : ''}${caption}</div>`;
    if (!zoom) node.querySelector('.zoom').onclick = () => viewer.showModal();
    if (multiple) {
      node.querySelector('.previous').onclick = () => showPhoto(pos-1);
      node.querySelector('.following').onclick = () => showPhoto(pos+1);
      let start;
      node.ontouchstart = e => {start = e.touches.length === 1 ? e.touches[0] : null;};
      node.ontouchend = e => {
        if (!start) return;
        const dx = e.changedTouches[0].clientX-start.clientX;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY-start.clientY)) {
          if (e.cancelable) e.preventDefault();
          showPhoto(pos + (dx < 0 ? 1 : -1));
        }
        start = null;
      };
    } else node.ontouchstart = node.ontouchend = null;
  }
}
viewer.onkeydown = e => {
  if (e.key === 'ArrowLeft') showPhoto(pos-1);
  if (e.key === 'ArrowRight') showPhoto(pos+1);
};

function render() {
  if (viewer.open) viewer.close();
  const [,id,step] = location.hash.match(/^#life\/([0-3])\/([0-4])$/) || [];
  const s = species[id], stage = s?.stages[step];
  const detail = $('#detail');
  $('#home').hidden = !!stage;
  detail.hidden = !stage;
  window.scrollTo(0,0);
  document.title = `${stage ? `${s.name}・${stage[1]}` : '海洋生物成長圖鑑'}｜水下生命`;
  if (!stage) return;
  const next = (+step+1) % s.stages.length;
  detail.className = `animal${id}`;
  detail.innerHTML = `
    <a class="back" href="#home">${icon('arrow')}返回圖鑑</a>
    <div class="intro">
      <img src="${photo(s.cut)}" alt="">
      <div><h1>${s.name}</h1><i lang="la">${s.latin}</i><p>${s.focus}</p></div>
    </div>
    <nav class="timeline" aria-label="發育階段">
      ${s.stages.map(([label],i) => `<a href="#life/${id}/${i}" ${i === +step ? 'aria-current="step"' : ''}><b>${i+1}</b>${label}</a>`).join('')}
    </nav>
    <article>
      <div id="gallery"></div>
      <div class="facts">
        <h2>${stage[1]}</h2><p>${stage[2]}</p>
        <dl>${[['clock','時間'],['size','大小'],['food','食物']].map(([sym,label],i) =>
          `<div><dt>${icon(sym)}${label}</dt><dd>${stage[i+3]}</dd></div>`).join('')}</dl>
        <a class="mint" href="#life/${id}/${next}">${next ? '下一階段' : '回到起點'}${icon(next ? 'arrow' : 'cycle')}</a>
      </div>
    </article>
    <small>時間和大小為約數，會隨水溫、食物及生長環境而改變。圖片並非等比例。</small>`;
  photos = Object.entries(stage[6]);
  showPhoto(0);
}
window.addEventListener('hashchange',render);
render();

// Draw a stable, lightweight underwater landscape behind the guide.
function seascape() {
  const canvas = $('#sea'), ctx = canvas.getContext('2d');
  const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(2,devicePixelRatio);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  ctx.scale(ratio,ratio);
  let seed = 42;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let n=0;n<w*h/2600;n++) {
    const x = rnd()*w, y = rnd()*h, r = .4+rnd()**5*2.1;
    ctx.fillStyle = `rgba(170,245,255,${.08+rnd()*.34})`;
    ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  }
  const fish = new Path2D('M-16 0 Q-4 -8 10 -1 L16 -5 L15 0 L16 5 L10 1 Q-4 8 -16 0');
  for (let side=0;side<2;side++) {
    ctx.save();
    if (side) {ctx.translate(w,0);ctx.scale(-1,1);}
    if (w>700) for (let i=0;i<15;i++) {
      const x = rnd()*.25*w, size = (.25+rnd()*.85)*Math.min(1,w/1200);
      ctx.save();
      ctx.translate(x,h*(side?.26:.2) + (rnd()-.5)*85 - x*.11);
      ctx.rotate(.13);ctx.scale(-size,size);
      ctx.fillStyle=`rgba(0,23,44,${.17+rnd()*.35})`;ctx.fill(fish);
      ctx.restore();
    }
    function branch(x,y,angle,len,level) {
      const dx = x+Math.sin(angle)*len, dy = y-Math.cos(angle)*len;
      ctx.lineWidth = level*level*.43+.6;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+(dx-x)*.3,y-len*.55,dx,dy);ctx.stroke();
      if (level>1) {
        branch(dx,dy,angle*.76+rnd()*.6-.3,len*(.7+rnd()*.35),level-1);
        branch(dx,dy,angle*.8+(rnd()<.5?1:-1)*(.38+rnd()*.61),len*.83,level-1);
      }
    }
    ctx.lineCap = 'round';
    const k = Math.min(w/1100,h/760,1.4);
    ctx.translate(0,h);ctx.scale(k,k);
    for (const [layer,color] of ['#06334a','#032239','#011326'].entries()) {
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.globalAlpha = .45+layer*.22;
      for(let x=-10;x<450;x+=8+rnd()*21) {
        const height = (1-x/480)**2*(100-layer*30)*(1+rnd());
        ctx.fillRect(x,-height,34,height);
        branch(x,-height,rnd()-.5,7+height*.18,6);
      }
    }
    ctx.restore();
  }
}
seascape();
let resizing;
window.addEventListener('resize',() => {
  clearTimeout(resizing);
  resizing = setTimeout(seascape,150);
});
