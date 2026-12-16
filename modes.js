import {gears} from './promenade.js?v=8'
import {maximum,quantize,normAt,ratioAt,times,stops,zoomName} from './lens.js?v=7'
import {Coast,coastAssets} from './coast.js?v=8'
import {correctEdges} from './footage.js?v=7'
import {World,lensFocal,leader} from './world.js?v=7'
import {lineup} from './catalog.js?v=7'
const $=id=>document.getElementById(id),limit=(v,l,h)=>Math.min(h,Math.max(l,v)),pi=Math.PI
const comparison=$('compareDialog'),finder=$('finder')
const picture=$('picture'),photoCanvas=$('photo'),ctx=photoCanvas.getContext('2d',{alpha:false})
const labels=['相机类型','传感器','光圈','视频规格','显示屏','重量','适合场景']
function options(id,a,b){
 const block=$(id)
 block.querySelector('img').src='media/cam-'+a+'.webp?v=7'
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
 {title:'双摄云台',items:stops[1].map(times)},
 {title:'运动视角',items:['超广角','自然广角']},
 {title:'口袋云台',items:['云台跟随','俯仰锁定']},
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
 if(!renderer)renderer=bytes('lib/sky.wasm?v=7').then(b=>WebAssembly.instantiate(b)).then(r=>new World(r.instance.exports)).catch(err=>{renderer=null;throw err})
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
 const cycle=$('cycle'),rideLane=[...$('lanes').children],perspective=$('perspective'),pace=$('pace')
 let coast,coastLoad,tap,dirt=true
 function getCoast(){
   if(!coastLoad){
     const core=bytes('lib/coast.wasm?v=8').then(b=>WebAssembly.instantiate(b))
     coastLoad=Promise.all([core,...coastAssets.map(photo)]).then(([module,...images])=>
       new Coast(Object.fromEntries(coastAssets.map((n,i)=>[n,images[i]])),module.instance.exports)
     ).catch(err=>{coastLoad=null;throw err})
   }
   return coastLoad
 }
 const scenes=[...finder.querySelectorAll('.photos button')]
 const points=new Map(),films={}
 let scene,world,cam,gear,mode,shape,ratio,intro=0,ready=false,serial=0,request=0,shotLink,shotNo=0
 let yaw=0,pitch=0,heading=0,elevation=0,factor=1,fov=2,light=0,aspectW,aspectH,baseYaw,basePitch
 let lastView,time=0,stamp=0,moveUntil=0,tipTimer,gap=0,spin=false,tracked=false,doShot=false
 const flat=()=>scene==='ride'
 const pano=()=>cam===0&&!flat()
 const planet=()=>pano()&&mode===1,atlas=()=>pano()&&mode===2
 const phone=()=>innerHeight>innerWidth,turn=()=>cam===0||cam===1||cam===3
 const visible=()=>finder.open&&proof.hidden&&!document.hidden
 const active=()=>visible()&&ready
 const motion=()=>scene==='deep'&&visible()
 const dial=$('magnification'),rail=$('zoomRail')
 const gimbal=()=>cam===1||cam===3
 let zoom=1,rawZoom=1,edgePower=0,effect=false,standardShape=0,panoMode=0,composition=false
 const wants=()=>scene==='deep'?['gold','moon']:[]
 function video(name){
   const f=document.createElement('video')
   f.muted=f.defaultMuted=f.playsInline=f.loop=f.autoplay=true
   f.preload='auto';f.setAttribute('playsinline','');f.setAttribute('muted','')
   f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.disablePictureInPicture=true
   picture.prepend(f);f.src='media/'+name+'.mp4?v=7'
   return f
 }
 function syncVideo(){
   const names=visible()?wants():[]
   for(const name of names)if(!films[name])films[name]=video(name)
   for(const [name,f] of Object.entries(films)){
     if(!names.includes(name)){f.pause();continue}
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
   intro=0;spin=pano()&&v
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
 function updateDial(){
   rail.hidden=pano()
   $('correction').hidden=cam!==2||mode!==1
   pressed($('correction'),effect)
   $('correction').querySelector('span').textContent=effect?'返回取景':'预览校正'
   if(cam===2)$('sceneName').textContent=effect?'成片预览':'照片取景'
   if(!pano()){
     const label=zoomName(cam,factor)
     dial.max=maximum(cam);dial.step=cam===1?.025:.01;dial.value=factor
     dial.setAttribute('aria-valuetext',times(factor)+' · '+label)
     $('zoomReadout').textContent=times(factor)
     $('zoomSource').textContent=label
     $('nearer').disabled=factor>=maximum(cam)
     $('farther').disabled=factor<=1
   }
   Array.from(tools.children).forEach((b,i)=>pressed(b,b.dataset.zoom?Number(b.dataset.zoom)===factor:i===mode))
 }
 function setZoom(z){
   if(pano())return
   rawZoom=limit(z,1,maximum(cam))
   const next=quantize(cam,rawZoom)
   if(next!==factor){
     factor=next;gear.zoom=normAt(cam,factor)
     if(cam!==0)onAdjust('zoom',gear.zoom)
     moveUntil=performance.now()+320
   }
   tip.classList.remove('show')
   updateDial()
 }
 function buildModes(){
   const preset=cam===1||cam===0&&flat()
   const labels=preset?stops[cam].map(times):profiles[cam].items
   tools.classList.toggle('stops',preset)
   tools.setAttribute('aria-label',preset?'常用倍率':'镜头模式')
   tools.replaceChildren(...labels.map((label,i)=>{
     const b=document.createElement('button')
     b.textContent=label
     if(preset){
       const v=stops[cam][i]
       b.dataset.zoom=v;b.title=zoomName(cam,v)
       b.onclick=()=>{clickSound();setZoom(v)}
     }else b.onclick=()=>choose(i)
     return b
   }))
 }
 function controls(){
   const on360=pano()
   cycle.hidden=!flat()||!ready
   $('sceneName').textContent=cam===0&&flat()?'单镜头取景':profiles[cam].title
   bearing.hidden=!on360
   orbit.hidden=!(on360||(gimbal()&&scene==='deep'))
   if(on360)orbit.innerHTML=icon('redo')+(spin?'停止环游':'自动环游')
   pressed(orbit,on360?spin:tracked)
   scenes.forEach(b=>{
     b.hidden=b.dataset.id==='ride'&&gimbal()
     pressed(b,b.dataset.id===scene)
   })
   updateDial()
   aspect.disabled=atlas()
   aspect.textContent=atlas()?'2:1':ratios[shape]
   const label=cam===3?'旋转屏幕，切换横竖构图':atlas()?'全景展开固定为 2:1':'改变画幅'
   aspect.title=label;aspect.setAttribute('aria-label',label+'，当前 '+aspect.textContent)
   picture.setAttribute('aria-label',flat()?'点画面左、中、右换道，方向键左右换道、上下调速，滚轮或双指变焦，双击复位':atlas()?'拖动改变全景接缝位置':on360?'拖动环顾四周，双指或滚轮缩放，双击复位':'拖动取景，双指或滚轮缩放，双击复位')
 }
 function fit(){
   if(!finder.open)return
   const [a,b]=aspect.textContent.split(':').map(Number)
   ratio=a/b
   const compact=innerHeight<=535&&!phone()
   const w=box.clientWidth-(compact?Math.min(208,box.clientWidth*.32):0)
   aspectW=Math.max(1,Math.min(w,box.clientHeight*ratio));aspectH=aspectW/ratio
   picture.style.width=aspectW+'px';picture.style.height=aspectH+'px'
   const margin=(box.clientWidth-aspectW)/2
   const below=!pano()&&!compact&&margin<87&&box.clientHeight-aspectH>96
   const offset=!below&&!compact&&!pano()&&margin>=45&&margin<87?margin-83:0
   picture.style.left=offset+'px'
   cycle.classList.toggle('mini',aspectW<540||aspectH<334)
   cycle.classList.toggle('tight',aspectW<306)
   const dockRide=flat()&&below&&box.clientHeight-aspectH>126&&aspectW<540
   picture.classList.toggle('rideDock',dockRide)
   picture.style.top=below?(dockRide?'-57px':'-33px'):''
   rail.classList.toggle('below',below)
   rail.classList.toggle('inset',!below&&!compact&&margin<45)
   dial.setAttribute('aria-orientation',below?'horizontal':'vertical')
   rail.style.top=below?((box.clientHeight+aspectH)*.5+(dockRide?35:11))+'px':''
   rail.style.left=compact||below?'':(margin>=87?margin+aspectW+Math.min(22,margin-85):margin>=45?box.clientWidth-78:margin+aspectW-72)+'px'
   rail.style.setProperty('--space',Math.round(box.clientHeight)+'px')
   stamp=0
 }
 function outputSize(edge){
   return ratio>=1?[edge,Math.round(edge/ratio)]:[Math.round(edge*ratio),edge]
 }
 function baseFov(){
   if(planet())return 4*Math.atan(Math.max(ratio,1/ratio)/.648)
   if(cam===0)return 2.14
   if(cam===1)return 2*Math.atan(18/20)
   if(cam===2)return 2.58
   if(cam===3)return 1.415
   return 2.27
 }
 function lens(){return atlas()?2:cam===0||cam===4||cam===2?1:0}
 function targetFov(){
   const d=lens()===1?4:2
   return d*Math.atan(Math.tan(baseFov()/d)/(pano()?factor:zoom))
 }
 function center(){
   baseYaw=scene==='polar'?2.18:0
   basePitch=scene==='polar'?.11:0
   let ay=baseYaw,ap=basePitch
   if(gimbal()&&!flat()){
     ay+=(gear.pan-.5)*1.58;ap+=(gear.tilt-.5)*1.14
   }
   heading=yaw=ay
   elevation=pitch=atlas()?0:planet()?-pi/2:ap
   rawZoom=zoom=factor=cam===0?1:ratioAt(cam,gear.zoom)
   fov=targetFov()
   edgePower=0
   light=.28*(gear.filter||0)+(cam===4?[0,.07,.15][mode]:0)
 }
 function explain(){
   if(flat()){
     hint(aspectW<490?'点时速调速 · 遇慢车自动超车':'点左、中、右换道  ·  ↑ ↓ 调速  ·  自动超车')
     return
   }
   if(cam===2&&mode===1){hint('拍照取景不变 · 成片校正边缘');return}
   const text=[
     ['拖动环顾 360° · 双击复位','左右旋转星球 · 双指或滚轮缩放','左右拖动，选择全景中心'][mode],
     '拖动右侧刻度 · 1× 和 3× 为原生镜头',
     '超广角 · 保留边缘弧度',
     ['拖动云台 · 右上角切换横竖屏','俯仰锁定 · 左右平移'][mode],
     '切换光圈看明暗 · 右侧刻度调倍率'
   ][cam]
   hint(text)
 }
 function reset(){
   if(flat()&&coast){coast.lane=1;coast.plan();rideUpdate()}
   effect=false
   if(!pano())setZoom(1)
   spinMode(false);setTracking(false);center();updateDial()
   stamp=0;tip.classList.remove('show')
 }
 function choose(i){
   if(intro){intro=0;heading=yaw;elevation=pitch}
   if(mode===i){if(pano())reset();return}
   clickSound();mode=i;effect=false;moveUntil=performance.now()+420
   dirt=true
   if(cam===4){gear.iris=[0,.4,1][mode];onAdjust('iris',gear.iris)}
   if(pano()){
     panoMode=mode;shape=planet()?2:standardShape
     const oldYaw=yaw
     controls();fit();center();heading=yaw=oldYaw
   }else updateDial()
   explain()
 }
 function paint(k,w,h,v,t,high=false){
   if(flat())coast.render(k,w,h,v,high)
   else world.render(k,w,h,v,t,frames(),high)
   if(v.edge)correctEdges(k,w,h,v.edge,world)
 }
 function again(){
   if(!request&&active())request=requestAnimationFrame(tick)
 }
 function tick(now){
   request=0
   if(!active())return
   const dt=stamp?Math.min(.12,(now-stamp)*.001):flat()?0:.033
   const move=now<moveUntil||points.size>0||intro>0
   if(!move&&stamp){
     if(!flat()&&now-stamp<(scene==='polar'&&!world.fast?39:31)){again();return}
     if(flat()&&coast.paused&&!dirt&&zoom===factor&&yaw===heading&&pitch===elevation&&
        (cam!==4||light===[0,.07,.15][mode])&&(cam!==2||edgePower===(mode===1&&effect?.052:0))){
       stamp=now;again();return
     }
   }
   stamp=now;time+=dt
   if(intro){
     const progress=limit((time-.04)/1.85,0,1)
     yaw=heading-.77*(1-progress)**3
     pitch=elevation+.22*(1-progress)**3
     if(progress===1)intro=0
   }
   if(spin)heading+=dt*.118
   if(tracked&&!flat()){
     const [a,b]=leader(time);heading=a;elevation=cam===3&&mode===1?elevation:b+.09+.093*limit((zoom-1)/2,0,1)
   }
   const blend=1-Math.exp(-dt*(cam===3?7.5:cam===1?13:31))
   const ease=(a,b)=>Math.abs(a-b)<.00018?b:a+(b-a)*blend
   if(!intro){yaw=ease(yaw,heading);pitch=ease(pitch,elevation)}
   zoom=ease(zoom,factor)
   if(flat()){const bound=(1-1/zoom)*.5;heading=limit(heading,-bound,bound);elevation=limit(elevation,-bound,bound)}
   fov=pano()?ease(fov,targetFov()):targetFov()
   if(cam===4)light=ease(light,[0,.07,.15][mode])
   // Still-photo framing stays put. Apply Natural Wide to the output
   // and to the explicit result preview, never as a lens change.
   if(cam===2)edgePower=ease(edgePower,mode===1&&effect?.052:0)
   // Fixed pixel density throughout panning, tracking, zooming and idle.
   const ceiling=scene==='polar'&&!world.fast?1580:2240
   const edge=Math.round(Math.min(Math.max(aspectW,aspectH)*Math.min(2,Math.max(1.25,devicePixelRatio)),ceiling))
   const [w,h]=outputSize(Math.max(edge,4))
   const view={yaw,pitch,fov,lens:lens(),density:light,edge:edgePower}
   if(flat()){
     coast.step(dt);view.zoom=zoom;dirt=false
     rideStats()
   }
   try{paint(ctx,w,h,view,time);lastView=view}catch(err){fail(err);return}
   if(pano()){
     const deg=(yaw-baseYaw)*180/pi
     bearing.querySelector('b').textContent=String((Math.round(deg)%360+360)%360).padStart(3,'0')+'°'
     bearing.style.setProperty('--offset',(-2*deg%100)+'px')
   }
   if(doShot&&(!motion()||films.gold.readyState>=2||time>1.6)){doShot=false;shoot()}
   again()
 }
 function fail(err){
   ready=false;cycle.hidden=true;shutter.disabled=true;picture.classList.add('busy')
   $('loading').hidden=true;$('retry').hidden=false
   for(const f of Object.values(films))f.pause()
   console.warn('Scene unavailable',err)
 }
 async function loadScene(id){
   const ticket=++serial
   tap=null;dirt=true
   scene=id;ready=false;time=stamp=moveUntil=0;lastView=null;points.clear()
   intro=0;spin=false;effect=false;setTracking(false)
   if(cam===0)mode=flat()?0:panoMode
   shape=planet()?2:standardShape
   if(!composition&&cam!==3){
     if(scene==='ride')shape=phone()?2:0
   }
   shutter.disabled=true;picture.classList.add('busy')
   $('loading').hidden=false;$('retry').hidden=true
   buildModes();controls();fit();center();updateDial()
   syncVideo()
   try{
     if(flat()){
       const [engine,road]=await Promise.all([cam===2?getWorld():null,getCoast()])
       if(ticket!==serial||!finder.open)return
       if(engine)world=engine
       coast=road;coast.paused=false;rideUpdate()
     }else{
       const names=scene==='deep'?['sea','nettle','blue']:['ridge','aurora','rim']
       const [engine,...assets]=await Promise.all([getWorld(),...names.map(name=>name==='rim'?bytes('media/rim.bin'):photo(name))])
       if(ticket!==serial||!finder.open)return
       world=engine;world.set(id,Object.fromEntries(names.map((n,i)=>[n,assets[i]])))
     }
     $('loading').hidden=true;picture.classList.remove('busy')
     ready=true;shutter.disabled=false;cycle.hidden=!flat()
     if(pano()&&mode===0&&!doShot&&!matchMedia('(prefers-reduced-motion: reduce)').matches)intro=1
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
   if(on)$('retake').focus({preventScroll:true})
   else if(finder.open)shutter.focus({preventScroll:true})
   stamp=0;dirt=true;syncVideo();again()
 }
 function shoot(){
   if(!active()||shutter.disabled||!lastView)return
   if(intro)manual()
   const take=++shotNo,device=cam,flat=atlas(),view={...lastView},t=time
   if(cam===2)view.edge=mode===1?.052:0
   const [w,h]=outputSize(flat?4096:2560)
   const name='FOCAL-'+['X6','Luna','Ace','Pocket','Action'][cam]+'-'+scene+(flat?'-360':planet()?'-planet':'')+'-'+Date.now()+'.jpg'
   shutter.disabled=true;clickSound(true);tip.classList.remove('show')
   picture.querySelector('.flash').animate?.([{opacity:.86},{opacity:0}],{duration:225,easing:'ease-out'})
   const still=document.createElement('canvas')
   let output=still
   try{paint(still.getContext('2d',{alpha:false}),w,h,view,t,true)}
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
   panoMode=initial==='planet'?1:initial==='panorama'?2:0
   mode=cam===4?(gear.iris<.2?0:gear.iris<.7?1:2):0
   composition=false
   standardShape=cam===3?(gear.screen>=.5?3:0):cam===4?2:phone()?3:0
   finder.showModal()
   const start=initial||['deep','deep','ride','deep','ride'][cam]
   loadScene(start==='ride'&&!gimbal()?'ride':start==='planet'||start==='polar'?'polar':'deep')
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
 function rideStats(){
   const km=(coast.d/1000).toFixed(2)+' km'
   if($('km').textContent!==km)$('km').textContent=km
   const place=coast.overtaking?'自动超车':coast.location
   if($('where').textContent!==place){
     $('where').textContent=place
     $('where').style.color=coast.overtaking?'var(--accent)':''
   }
   if(cycle.dataset.travel!==String(coast.steering)){
     cycle.dataset.travel=String(coast.steering)
     rideLane.forEach((btn,i)=>pressed(btn,i===coast.steering))
   }
   const reading=String(Math.round(coast.speed))
   if(pace.firstChild.textContent!==reading)pace.firstChild.textContent=reading
 }
 function rideUpdate(){
   dirt=true
   perspective.lastChild.textContent=coast.follow?'第一视角':'跟车视角'
   const stop=$('pauseRide')
   stop.title=coast.paused?'继续骑行':'暂停骑行'
   stop.setAttribute('aria-label',stop.title)
   stop.querySelector('path').setAttribute('d',coast.paused?'M6 4l13 8-13 8Z':'M8 5v14m8-14v14')
   tip.classList.remove('show');rideStats();again()
 }
 function changeLane(n){
   if(!active()||!flat())return
   coast.lane=limit(n,0,2);coast.plan()
   coast.paused=false
   rideUpdate()
 }
 function changePace(n){
   if(!active()||!flat())return
   coast.pace=limit(n,0,gears.length-1);coast.paused=false
   rideUpdate()
 }
 for(const name of ['pointerdown','dblclick','pointerup'])cycle.addEventListener(name,e=>e.stopPropagation())
 rideLane.forEach((b,i)=>b.onclick=()=>changeLane(i))
 perspective.onclick=()=>{coast.follow=!coast.follow;rideUpdate()}
 pace.onclick=()=>changePace((coast.pace+1)%gears.length)
 $('pauseRide').onclick=()=>{coast.paused=!coast.paused;stamp=0;rideUpdate()}
 $('retry').onclick=()=>loadScene(scene)
 $('gridSwitch').onclick=()=>pressed($('gridSwitch'),!picture.classList.toggle('plain'))
 $('resetView').onclick=reset
 orbit.onclick=()=>{
   clickSound()
   if(cam===0){if(intro){heading=yaw;elevation=pitch}spinMode(!spin)}
   else {
     setTracking(!tracked)
   }
   tip.classList.remove('show')
 }
 aspect.onclick=()=>{
   if(atlas())return
   if(cam===3){
     shape=shape===3?0:3;gear.screen=+(shape===3);onAdjust('screen',gear.screen)
   }else shape=(shape+1)%ratios.length
   if(!planet()){standardShape=shape;composition=true}
   controls();fit();tip.classList.remove('show')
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
   if(flat()){
     manual()
     const edge=(1-1/zoom)*.5
     heading=limit(heading-dx/aspectW/zoom,-edge,edge)
     elevation=limit(elevation+dy/aspectH/zoom,-edge,edge)
     return
   }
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
   if(!pano())setZoom(rawZoom*v)
   else factor=limit(factor*v,planet()?.71:.83,planet()?1.65:2.45)
 }
 $('correction').onclick=()=>{
   if(cam!==2||mode!==1)return
   effect=!effect;updateDial();clickSound()
   moveUntil=performance.now()+300
   hint(effect?'成片预览 · 轻微校正边缘':'已返回照片取景')
 }
 dial.oninput=()=>setZoom(+dial.value)
 $('zoomReadout').onclick=()=>setZoom(1)
 rail.addEventListener('wheel',e=>{if(!active())return;e.preventDefault();magnify(Math.exp(-.0018*e.deltaY))},{passive:false})
 for(const [id,sign] of [['nearer',1],['farther',-1]]){
   const key=$(id)
   let timer=0
   function step(){setZoom(factor+sign*(cam===1?.1:.05))}
   const stop=()=>{clearTimeout(timer);timer=0}
   const repeat=()=>{step();if(!key.disabled&&finder.open)timer=setTimeout(repeat,65)}
   key.onpointerdown=e=>{
     if(e.button!==0)return
     key.setPointerCapture(e.pointerId);step()
     if(!key.disabled)timer=setTimeout(repeat,330)
   }
   key.onpointerup=key.onlostpointercapture=key.onpointercancel=stop
   key.onclick=e=>{if(!e.detail)step()}
   finder.addEventListener('close',stop)
 }
 function distance(){
   const [a,b]=points.values()
   return Math.hypot(a[0]-b[0],a[1]-b[1])
 }
 picture.addEventListener('pointerdown',e=>{
   if(!active()||e.button!==0||points.size>=2)return
   if(intro)manual()
   picture.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY])
   if(flat())tap=points.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
   if(points.size===2)gap=distance()
 })
 picture.addEventListener('pointermove',e=>{
   const p=points.get(e.pointerId);if(!p)return
   if(tap){
     if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7)return
     tap=null
   }
   points.set(e.pointerId,[e.clientX,e.clientY])
   if(points.size===1)pan(e.clientX-p[0],e.clientY-p[1])
   else{const d=distance();if(gap>2)magnify(d/gap);gap=d}
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])picture.addEventListener(event,e=>{
   points.delete(e.pointerId)
   if(tap?.id!==e.pointerId)return
   if(event==='pointerup'&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7){
     const rect=picture.getBoundingClientRect()
     changeLane(Math.floor((e.clientX-rect.left)*3/rect.width))
   }
   tap=null
 })
 picture.addEventListener('wheel',e=>{
   e.preventDefault()
   if(!active())return
   if(atlas())pan(e.deltaX||e.deltaY,0)
   else magnify(Math.exp(-e.deltaY*(e.ctrlKey?.011:.0016)))
 },{passive:false})
 picture.ondblclick=reset
 finder.addEventListener('pointerdown',syncVideo,{passive:true})
 finder.addEventListener('keydown',e=>{
   if(!active()||e.altKey||e.metaKey||e.ctrlKey||e.target===dial&&/^(Arrow|Home|End|Page)/.test(e.key))return
   syncVideo()
   if(flat()){
     const step={ArrowLeft:-1,ArrowRight:1,a:-1,d:1,A:-1,D:1}[e.key]
     if(step){e.preventDefault();if(!e.repeat)changeLane(coast.lane+step);return}
     if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();changePace(coast.pace+(e.key==='ArrowUp'?1:-1));return}
   }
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
