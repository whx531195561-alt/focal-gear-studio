import {ratioAt,times} from './lens.js?v=6'
import {rotation} from './engine.js?v=6'
import {display,paint,pocketImage} from './finish.js?v=6'

function upsideDown(image){
 const {data,width,height}=image
 const flipped=new ImageData(width,height)
 new Uint32Array(flipped.data.buffer).set(new Uint32Array(data.buffer).slice().reverse())
 return flipped
}
const pivot=([x,y,z],[yaw=0,pitch=0,roll=0],[dx=0,dy=0,dz=0]=[])=>{
  const m=rotation(yaw,pitch,roll),a=m.elements
  return m.setPosition(x+dx-x*a[0]-y*a[4]-z*a[8], y+dy-x*a[1]-y*a[5]-z*a[9], z+dz-x*a[2]-y*a[6]-z*a[10])
}
const shift=(x=0,y=0,z=0)=>rotation(0,0,0).setPosition(x,y,z)
const travel=(t,from,to)=>Math.min(1,Math.max(0,(t-from)/(to-from)))
function seat(height,offset,t){
 if(!t||t<.001)return false
 const width=Math.min(1,4*t)
 return shift(0,height+offset,0).multiply(rotation(0,0,0).makeScale(width,t,width)).multiply(shift(0,-height,0))
}
const angle=(value,range)=>((value??.5)-.5)*range
export function baseOf(i){return [-50,-73,-26,-70.5,-23.6][i]}

