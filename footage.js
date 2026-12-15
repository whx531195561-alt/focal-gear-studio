// Photo-only edge correction. Keep the live field of view fixed.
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
