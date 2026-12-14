import {kits,opened,makeDefault,readout,actionName,nextValue,pieceFor,setPart,benchView} from './kit.js?v=4'
import {updateGear} from './gear.js?v=4'
import {lineup} from './catalog.js?v=4'
import {pose,makeModel} from './cameras.js?v=4'
import {Studio,rotation,project} from './engine.js?v=4'
import {setupModes} from './modes.js?v=4'

const $=id=>document.getElementById(id)
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const clamp=(x,a,b)=>Math.min(b,Math.max(x,a))
const viewer=$('viewer'),gallery=$('gallery'),rig=$('rig'),poster=$('poster'),canvas=$('product'),pins=$('pins')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const small=matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)')
const ctx=canvas.getContext('2d',{alpha:true})
const studio=Studio.create().catch(()=>null)
let current=0,feature=-1,indexToken=0,model=null,renderer=null,spinning=false,active=false,usingPoster=true,needsRestore=false
let yaw=-29,pitch=7,roll=-15,mag=1,center=[0,0,0],target,request,last=0,stillTimer,velocity=0,span=0
let tapping=false,hitStart=null,frameSize=518,turn=null,panelStart=null
let pointers=new Map(),pinch=0,moved=0,prevAt=0
let sound=null,soundOn=false,noiseNode,noiseGain,infoTimer
const pictures=new Map()
const models=new Map()

