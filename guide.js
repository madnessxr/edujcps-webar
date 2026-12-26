const $=selector=>document.querySelector(selector);
const icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const names=['青石斑魚','海月水母','真蛸 / 八爪魚','遠海梭子蟹'];
const titles=['青石斑魚','海月水母','八爪魚','藍花蟹'];
const notes=[
  [
    ['卵膜透明，卵黃旁有一顆小油球。','卵隨海流漂浮，胚胎靠卵黃發育。','約一天後，仔魚破膜而出。'],
    ['身體近乎透明，腹部有卵黃囊。','屬浮游生物，隨海流尋找食物和庇護。','背鰭和腹鰭逐漸長出長棘。'],
    ['長棘縮短，魚鰭和鱗片漸漸長齊。','在近岸礁石或紅樹根之間躲藏。','游泳能力增強，能主動追捕小蝦。'],
    ['身上有橙色斑點和深色橫帶。','躲在礁石旁，等獵物靠近才出擊。','通常先成熟為雌魚，部分會變成雄魚。']
  ],[
    ['身體像顆小橄欖，表面長滿纖毛。','靠纖毛划水，隨海流漂浮。','找到合適的硬表面後便會附著。'],
    ['外形像小海葵，口邊有一圈觸手。','固著在岩石或貝殼上，用觸手捕食。','身旁能長出小芽，形成新水螅體。'],
    ['身體橫向收縮，像疊起來的圓盤。','底部仍然固著，不會隨海流漂走。','圓盤逐一脫離，變成多隻小水母。'],
    ['像小雪花，八個緣葉末端分叉。','靠緣葉收縮划水，重新開始浮游。','緣葉之間慢慢長滿，形成圓傘。'],
    ['傘部半透明，中央通常有四個馬蹄形生殖腺。','隨海流漂浮，用觸手和黏液捕捉食物。','成體有繁殖能力，展開下一代的生命週期。']
  ],[
    ['一粒粒水滴形的卵連成串。','母章魚守在岩洞內，噴水清潔卵串。','胚胎的眼睛逐漸變得清晰。'],
    ['身體透明，已有八條短腕和墨囊。','能噴水移動，但仍是浮游生物。','腕漸漸伸長，吸盤數目增加。'],
    ['腕變長，吸盤有助抓緊岩石。','離開水層，搬進海底岩縫或空貝殼。','逐漸學會利用體色隱藏自己。'],
    ['八條腕上有一排排吸盤。','住在海底洞穴，用腕探索岩縫覓食。','雌章魚產卵後會守護卵串至孵化。']
  ],[
    ['小卵聚成一團，藏在母蟹腹部下方。','母蟹搧動腹肢，讓海水流過卵團。','隨胚胎發育，卵團顏色逐漸變深。'],
    ['身體透明，頭胸甲有背棘、額棘及側棘。','在水中浮游，長棘可增加水中阻力。','經過多次蛻殼，變成大眼幼體。'],
    ['複眼突出，有一對螯，腹部向後伸。','仍可游泳，開始靠近海底。','變成稚蟹時，腹部會摺到身體下方。'],
    ['最後一對腳扁平，像一對船槳。','能划水游泳，也常半埋在沙泥中。','成熟雄蟹常有鮮藍色的螯和花紋。']
  ]
];
// Short labels for the stage selector. Full descriptions and original photos live in life.js.
const guide=[
  [
    ['受精卵','Egg','浮游','直徑約 0.8–0.9 毫米','卵黃旁的小油球比海水輕，幫助魚卵漂浮。轉動模型，找出包在透明卵膜裡的胚胎。'],
    ['仔魚','Larva','浮游','初生約 1.3–2.2 毫米','找找腹部的卵黃囊和背上的長棘。仔魚的身體近乎透明，較難被獵食者看見。牠能擺尾，卻還游不過海流。'],
    ['稚魚','Juvenile','近岸','約 2–2.5 厘米起','比較上一階段，看看背上長棘如何縮短。魚鰭發育後，稚魚能主動游到礁石和紅樹根間躲藏。'],
    ['成魚','Adult','底棲','初次成熟約 25–35 厘米','身上的斑點和深色橫帶能打散身體輪廓，讓牠在礁石旁埋伏。']
  ],[
    ['浮浪幼蟲','Planula','浮游','長約 0.2–0.5 毫米','觀察身體外圍一圈細小的纖毛。幼蟲用纖毛划水，找到硬表面後便會附著。'],
    ['水螅體','Polyp','固著','高約 1–5 毫米','水螅體的底部黏在硬物上，口部周圍長出一圈觸手。牠不再隨水漂流，靠伸展觸手捕食。'],
    ['橫裂體','Strobila','分裂','高約 3–10 毫米','數一數疊起來的圓盤。這些圓盤從上方逐一脫離，每一片都可以變成一隻碟狀幼體。'],
    ['碟狀幼體','Ephyra','浮游','初時直徑約 2–5 毫米','輕輕轉動模型，找出八個末端分叉的緣葉。幼體靠牠們收縮划水，重新過著浮游生活。'],
    ['水母體','Medusa','浮游','傘徑約 10–30 厘米','從傘頂向下看，找出四個馬蹄形生殖腺。成體能收縮傘部游動，但遠距離移動仍主要靠海流。']
  ],[
    ['卵串','Eggs','護卵','單粒長約 2–2.5 毫米','卵串吊在岩洞裡，並不跟著海流漂走。母章魚會用水流清潔卵串，為胚胎帶來氧氣。'],
    ['浮游幼體','Paralarva','浮游','初生約 2.5–3 毫米','看看透明身體裡的墨囊，再找出八條短腕。幼體能噴水移動，但長距離仍靠海流。'],
    ['底棲幼章魚','Juvenile','底棲','剛沉降約 1.2–1.8 厘米','把章魚轉到底面，觀察腕上的吸盤。長腕和吸盤能幫牠在岩石上爬行和捕捉小蝦蟹。'],
    ['成體八爪魚','Adult','底棲','全長約 60–100 厘米','吸盤既能抓緊物件，也能感受化學物質，讓章魚用腕去探索洞穴和尋找食物。']
  ],[
    ['受精卵','Eggs','抱卵','直徑約 0.3–0.4 毫米','母蟹腹部下方抱著一團卵。卵內的胚胎逐漸長出眼睛，整團卵的顏色也會變深。'],
    ['蚤狀幼體','Zoea','浮游','初生約 1.2–1.5 毫米','從側面找出向上伸的背棘和向前下方伸的額棘，再轉到正面找兩側的側棘。透明身體不易被發現，長棘可增加水中阻力。'],
    ['大眼幼體','Megalopa','浮游','甲寬約 1.5–2 毫米','留意突出的複眼和向後伸展的腹部。大眼幼體能游泳，也開始接近海底。變成稚蟹後，腹部才摺到身體下方。'],
    ['成體藍花蟹','Adult','底棲','甲寬約 12–18 厘米','找出最後一對扁平的游泳足。牠們像船槳，與前面幾對尖長的步足不同。']
  ]
];

