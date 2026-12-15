import {startGPU} from './water.js?v=5'
// The same camera basis drives the environment pass, particles and animated sea life.
// Positions use azimuth and elevation in radians. Screen-space offsets are only used for UI.
const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos,clip=(x,l,h)=>Math.min(h,Math.max(l,x))
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c
}
function texture(image){
 const {width:w,height:h}=image
 const c=surface(w,h),ctx=c.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(image,0,0)
 const data=ctx.getImageData(0,0,w,h).data
 c.width=1;c.height=1
 return data
}
let seed=2611985
const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
const sparks=Array.from({length:1460},()=>[random()*tau,Math.asin(random()*2-1),random(),random()*tau])
const school=Array.from({length:130},()=>[random(),random(),random(),random()])
const shoal=[
 // yaw, elevation, angular size, intensity, colour, phase, roll
 [-.04,.005,.743,1,0,.6,.08],[-.87,.28,.325,.64,1,2,-.24],
 [.775,-.22,.456,.93,1,5,.08],[.61,.48,.209,.38,1,4,.025],
 [-1.14,-.53,.36,.49,0,2,.67],[1.68,.14,.547,.765,0,1,.05],
 [-2.22,.2,.77,.97,1,3,-.47],[-1.77,-.32,.28,.56,1,4,-.29],
 [2.98,-.05,.712,.865,1,5,.31],[2.52,.38,.35,.88,0,1,.68],
 [-2.93,-.5,.43,.5,0,3,.35],[1.1,-.81,.41,.5,1,2,-.72],
 [2.48,-.72,.44,.71,1,.2,-.4],[-.36,-.94,.59,.8,1,.65,.66],
 [-1.65,.88,.32,.48,1,2,-.44],[.3,1.06,.376,.75,1,3,.4],
 [3.14,1.14,.4,.82,0,3,-.23],[-1.94,-1.18,.368,.64,0,.67,.15]
]
for(let i=0;i<66;i++){
 const size=.065+random()*.145
 shoal.push([random()*tau,random()*1.93-.94,size,size*(.52+random()*1.1),random()<.4?0:1,random()*tau,random()*2-1])
}
shoal.sort((a,b)=>a[3]-b[3])
export function leader(t){
 return [-.04+.09*sin(t*.36+.6),.005+.061*sin(t*.47+.6)+.015*sin(t*pi*.5+.6)]
}
export function lensFocal(w,h,view){
 const side=Math.max(w,h)
 return view.lens===1?.25*side/Math.tan(view.fov*.25):view.lens===2?w/tau:.5*side/Math.tan(view.fov*.5)
}
function camera(w,h,view){
 const {yaw,pitch,lens}=view,cp=cos(pitch),sp=sin(pitch),f=lensFocal(w,h,view)
 return function project(lon,lat,margin=0){
   let a=lon-yaw
   if(lens===2){
     a-=tau*Math.round(a/tau)
     return [w*(.5+a/tau),h*(.5-lat/pi),f,0]
   }
   const c=cos(lat),s=sin(lat),x=sin(a)*c,z=cos(a)*c
   const Y=s*cp-z*sp,Z=z*cp+s*sp
   if(lens===0&&Z<.12||Z<-.91)return null
   const D=lens===0?f/Z:2*f/(1+Z)
   const X=w*.5+x*D,y=h*.5-Y*D
   const m=margin*D
   if(X < -m||X>w+m||y < -m||y>h+m)return null
   const roll=margin?Math.atan2(-sin(a)*s-x*(-cos(a)*s*cp+c*sp)/(Z+lens),c*cp+cos(a)*s*sp-Y*(-cos(a)*s*cp+c*sp)/(Z+lens)):0
   return [X,y,D,roll]
 }
}
function glow(size,colors){
 const can=surface(size,size),k=can.getContext('2d'),r=size/2
 const g=k.createRadialGradient(r,r,0,r,r,r)
 colors.forEach(([t,c])=>g.addColorStop(t,c))
 k.fillStyle=g;k.fillRect(0,0,size,size);return can
}
function paintOcean(k,art,project,w,h,t,view){
 const unit=Math.max(w,h)/1650
 k.save()
 k.globalCompositeOperation='screen'
 const atlas=view.lens===2
 // A school follows a continuous path around the dome.
 k.fillStyle='#020c1d'
 k.globalCompositeOperation='source-over'
 for(const [l,q,z,n] of school){
   const a=1.2-t*.097-l*1.46
   const e=.38+.14*Math.cos(a*3+t*.25)+(q-.5)*(.24-.136*l)+.007*sin(n*6+t*3)
   const v=project(a,e,.03);if(!v)continue
   let [x,y,d,r]=v
   const span=(.009+z*.017)*d
   k.setTransform(span*cos(r),span*sin(r),-span*sin(r),span*cos(r),x,y)
   k.globalAlpha=.11+.28*z
   let tail=.12+.1*cos(t*6+n*7)
   k.beginPath();k.moveTo(-.56,0);k.quadraticCurveTo(-.12,-.207,.31,-.017);k.lineTo(.52,-tail)
   k.lineTo(.44,0);k.lineTo(.52,tail);k.lineTo(.31,.014);k.quadraticCurveTo(-.09,.18,-.56,0);k.fill()
 }
 k.resetTransform();k.globalCompositeOperation='screen'
 for(const [a,b,scale,alpha,id,phase,angle] of shoal){
   const lon=a+.09*sin(t*.36+phase),lat=b+.061*sin(t*.47+phase)+.015*sin(t*pi*.5+phase)
   const v=project(lon,lat,scale*.79)
   if(!v)continue
   const [x,y,d,r]=v,frame=id?art.moon:art.gold,s=scale*d
   if(!frame||s<2)continue
   const tilt=r+angle+.095*sin(t*.45+phase)
   const opacity=alpha*(.959+.041*cos(t*.83+phase))
   const sx=atlas?1/Math.max(.62,cos(lat)):1
   const draw=(at)=>{
      k.setTransform(1,0,0,1,at,y);k.rotate(tilt)
      k.globalAlpha=opacity*.37
      k.drawImage(art[id?'ice':'warm'],-.565*s,-.87*s,1.13*s,1.13*s)
      k.globalAlpha=opacity
      k.drawImage(frame,-.5*s*sx,-.636*s,s*sx,1.367*s)
   }
   draw(x)
   if(atlas&&x<s*1.14)draw(x+w)
   if(atlas&&x>w-s*1.14)draw(x-w)
 }
 k.resetTransform()
 for(const [a,b,d,phase] of sparks){
   const e=b+t*(.004+d*.009)
   const v=project(a+.026*sin(t*.25+phase),Math.asin(sin(e)))
   if(!v)continue
   const [x,y]=v,u=d*d*d*d,rad=(.94+u*4.4)*unit
   k.globalAlpha=(.28+d*.42)*(.66+.34*sin(phase+1.1*t))
   k.drawImage(art.grain,x-rad,y-rad,rad*2,rad*2)
 }
 k.restore()
}
function meteor(k,project,t,w,h){
 k.save();k.globalCompositeOperation='screen'
 for(let i=0;i<7;i++){
   const pos=(t+i*3.8)%13.4/1.38
   if(pos>=1)continue
   const a=.36+i*.894+.23*cos(Math.floor((t+i*3.8)/13.4))
   const f=(u)=>project(a-u*.46,.71+.16*sin(i*4.45)-u*.37,.1)
   const head=f(pos),tail=f(pos-.23)
   if(!head||!tail||Math.abs(tail[0]-head[0])>w*.7)continue
   const g=k.createLinearGradient(tail[0],tail[1],head[0],head[1])
   g.addColorStop(0,'#accdff00');g.addColorStop(.78,'#bddcff77');g.addColorStop(1,'#e3f9ff')
   k.lineWidth=Math.max(.8,w*.00085);k.strokeStyle=g;k.globalAlpha=sin(pos*pi)
   k.beginPath();k.moveTo(tail[0],tail[1]);k.lineTo(head[0],head[1]);k.stroke()
 }
 k.restore()
}
export class World{
 constructor(core){
   this.core=core
   try{this.fast=startGPU()}catch{this.fast=null}
   this.sky=surface(8,8)
   this.skyCtx=this.sky.getContext('2d',{alpha:false})
   this.art={warm:glow(144,[[0,'#ff7827a6'],[.44,'#ff481628'],[1,'#ff150000']]),ice:glow(144,[[0,'#37aeffaf'],[.48,'#0aaff73b'],[1,'#0974ff00']]),grain:glow(28,[[0,'#c4faff'],[.23,'#7acbee95'],[1,'#439ada00']])}
   this.start=core.__heap_base.value
   const data=new Float32Array(core.memory.buffer,core.table(),4096)
   for(let i=0;i<4096;i++)data[i]=sin(i*tau/4096)
 }
 expand(end){
   const m=this.core.memory
   if(m.buffer.byteLength<end)m.grow(Math.ceil((end-m.buffer.byteLength)/65536))
 }
 set(id,textures){
   if(this.scene===id)return
   this.textures=textures;this.scene=id;this.signature=null
   if(id==='deep'){
     this.art.gold=textures.nettle;this.art.moon=textures.blue
   }
   if(this.fast){
     try{this.fast.set(id==='polar',textures);return}catch{this.fast=null}
   }
   this.loadMemory()
 }
 loadMemory(){
   const id=this.scene,textures=this.textures
   let addr=this.start
   const add=(data)=>{
      const pos=addr;addr+=data.length
      this.expand(addr);new Uint8Array(this.core.memory.buffer,pos,data.length).set(data)
      return pos
   }
   if(id==='deep'){
     this.base=add(texture(textures.sea))
     this.art.gold=textures.nettle;this.art.moon=textures.blue
     this.light=this.rim=0
   }else{
     this.base=add(texture(textures.ridge));this.light=add(texture(textures.aurora))
     this.rim=add(new Uint8Array(textures.rim))
   }
   this.out=addr;this.signature=null
 }
 render(k,w,h,view,t,films={},high=false){
   const {lens,yaw,pitch}=view,night=this.scene==='polar'
   const key=[w,h,lens,yaw,pitch,view.fov].join('/')
   if(k.canvas.width!==w||k.canvas.height!==h){k.canvas.width=w;k.canvas.height=h}
   if(this.fast){
     try{this.fast.paint(k,w,h,view,lensFocal(w,h,view),t)}
     catch{this.fast=null;this.loadMemory()}
   }
   if(!this.fast&&(night||key!==this.signature)){
     const core=this.core
     this.expand(this.out+w*h*4)
     core.sky(this.base,this.light,this.rim,this.out,w,h,night?1:0,lens,yaw/tau,cos(pitch),sin(pitch),lensFocal(w,h,view),t)
     const buffer=new Uint8ClampedArray(core.memory.buffer,this.out,w*h*4)
     const image=new ImageData(buffer,w,h)
     if(night)k.putImageData(image,0,0)
     else{
       if(this.sky.width!==w||this.sky.height!==h){this.sky.width=w;this.sky.height=h}
       this.skyCtx.putImageData(image,0,0)
       this.signature=key
     }
   }
   const project=camera(w,h,view)
   if(!night){
      if(!this.fast)k.drawImage(this.sky,0,0)
      k.imageSmoothingQuality=high?'high':'medium'
      paintOcean(k,{...this.art,...films},project,w,h,t,view)
   }else meteor(k,project,t,w,h)
   if(view.density>0){
     k.fillStyle='rgba(0,7,14,'+view.density+')'
     k.fillRect(0,0,w,h)
   }
 }
}
