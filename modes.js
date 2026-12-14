import {lineup} from './catalog.js?v=3'
const $=id=>document.getElementById(id),limit=(v,l,h)=>Math.min(h,Math.max(l,v)),pi=Math.PI
const comparison=$('compareDialog'),finder=$('finder')
const picture=$('picture'),photoCanvas=$('photo'),ctx=photoCanvas.getContext('2d',{alpha:false})
const modes=['16:9','4:3','1:1','9:16'],sources={deep:'深海水母',chase:'草地飞奔',panorama:'雪峰全景',alps:'雪山云海',summit:'山脊徒步',ocean:'海浪日出'}
const labels=['相机类型','传感器','光圈','视频规格','显示屏','重量','适合场景']
function options(id,a,b){
 const block=$(id)
 block.querySelector('img').src='media/cam-'+a+'.webp'
 block.querySelector('select').value=String(a)
 for(const item of block.querySelectorAll('option'))item.disabled=Number(item.value)===b
}
function compareNow(i,j){
 const a=lineup[i],b=lineup[j]
 options('cameraA',i,j);options('cameraB',j,i)
 $('comparison').innerHTML=labels.map((k,q)=>'<div class="compareLine"><span>'+k+'</span><span>'+a.compare[q]+'</span><span>'+b.compare[q]+'</span></div>').join('')+
 '<div class="compareLine"><span>数据来源</span>'+[a,b].map(p=>'<a target="_blank" rel="noopener noreferrer" href="'+p.link+'">'+p.maker+'官方参数</a>').join('')+'</div>'
}
let az=0,el=0,zoom=1,selected=0,source=null,env,mode,planet=false,ratio=16/9,offset=[0,0],base=1,interact=new Map(),gap=0,serial=0
let renderRequest,renderTimer,cam=0,shotLink,shutterNo=0
function preparePanorama(img){
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height
 const k=c.getContext('2d');k.drawImage(img,0,0)
 return k.getImageData(0,0,c.width,c.height)
}
// Unproject each pixel into a 3D direction and sample an equirectangular environment.
// The planet option uses a nadir-facing stereographic camera.
function panorama(k,w,h){
 const pw=env.width,ph=env.height,a=env.data,out=k.createImageData(w,h),data=out.data
 const sy=Math.sin(el),cy=Math.cos(el)
 const f=planet?Math.min(w,h)*.317*zoom:Math.max(w,h)*.425*zoom
 let ptr=0
 for(let i=0;i<h;i++){
   const y=(h*.5-i-.5)/f
   for(let j=0;j<w;j++){
      const x=(j+.5-w*.5)/f
      let px=x,py=y,pz=1
      if(planet){px=2*x;py=x*x+y*y-1;pz=2*y}
      const Y=py*cy+pz*sy,Z=pz*cy-py*sy
      const lon=Math.atan2(px,Z)+az,lat=Math.atan2(Y,Math.sqrt(px*px+Z*Z))
      let u=(.5+lon/(2*pi))%1;if(u<0)u+=1
      const sx=u*pw,ys=limit((.5-lat/pi)*(ph-1),0,ph-1.0001)
      const x0=sx|0,y0=ys|0,x1=x0===pw-1?0:x0+1,dx=sx-x0,dy=ys-y0
      const l=4*(y0*pw+x0),r=4*(y0*pw+x1),stride=pw*4
      for(let ch=0;ch<3;ch++){
        const s=a[l+ch]+dx*(a[r+ch]-a[l+ch]),b=a[l+stride+ch]+dx*(a[r+stride+ch]-a[l+stride+ch])
        data[ptr++]=s+(b-s)*dy
      }
      data[ptr++]=255
   }
 }
 k.putImageData(out,0,0)
}
const dynamic=['deep','chase']
// Subject positions in the original clips, sampled every 8 frames at 30 fps.
const paths={
 deep:[[0.493,0.26],[0.486,0.257],[0.479,0.231],[0.473,0.191],[0.466,0.174],[0.46,0.162],[0.452,0.165],[0.445,0.174],[0.44,0.191],[0.435,0.214],[0.431,0.224],[0.428,0.245],[0.424,0.265],[0.423,0.285],[0.422,0.307],[0.42,0.326],[0.418,0.339],[0.418,0.355],[0.42,0.356],[0.425,0.353],[0.425,0.353],[0.427,0.339],[0.432,0.329],[0.434,0.309],[0.438,0.293],[0.441,0.279],[0.441,0.269],[0.44,0.264],[0.436,0.263],[0.428,0.248],[0.424,0.223],[0.419,0.207],[0.413,0.209],[0.403,0.217],[0.393,0.231],[0.382,0.244],[0.372,0.253],[0.363,0.251],[0.355,0.253],[0.349,0.239],[0.345,0.208],[0.343,0.185],[0.341,0.167],[0.337,0.151],[0.333,0.136]],
 chase:[[0.282,0.411],[0.284,0.411],[0.288,0.417],[0.288,0.421],[0.289,0.422],[0.3,0.424],[0.318,0.439],[0.334,0.456],[0.346,0.481],[0.368,0.502],[0.399,0.51],[0.447,0.534],[0.504,0.556],[0.556,0.574],[0.606,0.595],[0.679,0.616],[0.731,0.625],[0.769,0.611],[0.801,0.581],[0.816,0.54],[0.777,0.509],[0.77,0.461],[0.702,0.433],[0.645,0.405],[0.588,0.377],[0.55,0.352],[0.5,0.338],[0.459,0.324],[0.416,0.316],[0.386,0.319],[0.358,0.327],[0.333,0.333],[0.332,0.336]]
}
const credits={
 deep:'<a href="https://commons.wikimedia.org/wiki/File:Jellyfish_-_Deepwater_Exploration_of_the_Marianas_expedition_-_April_24,_2016.webm" target="_blank" rel="noopener noreferrer">NOAA · 马里亚纳海域 3,700 m</a>　实拍片段，非本机样片',
 chase:'<a href="https://commons.wikimedia.org/wiki/File:Slow_motion_of_running_greyhound.webm" target="_blank" rel="noopener noreferrer">Supreme Chungus</a> · 实拍裁切　<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>'
}
let videoCallback=0,film=null,auto=true,playFrame=0,gear={},doShot=false,resume=false,usingPoster=false,pendingLoad=0
const videoMode=()=>dynamic.includes(mode)
function subject(){
 const line=paths[mode], t=limit((film?.currentTime||0)*30/8,0,line.length-1.001)
 const j=Math.floor(t),f=t-j
 return line[j].map((v,k)=>v+(line[j+1][k]-v)*f)
}
function draw(k,width,overlay=false){
 if(!source)return
 const w=Math.round(width),h=Math.round(w/ratio)
 if(k.canvas.width!==w||k.canvas.height!==h){k.canvas.width=w;k.canvas.height=h}
 const moving=source===film
 const iw=moving?film.videoWidth:source.width,ih=moving?film.videoHeight:source.height
 if(mode==='panorama')panorama(k,w,h)
 else{
   const sc=Math.max(w/iw,h/ih)*zoom
   const sw=iw*sc,sh=ih*sc
   let x=(w-sw)*.5+w*offset[0],y=(h-sh)*.5+h*offset[1]
   const [sx,sy]=moving?subject():[.5,.5]
   if(auto&&moving){
     x=w*.5-sw*sx
     // Give the long tentacles space below the bell.
     y=h*(mode==='deep'?.265:.51)-sh*sy
   }
   x=limit(x,w-sw,0);y=limit(y,h-sh,0)
   if(overlay){
     offset=[(x-(w-sw)*.5)/w,(y-(h-sh)*.5)/h]
     if(moving&&auto){
        $('tracking').style.left=((x+sw*sx)/w*100)+'%'
        $('tracking').style.top=((y+sh*sy)/h*100)+'%'
        $('tracking').style.width=limit((mode==='deep'?.15:.19)*sw/w*picture.clientWidth,38,123)+'px'
     }
   }
   k.drawImage(source,x,y,sw,sh)
 }
 if(gear.filter>.96||gear.iris>0){
    const density=gear.filter>.96?.32:.21*gear.iris
    k.fillStyle='rgba(4,11,21,'+density+')'
    k.fillRect(0,0,w,h)
 }
}
function render(fast=false){
 if(!source||!finder.open)return
 const live=source===film
 if(live&&(film.readyState<2||!film.videoWidth))return
 const px=live?1440:fast?620:1480
 draw(ctx,Math.min(Math.max(picture.clientWidth*(fast&&!live?1:1.9),300),px*Math.min(1,ratio)),true)
}
function moved(){
 clearTimeout(renderTimer)
 if(!renderRequest)renderRequest=requestAnimationFrame(()=>{renderRequest=0;render(true)})
 if(!videoMode())renderTimer=setTimeout(()=>render(),135)
}
function fit(){
 if(!finder.open)return
 const [w,h]=modes[selected].split(':').map(Number)
 ratio=w/h;$('aspect').textContent=modes[selected]
 const W=Math.min($('viewarea').clientWidth,$('viewarea').clientHeight*ratio)
 picture.style.width=W+'px';picture.style.height=W/ratio+'px'
 render()
}
function tip(){
 if(videoMode()){
  $('finderTip').textContent=auto?'主体跟随开启，拖动画面可改为手动构图':'拖动调整构图，按快门捕捉瞬间'
 }else $('finderTip').textContent=planet?'左右拖动旋转星球，上下拖动改变视角':mode==='panorama'?'拖动环顾 360° 山景，按下快门定格画面':'拖动画面调整构图，按下快门定格画面'
}
function setZoom(n,value){
 planet=mode==='panorama'&&n===2
 base=mode==='panorama'?[.67,1,1][n]:[1,1.5,cam===1?3:2][n]
 zoom=value??base;el=0;offset=[0,0]
 Array.from($('zoomLevels').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n&&Math.abs(base-zoom)<.01))
 info();tip();render()
}
function info(){
 const data=planet?'小行星':zoom.toFixed(1)+'×'
 $('frameInfo').textContent=[data,gear.filter>.96?'ND16':'',cam===4?'F'+(2+gear.iris*2).toFixed(1):''].filter(Boolean).join('   ')
}
function showReview(show){
 $('proof').hidden=!show
 for(const el of finder.querySelectorAll('.finderTop,#viewarea,.finderBottom > :not(#proof)'))el.inert=show
}
function clean(){
 shutterNo++;showReview(false);$('review').hidden=$('download').hidden=true
 if(shotLink)URL.revokeObjectURL(shotLink)
 shotLink=null
}
function showPlaying(){
 if(!film)return
 const stopped=film.paused
 $('motion').ariaLabel=stopped?'播放场景':'暂停场景'
 $('motion').querySelector('use').setAttribute('href',stopped?'#play':'#pause')
 $('onAir').classList.toggle('paused',stopped)
 $('onAir').querySelector('span').textContent=usingPoster?'正在载入':stopped?'已暂停':innerWidth<761?sources[mode]:'动态取景'
}
function stopLoop(){
 cancelAnimationFrame(playFrame)
 if(videoCallback&&film?.cancelVideoFrameCallback)film.cancelVideoFrameCallback(videoCallback)
 videoCallback=0
}
function stopFilm(){
 clearTimeout(pendingLoad);stopLoop()
 if(film){
   const old=film;film=null
   old.pause();old.removeAttribute('src');old.load();old.remove()
 }
}
function follow(x){
 auto=x
 $('follow').setAttribute('aria-pressed',String(auto))
 $('tracking').hidden=!auto||!videoMode()||usingPoster||!film
 picture.classList.toggle('trackMode',!$('tracking').hidden)
 tip()
}
function filmFrame(video){
 if(video!==film||!finder.open)return
 if(video.readyState>=2&&!video.seeking){
   source=video
   const t=video.currentTime, progress=t/(video.duration||1)
   $('position').textContent='00:'+String(Math.floor(t)).padStart(2,'0')
   $('seek').value=progress*1000
   $('seek').style.setProperty('--pct',progress*100+'%')
   $('seek').setAttribute('aria-valuetext',t.toFixed(1)+' 秒')
   render()
 }
}
function pulse(video){
 stopLoop()
 if(video.requestVideoFrameCallback){
   const update=()=>{
     if(video!==film||!finder.open||video.paused)return
     filmFrame(video)
     videoCallback=video.requestVideoFrameCallback(update)
   }
   update()
   return
 }
 let previous=-1
 function next(){
   if(video!==film||!finder.open||video.paused)return
   if(previous!==video.currentTime){filmFrame(video);previous=video.currentTime}
   playFrame=requestAnimationFrame(next)
 }
 next()
}
// Keep the original footage credit with the JPEG without drawing on the image.
function tagPhoto(blob,scene){
 if(!dynamic.includes(scene))return blob
 const a=scene==='deep'?'NOAA Office of Ocean Exploration and Research | Marianas expedition, 24 April 2016 | Public domain':'Supreme Chungus | Slow motion of running greyhound | CC BY-SA 4.0 | https://creativecommons.org/licenses/by-sa/4.0/'
 const url=credits[scene].split('"')[1]
 const data=new TextEncoder().encode(a+' | '+url+' | FOCAL: cropped and re-encoded frame')
 const n=data.length+2
 return new Blob([blob.slice(0,2),new Uint8Array([255,254,n>>8,n&255]),data,blob.slice(2)],{type:blob.type})
}
function flash(){
 picture.querySelector('.flash').animate([{opacity:.83},{opacity:0}],{duration:330})
}
export function setupModes({getIndex,getGear,photo,clickSound,icon,onClose,onPhoto}){
 for(const dlg of [comparison,finder]){
   dlg.querySelector('.dismiss').onclick=()=>dlg.close()
   dlg.onclose=()=>{onClose();interact.clear();if(dlg===finder){serial++;stopFilm();source=null;clean()}}
   dlg.addEventListener('click',e=>{if(dlg===comparison&&e.target===dlg)dlg.close()})
 }
 for(const id of ['cameraA','cameraB']){
   const div=$(id)
   div.innerHTML='<img alt=""><div class="picker"><select aria-label="'+(id==='cameraA'?'左侧机型':'右侧机型')+'">'+lineup.map((p,i)=>'<option value="'+i+'">'+p.brand+' '+p.name+'</option>').join('')+'</select>'+icon('angle')+'</div>'
   div.querySelector('select').onchange=()=>compareNow(+$('cameraA').querySelector('select').value,+$('cameraB').querySelector('select').value)
 }
 $('compare').onclick=()=>{
   clickSound();const i=getIndex()
   compareNow(i,[2,3,4,1,2][i]);comparison.showModal();comparison.scrollTop=0
 }
 const withFrame=()=>{if(doShot){doShot=false;shoot()}}
 function scene(name){
   const key=++serial
   stopFilm();interact.clear()
   mode=name;source=null;planet=false;az=.12;el=0
   $('shutter').disabled=true
   $('retry').hidden=true
   const dynamic=videoMode()
   usingPoster=dynamic
   $('sceneName').textContent=sources[name]
   $('sourceInfo').innerHTML=credits[name]||'场景为创作素材，仅模拟构图与裁切，非本机实拍样片。'
   $('transport').hidden=$('onAir').hidden=!dynamic
   $('rate').textContent='1×'
   $('seek').value=0;$('seek').style.setProperty('--pct','0%');$('position').textContent='00:00'
   Array.from(document.querySelectorAll('.photos button')).forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===name))
   const levels=mode==='panorama'?['超广角','自然','小行星']:['1×','1.5×',cam===1?'3×':'2×']
   $('zoomLevels').replaceChildren(...levels.map((title,i)=>{
     const b=document.createElement('button')
     b.textContent=title;b.onclick=()=>{clickSound();setZoom(i)}
     return b
   }))
   const z=1+(gear.zoom||0)*(cam===1?2:1)
   setZoom(mode==='panorama'?1:z>1.75?2:z>1.25?1:0,mode==='panorama'?undefined:z)
   follow(dynamic);fit()
   photo(name).then(image=>{
     if(key!==serial||!finder.open||source===film&&film)return
     source=image
     if(mode==='panorama'&&!env)env=preparePanorama(image)
     render()
     if(!dynamic){$('shutter').disabled=false;withFrame()}
   }).catch(()=>{if(key===serial&&!dynamic)$('retry').hidden=false})
   if(!dynamic)return
   const video=document.createElement('video')
   video.defaultMuted=video.muted=true;video.playsInline=true;video.loop=true;video.preload='auto';video.className='clipSource';video.setAttribute('aria-hidden','true')
   film=video;picture.prepend(video);showPlaying()
   const valid=()=>key===serial&&film===video&&finder.open
   function failed(){
     if(!valid())return
     $('retry').hidden=false
     $('onAir').querySelector('span').textContent='视频暂不可用'
     $('tracking').hidden=true
   }
   pendingLoad=setTimeout(()=>{if(usingPoster)failed()},13000)
   video.onloadeddata=()=>{
     if(!valid())return
     clearTimeout(pendingLoad)
     usingPoster=false
     $('shutter').disabled=false;$('retry').hidden=true
     showPlaying();follow(auto);filmFrame(video);withFrame()
   }
   video.onplaying=()=>{if(valid()){showPlaying();pulse(video)}}
   video.onpause=()=>{if(valid()){showPlaying();filmFrame(video)}}
   video.onseeked=()=>{if(valid())filmFrame(video)}
   video.onerror=failed
   video.src='media/'+name+'.mp4'
   video.play().catch(()=>{if(valid())showPlaying()})
 }
 function openFinder(capture=false,initial){
   clickSound();cam=getIndex();gear={...getGear()};doShot=capture===true
   const p=lineup[cam]
   $('finderName').textContent=p.brand+' '+p.name
   selected=(cam===3&&gear.screen>.5)||innerWidth<innerHeight?3:0
   source=null;finder.showModal()
   const all=['deep','chase',cam===0?'panorama':'alps','summit','ocean']
   const gallery=document.querySelector('.photos')
   gallery.replaceChildren(...all.map(name=>{
     const b=document.createElement('button')
     b.ariaLabel=sources[name];b.title=sources[name];b.dataset.id=name
     if(dynamic.includes(name))b.innerHTML=icon('play')
     b.style.backgroundImage='url("media/'+name+'.webp")'
     b.onclick=()=>{doShot=false;clickSound();scene(name)}
     return b
   }))
   scene(dynamic.includes(initial)?initial:cam===2||cam===3?'chase':'deep')
 }
 $('try').onclick=$('tryHere').onclick=()=>openFinder()
 $('retry').onclick=()=>scene(mode)
 $('aspect').onclick=()=>{selected=(selected+1)%modes.length;fit()}
 $('gridSwitch').onclick=()=>{
   picture.classList.toggle('plain')
   $('gridSwitch').setAttribute('aria-pressed',!picture.classList.contains('plain'))
 }
 function play(){
   if(film)film.play().catch(showPlaying)
 }
 $('motion').onclick=()=>{if(film?.paused)play();else film?.pause()}
 $('rate').onclick=()=>{
   if(!film)return
   film.playbackRate=film.playbackRate===1?.5:film.playbackRate===.5?.25:1
   $('rate').textContent=film.playbackRate+'×'
 }
 $('follow').onclick=()=>{follow(!auto);render()}
 $('seek').oninput=e=>{
    if(!film||!Number.isFinite(film.duration))return
    const position=+e.target.value
    film.pause();film.currentTime=Math.min(film.duration-.037,film.duration*position/1000)
    $('seek').style.setProperty('--pct',position/10+'%')
 }
 function shoot(){
   if(!source||$('shutter').disabled)return
   const c=document.createElement('canvas'),k=c.getContext('2d')
   // Copy the displayed frame, so playback cannot drift between the press and export.
   if(videoMode()){
     c.width=photoCanvas.width;c.height=photoCanvas.height
     k.drawImage(photoCanvas,0,0)
   }else draw(k,Math.min(1600,1600*ratio))
   clickSound(true);flash()
   onPhoto(cam,c)
   const id=++shutterNo, sceneName=mode
   c.toBlob(blob=>{
     if(id!==shutterNo||!blob)return
     if(shotLink)URL.revokeObjectURL(shotLink)
     const link=$('download')
     shotLink=URL.createObjectURL(tagPhoto(blob,sceneName));link.href=shotLink
     link.download='FOCAL-'+lineup[cam].name.replaceAll(' ','-')+'-'+Date.now()+'.jpg'
     $('saveProof').href=shotLink;$('saveProof').download=link.download
     $('review').querySelector('img').src=$('proof').querySelector('img').src=shotLink
     link.hidden=$('review').hidden=false
     $('review').animate([{opacity:.2,transform:'scale(.66) rotate(-9deg)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'})
     $('finderTip').textContent='已拍下这一帧，点击缩略图查看'
   },'image/jpeg',.97)
 }
 $('shutter').onclick=shoot
 $('review').onclick=()=>{
    resume=film&&!film.paused;film?.pause()
    showReview(true);$('retake').focus()
 }
 const back=()=>{
    showReview(false)
    if(resume)play()
    $('shutter').focus()
 }
 $('retake').onclick=back
 finder.oncancel=e=>{if(!$('proof').hidden){e.preventDefault();back()}}
 const dist=()=>{const [a,b]=Array.from(interact.values());return Math.hypot(a.x-b.x,a.y-b.y)}
 picture.onpointerdown=e=>{
   if(e.target.closest('button'))return
   picture.setPointerCapture(e.pointerId);interact.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(interact.size>1)gap=dist()
 }
 function adjust(z){
   zoom=limit(z,mode==='panorama'?.52:1,mode==='panorama'?2.7:4)
   if(Math.abs(zoom-base)>.04)for(const b of $('zoomLevels').children)b.setAttribute('aria-pressed','false')
   info();moved()
 }
 function pan(dx,dy){
   if(mode==='panorama'){
     const span=Math.max(picture.clientWidth,picture.clientHeight)
     az=(az-dx*3.3/span/zoom)%(pi*2)
     el=limit(el+dy*2.9/span/zoom,planet?-.92:-1.48,planet?.92:1.48)
   }else{
     if(videoMode()&&auto&&(dx||dy))follow(false)
     offset[0]+=dx/picture.clientWidth;offset[1]+=dy/picture.clientHeight
   }
   moved()
 }
 picture.onpointermove=e=>{
   const p=interact.get(e.pointerId);if(!p)return
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   p.x=e.clientX;p.y=e.clientY
   if(interact.size>1){const d=dist();adjust(zoom*d/Math.max(2,gap));gap=d}
   else pan(dx,dy)
 }
 picture.onpointerup=picture.onpointercancel=picture.onlostpointercapture=e=>interact.delete(e.pointerId)
 picture.onwheel=e=>{e.preventDefault();adjust(zoom*Math.exp(-limit(e.deltaY,-120,120)*.0018))}
 picture.onkeydown=e=>{
   if(e.key.startsWith('Arrow')){
     e.preventDefault()
     pan(e.key==='ArrowLeft'?-25:e.key==='ArrowRight'?25:0,e.key==='ArrowUp'?-25:e.key==='ArrowDown'?25:0)
   }
   if(e.key==='Enter'||e.key===' '){e.preventDefault();shoot()}
 }
 new ResizeObserver(fit).observe($('viewarea'))
 return openFinder
}