// All dimensions are in the camera frame. Small accessories are schematic.
export function addGear(g,k){
 const {part,panel,box,group,disk,side,bottom,flatText,slot,black,body,rubber,coal,metal,brass,gap,edge,ring,slate,white,orange,gloss,deep,optic,green}=k
 const i=g.index,luna=i===1,ace=i===2,x6=i===0,base=baseOf(i)
 const gold=g.mat(0xffcd31,.42,4),titanium=g.mat(0x6d727c,1.13,7)
 const ivory=g.mat(0xe4e2dc,.68,5)
 // The battery is a separate solid; terminals only emerge when the pack slides out.
 if(x6||ace||i===4){
   const dir=x6?-1:1,w=x6?35:31,h=x6?44:32,y=x6?-18.5:-2,edgeX=x6?25:36
   part('cell',()=>{
     const xc=dir*(edgeX-w/2)
     box(xc,y,0,w,h,14,2.53,1.35,black)
     box(xc,y,0,w-2.3,h-2,14.2,1.81,.8,coal)
     panel(xc,y,7.24,w*.81,h*.83,1.02,edge)
     flatText(x6?'Insta360':ace?'ACE PRO':'OSMO',xc,y+h*.155,7.38,18,4.8,'#efeff4',710,0x1b1d22)
     flatText('Li-ion',xc,y-.33,7.38,10.9,2.85,'#b2b4b8',500,0x1b1d22)
     for(let j=0;j<4;j++)panel(xc-2.01,y-h*.14-j*1.34,7.33,w*.52-j*1.48,.52,.2,metal)
     panel(xc+dir*(w/2-2.5),y,7.28,1.44,h*.68,.44,orange)
     group([dir*(edgeX-w),y,0],[-90*dir,0,0],()=>{
       panel(0,0,.21,11.8,20,1,gap)
       for(let j=-2;j<3;j++)panel(0,j*3.13,.52,7.67,1.9,.22,brass)
     })
   })
 }
 if(luna||i===3){
   const Y=luna?65:59.4,fw=luna?41:24.6
   const tint=g.mat(0x13232b,.63,2,2,paint(192,192,(ctx,w,h)=>{
      const gr=ctx.createLinearGradient(0,0,w,h)
      ;['#060918','#314449','#1b1c31','#060b17','#231434'].forEach((c,j)=>gr.addColorStop(j*.25,c))
      ctx.fillStyle=gr;ctx.fillRect(0,0,w,h)
   }))
   part('filter',()=>{
     box(0,Y,15.88,fw,21,2.62,5.18,1.08,ring)
     panel(0,Y,17.31,fw-1.36,19.6,4.4,black)
     for(const x of luna?[-8.35,8.35]:[0]){
       disk(x,Y+.6,17.38,luna?7.3:8.2,.38,.16,titanium)
       disk(x,Y+.6,17.62,luna?6.97:7.85,.28,.08,tint)
     }
     flatText('ND16',0,Y-8.03,17.65,7.6,2.07,'#f3e9cf',650,0x141518)
     panel(fw/2-2.8,Y-5,17.45,1.7,2,.29,gold)
   })
   if(!luna)part('grip',()=>{
     box(0,base-26,0,30.78,52.3,25.42,6.6,4.4,body,11,6)
     box(0,base-3.3,0,30.68,5.81,25.51,2.2,1.01,edge)
     panel(0,base-6.55,12.84,11.35,1.09,.52,black)
     for(let j=0;j<4;j++)panel(-3.84+2.58*j,base-6.52,12.93,1.87,.51,.24,j<3?green:metal)
     for(let j=0;j<19;j++)panel(0,base-12-j*1.32,12.81,21.24,.6,.27,coal)
     flatText('OSMO',0,base-43,12.77,15,4.5,'#909399',700,0x323337)
     bottom(base-52,()=>disk(0,0,.37,4.3,.86,.27,black))
   })
 }
 if(i===4){
   // Iris leaves travel underneath the removable glass ring.
   const x=18.25,y=5.4
   for(let layer=0;layer<2;layer++)for(let j=0;j<8;j++)part('blade'+layer+j,()=>{
     const a=j*Math.PI/4
     group([x+4.33*Math.cos(a),y+4.33*Math.sin(a),(layer?19.6:22.61)+j*.004],[0,0,j*45],()=>{
       box(0,0,0,1.93,3.28,.07,.31,.024,j%2?ring:metal,3,1)
     })
   })
 }
 if(ace||i===4)part('adaptor',()=>{
   box(0,base-2.25,0,44.28,4.83,16.34,2.33,1.52,edge)
   box(0,base-5.01,0,38.65,3.47,14.17,1.52,.61,rubber)
   for(const sign of [-1,1]){
     box(sign*19,base-2.2,0,3.92,8,12,1.5,.78,metal)
     panel(sign*18.97,base-3.33,6.13,2.44,3,1,ace?orange:slate)
     side(sign,4.4,base-10,0,()=>{
       disk(0,0,0,6.38,3.6,.55,black)
       disk(0,0,1.77,4.68,1.2,.36,titanium)
       disk(0,0,2.36,3.81,.35,.12,deep)
     })
   }
   side(1,0,base-10,0,()=>{
     disk(0,0,0,2.52,17,.49,metal)
     disk(0,0,9.2,4.64,3.7,.91,ring)
     box(0,0,12.26,3.8,13.18,4.15,1.79,1.19,rubber)
   })
 })
 if(x6)part('pole',()=>{
   bottom(base,()=>{
     disk(0,0,3,9,6.41,.72,edge)
     disk(0,0,5,9.08,1.32,.28,gold)
     for(let i=0;i<3;i++){
       disk(0,0,17+i*22,5.96+.58*i,23,.49,i===1?titanium:metal)
       disk(0,0,27+i*22,6.89+.69*i,3.5,.48,black)
     }
     disk(0,0,89,9.41,36,1.92,rubber)
     disk(0,0,73.35,9.48,1.54,.33,gold)
     for(let j=0;j<7;j++)disk(0,0,101-j*1.41,9.48,.81,.27,coal)
   })
   group([0,base-83,9.43],[0,0,-90],()=>flatText('Insta360',0,0,0,14.2,3.8,'#d0d1d4',630,0x25262b))
 })
 if(i!==3){
   const top=base,light=luna?ivory:edge
   part('tripod',()=>{
     bottom(top,()=>{
       disk(0,0,2.48,10,5.03,.89,black)
       disk(0,0,4.33,10.22,1.34,.29,luna?slate:gold)
       disk(0,0,8.57,11.51,7.35,1.26,light)
     })
   })
   for(let j=0;j<3;j++)part('foot'+j,()=>{
     group([0,top-10,0],[j*120+22,0,0],()=>{
       box(0,-20,6.8,10.2,42,6.31,3.82,2.14,light,6)
       box(0,-38.6,6.8,10.12,5.62,6.55,2.14,1.2,rubber,6)
       panel(0,-18.5,10.04,6,25,2,luna?white:coal,.23,.59)
       for(let k=0;k<3;k++)panel(0,-26-k*1.66,10.19,4.2,.61,.29,luna?slate:metal)
     })
   })
 }
}

