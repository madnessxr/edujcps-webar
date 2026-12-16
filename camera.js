(() => {
  const dialog = $('#scanner'), video = $('#lens video'), panel = $('#control');
  const anchor = $('#anchor'), reticle = $('#reticle');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d',{willReadFrequently:true});
  let detector, session = 0, timer, active, step, lastSeen;

  function stop() {
    session++;
    clearTimeout(timer);
    video.srcObject?.getTracks().forEach(track => track.stop());
    video.srcObject = null;
    anchor.hidden = reticle.hidden = true;
    active = null;
  }
  dialog.addEventListener('close',stop);
  function leave() {
    if (dialog.open) {
      stop();
      dialog.close();
    }
  }
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange',() => { if (document.hidden) leave(); });

  function waiting() {
    active = null;
    anchor.hidden = true;
    reticle.hidden = false;
    panel.innerHTML = `<h2>對準一張 AR 掃描卡</h2><p>請將完整黑框和白邊放進取景框。</p>${cardsLink}`;
  }
  function display(index) {
    const animal = species[active];
    step = (index + animal.stages.length) % animal.stages.length;
    const stage = animal.stages[step];
    const adult = step === animal.stages.length-1;
    const image = anchor.querySelector('img');
    image.src = photo(adult ? animal.cut : Object.keys(stage[6])[0]);
    image.alt = stage[1];
    anchor.querySelector('strong').textContent = animal.name + ' · ' + stage[0];
    panel.innerHTML = `
      <h2>${animal.name} · ${stage[0]}　${step+1} / ${animal.stages.length}</h2>
      <p>${stage[2]}</p>
      <nav>
        <button class="round previous" aria-label="上一階段">${icon('arrow')}</button>
        <a class="mint" href="#life/${active}/${step}">查看圖鑑</a>
        <button class="round following" aria-label="下一階段">${icon('arrow')}</button>
      </nav>`;
    panel.querySelector('.previous').onclick = () => display(step-1);
    panel.querySelector('.following').onclick = () => display(step+1);
    panel.querySelector('a').onclick = leave;
  }
  function follow(marker) {
    lastSeen = performance.now();
    if (marker.id !== active) {
      active = marker.id;
      const route = location.hash.split('/');
      const initial = route[0] === '#life' && +route[1] === active && species[active].stages[route[2]]
        ? +route[2] : species[active].stages.length-1;
      display(initial);
    }
    const corners = marker.corners;
    const x = corners.reduce((sum,p) => sum+p.x,0)/4;
    const y = corners.reduce((sum,p) => sum+p.y,0)/4;
    const [a,b] = corners;
    const size = Math.hypot(a.x-b.x,a.y-b.y);
    anchor.style.left = `${100*x/canvas.width}%`;
    anchor.style.top = `${100*y/canvas.height}%`;
    anchor.style.width = `${100*size*1.18/canvas.width}%`;
    anchor.hidden = false;
    reticle.hidden = true;
  }
  function detect() {
    const w = video.clientWidth, h = video.clientHeight;
    if (video.readyState >= 2 && w && h) {
      // Sample the same center crop as object-fit: cover, including after rotation.
      const scale = Math.min(video.videoWidth/w,video.videoHeight/h);
      const factor = Math.min(1,640/Math.max(w,h));
      const width = Math.round(w*factor), height = Math.round(h*factor);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.drawImage(video,(video.videoWidth-w*scale)/2,(video.videoHeight-h*scale)/2,
        w*scale,h*scale,0,0,width,height);
      const markers = detector.detect(ctx.getImageData(0,0,width,height))
        .filter(m => m.id < species.length);
      const marker = markers.find(m => m.id === active) || markers[0];
      if (marker) follow(marker);
      else if (active !== null && performance.now()-lastSeen > 700) waiting();
    }
    timer = setTimeout(detect,90);
  }

  async function start() {
    stop();
    const current = session;
    if (!dialog.open) dialog.showModal();
    panel.innerHTML = '<h2>正在開啟相機…</h2><p>請允許使用鏡頭。影像只在此裝置上處理。</p>';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      detector ??= new AR.Detector({maxHammingDistance:4});
      const stream = await navigator.mediaDevices.getUserMedia({
        video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},
        audio:false
      });
      if (current !== session || !dialog.open) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      video.srcObject = stream;
      await video.play();
      if (current !== session) return;
      waiting();
      detect();
    } catch (error) {
      if (current !== session) return;
      stop();
      const reason = !isSecureContext ? '請使用 HTTPS 網址開啟本圖鑑。'
        : error.name === 'NotAllowedError' ? '請在瀏覽器的網站設定允許使用相機，再試一次。'
        : '請確認鏡頭可用，並使用新版 Safari、Chrome 或 Edge。';
      panel.innerHTML = `<h2>未能開啟相機</h2><p>${reason} 你仍可直接瀏覽圖鑑。</p>
        <nav><button class="mint">再試一次</button>${cardsLink}</nav>`;
      panel.querySelector('button').onclick = start;
    }
  }
  $('#scanBtn').onclick = start;
})();
