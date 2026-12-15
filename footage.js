// Four coordinates per keyframe: centre of mass and head, measured on a
// 280 × 158 proxy every four frames of the 30 fps cut. Match the actual
// decoded frame on a seek or loop, even if the device skipped frames.
const path=[
 // Wait and turn toward the throw
 [114,101,125,74],[114,101,125,74],[114,101,125,74],[114,101,125,74],
 [114,101,125,74],[114,101,125,74],[114,101,125,74],[112,101,122,75],
 [111,101,119,76],[109,101,114,77],[105,102,110,78],[100,104,101,79],
 [97,105,98,80],[97,104,97,78],[98,101,82,76],[95,100,71,69],
 // Sprint past the camera
 [95,97,62,57],[96,91,65,51],[101,89,62,50],[109,90,69,51],
 [118,89,75,51],[120,88,62,49],[118,93,49,51],[113,97,42,58],
 [110,97,37,51],[105,91,41,47],[102,89,46,46],[105,89,58,59],
 [113,90,73,63],[117,86,88,61],[127,86,107,62],[135,86,127,69],
 // Turn, collect, and come back
 [144,85,148,65],[149,85,153,66],[149,80,155,65],[139,77,156,65],
 [128,77,157,63],[128,79,156,72],[121,80,142,85],[111,80,125,89],
 [105,80,121,88],[101,80,117,86],[99,79,114,87],[100,80,113,88],
 [106,82,118,90],[106,85,121,91],[110,86,126,86],[110,85,137,84],
 [115,85,144,83],[122,85,151,82],[124,85,155,81],[126,84,157,78],
 [127,83,157,74],[130,83,158,74],[130,84,160,79],[132,86,161,79],
 [128,86,163,84],[131,86,163,81],[126,89,160,79],[127,87,159,82],
 [126,88,157,78],[125,88,155,69],[120,88,149,65],[119,84,147,59],
 [118,86,147,58],[127,85,150,58],[136,87,166,69],[134,92,181,73],
 [139,86,181,63],[142,81,172,48],[141,83,168,48],[133,83,166,58],
 [127,83,165,63]
]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function sample(frame,k){
 const t=clamp(frame/4,0,path.length-1),i=Math.floor(t),s=t-i
 const a=path[Math.max(0,i-1)][k],b=path[i][k]
 const c=path[Math.min(i+1,path.length-1)][k],d=path[Math.min(i+2,path.length-1)][k]
 return b+.5*s*((c-a)+s*((2*a-5*b+4*c-d)+s*(3*(b-c)+d-a)))
}
export function videoCrop(id,f,ratio,zoom,pan,tilt,follow,lock){
 const W=f.videoWidth,H=f.videoHeight
 const w=Math.min(W,H*ratio)/zoom,h=w/ratio
 let cx=.5,cy=.5
 if(id==='dog'){
   const t=Math.round(30*(f.frameTime??f.currentTime))
   const bodyX=sample(t,0)/280,bodyY=sample(t,1)/158
   const headX=sample(t,2)/280,headY=sample(t,3)/158
   // At wide angles leave room for the paws and the toy. As the user
   // zooms, gradually place the head at the optical centre.
   const close=clamp((.54-w/W)/.36,0,1)
   const face=clamp((zoom-1)/2.5,0,1)
   if(follow){
     const lead=.23+.77*close
     cx=bodyX+(headX-bodyX)*lead
     if(!lock)cy=bodyY+(headY-bodyY)*(.19+.81*face)
     if(t>106&&t<150)cx+=Math.sin((t-106)*Math.PI/44)*.074*(1-close)
   }else{
     // Wider compositions have a dead zone in which the dog can run.
     // Protect the head from the crop on tall and square screens.
     const limit=Math.min(.37*w/W,.5*w/W-Math.min(.22*w/W,.084))
     cx=clamp(.5,headX-limit,headX+limit)
   }
 }else if(id==='ride'){
   // Keep the sunset just left of centre in the narrowest framing.
   cx=.5-.06*clamp((.55-w/W)/.31,0,1)
   cy=.5-.055*clamp(zoom-1,0,1)
 }
 return {sx:clamp((cx+pan)*W-w*.5,0,W-w),sy:clamp((cy-tilt)*H-h*.5,0,H-h),sw:w,sh:h}
}
export function drawVideo(k,w,h,f,view){
 if(k.canvas.width!==w||k.canvas.height!==h){k.canvas.width=w;k.canvas.height=h}
 const {sx,sy,sw,sh}=view.crop
 k.imageSmoothingEnabled=true
 k.imageSmoothingQuality='high'
 k.drawImage(f,sx,sy,sw,sh,0,0,w,h)
 if(view.density>0){
    k.fillStyle='rgba(0,7,14,'+view.density+')';k.fillRect(0,0,w,h)
 }
}
export function correctEdges(k,w,h,amount,world){
 if(amount<.0001||w<2||h<2)return
 const bytes=4*w*h,addr=world.out||world.start
 world.expand(addr+2*bytes)
 const {memory,correct}=world.core
 const frame=k.getImageData(0,0,w,h)
 new Uint8Array(memory.buffer,addr,bytes).set(frame.data)
 correct(addr,addr+bytes,w,h,amount)
 k.putImageData(new ImageData(new Uint8ClampedArray(memory.buffer,addr+bytes,bytes),w,h),0,0)
}