const viewer=$('#viewer'), large=$('#large'), video=$('video');
const appTitle=document.title;
let id=0,step=0,view,ar=false,tracked=false,voice,noticeTimer;
$('#logo').src=oceanArt.school;
$('#shoal').innerHTML=names.map((name,i)=>`
  <a href="#life/${i}/0" aria-label="${name}，探索${species[i].name}成長週期">
    <img alt="" draggable="false" src="${oceanArt.animals[i]}">
    <span>${name}<small>（${['成魚','水母體','成體','成體'][i]}）${icon('hand')}</small></span>
  </a>`).join('');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const wideScreen=matchMedia('(min-aspect-ratio: 9/10)');
wideScreen.addEventListener('change',()=>background($('#detail').hidden?'coast':'abyss'));
function bubbles(container,count,burst) {
  container.replaceChildren();
  for(let i=0;i<count;i++){
    const b=document.createElement('i');
    const r=Math.random, diameter=burst?5+31*r()**2:2+8*r()**3;
    b.style.cssText=`left:${burst?17+66*r():100*r()}%;width:${diameter}px;--sway:${r()*88-44}px;
      animation-duration:${burst?.74+r()*.63:10+14*r()}s;animation-delay:${burst?r()*.21:-24*r()}s`;
    if(burst) b.onanimationend=()=>b.remove();
    container.append(b);
  }
}
bubbles($('#drift'),34,false);
function transformStage(){
  if(reduceMotion.matches) return;
  bubbles($('#burst'),35,true);
  const canvas=$('#model');
  canvas.getAnimations().forEach(a=>a.cancel());
  canvas.animate([{opacity:.05,transform:ar?'none':'scale(.82)'},{opacity:1,transform:'none'}],
    {duration:540,easing:'ease-out'});
}
function notify(text) {
  clearTimeout(noticeTimer);
  $('#toast').textContent=text;
  $('#toast').hidden=false;
  noticeTimer=setTimeout(()=>$('#toast').hidden=true,4000);
}
function message(html='') {
  $('#message').innerHTML=html;
  $('#message').hidden=!html;
}
// Classic scripts also work when a teacher opens index.html directly from disk.
const scripts=new Map();
function loadScript(src){
  if(!scripts.has(src)) scripts.set(src,new Promise((resolve,reject)=>{
    const tag=document.createElement('script');
    tag.src=src;
    tag.onload=resolve;
    tag.onerror=()=>{
      scripts.delete(src);
      tag.remove();
      reject(new Error(src));
    };
    document.head.append(tag);
  }));
  return scripts.get(src);
}
async function loadModels(){
  await Promise.all([
    loadScript('vendor/three.min.js'),
    loadScript('artwork.js?v=fit3').then(()=>fryImage.decode()),
    loadScript('models.js?v=fit3'),
    loadScript('model-view.js?v=ocean1')
  ]);
}
// A user can swipe, go back or cancel the camera while downloads are pending.
let request=0;
async function prepareView(scan){
  const token=++request;
  $('#snap').disabled=$('#adjust').disabled=true;
  message(scan?'正在載入實景 AR…':'正在載入 3D 模型…');
  try {
    const ready=loadModels();
    if(scan) await Promise.all([ready,loadScript('vendor/cv.js').then(()=>loadScript('vendor/aruco.js'))]);
    else await ready;
  } catch(err) {
    if(token!==request) return;
    message('載入失敗，請檢查網絡。<button id="retry">重新載入</button>');
    $('#retry').onclick=()=>prepareView(scan);
    return;
  }
  if(token!==request) return;
  if(!getView()){
    mode(false);
    return;
  }
  if(scan){
    message('正在開啟相機，請允許使用鏡頭。');
    scanner.start();
  } else showModel();
}
function getView() {
  try { view??=createModelView(swipe); return true; }
  catch(err) {
    console.error(err);
    message('此裝置未能啟動 WebGL。請開啟硬件加速，或按相片圖示查看圖片。');
    $('#snap').disabled=true;
    return false;
  }
}
function showModel(){
  message();
  view.show(id,step);
  $('#adjust').disabled=$('#snap').disabled=false;
}
function setStage(animal,index) {
  const changed=!$('#detail').hidden && (id!==animal || step!==index);
  stopReading();
  id=animal;
  step=index;
  const row=guide[id], [label,,type]=row[step], s=species[id];
  document.title=`${s.name} · ${label}｜${appTitle}`;
  $('#detail').hidden=false;
  $('#home').hidden=true;
  $('#back').hidden=false;
  document.body.classList.add('studying');
  if($('#water').dataset.scene!=='abyss') background('abyss');
  const adult=step===row.length-1;
  $('#heading h2').textContent=`${titles[id]}成長週期`;
  $('#stageName').textContent=`階段 ${step+1}/${row.length}：${label}${adult?(id===1?'（成體）':''):`（${type}）`}`;
  $('#stages').innerHTML=row.map(([name],j)=>`
    <button data-step="${j}" ${step===j?'aria-current="step"':''} aria-label="階段 ${j+1}：${name}">
      ${j===row.length-1 && id>=2?'成體':name}</button>`).join('');
  $('#factName').textContent=`${titles[id]}（${adult?'成體':label}）資訊`;
  $('#facts').innerHTML=[s.latin,...notes[id][step]].map((text,i)=>
    `<li>${['學名','體特徵','生態習性','成長狀態'][i]}：${text}</li>`).join('');
  if(ar && !tracked) return;
  if(!view) return prepareView(false);
  showModel();
  if(changed) transformStage();
}
function background(scene){
  const water=$('#water');
  water.dataset.scene=scene;
  water.dataset.wide=String(wideScreen.matches);
  water.src=oceanArt[wideScreen.matches?'wide':scene];
}
function moveTo(index) {
  const n=guide[id].length;
  if($('#detail').hidden || (index+n)%n===step) return;
  setStage(id,(index+n)%n);
  history.replaceState(null,'',`#life/${id}/${step}`);
}
function swipe(start,end){
  const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
  if(Math.abs(dx)>Math.max(36,Math.abs(dy)*1.35)) moveTo(step+(dx<0?1:-1));
}
let startPoint;
$('#detail').onpointerdown=e=>{
  if(!e.isPrimary || e.target.closest('a,button,canvas,#tools')) { startPoint=null; return; }
  startPoint=e;
  $('#detail').setPointerCapture(e.pointerId);
};
$('#detail').onpointercancel=()=>startPoint=null;
$('#detail').onpointerup=e=>{
  if(startPoint?.pointerId===e.pointerId) swipe(startPoint,e);
  startPoint=null;
};
$('#previous').onclick=()=>moveTo(step-1);
$('#following').onclick=()=>moveTo(step+1);
document.addEventListener('keydown',e=>{
  if($('dialog[open]') || e.altKey || e.metaKey || e.ctrlKey) return;
  if(e.key==='ArrowRight') moveTo(step+1);
  if(e.key==='ArrowLeft') moveTo(step-1);
});
$('#adjust').onclick=()=>{
  const tools=$('#tools');
  tools.hidden=!tools.hidden;
  $('#adjust').setAttribute('aria-expanded',String(!tools.hidden));
};
$('#stages').onclick=e=>{
  const button=e.target.closest('button');
  if(!button) return;
  moveTo(Number(button.dataset.step));
  $('#stages [aria-current]').focus({preventScroll:true});
};

