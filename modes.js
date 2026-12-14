import {lineup} from './catalog.js'
import {pose} from './cameras.js'
const $=id=>document.getElementById(id),limit=(v,l,h)=>Math.min(h,Math.max(l,v)),pi=Math.PI
const comparison=$('compareDialog'),finder=$('finder')
const picture=$('picture'),photoCanvas=$('photo'),ctx=photoCanvas.getContext('2d',{alpha:false})
const modes=['16:9','4:3','1:1','9:16'],sources={panorama:'雪峰全景',alps:'雪山云海',summit:'山脊徒步',ocean:'海浪日出'}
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
function draw(k,width){
 const w=Math.round(width),h=Math.round(w/ratio)
 if(k.canvas.width!==w||k.canvas.height!==h){k.canvas.width=w;k.canvas.height=h}
 if(mode==='panorama'){panorama(k,w,h);return}
 const sc=Math.max(w/source.width,h/source.height)*zoom
 const sw=source.width*sc,sh=source.height*sc
 offset[0]=limit(offset[0],-(sw-w)/w/2,(sw-w)/w/2)
 offset[1]=limit(offset[1],-(sh-h)/h/2,(sh-h)/h/2)
 k.drawImage(source,(w-sw)*.5+w*offset[0],(h-sh)*.5+h*offset[1],sw,sh)
}
function render(fast=false){
 if(!source||!finder.open)return
 const px=fast?570:1280
 draw(ctx,Math.min(Math.max(picture.clientWidth*(fast?1:1.7),240),px*Math.min(1,ratio)))
}
function moved(){
 clearTimeout(renderTimer)
 if(!renderRequest)renderRequest=requestAnimationFrame(()=>{renderRequest=0;render(true)})
 renderTimer=setTimeout(()=>render(),160)
}
function fit(){
 if(!finder.open)return
 const [w,h]=modes[selected].split(':').map(Number)
 ratio=w/h;$('aspect').textContent=modes[selected]
 const W=Math.min($('viewarea').clientWidth,$('viewarea').clientHeight*ratio)
 picture.style.width=W+'px';picture.style.height=W/ratio+'px'
 render()
}
function setZoom(n){
 planet=mode==='panorama'&&n===2
 base=mode==='panorama'?[.67,1,1][n]:[1,1.5,2][n]
 zoom=base;el=0;offset=[0,0]
 Array.from($('zoomLevels').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('finderTip').textContent=planet?'左右拖动旋转星球，上下拖动改变视角':mode==='panorama'?'拖动环顾 360° 山景，按下快门定格画面':'拖动画面调整构图，按下快门定格画面'
 render()
}
function clean(){
 shutterNo++
 $('download').hidden=true
 if(shotLink)URL.revokeObjectURL(shotLink)
 shotLink=null
}
export function setupModes({getIndex,photo,clickSound,icon,onClose}){
 for(const dlg of [comparison,finder]){
   dlg.querySelector('.dismiss').onclick=()=>dlg.close()
   dlg.onclose=()=>{onClose();interact.clear();if(dlg===finder)clean()}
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
 async function scene(name){
   const key=++serial
   $('shutter').disabled=true
   const image=await photo(name)
   if(key!==serial||!finder.open)return
   source=image;mode=name
   if(mode==='panorama'&&!env)env=preparePanorama(image)
   az=.12;el=0
   Array.from(document.querySelectorAll('.photos button')).forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===mode))
   const levels=mode==='panorama'?['超广角','自然','小行星']:['1×','1.5×','2×']
   $('zoomLevels').replaceChildren(...levels.map((title,i)=>{
     const b=document.createElement('button')
     b.textContent=title;b.onclick=()=>{clickSound();setZoom(i)};return b
   }))
   setZoom(mode==='panorama'?1:0)
   $('shutter').disabled=false
 }
 function openFinder(){
   clickSound();cam=getIndex()
   const p=lineup[cam]
   $('finderName').textContent=p.brand+' '+p.name
   selected=innerWidth<innerHeight?3:0
   source=null;finder.showModal();fit()
   const all=[cam===0?'panorama':'alps','summit','ocean']
   const gallery=document.querySelector('.photos')
   gallery.replaceChildren(...all.map(name=>{
     const b=document.createElement('button')
     b.ariaLabel=sources[name];b.title=sources[name];b.dataset.id=name
     b.style.backgroundImage='url("media/'+name+'.webp")'
     b.onclick=()=>scene(name)
     return b
   }))
   scene(cam===0?'panorama':pose[cam].scene)
 }
 $('try').onclick=$('tryHere').onclick=openFinder
 $('aspect').onclick=()=>{selected=(selected+1)%modes.length;fit()}
 $('gridSwitch').onclick=()=>{
   picture.classList.toggle('plain')
   $('gridSwitch').setAttribute('aria-pressed',!picture.classList.contains('plain'))
 }
 $('shutter').onclick=()=>{
   if(!source)return
   const c=document.createElement('canvas'),k=c.getContext('2d')
   draw(k,Math.min(1600,1600*ratio))
   clickSound(true)
   picture.querySelector('.flash').animate([{opacity:.82},{opacity:0}],{duration:340})
   const id=++shutterNo
   c.toBlob(blob=>{
     if(id!==shutterNo||!blob)return
     if(shotLink)URL.revokeObjectURL(shotLink)
     const link=$('download')
     shotLink=URL.createObjectURL(blob);link.href=shotLink
     link.download='FOCAL-'+lineup[cam].name.replaceAll(' ','-')+'-'+Date.now()+'.jpg'
     link.hidden=false;$('finderTip').textContent='已定格当前画面，可保存照片或重新拍摄'
   },'image/jpeg',.96)
 }
 const dist=()=>{const [a,b]=Array.from(interact.values());return Math.hypot(a.x-b.x,a.y-b.y)}
 picture.onpointerdown=e=>{
   picture.setPointerCapture(e.pointerId);interact.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(interact.size>1)gap=dist()
 }
 function adjust(z){
   zoom=limit(z,mode==='panorama'?.52:1,mode==='panorama'?2.7:4)
   if(Math.abs(zoom-base)>.04)$('finderTip').textContent='取景缩放  '+zoom.toFixed(1)+'×'
   moved()
 }
 function pan(dx,dy){
   if(mode==='panorama'){
     const span=Math.max(picture.clientWidth,picture.clientHeight)
     az=(az-dx*3.3/span/zoom)%(pi*2)
     el=limit(el+dy*2.9/span/zoom,planet?-.92:-1.48,planet?.92:1.48)
   }else{offset[0]+=dx/picture.clientWidth;offset[1]+=dy/picture.clientHeight}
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
   if(e.key==='Enter'||e.key===' ')$('shutter').click()
 }
 new ResizeObserver(fit).observe($('viewarea'))
}
