const $=selector=>document.querySelector(selector);
const icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const thumb=(i,j)=>`<img src="photos/stage-${i}${j}.webp" alt="">`;
const names=['青石斑魚','海月水母','真蛸／八爪魚','遠海梭子蟹／藍花蟹'];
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
$('#logo').src=artwork.school;
$('#water').src=artwork.water;
document.body.style.setProperty('--water',`url("${artwork.water}")`);
$('#matrix').innerHTML=`<div class="columns"><b>海洋生物</b>${[1,2,3,4,5].map(n=>`<b>階段 ${n}</b>`).join('')}</div>`+
  guide.map((row,i)=>`<section class="speciesRow"><div class="name"><h3>${names[i].replace('／','<wbr>／')}</h3><i>${species[i].latin}</i></div>
    <div class="sequence">${row.map(([name,,type],j)=>`
      <a href="#life/${i}/${j}" aria-label="${species[i].name}：${name}">
        ${thumb(i,j)}<div>${name}${type==='浮游'?'<em>浮游階段</em>':''}</div>
      </a>`).join('')}</div></section>`).join('');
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
function getView() {
  try { view??=createModelView(); return true; }
  catch(err) {
    console.error(err);
    message('此裝置未能啟動 WebGL。請開啟硬件加速，或按「實物相片」查看圖片。');
    $('#snap').disabled=true;
    return false;
  }
}
// Keep the action row on screen. Measure the actual text after wrapping rather
// than assuming every stage, font and browser toolbar takes the same space.
function fitStage() {
  const detail=$('#detail'), panel=$('#below'), lens=$('#lens');
  if(detail.hidden) return;
  panel.classList.remove('brief','summary');
  const sideBySide=getComputedStyle(panel).display==='flex';
  function fits() {
    if(sideBySide) return panel.scrollHeight<=panel.clientHeight;
    const minLens=Math.min(305,Math.max(218,detail.clientHeight*.42));
    return lens.clientHeight>=minLens;
  }
  if(!fits()) {
    panel.classList.add('brief');
    if(!fits()) panel.classList.add('summary');
  }
}
new ResizeObserver(fitStage).observe($('#detail'));
document.fonts.ready.then(fitStage);