const setPressed=(el,b)=>el.setAttribute('aria-pressed',String(b))
function message(s){$('message').innerText=s;$('message').classList.add('show');clearTimeout(infoTimer);infoTimer=setTimeout(()=>$('message').classList.remove('show'),2000)}
function photo(name){
 if(!pictures.has(name))pictures.set(name,(async()=>{const image=new Image();image.src='media/'+name+'.webp';try{await image.decode();return image}catch(error){pictures.delete(name);throw error}})())
 return pictures.get(name)
}
const lastShots=new Map()
function previewShot(i,frame){
 const size=760/Math.max(frame.width,frame.height)
 const copy=document.createElement('canvas')
 copy.width=Math.round(frame.width*size);copy.height=Math.round(frame.height*size)
 copy.getContext('2d').drawImage(frame,0,0,copy.width,copy.height)
 lastShots.set(i,copy)
 if(i===current){settings.power=0;dirty=true}
}
function clearPreview(){
 if(!lastShots.delete(current))return
 dirty=true
}
const configurations=lineup.map((_,i)=>makeDefault(i))
const remembers=lineup.map(()=>null)
let working=false,selected=null,settings=configurations[0],motion={...settings},dirty=true,allView=false
const hasChange=()=>settings.power||kits[current].some(p=>Math.abs(settings[p.id]-p.home)>.001)
const onBench=(focus=selected?.id)=>benchView(current,focus,settings,small.matches)
function orient(id){
 const aim=onBench(id)
 aim.yaw+=360*Math.round((yaw-aim.yaw)/360)
 tween(aim)
}
function restView(){
 if(working)return onBench(allView?'all':selected.id)
 if(feature>=0)return centerView(feature)
 return hasChange()?onBench('all'):centerView(-1)
}
function updateTravel(dt){
 let more=false
 if(!dirty)return false
 for(const key of Object.keys(settings)){
   const change=settings[key]-motion[key]
   if(key==='screen'&&current===3&&turn&&!reduced.matches){
     const t=clamp((performance.now()-turn.start)/turn.duration,0,1)
     motion.screen=turn.from+(turn.to-turn.from)*t*t*(3-2*t)
     if(t<1)more=true
     else turn=null
     continue
   }
   if(reduced.matches||Math.abs(change)<.0015)motion[key]=settings[key]
   else {
     const delta=dt*1.97
     motion[key]+=Math.sign(change)*Math.min(Math.abs(change),delta,Math.abs(change)*(1-Math.exp(-dt*11.6)))
     more=true
   }
 }
 if(model){
   const capture=lastShots.get(current)
   if(model.lastPhoto!==capture){model.lastPhoto=capture;model.screenSignature=null}
   updateGear(model,motion)
 }
 dirty=more||!model
 return more
}
function refreshPanel(){
 gallery.classList.toggle('changed',!!hasChange())
 if(!working)return
 const p=selected,value=settings[p.id]
 Array.from($('parts').children).forEach((b,j)=>{
   const item=kits[current][j],v=settings[item.id]
   b.classList.toggle('modified',Math.abs(v-item.home)>.001)
   setPressed(b,item===p)
   b.querySelector('small').textContent=readout(item,v)
   b.title=actionName(item,v)+' · '+item.name
 })
 $('partName').textContent=p.name
 $('measure').textContent=readout(p,value)
 $('travel').value=Math.round(value*100)
 $('travel').setAttribute('aria-valuetext',readout(p,value))
 $('travel').style.setProperty('--pct',value*100+'%')
 $('operate').textContent=actionName(p,value)
 const wide=Object.entries(opened(current)).every(([k,v])=>Math.abs(v-settings[k])<.001)
 $('unfold').querySelector('span').textContent=wide?'一键收回':'一键展开'
 setPressed($('unfold'),wide)
}
function movePanel(v,snap){
 if(current!==3)return
 if(snap||reduced.matches||Math.abs(v-motion.screen)<.0005){turn=null;motion.screen=v;return}
 turn={from:motion.screen,to:v,start:performance.now(),duration:300+305*Math.abs(v-motion.screen)}
}
function setCurrent(p,value,{snap=false,face=true}={}){
 if(p.id==='screen')movePanel(value,snap)
 if(['filter','zoom','iris'].includes(p.id))clearPreview()
 selected=remembers[current]=p
 allView=false
 const priorWind=settings.wind,priorMount=settings.mount
 setPart(settings,p.id,value)
 if(!snap&&p.id==='guard'&&settings.wind&&!priorWind)message('防风罩已同步滑出，为保护镜留出空间')
 if(!snap&&p.id==='tripod'&&settings.mount&&!priorMount)message('快拆底座已同步装上')
 if(snap)for(const key of Object.keys(settings))if(!turn||key!=="screen")motion[key]=settings[key]
 dirty=true
 refreshPanel()
 if(face)orient(p.id)
 else ask()
}
function buildPanel(){
 const pos=current,label=lineup[pos].brand+' '+lineup[pos].name
 $('kitLabel').textContent=label
 $('kitModel').textContent=label
 $('parts').replaceChildren(...kits[pos].map(p=>{
    const b=document.createElement('button')
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p.path+'"/></svg><span><b>'+p.name+'</b><small></small></span>'
    b.ariaLabel=p.name
    b.onclick=()=>togglePiece(p)
    return b
 }))
}
function togglePiece(p,desired){
 clickSound()
 const v=desired??nextValue(p,settings[p.id])
 setCurrent(p,v)
}
function showBench(p,desired){
 if(!working){
   spin(false);working=true;feature=-1
   gallery.classList.remove('inspect','focusOnly')
   fullState()
   gallery.classList.add('working')
   $('detail').hidden=$('overview').hidden=true
   $('bench').hidden=false
   document.querySelector('.gesture span').textContent='点按或拖动部件 · 拖动空白处旋转'
   selected=remembers[current]||kits[current][0]
   buildPanel();reveal($('bench'))
 }
 if(p)togglePiece(p,desired)
 else if(!remembers[current]&&!hasChange())togglePiece(selected)
 else {refreshPanel();orient(allView?'all':selected.id)}
}
function exitBench(move=true){
 if(!working)return
 working=false
 gallery.classList.remove('working')
 $('bench').hidden=true;$('overview').hidden=false
 document.querySelector('.gesture span').innerHTML='点击部件<i></i>拖动旋转<i></i>滚轮缩放'
 if(move){
   reveal($('overview'))
   tween(restView())
 }
}
function configureAll(show){
 clickSound()
 clearPreview()
 Object.assign(settings,show?opened(current):makeDefault(current))
 movePanel(settings.screen,false)
 allView=true;dirty=true
 refreshPanel();orient('all')
}
$('workshop').onclick=()=>showBench()
$('closeKit').onclick=()=>exitBench()
$('resetKit').onclick=()=>configureAll(false)
$('operate').onclick=()=>togglePiece(selected)
$('kitFinder').onclick=()=>$('try').click()
$('unfold').onclick=()=>configureAll($('unfold').getAttribute('aria-pressed')!=='true')
$('travel').oninput=e=>{
 const v=+e.target.value/100
 const fit=(current!==3&&selected.id==='screen')||['pole','tripod','grip','mount','iris'].includes(selected.id)
 setCurrent(selected,v,{snap:true,face:fit})
}
$('travel').onchange=()=>clickSound()
function pressPart(id){
 if(!id)return
 if(id==='power'||settings.power&&(id==='view'||id==='shutter')){
   settings.power=1-settings.power;dirty=true;refreshPanel();clickSound()
   message(settings.power?'屏幕已熄灭，点击屏幕唤醒':'已唤醒屏幕')
   ask();return
 }
 if(id==='view'||id==='shutter'){
   openFinder(id==='shutter');return
 }
 const p=pieceFor(id,current)
 if(p)showBench(p,id==='wide'?0:id==='tele'?1:undefined)
}

