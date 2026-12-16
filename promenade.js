// Every traveller has a continuous position in metres along the same waterfront.
// Local indices let long rides use the same amount of work as the opening shot.
const {floor,ceil,min,max,sin,cos,abs,PI}=Math,turn=2*PI
const clamp=(a,l,h)=>min(h,max(l,a))
const mod=(i,n)=>((i%n)+n)%n
const noise=(i,s)=>{
 let x=Math.imul(i+2405,0x68e31da4)^Math.imul(s,0x7feb352d)
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 return ((x^(x>>>16))>>>0)/4294967296
}
const tracks=[1,2,0,1,0,1,2,1,0,2,1,2,0]
const positions=[0,28,61,102,139,171,215,250]
const stride=291
export const laneX=i=>(i-1)*1.58
export const gears=[16,23,30,40]
export function traffic(metres,time){
 const moving=14+3.13*time-metres,start=floor(-moving/stride)
 const riders=[]
 for(let block=start-1;block<=start+1;block++){
   for(let j=0;j<positions.length;j++){
     const id=block*positions.length+j
     const origin=moving+stride*block+positions[j]+(id?3.6*(noise(id,5)-.5):0)
     if(origin>144||origin< -12)continue
     const a=time*.316+id*8.29,b=.193*time+id*13.41
     const progress=3.13*time+1.32*sin(a)+.57*sin(b)
     const gap=origin+1.32*sin(a)+.57*sin(b)
     const speed=3.13+1.32*.316*cos(a)+.57*.193*cos(b)
     const lane=tracks[mod(id,tracks.length)]
     const style=mod(id*3+floor(id/8),8)
     const phase=progress*turn/(3.66+.26*noise(id,36))+id*1.7
     const drift=time*.83+id*11.46
     const x=laneX(lane)+.076*sin(drift)+.022*sin(phase)
     riders.push({id,lane,gap,x,speed,style,phase,roll:progress/.321+id,
       steer:.016*cos(drift)+.007*cos(phase),scale:.96+.061*noise(id,19)})
   }
 }
 return riders
}
// Plan around the rider we're catching. Reserve the entire crossing, including
// the space behind the front wheel and the following camera. Manual selections
// persist, including requests to cross a lane while a bike is alongside us.
export function passingLane(desired,bikeX,speed,riders,reserved){
 const wanted=laneX(desired)
 for(let i=0;i<riders.length;i++){
   const r=riders[i],limit=max(9,4.35+1.46*(speed/3.6-r.speed))
   if(r.gap< -5.6||(r.gap>limit&&r.id!==reserved))continue
   const side=bikeX-laneX(r.lane)
   if(desired!==r.lane){
     if(r.lane===1&&side*wanted<-.36)return side>0?2:0
     return desired
   }
   if(r.lane!==1)return 1
   if(abs(side)>.18)return side>0?2:0
   return riders[i+1]?.lane===0?2:0
 }
 return desired
}

export function strolling(d,time,add){
 // The same stride used for speed drives each foot's stance, including a
 // brief double-support phase. Pairs stay alongside each other without marching.
 for(let side=0;side<2;side++){
   const speed=side?1.23:1.06
   const offset=(side?12.7:8.4)+time*speed-d
   const period=side?43:35
   for(let n=floor(-offset/period)-1;n<=floor((122-offset)/period)+1;n++){
     const u=n+side*47,pair=mod(u,5)===0||mod(u,5)===3
     const z=offset+n*period+(n?noise(u,3)*10-4:0)
     const mid=side?6.31:-4.18
     const stroll=speed*time+.14*sin(time*.61+u)
     for(let j=0;j<1+Number(pair);j++){
       const index=u*2+j,style=mod(u*5+j*3+4,8),scale=.941+.081*noise(index,71)
       const length=1.154+.119*noise(index,61)
       const phase=stroll*turn/(length*scale)+index*1.673
       const x=mid+(pair?(j?.366:-.366):.18*sin(u*2.14))+.055*sin(time*.63+index)
       const gap=z+j*(.22+.077*cos(u+time))+.14*sin(time*.61+u)
       if(gap>.62&&gap<120)add(gap,x,'walker',1.76,{type:0,id:index*2+side,style,scale,phase,length,steer:.042*cos(time*.63+index)})
     }
   }
 }
 // Only visitors actively composing a shot linger by the seawall. Leave the
 // benches and tree pits clear, and vary standing angles along the shoreline.
 for(let i=floor(d/44)-1;i<floor(d/44)+4;i++){
   let at=18+i*44+noise(i,2)*8
   if(abs(mod(at+25,50)-12.7)<2.6)at+=4
   if(abs(mod(at,10)-5.1)<1.18)at+=2.4
   const z=at-d
   if(z>.6&&z<116)add(z,-5.55,'walker',1.75,{type:2,id:i,style:mod(2+i*3,8),scale:.948+noise(i,1)*.065,
      phase:time*.99+i*3.14,steer:-1.08-noise(i,17)*.45+.04*sin(time*.59+i)})
 }
}