function setStage(animal,index) {
  stopReading();
  id=animal;
  step=index;
  const row=guide[id], [label,en,type,size]=row[step], s=species[id], stage=s.stages[step];
  document.title=`${s.name} · ${label}｜${appTitle}`;
  $('#detail').hidden=false;
  $('#home').hidden=true;
  $('#back').hidden=false;
  document.body.classList.add('studying');
  $('#habitat').className=type==='浮游'?'plankton':'';
  $('#habitat').innerHTML=`${icon('wave')}〔${type}階段〕`;
  $('#stageName').textContent=`階段 ${step+1}: ${label} (${en})`;
  $('#sizeTag span').textContent=`真實大小：${size}`;
  $('#stages').innerHTML=row.map(([name,,kind],j)=>`
    <button data-step="${j}" ${step===j?'aria-current="step"':''} class="${j<step?'done':''}">
      <span class="bubble">${thumb(id,j)}<b>${j+1}</b></span>
      <strong><span>階段 ${j+1}: </span>${name}</strong>
      ${kind==='浮游'?'<small>〔浮游階段〕</small>':''}
    </button>`).join('');
  const animalName=['青石斑魚','海月水母','八爪魚','藍花蟹'][id];
  $('#factName').textContent=label.includes(animalName)?`${label}小知識`:`${animalName} · ${label}小知識`;
  $('#age').textContent=stage[3];
  $('#length').textContent=size;
  $('#feed').textContent=stage[5];
  $('#story').textContent=id===0 && step===1
    ? '剛孵化的仔魚身體近乎透明，帶著卵黃囊隨海流漂流，是海洋中的浮游生物。'
    : stage[2];
  $('#observe span').textContent=type==='浮游'?'觀察浮游生物特徵':'觀察生物特徵';
  $('#snap').disabled=ar&&!tracked;
  fitStage();
  if ((!ar || tracked) && getView()) {
    message();
    view.show(id,step);
  }
}
$('#stages').onclick=e=>{
  const button=e.target.closest('button');
  if(!button) return;
  setStage(id,Number(button.dataset.step));
  history.replaceState(null,'',`#life/${id}/${step}`);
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
  $('#snap').disabled=true;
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
  scanner.stop();
  view?.hide();
  mode(false);
  tracked=false;
  message();
}
$('#scanBtn').onclick=()=>{
  if(ar) return;
  if($('#detail').hidden) {
    history.pushState(null,'','#life/0/3');
    setStage(0,3);
  }
  if(!getView()) return;
  stopReading();
  view.hide();
  mode(true);
  $('#snap').disabled=true;
  message('正在開啟相機，請允許使用鏡頭。');
  scanner.start();
};
$('#deep').onclick=()=>{
  if(ar) { leaveAR(); setStage(id,step); }
  else if($('#detail').hidden) location.hash='life/0/1';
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
  $('#read span').textContent='語音朗讀';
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
  $('#read span').textContent='停止朗讀';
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
  popup(`<h2>${$('#factName').textContent}</h2>
    <p><b>成長時間：</b>${stage[3]}</p><p><b>大小：</b>${stage[4]}</p>
    <p><b>吃什麼：</b>${stage[5]}</p><p>${stage[2]}</p>`);
};
$('#observe').onclick=()=>{
  const [label,,kind,,observation]=guide[id][step];
  popup(`<h2>${label} · ${kind}階段</h2><p>${observation}</p>
    <h3>發育與大小</h3><p>${species[id].stages[step][1]}：${species[id].stages[step][4]}。</p>
    ${id===0 && step===1 ? `<p>${species[id].stages[step][2]}</p>`:''}
    <h3>成長中的變化</h3><p>${species[id].focus}</p>
    <p class="note">浮游生物可以活動，卻難以長距離逆流游動。模型並非等比例，大小及日齡會因環境而異。</p>
    <button class="primary" id="compare">${icon('picture')}對照實物相片</button>`);
  $('#compare').onclick=()=>album(0);
};
function album(n) {
  const photos=Object.entries(species[id].stages[step][6]);
  const i=(n+photos.length)%photos.length, [key,caption]=photos[i];
  popup(`<h2>${species[id].name} · ${guide[id][step][0]}</h2>
    <img class="sample" src="photos/${key}.webp" alt="${caption}"><p>${caption}</p>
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
$('#snap').onclick=()=>{
  if(!view || (ar && (!tracked || video.readyState<2))) return notify('請先將掃描卡對準鏡頭。');
  const img=document.createElement('canvas'), ctx=img.getContext('2d');
  const w=img.width=Math.min(1920,$('#model').clientWidth*2);
  const h=Math.round(w*$('#model').clientHeight/$('#model').clientWidth);
  const footer=Math.round(w*.105);
  img.height=h+footer;
  try {
    if(ar) drawVideo(ctx,video,w,h);
    else ctx.drawImage($('#water'),0,0,w,h);
    view.capture(ctx,w,h);
    ctx.fillStyle='#e6f8ff';
    ctx.fillRect(0,h,w,footer);
    ctx.drawImage($('#logo'),w*.024,h+footer*.14,footer*.72*1021/270,footer*.72);
    ctx.fillStyle='#0e3851';
    ctx.font=`bold ${w*.036}px sans-serif`;
    ctx.textAlign='right';
    const label=`${species[id].name} · ${guide[id][step][0]}`;
    ctx.fillText(label,w*.97,h+.64*footer,w*.63);
    const src=img.toDataURL('image/jpeg',.94);
    popup(`<h2>拍照留念</h2><img class="sample" src="${src}" alt="${label}">
      <a class="primary" href="${src}" download="${label}.jpg">儲存相片</a><p class="note">也可以長按圖片儲存到裝置。</p>`);
  } catch(err) { notify('相片暫時未能儲存，請稍後再試。'); }
};
route();
