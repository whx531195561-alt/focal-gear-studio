import {World,lensFocal,leader} from './world.js?v=4'
import {lineup} from './catalog.js?v=4'
const $=id=>document.getElementById(id),limit=(v,l,h)=>Math.min(h,Math.max(l,v)),pi=Math.PI
const comparison=$('compareDialog'),finder=$('finder')
const picture=$('picture'),photoCanvas=$('photo'),ctx=photoCanvas.getContext('2d',{alpha:false})
const labels=['相机类型','传感器','光圈','视频规格','显示屏','重量','适合场景']
function options(id,a,b){
 const block=$(id)
 block.querySelector('img').src='media/cam-'+a+'.webp?v=4'
 block.querySelector('select').value=String(a)
 for(const item of block.querySelectorAll('option'))item.disabled=Number(item.value)===b
}
function compareNow(i,j){
 const a=lineup[i],b=lineup[j]
 options('cameraA',i,j);options('cameraB',j,i)
 $('comparison').innerHTML=labels.map((k,q)=>'<div class="compareLine"><span>'+k+'</span><span>'+a.compare[q]+'</span><span>'+b.compare[q]+'</span></div>').join('')+
 '<div class="compareLine"><span>数据来源</span>'+[a,b].map(p=>'<a target="_blank" rel="noopener noreferrer" href="'+p.link+'">'+p.maker+'官方参数</a>').join('')+'</div>'
}
const ratios=['16:9','4:3','1:1','9:16']
const profiles=[
 {title:'360° 全景',items:['360° 环顾','小行星','全景展开']},
 {title:'双摄云台',items:['广角 20 mm','长焦 60 mm']},
 {title:'运动视角',items:['超广角','线性','窄角']},
 {title:'口袋云台',items:['云台跟随','俯仰锁定','2× 特写']},
 {title:'可变光圈',items:['F2.0','F2.8','F4.0']}
]
const tau=2*pi,pressed=(node,on)=>node.setAttribute('aria-pressed',String(!!on))
const bytes=async path=>{
 const r=await fetch(path)
 if(!r.ok)throw Error(path)
 return r.arrayBuffer()
}
let renderer
function getWorld(){
 if(!renderer)renderer=bytes('lib/sky.wasm').then(b=>WebAssembly.instantiate(b)).then(r=>new World(r.instance.exports)).catch(err=>{renderer=null;throw err})
 return renderer
}
// Store the projection with an unfolded JPEG so compatible viewers can pan it.
function sphereJpeg(blob,w,h){
 const attrs={ProjectionType:'equirectangular',UsePanoramaViewer:'True',FullPanoWidthPixels:w,FullPanoHeightPixels:h,CroppedAreaImageWidthPixels:w,CroppedAreaImageHeightPixels:h,CroppedAreaLeftPixels:0,CroppedAreaTopPixels:0}
 const header=new TextEncoder().encode('http://ns.adobe.com/xap/1.0/\0<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:GPano="http://ns.google.com/photos/1.0/panorama/" '+Object.entries(attrs).map(([k,v])=>'GPano:'+k+'="'+v+'"').join(' ')+'/></rdf:RDF></x:xmpmeta>')
 const n=header.length+2
 return new Blob([blob.slice(0,2),new Uint8Array([255,225,n>>8,n&255]),header,blob.slice(2)],{type:'image/jpeg'})
}
export function setupModes({getIndex,getGear,photo,clickSound,icon,onClose,onPhoto,onAdjust}){
 const box=$('viewarea'),shutter=$('shutter'),aspect=$('aspect'),bearing=$('bearing'),tools=$('zoomLevels')
 const proof=$('proof'),orbit=$('orbit'),tip=$('finderTip')
 const scenes=[...finder.querySelectorAll('.photos button')]
 const points=new Map(),films={}
 let scene,world,cam,gear,mode,shape,ratio,intro=0,ready=false,serial=0,request=0,shotLink,shotNo=0
 let yaw=0,pitch=0,heading=0,elevation=0,factor=1,fov=2,light=0,aspectW,aspectH,baseYaw,basePitch
 let lastView,time=0,stamp=0,moveUntil=0,tipTimer,gap=0,spin=false,tracked=false,doShot=false
 const planet=()=>cam===0&&mode===1,atlas=()=>cam===0&&mode===2
 const phone=()=>innerHeight>innerWidth,turn=()=>cam===0||cam===1||cam===3
 const visible=()=>finder.open&&proof.hidden&&!document.hidden
 const active=()=>visible()&&ready
 const motion=()=>scene==='deep'&&visible()
 function video(name){
   const f=document.createElement('video')
   f.muted=f.defaultMuted=f.playsInline=f.loop=f.autoplay=true
   f.preload='auto';f.setAttribute('playsinline','');f.setAttribute('muted','')
   f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.disablePictureInPicture=true
   picture.prepend(f);f.src='media/'+name+'.mp4'
   return f
 }
 function syncVideo(){
   if(motion()&&!films.gold)for(const name of ['gold','moon'])films[name]=video(name)
   for(const f of Object.values(films)){
     if(!motion()){f.pause();continue}
     if(f.paused)f.play().catch(()=>{})
   }
 }
 function frames(){
   const images={}
   for(const [id,f] of Object.entries(films))if(f.readyState>=2&&f.videoWidth)images[id]=f
   return images
 }
 function hint(str){
   clearTimeout(tipTimer);tip.textContent=str;tip.classList.add('show')
   tipTimer=setTimeout(()=>tip.classList.remove('show'),3300)
 }
 function spinMode(v){
   intro=0;spin=cam===0&&v
   pressed(orbit,spin)
   orbit.lastChild.textContent=spin?'停止环游':'自动环游'
 }
 function setTracking(v){
   tracked=!!v
   if(cam===1||cam===3){
     orbit.innerHTML=icon('focus')+(v?'跟拍中':'跟拍主体')
     pressed(orbit,tracked)
   }
 }
 function controls(){
   const on360=cam===0
   bearing.hidden=!on360
   orbit.hidden=!(on360||((cam===1||cam===3)&&scene==='deep'))
   if(on360)orbit.innerHTML=icon('redo')+(spin?'停止环游':'自动环游')
   pressed(orbit,on360?spin:tracked)
   Array.from(tools.children).forEach((b,i)=>pressed(b,i===mode))
   scenes.forEach(b=>pressed(b,b.dataset.id===scene))
   aspect.disabled=atlas()
   aspect.textContent=atlas()?'2:1':ratios[shape]
   const label=cam===3?'旋转屏幕，切换横竖构图':atlas()?'全景展开固定为 2:1':'改变画幅'
   aspect.title=label;aspect.setAttribute('aria-label',label+'，当前 '+aspect.textContent)
   picture.setAttribute('aria-label',atlas()?'拖动改变全景接缝位置':on360?'拖动环顾四周，双指或滚轮缩放，双击复位':'拖动取景，双指或滚轮缩放，双击复位')
 }
 function fit(){
   if(!finder.open)return
   const [a,b]=aspect.textContent.split(':').map(Number)
   ratio=a/b
   const compact=innerHeight<=535&&!phone()
   const w=box.clientWidth-(compact?Math.min(182,box.clientWidth*.28):0)
   aspectW=Math.max(1,Math.min(w,box.clientHeight*ratio));aspectH=aspectW/ratio
   picture.style.width=aspectW+'px';picture.style.height=aspectH+'px'
   stamp=0
 }
 function outputSize(edge){
   return ratio>=1?[edge,Math.round(edge/ratio)]:[Math.round(edge*ratio),edge]
 }
 function baseFov(){
   if(planet())return 4*Math.atan(Math.max(ratio,1/ratio)/.648)
   if(cam===0)return 2.14
   if(cam===1)return 2*Math.atan(18/(mode===1?60:20))
   if(cam===2)return [2.58,1.61,1.11][mode]
   if(cam===3)return mode===2?.807:1.415
   return 2.27
 }
 function lens(){return atlas()?2:cam===0||cam===4||cam===2&&mode===0?1:0}
 function targetFov(){
   const d=lens()===1?4:2
   return d*Math.atan(Math.tan(baseFov()/d)/factor)
 }
 function center(){
   baseYaw=scene==='deep'?0:2.18
   basePitch=scene==='deep'?0:.11
   let ay=baseYaw,ap=basePitch
   if(cam===1||cam===3){
     ay+=(gear.pan-.5)*1.58;ap+=(gear.tilt-.5)*1.14
     if(scene==='deep'&&(cam===1&&mode===1||cam===3&&mode===2))ap+=.17
   }
   heading=yaw=ay
   elevation=pitch=atlas()?0:planet()?-pi/2:ap
   factor=1;fov=targetFov()
   light=.28*(gear.filter||0)+(cam===4?[0,.13,.29][mode]:0)
 }
 function explain(){
   const text=[
     ['拖动环顾 360° · 双击复位','左右旋转星球 · 双指或滚轮缩放','左右拖动，选择全景中心'][mode],
     mode?'60 mm · 远处细节拉到眼前':'20 mm · 拖动调整双摄云台',
     ['超广角 · 保留边缘弧度','线性 · 拉直画面边缘','窄角 · 集中画面中心'][mode],
     ['拖动云台 · 右上角切换横竖屏','俯仰锁定 · 左右平移','2× 特写 · 拖动调整构图'][mode],
     '切换光圈查看明暗 · 右上角调整画幅'
   ][cam]
   hint(text)
 }
 function reset(){
   spinMode(false);setTracking(false);center();stamp=0;tip.classList.remove('show')
 }
 function choose(i){
   if(intro){intro=0;heading=yaw;elevation=pitch}
   if(mode===i){if(cam===0)reset();return}
   clickSound();mode=i
   const oldYaw=yaw
   if(cam===1){gear.zoom=i;onAdjust('zoom',i)}
   if(cam===3){gear.zoom=+(mode===2);onAdjust('zoom',gear.zoom)}
   if(cam===4){gear.iris=[0,.4,1][mode];onAdjust('iris',gear.iris)}
   if(cam===0)shape=planet()?2:standardShape
   controls();fit()
   if(cam===0){
     center();heading=yaw=oldYaw
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)photoCanvas.animate?.([{opacity:.42},{opacity:1}],{duration:290})
   }else{
     factor=1
     if((cam===1||cam===3)&&scene==='deep'&&!tracked&&Math.abs(yaw-baseYaw)<.29){
       elevation=(cam===1&&i===1||cam===3&&i===2)?.17:0
     }
   }
   explain()
 }
 let standardShape=0
 function again(){
   if(!request&&active())request=requestAnimationFrame(tick)
 }
 function tick(now){
   request=0
   if(!active())return
   const dt=stamp?Math.min(.12,(now-stamp)*.001):.033
   const move=now<moveUntil||points.size>0||intro>0
   if(!move&&stamp&&now-stamp<(scene==='polar'&&!world.fast?39:31)){again();return}
   stamp=now;time+=dt
   if(intro){
     const progress=limit((time-.04)/1.85,0,1)
     yaw=heading-.77*(1-progress)**3
     pitch=elevation+.22*(1-progress)**3
     if(progress===1)intro=0
   }
   if(spin)heading+=dt*.118
   if(tracked){
     const [a,b]=leader(time);heading=a;elevation=cam===3&&mode===1?elevation:b+(cam===1&&mode===1||cam===3&&mode===2?.186:.089)
   }
   const blend=1-Math.exp(-dt*(cam===3?7.5:cam===1?13:31))
   const ease=(a,b)=>Math.abs(a-b)<.00018?b:a+(b-a)*blend
   if(!intro){yaw=ease(yaw,heading);pitch=ease(pitch,elevation)}
   fov=ease(fov,targetFov())
   if(cam===4)light=ease(light,[0,.13,.29][mode])
   const changing=move||(!tracked&&!spin&&(heading!==yaw||pitch!==elevation||fov!==targetFov()))
   const accelerated=world.fast
   const ceiling=scene==='deep'?(changing&&!accelerated?1240:2240):(accelerated?2240:changing?880:1580)
   const edge=Math.round(Math.min(Math.max(aspectW,aspectH)*Math.min(2,Math.max(1,devicePixelRatio)),ceiling))
   const [w,h]=outputSize(Math.max(edge,2))
   lastView={yaw,pitch,fov,lens:lens(),density:light}
   try{world.render(ctx,w,h,lastView,time,frames())}catch(err){fail(err);return}
   if(cam===0){
     const deg=(yaw-baseYaw)*180/pi
     bearing.querySelector('b').textContent=String((Math.round(deg)%360+360)%360).padStart(3,'0')+'°'
     bearing.style.setProperty('--offset',(-2*deg%100)+'px')
   }
   if(doShot&&(!motion()||films.gold.readyState>=2||time>1.6)){doShot=false;shoot()}
   again()
 }
 function fail(err){
   ready=false;shutter.disabled=true;picture.classList.add('busy')
   $('loading').hidden=true;$('retry').hidden=false
   for(const f of Object.values(films))f.pause()
   console.warn('Scene unavailable',err)
 }
 async function loadScene(id){
   const ticket=++serial
   scene=id;ready=false;time=stamp=moveUntil=0;lastView=null;points.clear()
   shutter.disabled=true;picture.classList.add('busy')
   $('loading').hidden=false;$('retry').hidden=true
   controls();fit();reset();controls();syncVideo()
   try{
     const names=scene==='deep'?['sea','nettle','blue']:['ridge','aurora','rim']
     const [engine,...assets]=await Promise.all([getWorld(),...names.map(name=>name==='rim'?bytes('media/rim.bin'):photo(name))])
     if(ticket!==serial||!finder.open)return
     world=engine;world.set(id,Object.fromEntries(names.map((n,i)=>[n,assets[i]])))
     $('loading').hidden=true;picture.classList.remove('busy')
     ready=true;shutter.disabled=false
     if(cam===0&&mode===0&&!doShot&&!matchMedia('(prefers-reduced-motion: reduce)').matches)intro=1
     explain();again()
   }catch(err){if(ticket===serial)fail(err)}
 }
 function freePhoto(){
   if(shotLink){URL.revokeObjectURL(shotLink);shotLink=null}
   $('review').hidden=$('download').hidden=true
   for(const id of ['download','saveProof'])$(id).removeAttribute('href')
   for(const el of finder.querySelectorAll('#review img,#proof img'))el.removeAttribute('src')
 }
 function showPhoto(on){
   proof.hidden=!on
   for(const el of finder.children)if(el!==proof)el.inert=on
   if(on)$('retake').focus()
   else if(finder.open)shutter.focus({preventScroll:true})
   syncVideo();again()
 }
 function shoot(){
   if(!active()||shutter.disabled||!lastView)return
   if(intro)manual()
   const take=++shotNo,device=cam,flat=atlas(),view={...lastView},t=time
   const [w,h]=outputSize(flat?4096:2560)
   const name='FOCAL-'+['X6','Luna','Ace','Pocket','Action'][cam]+'-'+scene+(flat?'-360':planet()?'-planet':'')+'-'+Date.now()+'.jpg'
   shutter.disabled=true;clickSound(true);tip.classList.remove('show')
   picture.querySelector('.flash').animate?.([{opacity:.86},{opacity:0}],{duration:225,easing:'ease-out'})
   const still=document.createElement('canvas')
   let output=still
   try{world.render(still.getContext('2d',{alpha:false}),w,h,view,t,frames(),true)}
   catch{output=photoCanvas}
   onPhoto(device,output)
   const width=output.width,height=output.height
   output.toBlob(blob=>{
     if(output===still){still.width=still.height=1}
     if(take!==shotNo||!finder.open)return
     shutter.disabled=!ready
     if(!blob){hint('未能保存，请再拍一次');return}
     if(flat)blob=sphereJpeg(blob,width,height)
     freePhoto();shotLink=URL.createObjectURL(blob)
     for(const id of ['download','saveProof']){
       const a=$(id);a.download=name;a.href=shotLink;a.hidden=false
     }
     for(const el of finder.querySelectorAll('#review img,#proof img'))el.src=shotLink
     $('review').hidden=false
     hint(innerWidth<=460?'点右下角照片，可查看和保存':(flat?'全景照片':'已拍摄')+'  ·  '+width+' × '+height)
   },'image/jpeg',.96)
 }
 function openFinder(capture=false,initial){
   if(finder.open)return
   clickSound();cam=getIndex();gear={...getGear()};doShot=capture===true
   const p=lineup[cam]
   $('finderName').textContent=p.brand+' '+p.name
   $('sceneName').textContent=profiles[cam].title
   mode=[initial==='planet'?1:initial==='panorama'?2:0,gear.zoom>.5?1:0,0,gear.zoom>.5?2:0,gear.iris<.2?0:gear.iris<.7?1:2][cam]
   standardShape=cam===3?(gear.screen>=.5?3:0):cam===4?2:phone()?3:0
   shape=planet()?2:standardShape
   tools.replaceChildren(...profiles[cam].items.map((label,i)=>{
     const b=document.createElement('button')
     b.textContent=label;b.onclick=()=>choose(i);return b
   }))
   finder.showModal()
   loadScene(initial==='polar'||initial==='planet'||(!initial&&cam===4)?'polar':'deep')
 }
 function halt(){
   serial++;shotNo++;ready=false;doShot=false
   cancelAnimationFrame(request);request=0;points.clear();clearTimeout(tipTimer)
   showPhoto(false);freePhoto();onClose()
 }
 for(const dlg of [comparison,finder]){
   dlg.querySelector('.dismiss').onclick=()=>dlg.close()
   dlg.onclose=dlg===finder?halt:onClose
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
 $('try').onclick=$('tryHere').onclick=()=>openFinder()
 scenes.forEach(b=>b.onclick=()=>{
   if(scene===b.dataset.id&&ready)return
   clickSound();doShot=false;loadScene(b.dataset.id)
 })
 $('retry').onclick=()=>loadScene(scene)
 $('gridSwitch').onclick=()=>pressed($('gridSwitch'),!picture.classList.toggle('plain'))
 $('resetView').onclick=reset
 orbit.onclick=()=>{
   clickSound()
   if(cam===0){if(intro){heading=yaw;elevation=pitch}spinMode(!spin)}
   else setTracking(!tracked)
   tip.classList.remove('show')
 }
 aspect.onclick=()=>{
   if(atlas())return
   if(cam===3){
     shape=shape===3?0:3;gear.screen=+(shape===3);onAdjust('screen',gear.screen)
   }else shape=(shape+1)%ratios.length
   if(!planet())standardShape=shape
   controls();fit();factor=1;tip.classList.remove('show')
 }
 $('review').onclick=()=>showPhoto(true)
 $('retake').onclick=()=>showPhoto(false)
 finder.addEventListener('cancel',e=>{if(!proof.hidden){e.preventDefault();showPhoto(false)}})
 shutter.onclick=shoot
 function manual(){
   moveUntil=performance.now()+95
   if(intro){heading=yaw;elevation=pitch;intro=0}
   if(spin)spinMode(false)
   if(tracked)setTracking(false)
   tip.classList.remove('show')
 }
 function pan(dx,dy){
   manual()
   const s=lensFocal(aspectW,aspectH,{lens:lens(),fov})
   heading-=planet()?dx*4/aspectW:dx/s
   if(cam!==0)heading=limit(heading,baseYaw-(turn()?1.68:.81),baseYaw+(turn()?1.68:.81))
   if(!atlas()&&!(cam===3&&mode===1)){
      elevation=limit(elevation+dy/s,cam===0?-pi/2:-.84,planet()?-.65:cam===0?pi/2:.94)
   }
 }
 function magnify(v){
   if(atlas())return
   if(intro)manual()
   moveUntil=performance.now()+100
   tip.classList.remove('show')
   factor=limit(factor*v,planet()?.71:cam===0?.83:1,planet()?1.65:cam===0?2.45:cam===1&&mode===1?1.23:1.72)
 }
 function distance(){
   const [a,b]=points.values()
   return Math.hypot(a[0]-b[0],a[1]-b[1])
 }
 picture.addEventListener('pointerdown',e=>{
   if(!active()||e.button!==0||points.size>=2)return
   if(intro)manual()
   picture.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY])
   if(points.size===2)gap=distance()
 })
 picture.addEventListener('pointermove',e=>{
   const p=points.get(e.pointerId);if(!p)return
   points.set(e.pointerId,[e.clientX,e.clientY])
   if(points.size===1)pan(e.clientX-p[0],e.clientY-p[1])
   else{const d=distance();if(gap>2)magnify(d/gap);gap=d}
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])picture.addEventListener(event,e=>{points.delete(e.pointerId)})
 picture.addEventListener('wheel',e=>{
   e.preventDefault()
   if(!active())return
   if(atlas())pan(e.deltaX||e.deltaY,0)
   else magnify(Math.exp(-e.deltaY*(e.ctrlKey?.011:.0016)))
 },{passive:false})
 picture.ondblclick=reset
 finder.addEventListener('pointerdown',syncVideo,{passive:true})
 finder.addEventListener('keydown',e=>{
   if(!active()||e.altKey||e.metaKey||e.ctrlKey)return
   syncVideo()
   const keys={ArrowLeft:[33,0],ArrowRight:[-33,0],ArrowUp:[0,28],ArrowDown:[0,-28]}
   if(keys[e.key])pan(...keys[e.key])
   else if(e.key==='+'||e.key==='=')magnify(1.11)
   else if(e.key==='-')magnify(.9)
   else if(e.key==='0')reset()
   else if(e.code==='Space'&&!e.target.matches('button:focus-visible,a:focus-visible')){if(!e.repeat)shoot()}
   else return
   e.preventDefault()
 })
 document.addEventListener('visibilitychange',()=>{if(finder.open){stamp=0;syncVideo();again()}})
 window.addEventListener('resize',fit)
 if(window.ResizeObserver)new ResizeObserver(fit).observe(box)
 return openFinder
}
