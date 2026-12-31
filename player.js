/* Shared by editor, link viewer and single-file gift. */
function player(canvas,art,audio,changed,notify) {
  let cfg, timing, pos=0, clock=0, playing=false, last=0, raf, burstUntil=0, preview=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const render=BlessingRenderer(canvas,art,paint,()=>notify('图片加载失败，请改用本地照片'));
  function paint(){if(cfg)render.draw(cfg,pos,clock);}
  function sync(){paint();changed(pos,timing,playing);}
  function tick(now){
    const d=last?Math.min(.16,(now-last)/1000):0;
    if(d>1/36||!last){
      last=now;
      if(playing||preview)clock+=d;
      if(playing){
        pos=Math.min(timing.total,pos+d);
        if(pos>=timing.total){playing=false;audio.pause();}
        sync();
      }else paint();
    }
    raf=(playing||preview||now<burstUntil)?requestAnimationFrame(tick):0;
  }
  function loop(){if(!raf){last=0;raf=requestAnimationFrame(tick);}}
  function pause(){playing=false;preview=false;audio.pause();sync();}
  function seek(n){
    pos=Math.max(0,Math.min(n,timing.total));clock=pos;
    if(audio.duration&&isFinite(audio.duration))audio.currentTime=pos%audio.duration;
    sync();
  }
  function set(c){
    if(cfg&&cfg.music!==c.music)audio.pause();
    cfg=c;timing=render.timing(c);
    pos=Math.min(pos,timing.total);
    sync();
  }
  function play(){
    if(pos>=timing.total) seek(0);
    if(cfg.music){
      if(audio.getAttribute('src')!==cfg.music)audio.src=cfg.music;
      audio.currentTime=audio.duration&&isFinite(audio.duration)?pos%audio.duration:pos;
      audio.play().catch(e=>{if(e.name!=='AbortError')notify('音乐无法播放，请检查链接');});
    }
    preview=false;playing=true;sync();loop();
  }
  function burst(e){
    const r=canvas.getBoundingClientRect();
    render.burst((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height);
    burstUntil=performance.now()+2800;loop();
  }
  function animate(){if(!reduced.matches){preview=true;loop();}}
  function poster(){
    const out=document.createElement('canvas');
    out.width=1080;out.height=1920;
    const snapshot=BlessingRenderer(out,art,()=>{},()=>{});
    const c=cfg,t=pos,s=clock;
    return snapshot.ready(c).then(()=>{
      snapshot.draw(c,t,s);
      return new Promise(resolve=>out.toBlob(resolve,'image/png'));
    });
  }
  document.fonts.ready.then(paint);
  document.fonts.load('36px Brush').then(paint);
  return {set,play,pause,seek,burst,animate,poster,get pos(){return pos},get playing(){return playing},get timing(){return timing}};
}
function giftViewer(c,art){
  const canvas=document.querySelector('canvas'),btn=document.querySelector('#open'),audio=document.querySelector('audio');
  const sound=document.querySelector('#sound'),msg=document.querySelector('#toast');
  document.title=c.webTitle;
  canvas.setAttribute('aria-label',[c.to,c.coverHeading,c.cover,c.coverNote,...c.wishes,c.title,c.message,c.from].join(' '));
  document.body.style.setProperty('--back','url('+art[c.theme]+')');
  const p=player(canvas,art,audio,(t,h,playing)=>{
    btn.hidden=playing;btn.textContent=t>=h.total?'再看一次':t?'继续观看':c.openLabel;
  },s=>{msg.textContent=s;setTimeout(()=>msg.textContent='',3500)});
  p.set(c);p.animate();
  btn.onclick=()=>p.play();
  canvas.onclick=e=>p.playing||p.pos>=p.timing.total?p.burst(e):p.play();
  sound.hidden=!c.music;
  sound.onclick=()=>{audio.muted=!audio.muted;sound.textContent=audio.muted?'静音':'有声';};
  document.onkeydown=e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();p.playing?p.pause():p.play()}};
}