const scanner=createScanner((marker,w,h)=>{
  if (!tracked || marker.id!==id) {
    tracked=true;
    const next=marker.id===id ? step : guide[marker.id].length-1;
    setStage(marker.id,next);
    history.replaceState(null,'',`#life/${id}/${step}`);
  }
  view.track(marker.corners,w,h);
},()=>{
  tracked=false;
  view.hide();
  $('#adjust').disabled=$('#snap').disabled=true;
  message(`請對準一張掃描卡，讓黑框及白邊完整入鏡。<a href="cards.html" target="_blank" rel="noopener">查看掃描卡</a>`);
},reason=>{
  leaveAR();
  setStage(id,step);
  notify(`未能開啟相機。${reason}`);
});
function mode(on) {
  ar=on;
  $('#deep').setAttribute('aria-pressed',String(!ar));
  $('#scanBtn').setAttribute('aria-pressed',String(ar));
  $('#lens').classList.toggle('live',ar);
}
function leaveAR() {
  request++;
  scanner.stop();
  view?.hide();
  mode(false);
  tracked=false;
  message();
}
$('#scanBtn').onclick=()=>{
  if(ar) return;
  mode(true);
  if($('#detail').hidden) {
    history.pushState(null,'','#life/0/3');
    setStage(0,3);
  }
  stopReading();
  view?.hide();
  prepareView(true);
};
$('#deep').onclick=()=>{
  if(ar) { leaveAR(); setStage(id,step); }
};
function route() {
  leaveAR();
  stopReading();
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  const match=location.hash.match(/^#life\/([0-3])\/([0-4])$/);
  if(match && guide[match[1]][match[2]]) setStage(+match[1],+match[2]);
  else {
    document.title=appTitle;
    document.body.classList.remove('studying');
    background('coast');
    $('#burst').replaceChildren();
    $('#detail').hidden=$('#back').hidden=true;
    $('#home').hidden=false;
  }
}
window.addEventListener('hashchange',route);
function suspend() {
  stopReading();
  if(ar) { leaveAR(); setStage(id,step); }
}
window.addEventListener('pagehide',suspend);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) suspend(); });