export function updateGear(g,s){
 const i=g.index,L=i===1,x6=i===0,A=i===2,Y=L?65:59.4,B=baseOf(i)
 const M={},rot=(p,y=0,x=0,z=0,d)=>pivot(p,[y,x,z],d)
 const {front=0,back=0,usb=0,battery=0,pole=0,tripod=0,guard=0,screen=0,filter=0,zoom=0,mount=0,iris=0}=s
 if(x6){
   M.front=rot([0,27,16],4*front,0,165*front,[0,3*front,45*front])
   M.back=rot([0,27,-16],-4*back,0,-165*back,[0,3*back,-45*back])
   M.pole=seat(B,0,pole)
 }else if(L||i===3){
   const pan=angle(s.pan,130),tilt=angle(s.tilt,56)
   M.pan=rot([0,Y,0],pan)
   M.tilt=M.pan.clone().multiply(rot([0,Y,0],0,-tilt))
   M.filter=filter<.003?false:M.tilt.clone().multiply(rot([0,Y,16],0,0,(1-filter)*12,[0,4*(1-filter),39*(1-filter)]))
   M.screen=L?rot([0,0,16],12*screen,0,-7*screen,[53*travel(screen,.12,1),7*screen,22*travel(screen,0,.52)]):rot([0,1,16],0,0,-90*screen,[0,0,1.06*screen+1.95*Math.sin(Math.PI*screen)])
   const joystick=L?[-6.05,-39,14]:[-7.5,-41,14]
   M.stick=rot(joystick,pan*.24,-tilt*.61,0,[pan*.017,tilt*.033,0])
   M.zoom=L?shift(0,2.85*zoom,0):shift(0,0,-.21*zoom)
   if(!L)M.grip=seat(B,0,s.grip)
 }else{
   const p=A?[16.82,7.04,20]:[18.25,5.4,20]
   M.guard=rot(p,0,0,(A?90:117)*travel(guard,0,.72),[0,3*guard,37*guard])
   M.adaptor=seat(B,0,mount)
   if(A){
     M.screen=rot([0,23.42,-14.81],0,180*screen,0)
     M.wind=shift(25*s.wind,0,18*travel(s.wind,.27,1))
   }else for(let l=0;l<2;l++)for(let j=0;j<8;j++){
     const a=j*Math.PI/4,d=(1-iris)*2.12-.97
     const blade=shift(Math.cos(a)*d,Math.sin(a)*d,0)
     M['blade'+l+j]=iris<.01?false:l?blade:M.guard.clone().multiply(blade)
   }
 }
 if(x6||A||i===4){
   const dx=(x6?-53:46)*battery
   M.battery=shift(dx,0,0)
   M.cell=battery>.001?M.battery:false
   M.usb=x6?rot([25,-26,0],0,0,108*usb):rot([-36,16,0],0,0,-103*usb)
   if(i===4)M.power=M.usb
 }
 if(i!==3){
   const lift=x6?-106*pole:i===1?0:-13.7*mount
   M.tripod=seat(B,lift,Math.min(1,tripod*3))
   for(let j=0;j<3;j++){
     const a=120*j+22
     M['foot'+j]=tripod<.001?false:M.tripod.clone().multiply(shift(0,B-10,0)).multiply(rotation(a,0,0)).multiply(rotation(0,-58*travel(tripod,.26,1),0)).multiply(rotation(-a,0,0)).multiply(shift(0,10-B,0))
   }
 }
 g.articulate(M)
 // The glass turns mechanically. UVs are expressed in the fixed camera frame.
 if(g.rotor){
    const {start,end,x,y}=g.rotor
    for(let j=start;j<end;j+=8){
       g.v[j+6]=.5+(g.v[j]-x)/52
       g.v[j+7]=.5-(g.v[j+1]-y)/52
    }
 }
 // Update the small live screen only when the chosen lens or orientation changes.
 const portrait=false, flip=A&&screen>.5
 const factor=ratioAt(i,zoom),zoomStep=factor>1?factor:0
 const dark=s.power>.5
 const signature=[portrait,flip,zoomStep,filter>.96,dark,Math.round(iris*8)].join('/')
 if(g.screenSignature===signature)return
 g.screenSignature=signature
 for(const {face,img,ratio,mode,quality,original,rotor} of g.displays){
    if(rotor){
      const label=zoomStep?times(factor):quality
      g.materials[face].tex=dark?null:g.lastPhoto?pocketImage(g.lastPhoto,label,{review:true}):!zoomStep&&filter<.96?original:pocketImage(img,label,{factor,dim:filter>.96})
      continue
    }
    if(g.lastPhoto&&!dark&&mode!=='mono'){
       const image=display(g.lastPhoto,ratio,mode,quality,{portrait,review:true})
       g.materials[face].tex=flip&&mode==='wave'?upsideDown(image):image
       continue
    }
    const q=zoomStep>0?times(factor):iris>0?'F'+(2+iris*2).toFixed(1):quality
    g.materials[face].tex=dark?null:(!portrait&&!zoomStep&&filter<.96&&!iris)?original:display(img,ratio,mode,q,{portrait,factor,dim:filter>.96})
    if(!dark&&flip&&mode==='wave')g.materials[face].tex=upsideDown(g.materials[face].tex)
 }
 g.textureVersion++
}
