/* 寄愿 · editor */
(async function () {
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const rules=BlessingRules, key='blessing_tunnel_draft_v1';
const icons={
  cloud:'M7 18H6A4.5 4.5 0 0 1 5.6 9a6.5 6.5 0 0 1 12.5-1A5 5 0 0 1 18 18h-2 M9 14l2 2 4-5',
  undo:'M8 4 3 9l5 5 M3 9h11a6 6 0 0 1 0 12h-3',
  redo:'M16 4l5 5-5 5 M21 9H10a6 6 0 0 0 0 12h3',
  folder:'M3 18V6q0-2 2-2h5l2 3h7q2 0 2 2v2 M3 18l2-7h17l-2 8q-.2 1-2 1H5q-2 0-2-2',
  eye:'M2 12Q12-4 22 12Q12 28 2 12 M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0',
  send:'M2 10 22 2l-8 20-3-9z M11 13 22 2',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M3 17l5-5 4 4 4-6 5 7 M11 8a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
  pen:'M15 5l4 4 M3 21l5-1 13-13a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16z M13 21h8',
  magic:'M10 4Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-9z M18 1q0 5-4 5 4 0 4 5 0-5 4-5-4 0-4-5zM20 17v4m-2-2h4',
  shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3 M3 18h2q3 0 5-4 M14 9q2-3 4-3h3l-3-3m3 3-3 3',
  music:'M9 18V5l12-2v13 M9 18a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0M21 16a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0',
  play:'M6 4 20 12 6 20Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
  close:'M5 5l14 14M19 5 5 19',check:'M4 12l5 5L20 6',
  link:'M10 14l4-4 M9 8l3-3a5 5 0 0 1 7 7l-3 3 M15 16l-3 3a5 5 0 0 1-7-7l3-3'
};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'" '+(['play','pause'].includes(k)?'fill="currentColor"':'')+'/></svg>';}
all('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
document.body.style.setProperty('--paper','url('+Art.paper+')');
const {themes,words,groups}=Catalog;
const effects={effect:{lantern:'孔明灯',petal:'桃花雨',fire:'烟花',star:'流萤',snow:'初雪',meteor:'流星',confetti:'彩纸',none:'静景'},
  layout:{verse:'横排诗笺',scroll:'竖排对联',orbit:'时光隧道'},
  speed:{slow:'舒缓',normal:'标准',fast:'轻快'},finale:{river:'烟花寄愿',ribbon:'金彩纷飞',goal:'绿茵飞球',bloom:'花开成环',wall:'祝福满墙',heart:'双心相映'}};
const inks={auto:['随主题',''],gold:['鎏金','#f4c76d'],ivory:['月白','#fff9df'],red:['朱砂','#a72f28'],green:['松绿','#14514c'],black:['墨色','#2b2421']};
for(const [k,[name,y]] of Object.entries(themes)){
  const b=document.createElement('button');b.dataset.value=k;
  b.style.setProperty('--art','url('+Art[k]+')');b.style.setProperty('--y',y+'%');
  b.innerHTML='<span>'+name+'</span><i>'+icon('check')+'</i>';$('#scenes').append(b);
}
for(const [key,options] of Object.entries(effects)) $('[data-key='+key+']').innerHTML=Object.entries(options).map(([k,v])=>'<button data-value="'+k+'">'+v+'</button>').join('');
for(const [k,[name,col]] of Object.entries(inks)){
  const b=document.createElement('button');b.title=name;b.ariaLabel=name;b.dataset.value=k;
  if(col)b.style.background=col;else{b.className='auto';b.textContent=name;}
  $('#inks').append(b);
}
const fields=all('aside [name]'),audio=$('#audio'),canvas=$('#scene'),dialog=$('dialog');
const limits={...rules.LIMITS,to:12,wishes:24};
for(const el of fields){
  if(!limits[el.name])continue;
  const count=document.createElement('small');
  count.className='counter';count.setAttribute('aria-hidden','true');
  el.parentNode.prepend(count);
}
const saved=$('#saved'),seek=$('#seek'),open=$('#open');
let cfg, draft, errors=[], historyBack=[],historyNext=[],lastField='',lastTime=0,cinema=false,shared=false,timer,saveTimer;
function toast(s){
  clearTimeout(timer);const el=dialog.open?$('#exportNote'):$('#toast');
  el.textContent=s;timer=setTimeout(()=>el.textContent='',3500);
}
function format(t){return [Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');}
function tint(el){el.style.setProperty('--pct',(el.value/el.max*100)+'%');}
const p=player(canvas,Art,audio,(pos,h,playing)=>{
  const a=playing?'暂停':pos===h.total?'重播':'播放';
  if($('#play').title!==a||!$('#play').firstChild){
    $('#play').innerHTML='<i>'+icon(playing?'pause':'play')+'</i>';
    $('#play').title=a;$('#play').ariaLabel=a;
  }
  seek.max=h.total;seek.value=pos;tint(seek);
  $('#now').textContent=format(pos);$('#total').textContent=format(h.total);
  open.hidden=playing;open.textContent=pos>=h.total?'再看一次':pos?'继续观看':cfg.openLabel;
},toast);
function tab(name){
  all('[data-tab]').forEach(b=>{const active=b.dataset.tab===name;b.setAttribute('aria-pressed',active);$('#'+b.dataset.tab).hidden=!active;});
  $('.scroll').scrollTop=0;
}
all('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function save(){
  clearTimeout(saveTimer);
  if(shared||errors.length)return;
  try{localStorage.setItem(key,JSON.stringify(cfg));saved.textContent='已保存到本地';}
  catch{saved.textContent='未保存，请导出配置';}
}
function validate(){
  errors=rules.validate(draft);
  $('#warning').hidden=!errors.length;
  $('#warning').textContent=errors[0]?.msg||'';
  saved.textContent=errors.length?'有内容待修正':'正在保存…';
  for(const el of fields){
    el.setAttribute('aria-invalid',errors.some(e=>e.field===el.name));
    if(limits[el.name]){
      const n=el.name==='wishes'?el.value.split('\n').filter(s=>s.trim()).length:rules.units(el.value.trim());
      el.parentNode.querySelector('.counter').textContent=n+'/'+limits[el.name];
    }
    if(el.type==='range'){tint(el);el.parentNode.querySelector('output').value=el.value+'%';}
  }
}
function check(){
  if(!errors.length)return true;
  const el=$('[name='+errors[0].field+']');tab(el.closest('section').id);el.focus();return false;
}
function fill(){
  for(const el of fields){
    const v=draft[el.name];
    if(el.type==='checkbox')el.checked=v;
    else el.value=Array.isArray(v)?v.join('\n'):v;
  }
}
function refresh(){
  validate();cfg=rules.normalize(draft);
  if(!p.timing || cfg.theme!==shownTheme){
    shownTheme=cfg.theme;
    filter('collections',themes[cfg.theme][3]);filter('occasions',themes[cfg.theme][3]);
  }
  p.set(cfg);
  const current=matchedCopy();
  all('#presets button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===current?.label));
  $('#suggest').hidden=current?.label===themes[cfg.theme][4];
  all('[data-value]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===cfg[b.parentNode.dataset.key]));
  $('#undo').disabled=!historyBack.length;$('#redo').disabled=!historyNext.length;
  $('#sound').hidden=$('#clearMusic').hidden=!cfg.music;
  $('#removePhoto').hidden=$('#opacity').hidden=!cfg.bgImage;
  $('#upload span').textContent=cfg.bgImage?'更换照片':'上传照片';
  canvas.setAttribute('aria-label',[cfg.to,cfg.coverHeading,cfg.cover,cfg.coverNote,...cfg.wishes,cfg.title,cfg.message,cfg.from].join(' '));
  clearTimeout(saveTimer);if(!shared&&!errors.length)saveTimer=setTimeout(save,180);
}
function jump(page){
  p.pause();
  const h=p.timing;
  p.seek(page==='end'?h.end+h.tempo:page==='wish'?h.start+h.step*.45:0);
}
function change(patch,field='',page='intro'){
  const now=performance.now();
  if(!field||field!==lastField||now-lastTime>750){
    historyBack.push(draft);if(historyBack.length>50)historyBack.shift();
  }
  historyNext=[];lastTime=now;lastField=field;
  draft={...draft,...patch};
  if(!field)fill();
  refresh();
  if(page)jump(page);
  if(!field||field==='density')p.animate();
}
function travel(back,next){
  if(!back.length)return;
  next.push(draft);draft=back.pop();lastField='';fill();refresh();jump('intro');p.animate();
}
$('#undo').onclick=()=>travel(historyBack,historyNext);
$('#redo').onclick=()=>travel(historyNext,historyBack);
$('#example').onclick=()=>{change(rules.DEFAULTS);tab('theme');toast('已恢复示例，可撤销');};
for(const el of fields)el.oninput=()=>{
  const k=el.name,value=el.type==='checkbox'?el.checked:el.value;
  const page=['title','message','from'].includes(k)?'end':k==='wishes'?'wish':['webTitle','music','density','bgOpacity'].includes(k)?null:'intro';
  change(k==='music'?{music:value,musicName:'自选音乐'}:{[k]:value},k,page);
  if(k==='wishes'){
    const index=Math.max(0,el.value.slice(0,el.selectionStart).split('\n').filter(s=>s.trim()).length-1);
    p.seek(Math.min(p.timing.end-1,p.pos+p.timing.step*Math.floor(index/2)));
  }
};
all('[data-jump]').forEach(b=>b.onclick=()=>{jump(b.dataset.jump);p.play()});
all('[data-value]').forEach(b=>b.onclick=()=>{
  const k=b.parentNode.dataset.key,v=b.dataset.value;
  if(k==='theme'){
    chooseScene(v);
    if(draft.bgImage!==historyBack.at(-1).bgImage)toast('已切换到插画，撤销可恢复照片');
  }else{
    change({[k]:v},'',k==='finale'?'end':k==='layout'?'wish':'intro');
    if(k==='layout')p.seek(p.timing.start);
    if(['finale','speed','layout'].includes(k))p.play();
  }
});
function pick(arr,skip){const a=arr.filter(k=>k!==skip);return a[Math.floor(Math.random()*a.length)];}
let shownTheme,collection=0;
function matchedCopy(){
  return words.find(w=>Object.entries(w.copy).every(([k,v])=>
    k==='wishes'?v.join('\n')===(Array.isArray(draft[k])?draft[k].join('\n'):draft[k]):v===draft[k]));
}
function filter(id,group){
  const scenes=id==='collections';
  if(scenes)collection=group;
  all('#'+id+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===group));
  all(scenes?'#scenes button':'#presets button').forEach(b=>{
    b.hidden=(scenes?themes[b.dataset.value][3]:Number(b.dataset.group))!==group;
  });
}
for(const id of ['collections','occasions']){
  groups.forEach((name,group)=>{
    const b=document.createElement('button');
    b.textContent=name;b.onclick=()=>filter(id,group);$('#'+id).append(b);
  });
}
function suggestion(theme){
  return words.find(w=>w.label===themes[theme][4]).copy;
}
function chooseScene(v,extra={}){
  const [, ,effect,group, ,finale]=themes[v];
  const paired=$('#match').checked && matchedCopy();
  const patch={theme:v,effect,finale,ink:'auto',bgImage:'',...extra};
  if(paired)Object.assign(patch,suggestion(v));
  change(patch);
  filter('occasions',group);
  if(!paired)toast('已保留原有文案，可点「套用本景文案」替换');
}
$('#suggest').onclick=()=>{change(suggestion(cfg.theme));toast('已套用推荐文案，可撤销');};
$('#match').onchange=()=>{
  if($('#match').checked&&!matchedCopy())toast('已保护手写内容。点「套用本景文案」后可随主题切换');
};
$('#shuffle').onclick=()=>{
  const v=pick(Object.keys(themes).filter(k=>themes[k][3]===collection),cfg.theme);
  chooseScene(v,{font:pick(['brush','song','kai'])});
};
for(const {group,label,copy} of words){
  const b=document.createElement('button');b.textContent=label;b.dataset.group=group;
  b.onclick=()=>{change(copy);toast('已替换文案，可撤销');};
  $('#presets').append(b);
}

$('#play').onclick=()=>{if(p.playing)p.pause();else if(check())p.play();};
$('#testFx').onclick=()=>{if(check()){jump('intro');p.play();}};
seek.oninput=()=>{const t=Number(seek.value);p.pause();p.seek(t);};
canvas.onclick=e=>{if(cinema&&!p.playing&&p.pos<p.timing.total)p.play();else p.burst(e);};
open.onclick=()=>p.play();
function view(active){
  if(active&&!check())return;
  cinema=active;document.body.classList.toggle('cinema',active);
  document.body.style.setProperty('--back','url('+Art[cfg.theme]+')');
  document.title=active?cfg.webTitle:'寄愿 · 国风祝福工坊';
  $('#diy').hidden=!shared;$('#exit').hidden=shared;
  jump('intro');p.animate();
  if(active&&!shared)p.play();
}
$('#expand').onclick=$('#preview').onclick=()=>view(true);
$('#exit').onclick=()=>view(false);
$('#diy').onclick=()=>{
  shared=false;history.replaceState(null,'',location.href.split('#')[0]);view(false);saved.textContent='编辑后保存到本地';
};
document.addEventListener('keydown',e=>{
  if(dialog.open)return;
  if(e.key==='Escape'&&cinema&&!shared)view(false);
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('#play').click();}
  if(!cinema&&e.ctrlKey&&e.key==='z'&&!e.target.matches('input,textarea')){e.preventDefault();$('#undo').click();}
});
$('#sound').onclick=()=>{audio.muted=!audio.muted;$('#sound').style.opacity=audio.muted?.5:1;};
$('#listen').onclick=()=>{
  if(!cfg.music)return toast('请先填写有效的音乐链接');
  if(!audio.paused){audio.pause();return;}
  audio.src=cfg.music;audio.muted=false;$('#sound').style.opacity=1;audio.play().catch(()=>toast('音乐播放失败'));
};
audio.onplay=()=>$('#listen').textContent='暂停';
audio.onpause=()=>$('#listen').textContent='试听';
$('#clearMusic').onclick=()=>change({music:'',musicName:''});
$('#upload').onclick=()=>$('#photo').click();
$('#removePhoto').onclick=()=>change({bgImage:''});
$('#photo').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;await img.decode();
    const scale=Math.min(1,1440/Math.max(img.width,img.height)),out=document.createElement('canvas');
    out.width=Math.max(1,Math.round(img.width*scale));out.height=Math.max(1,Math.round(img.height*scale));
    const g=out.getContext('2d');g.fillStyle='#081332';g.fillRect(0,0,out.width,out.height);
    g.drawImage(img,0,0,out.width,out.height);
    let src=out.toDataURL('image/jpeg',.82);if(src.length>460000)src=out.toDataURL('image/jpeg',.66);
    change({bgImage:src});toast('照片已添加');
  }catch{toast('照片读取失败，请换一张图片');}finally{URL.revokeObjectURL(url);}
};
$('#import').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    const c=rules.unwrapOriginal(JSON.parse(await file.text()));
    change(rules.normalize(c));toast('已导入作品，可撤销');
  }catch(err){toast('导入失败，'+err.message);}
};
function download(blob,ext){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='寄愿-'+cfg.coverHeading.replace(/[\\/:*?"<>|]/g,'')+'.'+ext;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  dialog.close();toast('已生成 '+ext.toUpperCase()+' 文件');
}
$('#send').onclick=()=>{
  if(!check())return;p.pause();$('#exportNote').textContent='';
  $('#linkNote').textContent=location.protocol==='file:'?'本机链接仅供预览，跨设备请发送动态贺卡':'链接包含文案及照片，请只发给收信人';
  dialog.showModal();
};
$('#close').onclick=()=>dialog.close();
$('#json').onclick=()=>download(new Blob([JSON.stringify(cfg,null,2)],{type:'application/json'}),'json');
$('#poster').onclick=async()=>{
  try{const blob=await p.poster();if(!blob)throw Error();download(blob,'png');}
  catch{toast('图片加载失败，请移除外链背景或更换本地照片');}
};
$('#share').onclick=async()=>{
  try{
    const payload=await Share.encodeShare(cfg);
    const url=location.href.split('#')[0]+'#data='+payload;
    if(url.length>12000)return toast('照片使链接过长，请保存动态贺卡');
    try{await navigator.clipboard.writeText(url);}
    catch{
      const f=document.createElement('textarea');f.value=url;dialog.append(f);f.select();
      if(!document.execCommand('copy')){f.remove();return prompt('请复制链接',url);}
      f.remove();
    }
    toast(location.protocol==='file:'?'已复制本机预览链接，仅限此电脑使用':'已复制分享链接');
  }catch{toast('生成分享链接失败');}
};
$('#gift').onclick=async()=>{
  try{
    const c={...cfg};
    if(/^https?:/i.test(c.bgImage)){
      const im=new Image();im.crossOrigin='anonymous';im.src=c.bgImage;await im.decode();
      const temp=document.createElement('canvas');temp.width=im.width;temp.height=im.height;
      temp.getContext('2d').drawImage(im,0,0);c.bgImage=temp.toDataURL('image/jpeg',.88);
    }
    const safe=JSON.stringify(c).replace(/</g,'\\u003c');
    const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+brushCSS+
      '*{box-sizing:border-box}body{margin:0;background:#141220;display:grid;place-items:center;height:100dvh;overflow:hidden}body:before{content:"";position:fixed;inset:0;background:var(--back) center/cover;filter:blur(35px);opacity:.36}main{position:relative;width:min(100vw,56.25dvh);aspect-ratio:9/16}canvas{display:block;width:100%;height:100%;cursor:pointer}button,#toast{position:absolute;color:#fff6de;background:#27170bab;backdrop-filter:blur(12px);border:1px solid #fff9;border-radius:42px;cursor:pointer}#open{left:50%;transform:translateX(-50%);bottom:3.6%;font:18px KaiTi,serif;letter-spacing:3px;padding:11px 29px;background:linear-gradient(120deg,#fff5d7,#ffe3a6);border:1px solid #fff6db;box-shadow:0 3px 18px #40280066,inset 0 0 0 3px #fff0c7;color:#753118;white-space:nowrap}#sound{right:6%;top:4%;padding:8px}#toast{bottom:18%;left:15%;padding:9px}#toast:empty{display:none}</style>'+
      '<main><canvas width="1080" height="1920"></canvas><button id="open"></button><button id="sound">有声</button><audio loop></audio><div id="toast"></div></main>'+
      '<!--'+credits+'--><script>'+BlessingRenderer.toString()+'\n'+player.toString()+'\n('+giftViewer.toString()+')('+safe+','+JSON.stringify({[c.theme]:Art[c.theme]})+');<\/script></html>';
    download(new Blob([html],{type:'text/html;charset=utf-8'}),'html');
  }catch{toast('无法打包外链图片，请使用本地照片');}
};
let start;
if(location.hash.startsWith('#data=')){
  try{start=rules.unwrapOriginal(await Share.decodeShare(location.hash.slice(6)));shared=true;}
  catch{toast('分享数据无效，已返回编辑器');}
}
if(!start)try{start=JSON.parse(localStorage.getItem(key));}catch{}
// Only replace the exact untouched example in local storage. Never migrate shared work.
const oldExample={...rules.DEFAULTS,...words.find(w=>w.label==='纪念日').copy,theme:'moon',effect:'lantern',finale:'river'};
if(!shared&&start&&JSON.stringify(rules.normalize(start))===JSON.stringify(rules.normalize(oldExample)))start=null;
draft=rules.normalize(start||rules.DEFAULTS);
$('#match').checked=!!matchedCopy();
fill();refresh();p.animate();
if(shared)view(true);
window.addEventListener('pagehide',()=>{if(!shared&&saved.textContent==='正在保存…')save()});
window.addEventListener('hashchange',()=>location.reload());
})();