function stopReading() {
  if(voice) {
    voice=null;
    speechSynthesis.cancel();
  }
  $('#read').setAttribute('aria-label','語音朗讀');
  $('#read').setAttribute('aria-pressed','false');
}
$('#read').onclick=()=>{
  if(voice) return stopReading();
  if(!window.speechSynthesis || !window.SpeechSynthesisUtterance) return notify('此瀏覽器不支援語音朗讀。');
  const stage=species[id].stages[step];
  const text=[$('#factName').textContent,stage[3],stage[4],`食物是${stage[5]}`,stage[2]].join('。').replace(/–/g,'至');
  const speech=new SpeechSynthesisUtterance(text);
  const voices=speechSynthesis.getVoices();
  const local=voices.find(v=>/^(yue|zh[-_]HK)/i.test(v.lang)) || voices.find(v=>/^zh/i.test(v.lang));
  if(local) speech.voice=local;
  speech.lang=local?.lang || 'zh-HK';
  speech.rate=.91;
  voice=speech;
  $('#read').setAttribute('aria-label','停止朗讀');
  $('#read').setAttribute('aria-pressed','true');
  speech.onend=speech.onerror=e=>{
    if(voice!==speech) return;
    voice=null;
    stopReading();
    if(e.error) notify('裝置未能朗讀，請檢查系統的中文語音設定。');
  };
  speechSynthesis.speak(speech);
};