// Render only the visible portion of one articulated person at a time. The
// off-axis frustum preserves changing wheel ellipses and parallax at close range.
export class Passers {
 constructor(core){
   this.core=core
   this.stamps=new Map()
   this.tiles=[128,256,512,1024].map(size=>{
     const tile=document.createElement('canvas')
     tile.width=tile.height=size
     return tile.getContext('2d',{willReadFrequently:true})
   })
 }
 begin(d,clock,still){
   this.clock=clock
   this.still=still
   for(const [key,entry] of this.stamps)if(clock-entry.used>1)this.stamps.delete(key)
 }
 paint(k,o,W,H,F,Y,eye,center,heading,pixelRatio){
   const {a,z,kind:r}=o,cycling=r.type===1
   const x=(a-center)*z/F,yaw=heading+r.steer
   // At a distance reuse only a pose for a fraction of a stride. Project its
   // live position every frame. Close passes and stills always get a fresh mesh.
   const distant=z>25&&!this.still
   let entry
   if(distant){
     const key=r.type+':'+r.id
     entry=this.stamps.get(key)
     if(!entry){
       const surface=document.createElement('canvas')
       surface.width=surface.height=192
       entry={brush:surface.getContext('2d',{willReadFrequently:true}),time:-5}
       this.stamps.set(key,entry)
     }
     entry.used=this.clock
     const interval=r.type===2?.38:z>61?.194:.096
     if(this.clock-entry.time<interval&&eye===entry.eye&&F===entry.f&&abs(entry.bearing-x/z)<.024&&abs(yaw-entry.yaw)<.065){
       const u=entry.z/z/entry.scale
       k.drawImage(entry.brush.canvas,0,0,entry.w,entry.h,a+entry.dx*u,Y+entry.dy*u,entry.w*u,entry.h*u)
       return
     }
   }
   const across=cycling?.43:.39,along=cycling?1.03:.61
   const halfX=r.scale*(abs(cos(yaw))*across+abs(sin(yaw))*along)
   const halfY=r.scale*(abs(sin(yaw))*across+abs(cos(yaw))*along)
   const near=max(.08,z-halfY),far=z+halfY
   const left=max(0,floor(center+F*(x-halfX)/(x-halfX<0?near:far))-2)
   const right=min(W,ceil(center+F*(x+halfX)/(x+halfX<0?far:near))+2)
   const top=max(0,floor(Y+F*(eye-1.9*r.scale)/(eye<1.9*r.scale?near:far))-2)
   const bottom=min(H,ceil(Y+F*eye/near)+2)
   if(right<=left||bottom<=top)return
   const quality=this.still?pixelRatio*1.82:distant?1.94:clamp(pixelRatio*1.42,1.44,1.92)
   const scale=min((distant?191:1022)/max(right-left,bottom-top),quality)
   const w=ceil((right-left)*scale),h=ceil((bottom-top)*scale)
   const addr=this.core.actor(w,h,(center-left)*scale,(Y-top)*scale,F*scale,eye,x,z,yaw,r.scale,
     r.type,r.style,r.phase%turn,(r.roll||0)%turn,r.length||1.2)
   const img=new ImageData(new Uint8ClampedArray(this.core.memory.buffer,addr,w*h*4),w,h)
   const brush=distant?entry.brush:this.tiles.find(b=>b.canvas.width>=max(w,h))
   brush.putImageData(img,0,0)
   if(distant)Object.assign(entry,{time:this.clock,eye,f:F,bearing:x/z,yaw,w,h,z,scale,dx:(left-a)*scale,dy:(top-Y)*scale})
   k.drawImage(brush.canvas,0,0,w,h,left,top,w/scale,h/scale)
 }
}
