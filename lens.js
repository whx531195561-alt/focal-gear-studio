// The body control, viewfinder, shortcuts and on-camera readout share a
// logarithmic throw. Native lens positions are separate from digital crops.
export const stops = [[1,1.5,2],[1,2,3,6,12,15],[1,1.5,2],[1,1.5,2],[1,1.5,2]]
export const maximum = cam=>cam===1?15:2
export const quantize = (cam,z)=>{
 const steps=cam===1?40:100
 return Math.max(1,Math.min(maximum(cam),Math.round(z*steps)/steps))
}
export const normAt=(cam,z)=>Math.log(quantize(cam,z))/Math.log(maximum(cam))
export const ratioAt=(cam,t=0)=>quantize(cam,maximum(cam)**t)
export const times=z=>Number(z.toFixed(3))+'×'
export function zoomName(cam,z){
 if(cam===0)return '画面裁切'
 if(cam!==1)return z===1?'原始视角':cam===2&&z===2?'2× 取景':'数码变焦'
 if(z===1)return '主摄 20 mm'
 if(z===3)return '长焦 60 mm'
 if(z===2||z===6)return '传感器裁切'
 return '数码变焦'
}