function clickSound(shutter=false){
 if(!soundOn||!sound)return
 let t=sound.currentTime
 for(const dt of shutter?[0,.09]:[0]){
  let o=sound.createOscillator(),g=sound.createGain()
  o.type=shutter?'triangle':'sine'
  o.frequency.setValueAtTime((shutter?1400:950)-dt*3000,t+dt)
  o.frequency.exponentialRampToValueAtTime(130,t+dt+.045)
  g.gain.setValueAtTime(shutter?.115:.065,t+dt)
  g.gain.exponentialRampToValueAtTime(.0001,t+dt+.054)
  o.connect(g);g.connect(sound.destination);o.start(t+dt);o.stop(t+dt+.07)
 }
}
function updateSound(){
 if(!sound)return
 noiseGain.frequency.setTargetAtTime(pose[current].scene==='deep'?560:260,sound.currentTime,.6)
}
$('audio').onclick=async()=>{
 try{
  if(!sound){
    sound=new AudioContext()
    const n=sound.createBuffer(1,sound.sampleRate*5,sound.sampleRate),a=n.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(.09+.025*Math.sin(i/n.length*4*Math.PI))
    noiseNode=sound.createBufferSource();noiseNode.buffer=n;noiseNode.loop=true
    noiseGain=sound.createBiquadFilter();noiseGain.type='lowpass'
    noiseNode.connect(noiseGain);noiseGain.connect(sound.destination);noiseNode.start();updateSound()
  }
  if(!soundOn)await sound.resume();else await sound.suspend()
  soundOn=!soundOn;setPressed($('audio'),soundOn);clickSound()
  $('audio').ariaLabel=$('audio').dataset.tip=soundOn?'关闭音效':'开启音效'
 }catch{message('此浏览器暂时无法播放音效')}
}
function fullState(){
 const expanded=!!document.fullscreenElement||gallery.classList.contains('focusOnly')
 $('full').innerHTML=icon(expanded?'exitframe':'frame')
 $('full').ariaLabel=$('full').dataset.tip=expanded?'退出全屏':'进入全屏'
}
$('full').onclick=async()=>{
 try{
 if(!document.fullscreenEnabled)throw Error()
 if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()
 }catch{
   gallery.classList.toggle('focusOnly');fullState()
   if(gallery.classList.contains('focusOnly'))message('已进入专注模式，再按一次可退出')
 }
}
document.addEventListener('fullscreenchange',fullState)
function spin(b){
 spinning=b
 setPressed($('spin'),b)
 $('spin').ariaLabel=$('spin').dataset.tip=b?'暂停旋转':'自动旋转'
 $('spin').querySelector('use').setAttribute('href',b?'#pause':'#play')
 if(b){velocity=0;target=null;last=0;ask()}else if(!active)settle()
}
function centerView(which){
 const p=pose[current],f=lineup[current].features[which]
 const [y,x,z]=f?f[5]:p.angle
 const nearest=y+360*Math.round((yaw-y)/360)
 return {yaw:nearest,pitch:x,roll:z,center:f?f[4]:[0,0,0],mag:f?f[6]:1}
}
function tween(t){
 t.yaw+=360*Math.round((yaw-t.yaw)/360)
 velocity=0;target=t
 if(reduced.matches)apply(t)
 ask()
}
function apply(t){yaw=t.yaw;pitch=t.pitch;roll=t.roll;center=t.center.slice();mag=t.mag;target=null}
function zoom(amount){
 if(spinning)spin(false)
 let z=target?.mag||mag
 const t={yaw,pitch,roll,center,...target,mag:clamp(z*amount,.36,maxZoom())}
 tween(t)
}
function maxZoom(){return working||feature>=0?3.15:2.2}
function reset(){spin(false);tween(restView())}
function pinFeatures(){
 const f=lineup[current].features
 return [f[0],current===2?f[2]:f[1]]
}
function syncPins(){
 const f=pinFeatures()
 pins.innerHTML=f.slice(0,2).map((s,i)=>'<div class="pin"><i></i><button class="pinBtn tip" aria-label="查看'+s[0]+'" data-tip="'+s[0]+'" data-id="'+i+'">'+icon('plus')+'</button></div>').join('')
 for(const b of pins.querySelectorAll('button')) b.onclick=()=>detail(lineup[current].features.indexOf(f[+b.dataset.id]))
}
function placePins(m,cx,cy,unit){
 if(working||hasChange())return
 const hidden=spinning||active||feature>=0||Math.abs((yaw-pose[current].angle[0])%360)>1&&Math.cos((yaw-pose[current].angle[0])*Math.PI/180)<.999||Math.abs(pitch-pose[current].angle[1])>3||Math.abs(mag-1)>.065
 viewer.classList.toggle('noPins',hidden)
 if(hidden)return
 pinFeatures().forEach((s,i)=>{
  const [x,y]=project(m,s[3],pose[current].focal),pin=pins.children[i]
  const d=s[7],mobile=small.matches&&innerHeight>540
  const factor=[.326,.183,.392,.19,.376][current];
  const side=i?([.185,.177,.245,.175,.224][current]):factor;
  let dx=d*clamp(span*side,mobile?42:67,mobile?Math.max(44,innerWidth*.42-d*x*unit):innerWidth*.176)
  let dy=(i===0?-1:1)*Math.abs(dx)*(i===0?.32:.42)
  if((current===2||current===4)&&!i){
    if(mobile){dx=span*.147;dy=-span*.432}
    else if(innerWidth/innerHeight<1.4){dx=span*.305;dy=-span*.33}
    else dy=-span*.195
  }
  pin.style.left=(span*.5+(x-cx)*unit)+'px';pin.style.top=(span*.5-(y-cy)*unit)+'px'
  pin.style.setProperty('--dx',dx+'px');pin.style.setProperty('--dy',dy+'px')
  pin.style.setProperty('--turn',Math.atan2(dy,dx)+'rad')
  pin.style.setProperty('--line-w',(Math.hypot(dx,dy)-(mobile?13:18))+'px')
 })
}
function display(still=false){
 const P=pose[current],scale=span/P.extent*mag,m=rotation(yaw,pitch,roll)
 const [cx,cy]=project(m,center,P.focal)
 const magnified=mag>1.11
 gallery.classList.toggle('zoomed',magnified)
 $('zoomIn').disabled=mag>=maxZoom()-.002;$('zoomOut').disabled=mag<=.361
 placePins(m,cx,cy,scale)
 if(!model||!renderer){
    if(needsRestore){
      poster.style.transform='translate(-50%, -50%) translate('+(-cx*scale)+'px,'+(cy*scale)+'px) scale('+mag+')'
    }
    return
 }
 if(!working&&!hasChange()&&!lastShots.has(current)&&usingPoster&&!still&&!active&&!spinning&&!target&&mag===1&&feature<0&&!velocity&&Math.abs(yaw-P.angle[0])<.001&&Math.abs(pitch-P.angle[1])<.001)return
 const w=Math.min(span*1.28*Math.max(1,mag),span*1.48,viewer.clientWidth*1.1)
 const h=Math.min(span*1.27*Math.max(1,mag),span*1.56,viewer.clientHeight*1.08)
 const ss=still?Math.min(2.4,(renderer.portable?1060:1440)/Math.max(w,h)):Math.min(1.42,(renderer.portable?410:frameSize)/Math.max(w,h))
 const W=Math.max(1,Math.round(w*ss)),H=Math.max(1,Math.round(h*ss))
 if(!span)return
 viewer.classList.toggle('rendering',!still)
 const start=performance.now()
 renderer.draw(model,ctx,W,H,scale*ss,m,cx,cy,still)
 if(!still&&!renderer.portable){
    const elapsed=performance.now()-start
    if(elapsed>16)frameSize=Math.max(405,frameSize-32)
    else if(elapsed<9.6&&!turn&&!active)frameSize=Math.min(764,frameSize+12)
 }
 canvas.style.width=w+'px';canvas.style.height=h+'px'
 if(usingPoster){viewer.classList.add('live');usingPoster=false}
}
function frame(now){
 request=null
 if(document.hidden||document.querySelector('dialog[open]'))return
 const dt=last?clamp((now-last)/1000,.007,.054):.018
 last=now
 const articulating=updateTravel(dt)
 if(spinning)yaw+=dt*24
 else if(!active&&Math.abs(velocity)>1){yaw+=velocity*dt;velocity*=Math.exp(-dt*6)}
 else velocity=0
 if(target){
   const a=1-Math.exp(-dt*10.5),lerp=(x,y)=>x+(y-x)*a
   yaw=lerp(yaw,target.yaw);pitch=lerp(pitch,target.pitch);roll=lerp(roll,target.roll);mag=lerp(mag,target.mag)
   center=center.map((v,i)=>lerp(v,target.center[i]))
   if(Math.abs(yaw-target.yaw)+Math.abs(pitch-target.pitch)+Math.abs(roll-target.roll)+Math.abs(mag-target.mag)*60+center.reduce((v,c,i)=>v+Math.abs(c-target.center[i]),0)<.23)apply(target)
 }
 display(false)
 if(velocity||spinning||target||articulating)ask()
 else if(!active)settle()
}
function ask(){clearTimeout(stillTimer);if(!request)request=requestAnimationFrame(frame)}
function settle(){
 clearTimeout(stillTimer)
 if(!active&&!spinning&&!target&&model&&!usingPoster)stillTimer=setTimeout(()=>{if(!document.hidden&&!active&&!request&&!document.querySelector('dialog[open]'))display(true)},112)
}
function width(){span=rig.offsetWidth;display();settle()}
new ResizeObserver(width).observe(rig)
function detail(n){
 exitBench(false)
 clickSound()
 spin(false);feature=n
 gallery.classList.toggle('inspect',n>=0)
 $('overview').hidden=n>=0;$('detail').hidden=n<0
 if(n>=0){
  const p=lineup[current],f=p.features[n]
  $('detailName').textContent=p.brand+' '+p.name
  $('topic').querySelector('h2').textContent=f[1]
  $('topic').querySelector('p').textContent=f[2]
  $('more').href=p.link
  $('featureTabs').replaceChildren(...p.features.map(([name],i)=>{
    const btn=document.createElement('button');btn.textContent=name;setPressed(btn,i===n);btn.onclick=()=>detail(i);return btn
  }))
  reveal($('topic'))
 }else reveal($('overview'))
 tween(restView())
}
function reveal(node){
 if(!reduced.matches)node.animate([{transform:'translateY(12px)',opacity:.15},{transform:'none',opacity:1}],{duration:430,easing:'cubic-bezier(.23,.75,.33,1)'})
}
function showCamera(which,first=false){
 const id=++indexToken
 hideHint();held=null;tapping='';pointers.clear();active=false;viewer.classList.remove('drag')
 turn=null;panelStart=null;settings=configurations[which];motion={...settings};dirty=true;allView=false
 if(!first)clickSound()
 spin(false);velocity=0;feature=-1;current=which
 const p=lineup[which],P=pose[which],item=$('lineup').children[which]
 gallery.classList.remove('inspect','zoomed');gallery.dataset.camera=which
 $('detail').hidden=true;$('overview').hidden=working
 $('kind').innerHTML=p.maker+'<em>/</em>'+p.category
 $('title').innerHTML=p.title.map(a=>'<span>'+a+'</span>').join(' ')
 $('stats').innerHTML=p.stats.map(([v,u,t])=>'<div><strong>'+v+'<small class="'+(['°','″'].includes(u)?'super':'')+'">'+u+'</small></strong><span>'+t+'</span></div>').join('')
 for(const b of $('lineup').children)setPressed(b,b===item)

 viewer.ariaLabel=p.brand+' '+p.name+'，方向键旋转，加减键缩放，按 0 复位'
 usingPoster=true;model=null;needsRestore=false;$('spin').disabled=false
 viewer.classList.remove('live','rendering');rig.classList.toggle('horizontal',which===2||which===4)
 poster.style.removeProperty('transform');poster.alt=p.maker+' '+p.name+' '+p.category;poster.src='media/still-'+which+'.webp?v=4'
 if(working){
   selected=remembers[which]||kits[which][0]
   buildPanel()
   if(!remembers[which])togglePiece(selected)
 }
 refreshPanel()
 apply(working?onBench(selected.id):restView());syncPins();width();updateSound()
 if(!first){
    reveal(working?$('bench'):$('overview'))
    if(!working&&!reduced.matches)rig.animate([{opacity:.05,transform:'translate(-45%, -49%) scale(.88) rotate(6deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(0)'}],{duration:590,easing:'cubic-bezier(.17,.76,.25,1)'})
 }
 Promise.all([studio,photo(P.image)]).then(([engine,img])=>{
   if(id!==indexToken)return
   if(!engine)throw Error('no WASM')
   if(!models.has(which))models.set(which,makeModel(which,img))
   model=models.get(which);renderer=engine;updateGear(model,motion);renderer.prepare(model);if(dirty)ask()
   if(working||hasChange()||lastShots.has(which)||feature>=0||active||spinning||Math.abs(yaw-P.angle[0])>.1||mag!==1||Math.abs(pitch-P.angle[1])>.1)display(true)
 }).catch(()=>{
    if(id!==indexToken)return
    needsRestore=true;spin(false);$('spin').disabled=true
    document.querySelector('.gesture span').textContent='静态预览 · 支持缩放'
    message('浏览器未能加载实时模型，已打开静态预览')
 })
}
$('lineup').replaceChildren(...lineup.map((p,i)=>{
 const b=document.createElement('button');b.className='cam'
 b.ariaLabel=p.brand+' '+p.name
 b.innerHTML='<img src="media/cam-'+i+'.webp?v=4" alt=""><div><small>'+p.brand+'</small><strong>'+(i>=3?'<span class="prefix">Osmo </span>'+p.name.slice(5):p.name)+'</strong></div>'
 b.onclick=()=>showCamera(i)
 return b
}))
$('zoomIn').onclick=()=>zoom(1.2);$('zoomOut').onclick=()=>zoom(1/1.2);$('reset').onclick=reset
$('back').onclick=()=>detail(-1);$('explore').onclick=()=>detail(0)
$('spin').onclick=()=>{clickSound();spin(!spinning)}
$('home').onclick=()=>{exitBench(false);showCamera(0)};$('exhibit').onclick=()=>working?exitBench():feature>=0?detail(-1):reset()
const distance=()=>{const [a,b]=Array.from(pointers.values());return Math.hypot(a.x-b.x,a.y-b.y)}
// Hit test the actual moving mesh, with the same camera, zoom and pivot as the renderer.
function panelPoint(e){
 const rect=$('floating').getBoundingClientRect(),P=pose[current]
 const scale=span/P.extent*mag,m=rotation(yaw,pitch,roll)
 const [cx,cy]=project(m,center,P.focal)
 return model.panelPoint(m,(e.clientX-rect.left-rect.width/2)/scale+cx,(rect.top+rect.height/2-e.clientY)/scale+cy,19.27+1.06*motion.screen+1.95*Math.sin(Math.PI*motion.screen))
}
function partAt(e){
 if(!span||!model||e.target.closest('button'))return ''
 const rect=$('floating').getBoundingClientRect(),P=pose[current]
 const scale=span/P.extent*mag,m=rotation(yaw,pitch,roll)
 const [cx,cy]=project(m,center,P.focal)
 return model.pick(m,(e.clientX-rect.left-rect.width/2)/scale+cx,(rect.top+rect.height/2-e.clientY)/scale+cy)
}
function hideHint(){
 viewer.classList.remove('overScreen');$('pickLabel').hidden=true
}
function hint(e){
 if(spinning||target||turn||active||e.target.closest('button'))return hideHint()
 const id=partAt(e)
 if(!id)return hideHint()
 const p=pieceFor(id,current)
 const label={power:settings.power?'唤醒屏幕':'关闭屏幕',view:settings.power?'唤醒屏幕':'进入取景器',shutter:'快门 · 抓拍',wide:'切至广角 · 20 mm',tele:'切至长焦 · 60 mm'}[id]||
   (p?p.name+' · '+actionName(p,settings[p.id]):'')
 if(!label)return hideHint()
 viewer.classList.add('overScreen')
 const chip=$('pickLabel')
 chip.hidden=false;chip.textContent=label
 chip.style.left=Math.min(e.clientX+17,innerWidth-chip.offsetWidth-14)+'px'
 chip.style.top=Math.max(5,e.clientY-46)+'px'
}
let held=null,dragOrigin=null,hintFrame=0
viewer.onpointerleave=hideHint
viewer.onpointerdown=e=>{
 if(e.button!==0||e.target.closest('button')||needsRestore)return
 hideHint()
 tapping=pointers.size?'':partAt(e)
 held=(working||current===3&&tapping==='screen')&&tapping?pieceFor(tapping,current):null
 panelStart=null
 if(held?.id==='screen'&&current===3){
   const xy=panelPoint(e)
   panelStart=xy&&Math.hypot(...xy)>5?xy:null
   if(turn){settings.screen=motion.screen;turn=null;refreshPanel()}
 }
 dragOrigin=held?{...settings}:null
 hitStart=[e.clientX,e.clientY]
 if(spinning)spin(false)
 active=true;target=null;velocity=0;moved=0;prevAt=performance.now()
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size>=2)pinch=distance()
 viewer.setPointerCapture(e.pointerId);viewer.classList.add('drag')
}
viewer.onpointermove=e=>{
 const p=pointers.get(e.pointerId)
 if(!p){
   if(e.pointerType==='mouse'){
      cancelAnimationFrame(hintFrame);hintFrame=requestAnimationFrame(()=>hint(e))
   }
   return
 }
 const tx=e.clientX-hitStart[0],ty=e.clientY-hitStart[1]
 if(tapping&&Math.hypot(tx,ty)<=6)return
 const from=tapping;tapping=''
 const dx=e.clientX-p.x,dy=e.clientY-p.y
 p.x=e.clientX;p.y=e.clientY
 if(pointers.size>1){
   const d=distance();mag=clamp(mag*d/Math.max(4,pinch),.36,maxZoom());pinch=d;velocity=0
 }else if(held){
   // Both axes of the gimbal respond to a drag on its head or joystick.
   const id=held.id,range=Math.max(72,span*.4)
   if(id==='screen'&&current===3){
     const at=panelPoint(e),a=panelStart
     // Integrate around the hinge. Near its centre use a straight swipe instead.
     let value=settings.screen
     if(a&&at){
       if(Math.hypot(...at)>3){
         const angle=Math.atan2(a[1]*at[0]-a[0]*at[1],a[0]*at[0]+a[1]*at[1])
         if(Math.abs(angle)<1.67)value+=angle*2/Math.PI
         panelStart=at
       }
     }else{
       dragOrigin.axis??=Math.abs(tx)>Math.abs(ty)?0:1
       value=dragOrigin.screen+(dragOrigin.axis?ty:tx)/(range*.74)
     }
     setCurrent(held,value,{snap:true,face:false})
   }else if(id==='pan'||id==='tilt'||from==='stick'){
     setPart(settings,'tilt',dragOrigin.tilt-ty/range)
     setPart(settings,'pan',dragOrigin.pan+tx/range)
     held=pieceFor(Math.abs(tx)>Math.abs(ty)?'pan':'tilt',current)
     setCurrent(held,settings[held.id],{snap:true,face:false})
   }else{
     const axis={pole:ty,tripod:ty,grip:ty,mount:ty,battery:tx*(current===0?-1:1),usb:tx*(current===0?1:-1),front:-tx,back:tx,guard:-tx,wind:tx,screen:current===2?-ty:current===3?(tx+ty):tx,zoom:-ty}
     let delta=axis[id]??tx
     if(Math.abs(delta)<Math.hypot(tx,ty)*.26)delta=(Math.abs(tx)>Math.abs(ty)?tx:-ty)
     setCurrent(held,dragOrigin[id]+delta/(range*.72),{snap:true,face:false})
   }
   moved=1
 }else{
   const gain=clamp(250/span,.36,.76)/Math.sqrt(mag)
   yaw+=dx*gain;pitch=clamp(pitch+dy*gain,-82,82);moved+=Math.abs(dx)+Math.abs(dy)
   const now=performance.now()
   velocity=clamp(dx*gain*1000/Math.max(12,now-prevAt),-245,245)
   prevAt=now
 }
 ask()
}
function up(e){
 if(!pointers.delete(e.pointerId)||pointers.size)return
 active=false;viewer.classList.remove('drag','overScreen')
 const id=tapping; tapping=''
 const piece=held;held=null
 if(id&&e.type==='pointerup'){
    velocity=0;pressPart(id);return
 }
 if(piece&&moved){
   clickSound()
   if(piece.id==='screen'&&current===3){
     if(settings.screen<.085||settings.screen>.915)setCurrent(piece,Math.round(settings.screen),{face:false})
   }else if(['pole','tripod','grip','screen','battery','mount'].includes(piece.id))orient(piece.id)
 }
 if(reduced.matches||performance.now()-prevAt>95||moved<8||feature>=0||working)velocity=0
 ask()
}
viewer.onpointerup=viewer.onpointercancel=viewer.onlostpointercapture=up
viewer.ondblclick=e=>{if(!e.target.closest('button'))reset()}
viewer.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-150,150)*.00155))}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key!=='Escape'&&e.target.matches('input,select'))return
 if(e.key==='Escape'){
   if(working)exitBench()
   else if(feature>=0)detail(-1)
   else if(gallery.classList.contains('focusOnly')){gallery.classList.remove('focusOnly');fullState()}
   else reset()
 }else if(e.key==='+'||e.key==='=')zoom(1.2)
 else if(e.key==='-')zoom(1/1.2)
 else if(e.key==='0')reset()
 else if(e.key.startsWith('Arrow')){
   e.preventDefault()
   if(e.target.closest('.lineup')){
      let i=(current+(['ArrowLeft','ArrowUp'].includes(e.key)?4:1))%5
      showCamera(i);$('lineup').children[i].focus();return
   }
   spin(false)
   const dy=e.key==='ArrowUp'?-12:e.key==='ArrowDown'?12:0
   const dx=e.key==='ArrowRight'?24:e.key==='ArrowLeft'?-24:0
   tween({yaw:(target?.yaw??yaw)+dx,pitch:clamp((target?.pitch??pitch)+dy,-82,82),roll,center,mag})
 }
})
if(!reduced.matches&&matchMedia('(pointer:fine)').matches)gallery.addEventListener('pointermove',e=>{
 if(active)return
 const x=(.5-e.clientX/innerWidth)*12,y=(.5-e.clientY/innerHeight)*8
 document.querySelector('.scenery').style.transform='translate3d('+x+'px,'+y+'px,0)'
})
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){if(spinning||target||dirty)ask();if(soundOn)sound?.resume()}else sound?.suspend()
})
const params=new URLSearchParams(location.search)
showCamera(Math.max(0,['x6','luna','ace','pocket','action'].indexOf(params.get('camera'))),true)
const openFinder=setupModes({getIndex:()=>current,getGear:()=>settings,onPhoto:previewShot,
 onAdjust:(key,val)=>{
   if(!(key in settings))return
   if(key==='screen')movePanel(val,false)
   settings[key]=val
   dirty=true
   refreshPanel()
 },photo,clickSound,icon,onClose:()=>{if(spinning||target||dirty)ask();else settle()}})

// Shared entry links stay optional. The default landing page is the X6 showroom.
const entry=params.get('view')
if(entry==='kit')showBench()
else if(['deep','polar','planet','panorama','live','chase'].includes(entry))openFinder(false,entry==='chase'?'polar':entry)
