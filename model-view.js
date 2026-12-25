function createModelView(onSwipe) {
  const T=THREE, canvas=$('#model'), spin=$('#spin'), tools=$('#tools');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const camera=new T.PerspectiveCamera(32,1,.1,30);
  camera.position.z=4.55;
  const scene=new T.Scene();
  scene.add(new T.HemisphereLight(0xe4faff,0xffdcce,1.6));
  for (const [x,y,z,c,intensity] of [[-3,5,4,0xfff7e6,2.05],[3,2,-3,0xa5defe,2.4]]) {
    const light=new T.DirectionalLight(c,intensity);
    light.position.set(x,y,z);
    scene.add(light);
  }
  // Keep tracked pose separate from the student's rotation and the model's default pose.
  const anchor=new T.Group(), current=new T.Group(), orbit=new T.Group();
  scene.add(anchor);
  anchor.add(current);
  current.add(orbit);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let fixed,gesture;
  let model, frame, lastTime, spinning=false, zoom=1, target=null, wide=false;
  const touches=new Map();
  const {clamp}=T.MathUtils;

  function draw() {
    if (!model || !canvas.clientHeight || !canvas.clientWidth) return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const dpr=Math.min(devicePixelRatio,2,1500/Math.max(w,h));
    const width=Math.round(w*dpr), height=Math.round(h*dpr);
    if (width!==canvas.width || height!==canvas.height) renderer.setSize(width,height,false);
    // Shift the projection centre instead of stretching the model at the screen edges.
    const fit=wide ? Math.min(w*.92,h*1.18) : Math.min(w*.9,h*1.01);
    camera.zoom=zoom*(target ? target.width*w*1.58 : fit)/h;
    camera.setViewOffset(w,h,w*(.5-(target?.x ?? .5)),h*(.5-(target?.y ?? .5)),w,h);
    // Tone down the black/white marker behind translucent tissue, not the camera feed.
    if (target) {
      const radius=target.width*w*.96*Math.max(1,Math.sqrt(zoom));
      canvas.style.background=`radial-gradient(circle ${radius}px at ${target.x*100}% ${target.y*100}%, #105273f5, #07304bf5 58%, transparent)`;
    }
    renderer.render(scene,camera);
  }
  new ResizeObserver(draw).observe(canvas);
  canvas.addEventListener('webglcontextrestored',draw);
  function tick(now) {
    frame=null;
    if(!model) return;
    if(!reduced.matches || spinning) frame=requestAnimationFrame(tick);
    if(now-lastTime<31 || document.querySelector('dialog[open]')) return;
    if(spinning) orbit.rotation.y+=Math.min(now-lastTime,80)*.00052;
    lastTime=now;
    const t=reduced.matches?0:now*.001;
    model.userData.time.value=t;
    const amplitude=target?.35:1;
    current.position.set(fixed?0:.071*Math.sin(t*.91)*amplitude,
      fixed?0:.085*Math.sin(t*1.47)*amplitude,0);
    current.rotation.z=fixed?0:.043*Math.sin(t*.97)*amplitude;
    draw();
  }
  function wake() {
    if(model && frame==null) frame=requestAnimationFrame(tick);
  }
  reduced.addEventListener('change',wake);
  function auto(on) {
    spinning=on;
    spin.setAttribute('aria-pressed',String(on));
    spin.title=on?'暫停自轉':'開始自轉';
    if(on) wake();
  }
  function scale(value) {
    zoom=clamp(value,.4,3);
    $('#zoomLevel').textContent=`${Math.round(zoom*100)}%`;
    $('#smaller').disabled=zoom<=.4;
    $('#bigger').disabled=zoom>=3;
    draw();
  }
  function reset() {
    touches.clear();
    gesture=null;
    auto(false);
    orbit.rotation.set(0,0,0);
    scale(1);
  }
  $('#resetView').onclick=reset;
  spin.onclick=()=>auto(!spinning);
  $('#smaller').onclick=()=>scale(zoom/1.2);
  $('#bigger').onclick=()=>scale(zoom*1.2);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    scale(zoom*Math.exp(-clamp(e.deltaY,-120,120)*.002));
  },{passive:false});
  canvas.onpointerdown=e=>{
    if (e.button!==0 || touches.size>=2) return;
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,e);
    gesture=touches.size===1 && e.pointerType!=='mouse'?{start:e,mode:'pending'}:null;
  };
  function distance() {
    const [a,b]=touches.values();
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
  }
  canvas.onpointermove=e=>{
    const prev=touches.get(e.pointerId);
    if (!prev) return;
    if (touches.size===2) {
      const initial=distance();
      touches.set(e.pointerId,e);
      scale(zoom*distance()/initial);
    } else {
      if(gesture) {
        const {start}=gesture;
        const dx=Math.abs(e.clientX-start.clientX),dy=Math.abs(e.clientY-start.clientY);
        if(gesture.mode==='pending' && dx+dy<8) return;
        if(gesture.mode==='swipe' || (dx>dy*1.3 && e.timeStamp-start.timeStamp<260)) {
          gesture.mode='swipe';
          return;
        }
        gesture=null;
      }
      if (spinning) auto(false);
      touches.set(e.pointerId,e);
      const sensitivity=Math.PI/Math.min(canvas.clientWidth,canvas.clientHeight);
      orbit.rotation.y+=(e.clientX-prev.clientX)*sensitivity;
      orbit.rotation.x+=(e.clientY-prev.clientY)*sensitivity;
      draw();
    }
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{
    if(touches.delete(e.pointerId)) gesture=null;
  };
  canvas.onpointerup=e=>{
    const start=gesture?.start;
    touches.delete(e.pointerId);
    gesture=null;
    if(start) onSwipe(start,e);
  };

  function track(corners,w,h) {
    // The diagonals meet at the physical centre of the square. Their projected
    // division ratios give relative corner depths for a pinhole camera.
    const [a,b,c,d]=corners.map(p=>new T.Vector2(p.x,p.y));
    const ac=c.clone().sub(a), bd=d.clone().sub(b), ab=b.clone().sub(a);
    const area=ac.cross(bd);
    if (Math.abs(area)<1) return;
    const t=ab.cross(bd)/area, u=ab.cross(ac)/area;
    const center=a.clone().addScaledVector(ac,t);
    const depth=[1-t,1-u,t,u];
    const p=corners.map(({x,y},i)=>new T.Vector3(x-w/2,h/2-y,-Math.max(w,h)).multiplyScalar(depth[i]));
    const right=p[1].clone().sub(p[0]).normalize();
    const up=p[0].clone().sub(p[3]).normalize();
    const normal=new T.Vector3().crossVectors(right,up).normalize();
    up.crossVectors(normal,right);
    const pose=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,normal));
    const next={x:center.x/w,y:center.y/h,width:Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(d),d.distanceTo(a))/w};
    if (!target) {
      target=next;
      anchor.quaternion.copy(pose);
    } else {
      for (const key of ['x','y','width']) target[key]+=(next[key]-target[key])*.68;
      anchor.quaternion.slerp(pose,.38);
    }
    draw();
  }
  function clear() {
    auto(false);
    cancelAnimationFrame(frame);
    frame=null;
    gesture=null;
    touches.clear();
    if (model) {
      orbit.remove(model);
      for (const mesh of model.children) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      model=null;
    }
  }
  function hide() {
    clear();
    target=null;
    canvas.style.background='';
    anchor.quaternion.identity();
    canvas.hidden=tools.hidden=true;
    $('#adjust').setAttribute('aria-expanded','false');
  }
  function show(id,step) {
    clear();
    wide=id===0 && step!==0;
    fixed=(id===1 && (step===1 || step===2)) || (id===2 && step===0);
    model=marineModel(id,step);
    orbit.add(model);
    canvas.hidden=false;
    current.position.set(0,0,0);
    current.rotation.z=0;
    lastTime=performance.now();
    reset();
    wake();
  }
  function capture(ctx,w,h) {
    if(target) {
      const x=target.x*w, y=target.y*h;
      const glow=ctx.createRadialGradient(x,y,0,x,y,target.width*w*.96*Math.max(1,Math.sqrt(zoom)));
      glow.addColorStop(0,'#105273f5');
      glow.addColorStop(.58,'#07304bf5');
      glow.addColorStop(1,'#07304b00');
      ctx.fillStyle=glow;
      ctx.fillRect(0,0,w,h);
    }
    draw();
    ctx.drawImage(canvas,0,0,w,h);
  }
  return {show,hide,track,capture};
}