for(const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  };
}
$('#guide').onclick=()=>$('#info').showModal();
function popup(content) {
  large.innerHTML=content;
  if(!viewer.open) viewer.showModal();
  viewer.scrollTop=0;
}
$('#more').onclick=()=>{
  const stage=species[id].stages[step];
  const [label,en,kind,,observation]=guide[id][step];
  popup(`<h2>${label} · ${kind}階段</h2><p>${species[id].name} <i>${species[id].latin}</i> · ${en}</p>
    <p>${stage[2]}</p><h3>觀察筆記</h3><p>${observation}</p>
    <p><b>成長時間：</b>${stage[3]}</p><p><b>大小：</b>${stage[4]}</p>
    <p><b>吃什麼：</b>${stage[5]}</p>
    <h3>成長中的變化</h3><p>${species[id].focus}</p>
    <p class="note">浮游生物可以活動，卻難以長距離逆流游動。模型並非等比例，大小及日齡會因環境而異。</p>
    <button class="primary" id="compare">${icon('picture')}查看參考圖</button>`);
  $('#compare').onclick=()=>album(0);
};
function album(n) {
  const photos=Object.entries(species[id].stages[step][6]);
  const i=(n+photos.length)%photos.length, [key,caption]=photos[i];
  popup(`<h2>${species[id].name} · ${guide[id][step][0]}</h2>
    <img class="sample" src="photos/${key}.webp?v=ocean1" alt="${caption}"><p>${caption}</p>
    ${photos.length>1?`<nav class="flips"><button id="prev" aria-label="上一張">${icon('arrow')}</button>
    ${i+1} / ${photos.length}<button id="next" aria-label="下一張">${icon('arrow')}</button></nav>`:''}`);
  if(photos.length>1) {
    $('#prev').onclick=()=>album(i-1);
    $('#next').onclick=()=>album(i+1);
    const img=$('.sample');
    let x;
    img.ontouchstart=e=>{x=e.touches.length===1?e.touches[0].clientX:null;};
    img.ontouchend=e=>{
      const dx=e.changedTouches[0].clientX-x;
      if(x!==null && Math.abs(dx)>45) album(i+(dx>0?-1:1));
    };
  }
}
viewer.onkeydown=e=>{
  if(e.key==='ArrowRight') $('#next')?.click();
  if(e.key==='ArrowLeft') $('#prev')?.click();
};
$('#album').onclick=()=>album(0);
$('#homeCamera').onclick=$('#snap').onclick=()=>{
  const home=$('#detail').hidden;
  if(!home && (!view || (ar && (!tracked || video.readyState<2)))) return notify('請先將掃描卡對準鏡頭。');
  const area=home?$('#water'):$('#model');
  const img=document.createElement('canvas'), ctx=img.getContext('2d');
  const w=img.width=Math.min(1920,area.clientWidth*2);
  const h=Math.round(w*area.clientHeight/area.clientWidth);
  const footer=Math.round(w*.105);
  img.height=h+footer;
  try {
    if(ar) drawVideo(ctx,video,w,h);
    else {
      // Match object-fit: cover, including the crop on tablets and landscape screens.
      const water=$('#water'),bg=water.getBoundingClientRect(),rect=area.getBoundingClientRect();
      const ratio=w/rect.width;
      const fit=Math.max(bg.width/water.naturalWidth,bg.height/water.naturalHeight);
      const bw=water.naturalWidth*fit,bh=water.naturalHeight*fit;
      ctx.drawImage(water,(bg.x-rect.x+(bg.width-bw)/2)*ratio,(bg.y-rect.y+(bg.height-bh)/2)*ratio,bw*ratio,bh*ratio);
      if(!home && wideScreen.matches){
        ctx.fillStyle='#00000052';
        ctx.fillRect(0,0,w,h);
      }
      if(home) for(const animal of document.querySelectorAll('#shoal img')){
        const r=animal.getBoundingClientRect();
        const matrix=new DOMMatrixReadOnly(getComputedStyle(animal).transform);
        const width=animal.clientWidth*ratio,height=width*animal.naturalHeight/animal.naturalWidth;
        ctx.save();
        ctx.translate((r.x+r.width/2)*ratio,(r.y+r.height/2)*ratio);
        ctx.transform(matrix.a,matrix.b,matrix.c,matrix.d,0,0);
        ctx.drawImage(animal,-width/2,-height/2,width,height);
        ctx.restore();
      }
    }
    if(!home) view.capture(ctx,w,h);
    ctx.fillStyle='#082e46';
    ctx.fillRect(0,h,w,footer);
    const logo=$('#logo'), logoHeight=footer*.8;
    ctx.drawImage(logo,w*.024,h+footer*.1,logoHeight*logo.naturalWidth/logo.naturalHeight,logoHeight);
    ctx.fillStyle='#f2fbff';
    ctx.font=`bold ${w*.036}px sans-serif`;
    ctx.textAlign='right';
    const label=home?'香港海洋生物成長週期':`${species[id].name} · ${guide[id][step][0]}`;
    ctx.fillText(label,w*.97,h+.64*footer,w*.63);
    const src=img.toDataURL('image/jpeg',.94);
    popup(`<h2>拍照留念</h2><img class="sample" src="${src}" alt="${label}">
      <a class="primary" href="${src}" download="香港教育大學賽馬會小學－${label}.jpg">儲存相片</a><p class="note">也可以長按圖片儲存到裝置。</p>`);
  } catch(err) { notify('相片暫時未能儲存，請稍後再試。'); }
};
route();
