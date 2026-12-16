import {traffic,passingLane,strolling,Passers,laneX,gears} from './promenade.js?v=8'
// A continuous ribbon in world metres. The lens, kerbs, moving feet and shadows
// share the same tangent and the same clock. Only the distant bay is at infinity.
export const coastAssets=['bay','palms','park','bars','peloton']
const {sin,cos,PI,abs,min,max,round,floor}=Math,TAU=2*PI
const clamp=(a,l,h)=>min(h,max(l,a))
function random(i,j=0){
 let r=Math.imul(i+9239,0x35b4761f)^Math.imul(j+31,0x19660d)
 r=Math.imul(r^r>>>16,0x45d9f3b)
 r=Math.imul(r^r>>>16,0x45d9f3b)
 return ((r^r>>>16)>>>0)/4294967296
}
const curve=s=>5.6*sin(s/55+.56)+2.25*sin(s/31-1.03)+11*cos(s/123)+.34*sin(s/14)
const slope=s=>5.6/55*cos(s/55+.56)+2.25/31*cos(s/31-1.03)-11/123*sin(s/123)+.34/14*cos(s/14)
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function ellipse(k,x,y,w,h,c){
 k.fillStyle=c;k.beginPath();k.ellipse(x,y,w,h,0,0,TAU);k.fill()
}
function path(k,ps,fill,stroke,t){
 k.beginPath();k.moveTo(...ps[0])
 for(let j=1;j<ps.length;j++)k.lineTo(...ps[j])
 if(fill){k.closePath();k.fillStyle=fill;k.fill()}
 if(stroke){k.strokeStyle=stroke;k.lineWidth=t;k.stroke()}
}
function gradient(k,x,y,u,v,...colors){
 const g=k.createLinearGradient(x,y,u,v)
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
 return g
}
function bikeMark(){
 const k=surface(120,200).getContext('2d')
 k.strokeStyle='white';k.lineWidth=5;k.lineJoin='round'
 for(const x of [28,92]){k.beginPath();k.ellipse(x,148,21,29,0,0,TAU);k.stroke()}
 path(k,[[28,148],[43,106],[76,106],[53,148],[28,148],[53,148],[40,94]],null,'white',5)
 path(k,[[29,94],[49,94]],null,'white',6)
 path(k,[[92,148],[71,82],[86,82]],null,'white',5)
 path(k,[[34,54],[60,5],[86,54],[60,29]],'white')
 return k.getImageData(0,0,120,200).data
}
class Pavement{
 constructor(core){
   this.core=core
   const mask=bikeMark(),st=new Uint8Array(core.memory.buffer,core.stencil(),24000)
   for(let n=0;n<st.length;n++)st[n]=mask[n*4+3]
   core.prepare()
   this.canvas=surface(1,1)
   this.context=this.canvas.getContext('2d')
 }
 draw(k,W,Y,H,px,F,eye,d,xAt){
   const w=round(W*px),h=max(1,round((H-Y)*px))
   const {memory,ground,__heap_base}=this.core
   const r=Number(__heap_base),dest=r+h*20,len=dest+4*w*h
   if(memory.buffer.byteLength<len)memory.grow(Math.ceil((len-memory.buffer.byteLength)/65536))
   if(w!==this.canvas.width||h!==this.canvas.height){
     this.canvas.width=w;this.canvas.height=h
     this.rows=new Float32Array(memory.buffer,r,5*h)
     this.rgba=new Uint8ClampedArray(memory.buffer,dest,w*h*4)
     this.pixels=new ImageData(this.rgba,w,h)
   }
   const rows=this.rows,zoom=w/W
   for(let j=0;j<h;j++){
     const y=(j+.5)*(H-Y)/h,z=F*eye/y,t=j*5
     const dx=eye*100/(y*zoom)
     rows[t]=xAt(min(220,z))*zoom-.5
     rows[t+1]=dx
     rows[t+2]=((d+z)*100%2048+2048)%2048
     rows[t+3]=min(999,dx*Math.sqrt(max(1,F/y)))
     rows[t+4]=clamp((z-9)/155,0,1)*.82
   }
   ground(dest,r,w,h)
   if(this.pixels.data.buffer!==memory.buffer)this.pixels.data.set(this.rgba)
   this.context.putImageData(this.pixels,0,0)
   k.drawImage(this.canvas,0,Y,W,H-Y)
 }
}
const palms=[[3,0,448,879,228],[451,0,466,879,545],[921,48,422,831,1037],[1355,0,416,879,1499]]
const shrubs=[[5,493,692,221],[698,438,697,279],[1400,463,768,253]]
const landmarks=['香炉湾','城市阳台','椰林绿道','海天公园','野狸岛畔','滨海花园']
function atmosphere(source){
 // Allow the soft blue ambient light to temper the warm sunset highlights.
 const c=surface(source.width,source.height),k=c.getContext('2d')
 k.drawImage(source,0,0)
 k.globalCompositeOperation='saturation'
 k.fillStyle='rgba(109,115,120,.36)';k.fillRect(0,0,c.width,c.height)
 k.globalCompositeOperation='source-over';k.fillStyle='rgba(213,215,214,.075)';k.fillRect(0,0,c.width,c.height)
 return c
}
function placeSign(name){
 const c=surface(440,204),k=c.getContext('2d')
 k.fillStyle='#d6d4bd';k.fillRect(0,0,440,204)
 k.fillStyle='#294547';k.fillRect(3,3,434,198)
 k.strokeStyle='#c3d0c1';k.lineWidth=2;k.strokeRect(10,10,420,184)
 k.fillStyle='#eae9d9';k.font='bold 52px sans-serif';k.fillText(name,35,90)
 k.font='500 24px sans-serif';k.fillText('情侣路  /  QINGLÜ ROAD',35,153)
 path(k,[[327,81],[359,49],[391,81]],null,'#eae9d9',10)
 path(k,[[359,48],[359,116]],null,'#eae9d9',10)
 return c
}
export class Coast{
 constructor(images,core){
   this.pics=images
   this.sky=atmosphere(images.bay)
   this.signs=landmarks.map(placeSign)
   this.road=new Pavement(core)
   this.people=new Passers(core);this.riders=traffic(0,0)
   this.steering=1;this.reserved=null
   this.d=0;this.clock=0;this.cadence=0
   this.speed=gears[1];this.pace=1;this.paused=false;this.follow=false
   this.lane=1;this.lateral=0;this.sideSpeed=0;this.bikeX=0;this.bars=0
 }
 get location(){return landmarks[floor(this.d/326)%landmarks.length]}
 get overtaking(){return this.lane!==this.steering}
 plan(){
   this.steering=passingLane(this.lane,this.bikeX,this.speed,this.riders,this.reserved)
   this.reserved=this.overtaking?this.riders.find(r=>r.gap>=-5.6)?.id:null
 }
 step(dt){
   if(this.paused)return
   const t=min(.1,max(0,dt))
   this.speed+=(gears[this.pace]-this.speed)*(1-Math.exp(-t*2.65))
   this.clock+=t
   const run=this.speed*t/3.6
   this.d+=run
   // A taller gear above cruising speed keeps the pedals at a natural cadence.
   this.cadence=(this.cadence+run/(5.34+max(0,this.speed-24)*.101))%1
   this.riders=traffic(this.d,this.clock)
   this.plan()
   // Exact solution of a damped spring. A second tap preserves lateral velocity.
   const goal=laneX(this.steering),omega=(this.overtaking?4.9:5.85)/Math.sqrt(max(1,abs(goal-this.bikeX)/1.48))
   const delta=this.bikeX-goal,c=this.sideSpeed+omega*delta,fade=Math.exp(-t*omega)
   this.bikeX=goal+(delta+c*t)*fade
   this.sideSpeed=(this.sideSpeed-c*t*omega)*fade
   this.lateral+=(this.bikeX-this.lateral)*(1-Math.exp(-t*7.2))
   this.bars+=(clamp(this.sideSpeed,-3,3)-this.bars)*(1-Math.exp(-t*6))
 }
 render(k,w,h,v,still=false){
   if(k.canvas.width!==w||k.canvas.height!==h){k.canvas.width=w;k.canvas.height=h}
   const H=1080,W=H*w/h
   const narrow=clamp((1.78-w/h)/1.22,0,1)
   const F=934-320*narrow,Y=408+57*narrow
   const eye=this.follow?1.84:1.54
   const back=this.follow?F*eye/(954-Y):0
   const d=this.d-back,ox=curve(d),s=slope(d)
   const lateral=this.follow?this.lateral:this.bikeX
   const center=W*.5-this.bars*(this.follow?3:8)
   const xAt=z=>center+F*((curve(d+z)-ox-lateral)/z-s)
   const zoom=v.zoom||1,scale=h/H*zoom
   // Zoom in the sensor plane. A still uses the current pose, not the next frame.
   const mx=(W-W/zoom)*.5,my=(H-H/zoom)*.5
   const left=clamp(mx+v.yaw*W,0,2*mx),top=clamp(my-v.pitch*H,0,2*my)
   k.save()
   k.setTransform(scale,0,0,scale,-left*scale,-top*scale)
   k.imageSmoothingEnabled=true;k.imageSmoothingQuality=still?'high':'low'
   const sun=this.backdrop(k,W,H,Y,s,F)
   this.road.draw(k,W,Y,H,min(still?1.54:1.04,scale),F,eye,d,xAt)
   const glare=k.createLinearGradient(0,Y,0,H)
   glare.addColorStop(0,'#ffcca65a');glare.addColorStop(.25,'#f9c7a01a');glare.addColorStop(1,'#17213d16')
   k.fillStyle=glare;k.fillRect(0,Y,W,H-Y)
   const glow=k.createRadialGradient(sun,Y,0,sun,Y,448)
   glow.addColorStop(0,'#ffb97a5d');glow.addColorStop(1,'#ffaf7100')
   k.fillStyle=glow;k.fillRect(sun-448,Y,896,448)
   this.people.begin(d,this.clock,still)
   this.land(k,W,H,Y,F,eye,d,xAt,sun,center,scale)
   // A cooler cast follows shaded stretches. The ground gets low, warm
   // grazing light towards the bay without affecting the rider's skin tones.
   k.globalAlpha=.055+.045*sin(this.d/83)
   k.fillStyle='#284461';k.fillRect(0,0,W,H);k.globalAlpha=1
   if(this.follow){
     const z=back,p=F/z,x=xAt(z)+this.bikeX*p,y=Y+eye*p
     this.cyclist(k,x,y,p,this.cadence,this.bars*.036)
   }else this.cockpit(k,W,H,narrow)
   if(this.rim?.width!==Math.round(W*.5)){
     this.rim=surface(round(W*.5),H*.5)
     const shade=this.rim.getContext('2d')
     shade.scale(.5,.5)
     const rim=shade.createRadialGradient(W/2,H*.41,H*.22,W/2,H*.5,Math.hypot(W/2,H*.54))
     rim.addColorStop(0,'#10233600');rim.addColorStop(.69,'#0d1a2b09');rim.addColorStop(1,'#07122c32')
     shade.fillStyle=rim;shade.fillRect(0,0,W,H)
   }
   k.drawImage(this.rim,0,0,W,H)
   if(v.density>0){k.fillStyle='rgba(0,7,14,'+v.density+')';k.fillRect(0,0,W,H)}
   k.restore()
 }
 backdrop(k,W,H,Y,s,F){
   // As the boulevard bends, the opera house gives way to the mountain skyline.
   const bend=(1-cos(this.d/115))*.5
   const a=this.sky,sw=max(W*(1.24+.296*bend),1.97*H),u=sw/a.width
   const sun=clamp(W*(.351-.185*bend+.066*sin(this.d/68))-s*F*.72,W-sw*.621,sw*.373)
   const x=sun-722*u,y=Y-499*u
   const edge=y+a.height*u
   k.fillStyle='#736b70';k.fillRect(0,0,W,H)
   k.drawImage(a,x,y,sw,a.height*u)
   if(edge<H)k.drawImage(a,0,a.height-120,a.width,120,x,edge-1,sw,H-edge+1)
   k.fillStyle='#ffdda7'
   for(let i=0;i<90;i++){
     const t=random(i,1),q=Y+7+194*t
     const px=sun+(random(i,3)-.5)*(58+t*365)+sin(i+this.clock*1.54)*8
     k.globalAlpha=max(0,sin(this.clock*(1.55+random(i,2)*2)+i*7))*.66
     k.fillRect(px,q,1+t*16*random(i,0),.75+1.55*t)
   }
   k.globalAlpha=1
   // Small flock following the bay, high enough to leave the horizon uncluttered.
   const drift=(this.clock*12+W*.18)%(W+950)-210
   for(let i=0;i<6;i++){
     const a=drift+i*37+random(i)*42,b=Y-143-51*random(i,12)+sin(i+this.clock*.54)*7
     const size=3+random(i,97)*6
     const h2=size*(.19+.36*sin(i+this.clock*4))
     k.strokeStyle='#27212b9c';k.lineWidth=size*.162;k.beginPath();k.moveTo(a-size,b-h2)
     k.quadraticCurveTo(a-size*.45,b-size*.47,a,b);k.quadraticCurveTo(a+size*.45,b-size*.47,a+size,b-h2);k.stroke()
   }
   return sun
 }
 land(k,W,H,Y,F,eye,d,xAt,sun,center,pixelRatio){
   const items=[],add=(z,x,type,h,kind=0,flip=1)=>{
     if(z<.55||z>175)return
     const p=F/z,a=xAt(z)+x*p,b=Y+eye*p
     const margin=p*(type==='park'?h*3:type==='shrub'||type==='bench'?h*2:h*.78)
     if(type==='park'?a>W: a+margin<0||a-margin>W)return
     items.push({z,x,a,b,p,type,h,kind,flip})
   }
   const time=this.clock,km=floor(d/10),pics=this.pics
   // The park opens up at intervals, with fields of grass between the groves.
   for(let n=km-2;n<km+19;n++){
     const pos=n*10,z=pos-d,grove=sin(pos*.031+.93)+.54*cos(pos*.073)
     const r=j=>random(n,j)
     add(z+r(1)*5,9+r(3)*3,'park',4.4+2.1*r(0)+1.28*grove,0,n%2?1:-1)
     if(grove>-.95||r(4)>.67)add(z+1+r(6)*3,3.27+r(5)*1.53,'palm',5.65+3.64*r(9),floor(r(2)*4),r(0)<.55?1:-1)
     if(grove>.13||r(34)>.49)add(z+6+r(10)*3,7.7+r(4)*3.1,'palm',6.54+r(3)*4.3,floor(r(22)*4),r(5)<.45?1:-1)
     if(grove>-.7){
       if(grove>1.01){
         add(z+7.96,3.65,'shrub',.64+.09*r(11),2)
         add(z+5.24,3.73,'shrub',.67+.1*r(16),2)
       }
       add(z+3+r(21)*4,5.03+r(4)*.18,'shrub',.61+.42*r(19),floor(r(20)*3),r(6)<.5?-1:1)
       if(r(13)>.28)add(z-1,7.96,'shrub',1+r(16)*.34,0)
     }
     if(n%2===0)add(z+5.03,2.92,'lamp',4.07)
     if(n%3===0)add(z+3.04,-6.13,'post',.59)
     if(n%5===2||(n%5===4&&grove>-.5)||(n%5===0&&grove>1.06))add(z+5.1,-6.06,'palm',6.26+r(8)*2.34,n%5===2?3:n%5===4?1:0,1)
     if(n%5===3)add(z+7.7,-5.74,'bench',.85)

     if(n%5===0)add(z+3,3.62,'shrub',.64+r(26)*.24,2)
   }
   for(let n=floor(d/100);n<=floor(d/100)+2;n++){
     const at=n*100+31
     add(at-d,3.13,'sign',2.61,floor(at/326)%landmarks.length)
   }
   strolling(d,time,add)
   for(const rider of this.riders){
     const z=rider.gap+this.d-d
     if(z>.56&&z<135)add(z,rider.x,'shared',1.78,{...rider,type:1})
   }
   items.sort((a,b)=>b.z-a.z)
   for(const o of items){
     const {z,x,a,b,p,type,h}=o
     if(z>78||type==='park')continue
     const dark=type==='shrub'?.51:.34
     k.globalAlpha=dark*clamp((84-z)/32,0,1)
     if(type==='palm'||type==='lamp'||type==='sign'||type==='post'){
       const dx=type==='palm'?.235:type==='sign'?.05:.075
       const span=min(z-.49,h*1.69)
       const pts=[]
       for(const t of [-1,1])for(let i=0;i<=6;i++){
         const v=span*(t<0?i:6-i)/6,rr=z-v
         pts.push([xAt(rr)+(x+v*.72+t*dx*(type==='palm'?.51:1))*F/rr,Y+eye*F/rr])
       }
       path(k,pts,'#1d2230')
       // Project a broken canopy shadow onto the ground. Each frond shares the
       // trunk's world-space tip and crosses the road with its own parallax.
       if(type==='palm'&&x<0&&z-h*1.69>-.96){
         const project=(dx,dy)=>{
           const r=max(.64,z-h*1.69+dy)
           return [xAt(r)+(x+.72*h*1.69+dx)*F/r,Y+eye*F/r]
         }
         const origin=project(0,0)
         k.globalAlpha*=.69
         for(let j=0;j<13;j++){
           const angle=j*TAU/13+o.kind*.36
           const vx=sin(angle)*h*(.23+random(j,1)*.176),vy=cos(angle)*h*.37
           const u=.15*vy,v=-.16*vx
           const list=[origin]
           for(let l=1;l<=17;l++){
             const t=l/18,w=sin(t*PI)*(.68+.27*(l%2))
             list.push(project(t*vx+u*w,t*vy+v*w))
           }
           list.push(project(vx,vy))
           for(let l=17;l>=1;l--){
             const t=l/18,w=sin(t*PI)*(.49+.34*(l%2))
             list.push(project(t*vx-u*w,t*vy-v*w))
           }
           path(k,list,'#222636')
         }
       }
     }else{
       if(type==='walker'||type==='shared'){
         const r=o.kind,cycle=type==='shared'
         // Project the wheels, body and leg shadows onto the same plane as the tyres.
         const point=(rx,ry,height=0)=>{
           const t=max(.58,z+ry-height*1.13)
           return [xAt(t)+(x+rx+.77*height)*F/t,Y+eye*F/t]
         }
         k.save()
         // Fill a union of capsules once, without dark spots at the joints.
         k.beginPath()
         const strip=(a,b,w)=>{
           const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),rad=w*p*.5
           k.moveTo(a[0]+sin(angle)*rad,a[1]-cos(angle)*rad)
           k.arc(b[0],b[1],rad,angle-PI/2,angle+PI/2)
           k.arc(a[0],a[1],rad,angle+PI/2,angle+PI*1.5)
           k.closePath()
         }
         if(cycle){
           for(const off of [-.423,.627]){
             const tyre=[]
             for(let j=0;j<=24;j++){
               const angle=j*TAU/24
               tyre.push(point(0,off+.319*sin(angle),.319*(1+cos(angle))))
             }
             for(let j=1;j<tyre.length;j++)strip(tyre[j-1],tyre[j],.035)
             strip(point(0,off),point(0,off,.32),.031)
           }
           strip(point(0,-.42,.32),point(0,.46,.65),.071)
         }
         const hip=point(0,cycle?-.15:0,.91*r.scale)
         const shoulders=point(0,cycle?.04:.026,1.37*r.scale)
         strip(hip,shoulders,.269)
         strip(shoulders,point(0,.05,1.61*r.scale),.179)
         for(const h of [-1,1]){
           const step=cycle?.165*sin(r.phase):r.type===2?.066:.285*cos(r.phase)
           const foot=point(.09*h,h*step,cycle?.285+h*.16*cos(r.phase):0)
           strip(foot,hip,.091)
           const hand=point(.17*h,cycle?.32:.089*h*cos(r.phase),cycle?1.08:r.type===2?1.58:.85)
           strip(hand,shoulders,.076)
         }
         k.fillStyle='#1e192c';k.fill()
       }else{
         const width=type==='bench'?1.07:1.5
         k.save();k.translate(a,b);k.transform(1,.015,1,1,0,0)
         ellipse(k,0,0,width*p,p*.076,'#14172c')
       }
       k.restore()
     }
   }
   k.globalAlpha=1
   const seg=(l,r,n,f,h=0)=>[[l,n],[r,n],[r,f],[l,f]].map(([x,z])=>[xAt(z)+x*F/z,Y+(eye-h)*F/z])
   // A low granite coping continues down to the water. Short joints catch the light.
   for(let i=floor(d/3)+54;i>=floor(d/3);i--){
     const f=(i+1)*3-d,n=max(.55,i*3-d)
     if(f<=n)continue
     const a=seg(-6.4,-6.11,n,f,.19),b=seg(-6.4,-6.11,n,f)
     path(k,[b[1],a[1],a[2],b[2]],i%3?'#716369':'#75686a','#716469',1)
     path(k,a,'#c7af98','#c9b397',.76)
     if(n>1)path(k,[a[0],a[1],b[1]],null,'#31293891',.014*F/n)
   }
   for(const o of items){
     const {z,a,b,p,type,h,kind,flip}=o,l=h*p
     k.globalAlpha=clamp((175-z)/48,0,1)*(1-clamp((z-14)/185,0,.57))
     if(type==='shared'||type==='walker'){
       k.globalAlpha*=clamp(((type==='shared'?135:115)-z)/21,0,1)
       const bearing=Math.atan(slope(d+z)-slope(d))
       this.people.paint(k,o,W,H,F,Y,eye,center,bearing,pixelRatio)
     }else if(type==='park'){
       k.save();k.translate(a,b);k.scale(flip,1)
       k.drawImage(pics.park,0,0,2172,398,flip===1?0:-5.46*l,-l,5.46*l,l);k.restore()
     }else if(type==='palm'){
       const [sx,sy,sw,sh,base]=palms[kind]
       k.save();k.translate(a,b);k.scale(flip,1)
       k.drawImage(pics.palms,sx,sy,sw,sh,(sx-base)*l/sh,-l,l*sw/sh,l);k.restore()
     }else if(type==='shrub'){
       const [sx,sy,sw,sh]=shrubs[kind],u=l*sw/sh
       k.drawImage(pics.park,sx,sy,sw,sh,a-u*.5,b-l,u,l)
     }else{
       k.save();k.translate(a,b);k.scale(p,p)
       const metal=gradient(k,-.071,0,.071,0,'#a98267','#534942','#292931','#22232a','#49474c')
       k.fillStyle=metal;k.fillRect(-.048,-h,.096,h)
       if(type==='sign'){
         k.drawImage(this.signs[kind],-.69,-h,1.38,.64)
       }else if(type==='lamp'){
         k.fillRect(-.079,-.47,.158,.47)
         path(k,[[.037,-h+.6],[.012,-h+.38],[-.12,-h+.23],[-.65,-h+.044],[-.86,-h+.04]],null,'#3d3838',.057)
         path(k,[[-1.15,-h+.072],[-1.08,-h+.023],[-.48,-h+.023],[-.58,-h+.112],[-1.12,-h+.112]],'#33303a')
         k.fillStyle='#ffdeb0';k.fillRect(-1.106,-h+.106,.459,.033)
         const g=k.createRadialGradient(-.88,-h+.115,.012,-.88,-h+.115,.55)
         g.addColorStop(0,'#ffd09976');g.addColorStop(1,'#ffb75b00')
         k.fillStyle=g;k.fillRect(-1.46,-h-.45,1.16,1.13)
       }else if(type==='post'){
         k.fillRect(-.098,-.6,.196,.42);k.fillStyle='#f4b76c';k.fillRect(-.09,-.55,.18,.077)
       }else if(type==='bench'){
         for(const p of [-.6,.6])path(k,[[p,0],[p,-.42],[p+.11,-.8]],null,'#453735',.066)
         for(let i=0;i<4;i++){
           k.fillStyle=i%2?'#905637':'#a86e4e'
           k.fillRect(-.85,-.82+i*.116,1.7,.101)
         }
         path(k,[[-.87,-.45],[.89,-.45],[.89,-.39],[-.87,-.39]],'#6c4a3f')
       }
       k.restore()
     }
   }
   k.globalAlpha=1
   const mist=k.createRadialGradient(sun,Y,0,sun,Y,372)
   mist.addColorStop(0,'#ffd39640');mist.addColorStop(1,'#ffb29100')
   k.fillStyle=mist;k.fillRect(sun-372,Y-372,744,744)
 }
 cyclist(k,x,y,p,phase,lean){
   const i=round(phase*48)%48,u=p*1.707/587
   k.save();k.translate(x,y)
   ellipse(k,0,-p*.007,p*.101,p*.018,'#16131b89')
   k.save();k.transform(1,.02,-.56,-.28,0,0)
   ellipse(k,0,-.42*p,.055*p,.44*p,'#19172a70')
   ellipse(k,0,-1.067*p,.226*p,.694*p,'#19172a60')
   ellipse(k,0,-1.796*p,.119*p,.153*p,'#19172a50');k.restore()
   k.rotate(lean)
   k.drawImage(this.pics.peloton,(i%8)*320,(i>>3)*656,320,656,-145*u,-642*u,320*u,656*u)
   k.restore()
 }
 cockpit(k,W,H,narrow){
   const a=this.cadence*TAU
   const size=max(W/2085,.84-narrow*.41),x=W*.5
   k.save();k.translate(x+sin(a)*1.6,-1.8+cos(2*a)*1.4)
   k.scale(size,size)
   k.translate(0,H/size-693)
   // The crank and the rider on the follow camera use exactly the same phase.
   for(const f of [-1,1]){
     k.save()
     const stroke=f*cos(a)
     k.translate(f*(285+24*stroke),682-134*stroke)
     k.scale(f*(.95+.093*stroke),1)
     k.rotate(-.12)
     const skin=gradient(k,-117,20,115,80,'#4f2a25','#98573e','#bf805e','#89513f','#472830')
     ellipse(k,0,159,116,208,skin)
     const cloth=gradient(k,-113,69,116,67,'#101621','#252335','#373745','#191b29','#080f19')
     k.fillStyle=cloth;k.beginPath()
     k.moveTo(-116,77);k.bezierCurveTo(-52,45,66,52,118,84);k.lineTo(147,443);k.lineTo(-169,440);k.fill()
     k.beginPath();k.moveTo(-114,89);k.quadraticCurveTo(-6,51,119,97);k.strokeStyle='#63697677';k.lineWidth=2;k.stroke()
     k.restore()
   }
   k.translate(0,524);k.rotate(.012*this.bars+sin(a)*.0025);k.translate(0,-524)
   k.drawImage(this.pics.bars,-1086,0,2172,724)
   const screen=gradient(k,0,288,0,393,'#a3acaf','#808785','#565b62')
   path(k,[[-54,292],[54,292],[61,392],[-61,392]],screen)
   k.fillStyle='#17212b';k.textAlign='center'
   k.font='600 47px Inter, Arial, sans-serif';k.fillText(this.speed.toFixed(1),0,343,106)
   k.fillRect(-53,351,106,2)
   k.font='600 22px Inter, Arial, sans-serif';k.fillText((this.d/1000).toFixed(2)+' km',0,379,104)
   k.restore()
 }
}
