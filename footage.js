// Center of the running retriever in the graded source, sampled at 4 Hz.
// Use the media clock so the subject follows the same path after a loop,
// after switching tabs, and on devices that present fewer frames.
const x=[.19,.22,.30,.34,.38,.40,.45,.52,.58,.64,.69,.728,.743,.78,.795,.788,.804,.808,.813,.808]
const y=[.458,.469,.469,.473,.482,.49,.498,.505,.51,.514,.514,.516,.517,.517,.512,.51,.5,.502,.507,.506]
// Eye line in a 260px proxy, measured every sixth of a second. Blend
// from whole-body framing toward the face only when zooming in.
const headX=[69,78,86,96,106,116,128,136,146,157,170,181,191,201,207,213,220,224,228,231,233,232,231,230,229,230,229]
const headY=[25,27,26,26,30,31,33,36,37,37,39,42,43,42,40,42,42,40,40,39,36,35,34,33,32,32,32]
function eye(samples,t){
 const p=Math.min(samples.length-1.001,Math.max(0,t*6-.5)),i=Math.floor(p)
 return samples[i]+(samples[i+1]-samples[i])*(p-i)
}
function track(samples,t){
 const p=Math.min(samples.length-1.001,Math.max(0,t*4+.5)),i=Math.floor(p)
 return samples[i]+(samples[i+1]-samples[i])*(p-i)
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function videoCrop(id,f,ratio,zoom,pan,tilt,follow,lock){
 const W=f.videoWidth,H=f.videoHeight
 const w=Math.min(W,H*ratio)/zoom,h=w/ratio
 let cx=.5,cy=.5
 if(id==='dog'){
   const t=f.currentTime
   const dogX=track(x,t),dogY=track(y,t)
   if(follow){
     const close=clamp((zoom-1.85)/3.6,0,1)
     const faceX=eye(headX,t)/260,faceY=(506+eye(headY,t)*320/78)/H
     cx=(dogX+Math.min(.053,w/W*.073))*(1-close)+(faceX+.055*w/W)*close
     if(!lock)cy=(dogY-.018/zoom)*(1-close)+(faceY+.07*h/H)*close
   }else{
     // Allow the dog to run across the frame. Only pan when the cut
     // would otherwise take it out of the safe area on a narrow screen.
     cx=clamp(.5,dogX-.29*w/W,dogX+.29*w/W)
   }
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
