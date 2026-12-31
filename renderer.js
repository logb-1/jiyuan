/* 寄愿 · Canvas composition and timing. Also embedded in exported cards. */
function BlessingRenderer(canvas, art, onLoad, onError) {
  'use strict';
  const ctx = canvas.getContext('2d');
  const W = 720, H = 1280, TAU = Math.PI * 2;
  const fonts = {
    brush: 'Brush,STXingkai,KaiTi,serif',
    kai: 'KaiTi,STKaiti,"Kaiti SC",serif',
    song: 'STSong,"Songti SC",SimSun,serif',
    sans: '"PingFang SC","Microsoft YaHei",sans-serif'
  };
  const colors = {gold:'#ffda88',ivory:'#fff9df',red:'#a72f28',green:'#14514c',black:'#2b2421'};
  const auto = {family:'red',persimmon:'red',tea:'green',hike:'red',run:'red',football:'gold',squad:'black',moon:'gold',spring:'red',red:'gold',jade:'green',stars:'ivory',lotus:'red'};
  const ease = x => Math.max(0, Math.min(x,1)) ** 2 * (3 - 2 * Math.max(0,Math.min(x,1)));
  const rand = i => {const n=Math.sin(i*97.13+45)*14521;return n-Math.floor(n)};
  const bursts = [];
  let photo, background, theme, photoURL, ink, body, light, cfg;
  const seg=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh'):null;
  const split=s=>seg?Array.from(seg.segment(s),x=>x.segment):Array.from(s);
  function load(url) {
    if (!url) return null;
    const im = new Image();
    if (/^https?:/i.test(url)) im.crossOrigin = 'anonymous';
    im.onload = onLoad;
    im.onerror = onError;
    im.src = url;
    return im;
  }
  function setImages(c) {
    if (theme!==c.theme) {theme=c.theme; background=load(art[theme]);}
    if (photoURL!==c.bgImage) {photoURL=c.bgImage; photo=load(photoURL);}
  }
  function timing(c) {
    const tempo={slow:1.4,normal:1,fast:.75}[c.speed];
    const start=4*tempo, step=3*tempo, end=start+step*Math.ceil(c.wishes.length/2);
    return {start, step, end, total:end+5*tempo, tempo};
  }
  function cover(im,alpha) {
    if(!im?.naturalWidth)return;
    const s=Math.max(W/im.naturalWidth,H/im.naturalHeight);
    const w=s*im.naturalWidth,h=s*im.naturalHeight;
    ctx.globalAlpha=alpha; ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);ctx.globalAlpha=1;
  }
  function dot(x,y,r,col) {
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill();
  }
  function star(x,y,r,col) {
    ctx.save();ctx.translate(x,y);ctx.fillStyle=col;ctx.beginPath();
    for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.moveTo(0,-r);ctx.quadraticCurveTo(0,0,r,0);ctx.lineTo(0,0);}
    ctx.fill();ctx.restore();
  }
  function sparkFlower(x,y,r,col,n=5) {
    ctx.save();ctx.translate(x,y);ctx.fillStyle=col;
    for(let j=0;j<n;j++){ctx.rotate(TAU/n);ctx.beginPath();ctx.ellipse(0,r*.6,r*.37,r*.54,0,0,TAU);ctx.fill();}
    dot(0,0,r*.24,'#ffcc73');ctx.restore();
  }
  function frame() {
    ctx.save();ctx.strokeStyle=light?'#ffe19f':'#b37e35';ctx.lineWidth=1.5;ctx.globalAlpha=.7;
    ctx.strokeRect(21,21,W-42,H-42);
    for(let i=0;i<4;i++){
      ctx.save();ctx.translate(i%2?W:0,i>1?H:0);ctx.scale(i%2?-1:1,i>1?-1:1);
      ctx.stroke(new Path2D('M12 90V36H36V12H90 M28 74V53H47V28H74 M54 12V21M12 54H21'));
      star(35,35,7,ctx.strokeStyle);ctx.restore();
    }
    ctx.restore();
  }
  function line(txt,x,y,size,family,max,gap,col) {
    if(!txt)return 0;
    ctx.save();ctx.translate(x,y);
    ctx.font=size+'px '+family;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.letterSpacing=gap+'px';
    const w=ctx.measureText(txt).width, fit=Math.min(1,max/(w||1));
    ctx.scale(fit,fit);
    ctx.fillStyle=col;
    ctx.shadowColor=light?'#371a05a0':'#fff4d99c';ctx.shadowBlur=5;ctx.shadowOffsetY=1;
    ctx.fillText(txt,gap/2,0);
    ctx.restore();return w*fit;
  }
  function stamp(x,y) {
    if(!cfg.seal)return;
    const chars=split(cfg.seal).slice(0,2);
    const h=chars.length*26+10;
    ctx.save();ctx.translate(x,y);ctx.rotate(-.045);
    ctx.fillStyle='#bd3020';ctx.strokeStyle='#ffcd87';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.roundRect(-17,-h/2,34,h,6);ctx.fill();ctx.stroke();
    chars.forEach((s,i)=>line(s,0,19-h/2+26*i,25,fonts.brush,28,0,'#fff0c3'));ctx.restore();
  }
  function ornament(y,r) {
    ctx.save();ctx.translate(360,y);ctx.fillStyle=ink;ctx.globalAlpha*=.85;
    for(let d of [1,-1]){
      ctx.save();ctx.scale(d,1);
      ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(27,-1.2);ctx.lineTo(27,1.2);ctx.fill();star(23,0,5,ink);
      ctx.restore();
    }
    if(['football','squad'].includes(theme))ball(0,0,16,0);else sparkFlower(0,0,10,ink);ctx.restore();
  }
  function page(ending) {
    const width=theme==='red'?390:505;
    const top=ending?cfg.to: [cfg.showYear?cfg.year:'',cfg.to?'致 '+cfg.to:''].filter(Boolean).join('  ·  ');
    if(top){
      const span=line(top,360,174,32,'Georgia,'+fonts.kai,width-62,5,body);
      for(let d of [-1,1]){
        const x=360+d*(span/2+23);
        star(x,174,7,ink);ctx.fillStyle=ink;ctx.fillRect(x+d*10,173.5,d*53,1);
      }
    }
    const grad=ctx.createLinearGradient(0,-55,0,55);
    grad.addColorStop(0,light?'#fff4cc':ink);grad.addColorStop(.48,ink);grad.addColorStop(1,light?'#ffbe62':ink);
    const txt=ending?cfg.title:cfg.coverHeading;
    const shift=cfg.seal?20:0;
    const tw=line(txt,360-shift,295,cfg.font==='brush'?126:108,fonts[cfg.font],width-shift,4,
      ink===colors.gold?grad:ink);
    stamp(360-shift+tw/2+32,310);
    ornament(391,137);
    const lines=ending?cfg.message.split('\n').filter(Boolean):[cfg.cover,cfg.coverNote].filter(Boolean);
    lines.forEach((s,i)=>line(s,360,lines.length===1?476:447+58*i,36,fonts.kai,theme==='red'?468:534,4,body));
    if(ending && cfg.from)line('——  '+cfg.from,360,561,31,fonts.kai,440,2,body);
  }
  function vertical(lines,k) {
    const length=Math.max(...lines.map(split).map(a=>a.length));
    const step=Math.min(84,426/length);
    lines.forEach((s,i)=>{
      const chars=split(s);
      const x=lines.length===1?360:i===0?438:282;
      ctx.save();
      ctx.globalAlpha*=ease((k-i*.09)*5);
      ctx.translate(x,349+(1-ease(k*4))*(i?48:-48));
      const h=length*step/2+26;
      ctx.strokeStyle=ink;ctx.lineWidth=1.3;
      for(const d of [-1,1]){
        ctx.beginPath();ctx.moveTo(-44,h*d);ctx.lineTo(44,h*d);ctx.stroke();
        star(0,(h+11)*d,8,ink);
      }
      chars.forEach((ch,j)=>{
        ctx.save();
        ctx.globalAlpha*=ease((k-.24*j/chars.length)*7);
        line(ch,0,(j-(chars.length-1)/2)*step,step*.9,fonts[cfg.font],80,0,ink);
        ctx.restore();
      });
      ctx.restore();
    });
  }
  function orbit(lines,index,k) {
    const list=cfg.wishes;
    const text=split(Array.from({length:6},(_,j)=>list[(index*2+j)%list.length]).join('·')+'·').slice(0,40);
    ctx.save();ctx.translate(360,376);
    for(let i=0;i<3;i++){
      const phase=(i+k)/3;
      const r=147+190*phase**1.6;
      ctx.save();ctx.rotate((index+k)*.31+i*.42);
      ctx.globalAlpha*=Math.sin(Math.PI*phase)*.8;
      ctx.beginPath();ctx.arc(0,0,r,0,TAU);
      ctx.lineWidth=1;ctx.strokeStyle=ink;ctx.stroke();
      for(const ch of text){
        ctx.rotate(TAU/text.length);
        if(ch==='·')star(0,-r-23,5,ink);
        else line(ch,0,-r-23,r*.14,fonts.kai,r*TAU/text.length*.82,0,body);
      }
      ctx.restore();
    }
    lines.forEach((s,i)=>line(s,0,lines.length===1?0:i*82-41,64,fonts[cfg.font],270,2,ink));
    ctx.restore();
  }
  function couplet(index,k) {
    const lines=cfg.wishes.slice(index*2,index*2+2);
    if(cfg.layout==='scroll')return vertical(lines,k);
    if(cfg.layout==='orbit')return orbit(lines,index,k);
    const drift=(1-ease(k*3))*28-ease((k-.78)*5)*22;
    ornament(193,118);
    lines.forEach((s,i)=>{
      ctx.save();ctx.globalAlpha*=ease((k-i*.08)*5);
      line(s,360,(lines.length===1?355:298+120*i)+drift,84,fonts[cfg.font],theme==='red'?375:515,6,ink);
      ctx.restore();
    });
    ornament(526,118);
  }
  function lantern(x,y,s,angle) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s);
    const glow=ctx.createRadialGradient(0,8,2,0,8,85);
    glow.addColorStop(0,'#ffac48aa');glow.addColorStop(1,'#ff761000');dot(0,8,85,glow);
    const paper=ctx.createLinearGradient(0,-30,0,29);
    paper.addColorStop(0,'#d84016');paper.addColorStop(.5,'#ff922d');paper.addColorStop(1,'#ffed92');
    ctx.lineWidth=1.3;ctx.strokeStyle='#ffd681';ctx.fillStyle=paper;
    const p=new Path2D('M-23 -25Q0 -37 23 -25L15 25Q0 30 -15 25Z');
    ctx.fill(p);ctx.stroke(p);ctx.stroke(new Path2D('M-12 -29L-8 27 M12 -29L8 27 M0 27V44'));
    dot(0,22,6,'#fffcc6');dot(0,44,2,'#fd7525');ctx.restore();
  }
  function fire(x,y,age,r,heart=false) {
    if(age<0||age>=2.7)return;
    ctx.save();ctx.globalAlpha*=1-ease((age-1)/1.7);
    const b=(1-Math.exp(-age*3))*r;
    for(let i=0;i<84;i++){
      const a=i/84*TAU;
      const v=heart?1:.45+.55*rand(i+3);
      const dx=heart?Math.sin(a)**3:Math.cos(a)*v;
      const dy=heart?-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16:Math.sin(a)*v;
      const col=heart?(i%3?'#ff8295':'#fff3cc'):(i%3?'#ffcf72':'#fff5b3');
      for(let j=0;j<5;j++){
        const f=b-j*r*.025;
        dot(x+f*dx,y+f*dy+age*age*12,2.8-j*.48,col);
      }
    }
    ctx.restore();
  }
  function particles(t,effect,level) {
    ctx.save();
    for(let i=0;i<level*1.3;i++){
      const a=rand(i+9),b=rand(i+39),c=rand(i+235);
      const y=H*((b+t*(.012+c*.03))%1),x=a*W+Math.sin(t*.6+i)*26;
      ctx.globalAlpha=.28+.55*(1+Math.sin(i*13+t*1.9))/2;
      if(y<580&&x>110&&x<610)ctx.globalAlpha*=.35;
      if(effect==='confetti'){
        if(y<575&&x>85&&x<635)continue;
        streamer(x,y,c*6+t*(2+a),i,.6+c*.7);
      }else if(effect==='petal'&&i<level*.72){
        ctx.save();ctx.translate(x,y);ctx.rotate(c*7+t*(.6+a));
        ctx.scale(.5+c,Math.sin(a*6+t*1.3));
        ctx.fillStyle=i%2?'#ff9ca9':'#f66e83';
        ctx.fill(new Path2D('M0 12C-20 0 -9 -16 -1 -10Q11 -18 9 -4Q8 5 0 12'));ctx.restore();
      }else if(effect==='snow')dot(x,y,c*5+1,'white');
      else if(i%6===0)star(x,y,4+6*c,light?'#fff4ba':'#d58a36');
      else dot(x,y,1+c*1.8,light?'#ffd982':'#c68642');
    }
    ctx.globalAlpha=.9;
    if(effect==='lantern'){
      for(let i=0;i<level/8;i++){
        const y=1010-((t*(26+rand(i+28)*32)+rand(i+18)*1100)%1100);
        const x=70+rand(i+5)*152+Math.sin(t*.55+i)*20;
        ctx.globalAlpha=.9*ease((1010-y)/150)*(y<580&&x>113?.26:1);
        lantern(i%2?x:720-x,y,.24+rand(i+45)*.63,Math.sin(t+i)*.16);
      }
    }
    if(effect==='fire')for(let i=0;i<level/22;i++)fire(94+rand(i+2)*530,708+rand(i+5)*180,(t+1.6*i)%4,65+rand(i+4)*90);
    if(effect==='meteor')for(let i=0;i<level/12;i++){
      const x=940-((t*420+rand(i+7)*1540)%1540);
      const y=rand(i+3)*680+(720-x)*.45;
      const g=ctx.createLinearGradient(x,y,x+180,y-81);g.addColorStop(0,'#fff5d3');g.addColorStop(1,'#ffedd000');
      ctx.strokeStyle=g;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+180,y-81);ctx.stroke();star(x,y,8,'#ffeed1');
    }
    ctx.restore();
  }
  // Pentagon panels and seams share the rotation of the ball.
  function ball(x,y,r,angle){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r);
    dot(0,0,1,'#fffdf6');ctx.clip();
    ctx.lineWidth=.024;ctx.strokeStyle='#172738';
    ctx.fillStyle='#142032';
    function panel(x,y,r,offset){
      ctx.beginPath();
      for(let i=0;i<5;i++){
        const a=offset+i*TAU/5;
        ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);
      }
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    panel(0,0,.39,-Math.PI/2);
    for(let j=0;j<5;j++){
      ctx.rotate(TAU/5);
      ctx.beginPath();ctx.moveTo(0,-.37);ctx.lineTo(0,-.77);ctx.stroke();
      panel(0,-1.08,.39,Math.PI/2);
    }
    const shade=ctx.createRadialGradient(-.35,-.4,.1,0,0,1);
    shade.addColorStop(0,'#ffffff44');shade.addColorStop(.54,'#ffffff00');shade.addColorStop(1,'#08173977');
    dot(0,0,1,shade);ctx.restore();
  }
  function streamer(x,y,a,i,s){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    ctx.scale(s,s*(.25+.75*Math.abs(Math.cos(a))));
    ctx.fillStyle=['#e65436','#edb533','#ffda75','#ff9032','#d53a29'][i%5];
    ctx.fillRect(-4,-10,8,20);ctx.restore();
  }
  function celebrate(age){
    if(age<0||age>4.6)return;
    ctx.save();ctx.globalAlpha*=1-ease((age-3.1)/1.5);
    for(let i=0;i<114;i++){
      const t=age-rand(i+34)*.52;
      if(t<0)continue;
      const v=220+220*rand(i+21);
      const dx=t*(37+rand(i+44)*153)+Math.sin(t*4+i)*19;
      const x=i%2?dx:W-dx;
      const y=892+rand(i+11)*320-v*t+101*t*t;
      if(y<590&&x>107&&x<613)continue;
      streamer(x,y,i+t*(2+rand(i+64)*5),i,.47+rand(i+73)*.8);
    }
    ctx.restore();
  }
  function shot(age,tap){
    const stadium=theme==='football'&&!cfg.bgImage;
    const left=tap?tap<W/2:age<2.55;
    const phase=tap||left?age:age-2.55;
    const t=Math.min(1,phase/1.25);
    const ax=left?-52:772,ay=stadium?1100:850;
    const bx=stadium?(left?381:339):(left?786:-66),by=stadium?881:850;
    function point(q){
      return [ax+(bx-ax)*q,ay+(by-ay)*q-4*q*(1-q)*(stadium?209:230)];
    }
    const [x,y]=point(t);
    ctx.save();
    if(phase<1.55){
      ctx.globalAlpha*=1-ease((phase-1.22)/.33);
      for(let j=0;j<34;j++){
        const q=Math.max(0,t-j*.0065),[u,v]=point(q),[nx,ny]=point(Math.max(0,q-.007));
        ctx.strokeStyle='rgba(255,198,60,'+(.78*(1-j/34))+')';
        ctx.lineWidth=1+16*(1-j/34);ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(nx,ny);ctx.stroke();
      }
      ctx.shadowColor='#ffce73';ctx.shadowBlur=10;
      ball(x,y,stadium?50-42*t:36,(left?1:-1)*t*10);
    }
    ctx.restore();
    if(stadium&&phase>1.2)fire(bx,by,phase-1.2,90);
    celebrate(phase-.95);
  }


  function finish(age){
    if(cfg.finale==='goal'){shot(age,0);return;}
    if(cfg.finale==='ribbon'){celebrate(age);return;}
    if(cfg.finale==='wall'){
      ctx.save();ctx.globalAlpha=ease(age*1.7);
      const list=cfg.wishes,rows=Math.ceil(list.length/3);
      ctx.fillStyle='#190e1b91';ctx.beginPath();ctx.roundRect(47,875-rows*30,626,rows*60+30,22);ctx.fill();
      list.forEach((s,i)=>{
        const n=Math.min(3,list.length-Math.floor(i/3)*3);
        line(s,360+(i%3-(n-1)/2)*201,921-rows*30+60*Math.floor(i/3),34,fonts[cfg.font],187,1,'#fff4cd');
      });ctx.restore();
    }else if(cfg.finale==='heart'){
      ctx.save();
      const radius=146*ease(age*1.7)*(1+.04*Math.sin(age*4));
      for(let i=0;i<2;i++){
        ctx.beginPath();
        for(let j=0;j<=144;j++){
          const a=j/144*TAU;
          const x=308+104*i+radius*Math.sin(a)**3;
          const y=768+32*i-radius*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;
          ctx.lineTo(x,y);
          if(j%12===0){
            ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
            const d=3.5+2*Math.sin(age*4+j);
            ctx.fillStyle='#fff0bd';ctx.fillRect(-d,-d,2*d,2*d);ctx.restore();
          }
        }
        ctx.shadowColor='#cb3534';ctx.shadowBlur=12;ctx.lineWidth=4;
        ctx.strokeStyle=i?'#ff99aa':'#ffe491';ctx.stroke();
      }
      ctx.restore();
      fire(360,770,(age+.35)%3,141,true);
    }else if(cfg.finale==='bloom'){
      for(let i=0;i<60;i++){
        let a=TAU*i/60+age*.1,r=(180+rand(i+30)*46)*ease(age*.8);
        sparkFlower(360+Math.sin(a)*r,816+Math.cos(a)*r,4+rand(i)*13,i%3?'#ffc1cd':'#d6495e');
      }
    }else{
      fire(167,722,(age+.3)%3.7,131);fire(536,739,(age+2)%3.7,145);
    }
  }
  function draw(c,t,clock=t){
    cfg=c;setImages(c);
    const {start,step,end,tempo}=timing(c);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.fillStyle='#092c52';ctx.fillRect(0,0,W,H);
    cover(background,1);cover(photo,c.bgOpacity/100);
    ink=colors[c.ink==='auto'?auto[theme]:c.ink];
    light=ink===colors.gold||ink===colors.ivory;
    body=light?'#fff3d5':ink;
    if((photo&&c.bgOpacity>10)||light!==['moon','stars','red','football'].includes(theme)){
      const veil=ctx.createLinearGradient(0,0,0,802),rgb=light?'10,15,36':'255,246,226';
      veil.addColorStop(0,'rgba('+rgb+',.24)');veil.addColorStop(.53,'rgba('+rgb+',.67)');veil.addColorStop(1,'rgba('+rgb+',0)');
      ctx.fillStyle=veil;ctx.fillRect(0,0,W,802);
    }
    if(c.effect!=='none'&&c.density) particles(clock/tempo,c.effect,c.density);
    if(t>=end && !(c.finale==="goal"&&bursts.length))finish((t-end)/tempo);
    ctx.save();
    if(t<start){ctx.globalAlpha=1-ease((t/start-.83)/.17);page(false);}
    else if(t<end){
      const pos=(t-start)/step,k=pos%1;
      ctx.globalAlpha=ease(k*6)*(1-ease((k-.83)*6));couplet(Math.floor(pos),k);
    }else{
      const k=ease((t-end)/tempo*1.5);
      ctx.globalAlpha=k;ctx.translate(0,23*(1-k));page(true);
    }
    ctx.restore();
    for(let i=bursts.length-1;i>=0;i--){
      const b=bursts[i],age=(performance.now()-b.start)/1000;
      if(age>2.7)bursts.splice(i,1);
      else if(c.finale==='goal')shot(age,b.x);
      else fire(b.x,b.y,age,124,c.finale==='heart');
    }
    if(c.frame)frame();
  }
  function burst(x,y){if(cfg.finale==="goal")bursts.length=0;bursts.push({x:x*W,y:y*H,start:performance.now()});if(bursts.length>5)bursts.shift();}
  async function ready(c){
    setImages(c);
    await Promise.all([document.fonts.load('40px Brush'),background.decode(),photo?.decode()]);
  }
  return {draw,burst,timing,ready};
}
