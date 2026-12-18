// Use the same centre crop for detection, the live camera and saved photos.
function drawVideo(ctx, video, w, h) {
  const ratio=Math.min(video.videoWidth/w,video.videoHeight/h);
  ctx.drawImage(video,(video.videoWidth-w*ratio)/2,(video.videoHeight-h*ratio)/2,
    w*ratio,h*ratio,0,0,w,h);
}

function createScanner(onMarker,onLost,onError) {
  const video=document.querySelector('video');
  const frame=document.createElement('canvas');
  const ctx=frame.getContext('2d',{willReadFrequently:true});
  let detector,timer,session=0,lastSeen=0,active=null;
  function stop() {
    session++;
    clearTimeout(timer);
    active=null;
    video.srcObject?.getTracks().forEach(t=>t.stop());
    video.srcObject=null;
    video.hidden=true;
  }
  function detect() {
    const w=video.clientWidth, h=video.clientHeight;
    if (w && h && video.readyState>=2) {
      const factor=Math.min(1,640/Math.max(w,h));
      const width=Math.round(w*factor), height=Math.round(h*factor);
      if(frame.width!==width || frame.height!==height) {
        frame.width=width;
        frame.height=height;
      }
      drawVideo(ctx,video,width,height);
      const markers=detector.detect(ctx.getImageData(0,0,width,height))
        .filter(m=>m.id>=0 && m.id<species.length);
      const marker=markers.find(m=>m.id===active) || markers[0];
      if(marker) {
        active=marker.id;
        lastSeen=performance.now();
        onMarker(marker,width,height);
      } else if(active!==null && performance.now()-lastSeen>750) {
        active=null;
        onLost();
      }
    }
    timer=setTimeout(detect,95);
  }
  async function start() {
    stop();
    const current=session;
    try {
      if(!navigator.mediaDevices?.getUserMedia) throw new Error('相機不可用');
      detector??=new AR.Detector({maxHammingDistance:4});
      const stream=await navigator.mediaDevices.getUserMedia({
        video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false
      });
      if(current!==session) {
        stream.getTracks().forEach(t=>t.stop());
        return;
      }
      video.srcObject=stream;
      video.hidden=false;
      await video.play();
      if(current!==session) return;
      stream.getVideoTracks()[0].onended=()=>{
        if(current===session) onError('相機已停止，請再按「實景 AR」。');
      };
      onLost();
      detect();
    } catch(error) {
      if(current!==session) return;
      onError(!isSecureContext?'請用 HTTPS 網址開啟圖鑑。':
        error.name==='NotAllowedError'?'請在瀏覽器的網站設定允許使用相機，再試一次。':
        '請檢查鏡頭是否可用，或改用新版 Safari、Chrome 或 Edge。');
    }
  }
  return {start,stop};
}
