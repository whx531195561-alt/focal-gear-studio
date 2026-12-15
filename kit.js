// Per-camera controls. Every accessory has its own reversible travel or joint.
import {normAt,ratioAt,times,stops} from './lens.js?v=6'
const pieces={
 front:['屏幕侧镜片','镜片','旋出','装回','已锁定','已取下'],
 back:['背侧镜片','镜片','旋出','装回','已锁定','已取下'],
 battery:['可拆电池','电池','抽出','推回','已装入','已抽出'],
 usb:['接口盖','舱盖','打开','合上','已合上','已打开'],
 pole:['伸缩自拍杆','长杆','伸出','收回','未安装','已伸出'],
 tripod:['折叠脚架','支架','展开','收起','未安装','已展开'],
 remote:['图传遥控屏','分离','取下','装回','已吸附','已分离'],
 flip:['翻转屏','翻转','翻起','合上','0°','180°'],
 portrait:['旋转屏','竖屏','转至竖屏','转至横屏','横屏','竖屏'],
 pan:['云台转向','转向','向右转','向左转','左转','右转'],
 tilt:['镜头俯仰','俯仰','向上仰','向下俯','俯拍','仰拍'],
 tele:['双摄变焦','变焦','切至 3×','回到 1×','1×','15×'],
 zoom:['变焦按键','变焦','拉近','拉远','1.0×','2.0×'],
 filter:['磁吸减光镜','滤镜','吸附','取下','未安装','ND16'],
 grip:['续航手柄','手柄','装上','取下','未安装','已安装'],
 guard:['镜头保护镜','镜片','旋出','装回','已锁定','已取下'],
 wind:['防风罩','防风','滑出','装回','已安装','已滑出'],
 mount:['快拆底座','快拆','扣上','取下','未安装','已安装'],
 iris:['可变光圈','光圈','收小','开大','F2.0','F4.0']
}
const perModel=[
 ['front','back','battery','usb','pole','tripod'],
 ['remote','pan','tilt','tele','filter','tripod'],
 ['flip','guard','wind','battery','mount','tripod'],
 ['portrait','pan','tilt','zoom','filter','grip'],
 ['guard','iris','battery','usb','mount','tripod']
]
const partsSVG={
 '镜片':'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M9 12a3 3 0 0 1 3-3',
 '电池':'M7 5h10a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1 M9 2h6 M13 8l-3 5h4l-3 5',
 '舱盖':'M5 4h14v9H5z M5 13l-3 6h14l3-6 M10 17h2 M9 8.5h6a1.5 1.5 0 0 1 0 3H9a1.5 1.5 0 0 1 0-3',
 '长杆':'M2 19l8-8 3 3-8 8z M11 12l7-7m-6 8 7-7 M16 3l5 5 M7 14l3 3',
 '支架':'M7 4h10v4H7z M12 8v13M9 8 3 20M15 8l6 12M11 2h2',
 '分离':'M3 8V3h13v3M6 16H3v-4 M7 9h14v10H7z M10 12h3M18 16h-3',
 '翻转':'M4 3h16v8H4z M4 11l-2 9h16l2-9M7 14h8M7 17h4',
 '竖屏':'M8 4h8v16H8z M3 12a9 9 0 0 1 2-6 M1 6h4v4M21 12a9 9 0 0 1-2 6 M23 18h-4v-4',
 '转向':'M5 7 2 10l3 3 M19 7l3 3-3 3 M2 10h5M17 10h5 M9 4h6v12H9z M7 20h10',
 '俯仰':'M8 4 5 1 2 4 M8 20l-3 3-3-3M5 2v20M10 6h11v12H10z M13 9l5 3-5 3z',
 '变焦':'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5M7 10h7M10.5 6.5v7',
 '滤镜':'M3 5h15v14H3z M21 7v10M7 12l4-4M9 16l6-6',
 '手柄':'M8 6h8l1 2v11l-2 2H9l-2-2V8z M10 6V2h4v4M10 10h4M10 16h4',
 '防风':'M2 8h10a3 3 0 1 0-3-3 M3 12h16a2.5 2.5 0 1 0-2.5-2.5 M2 16h10a3 3 0 1 1-3 3',
 '快拆':'M3 5h18v5H3z M6 10v4h12v-4M10 14v6h4v-6M8 17h8M7 7.5h2',
 '光圈':'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M11 2l5 9M20 6l-5 10M22 12H9M13 22 8 13M4 18 9 8M2 12h6M9 8h12M4 16h11'
}
export const kits=perModel.map(keys=>keys.map(key=>{
 const [name,icon,on,off,start,end]=pieces[key], id=({portrait:'screen',remote:'screen',flip:'screen',tele:'zoom'})[key]||key
 return {key,id,name,on,off,start,end,path:partsSVG[icon],home:['pan','tilt'].includes(id)?.5:0}
}))
export const makeDefault=i=>Object.fromEntries([...kits[i].map(p=>[p.id,p.home]),['power',0],['zoom',0]])
export const readout=(p,v)=>{
 if(['tilt','pan'].includes(p.id)){
  const d=Math.round((v-.5)*(p.id==='pan'?130:56))
  return (d>0?'+':'')+d+'°'
 }
 if(p.key==='flip'||p.key==='portrait'&&v>0&&v<1)return Math.round(v*(p.key==='flip'?180:90))+'°'
 if(p.id==='iris')return 'F'+(2+2*v).toFixed(1)
 if(p.key==='tele')return times(ratioAt(1,v))
 if(p.key==='zoom')return times(ratioAt(3,v))
 return v<=.001?p.start:v>=.999?p.end:Math.round(v*100)+'%'
}
export const nextValue=(p,v)=>{
 if(p.key==='tele')return normAt(1,stops[1].find(z=>z>ratioAt(1,v))||1)
 return p.home===.5?(v>.501?0:1):v>=.5?0:1
}
export const actionName=(p,v)=>p.key==='tele'?'切至 '+readout(p,nextValue(p,v)):nextValue(p,v)?p.on:p.off
export const pieceFor=(id,i)=>kits[i].find(p=>p.id===(
 id.startsWith('blade')?'iris':id.startsWith('foot')?'tripod':
 ({cell:'battery',adaptor:'mount',stick:'pan',panKey:'pan',wide:'zoom',tele:'zoom'})[id]||id
))

export function setPart(s,id,value){
 s[id]=Math.min(1,Math.max(0,value))
 // Keep the microphone clear of the rotating guard, and the support attached.
 if(id==='guard'&&'wind' in s&&value>0)s.wind=1
 if(id==='wind'&&value<.94)s.guard=0
 if(id==='tripod'&&'mount' in s&&value>0)s.mount=1
 if(id==='mount'&&value<.98)s.tripod=0
}
export function opened(i){
 const s=makeDefault(i)
 for(const p of kits[i])setPart(s,p.id,({pan:.83,tilt:.72,pole:.48,iris:.65,zoom:i===1?normAt(1,3):1})[p.id]??1)
 return s
}

// Views for working on one component and for inspecting the full assembly.
export function benchView(i,id,s,compact){
 const horizontally=i===2||i===4
 const d=1+(compact?-.065:0)
 const aim=(yaw,pitch,roll,mag,x=0,y=0,z=0)=>({yaw,pitch,roll,mag:mag*d,center:[x,y,z]})
 const gearHeight= i===0?106*s.pole+40*s.tripod:i===1?45*s.tripod:i===3?52*s.grip:15*s.mount+41*s.tripod
 if(id==='all'||id==='tripod'||id==='mount'||id==='pole'||id==='grip'){
   if(horizontally){
     const hi=(i===2?26:23.6)+(s.screen||0)*45,lo=24+gearHeight
     return aim(-34,11,-3,Math.min(.97,88/(hi+lo+8),s.battery?.65:1.12),s.battery*16,(hi-lo)/2)
   }
   const dx=i===1?s.screen*16:i===0?s.battery*-12:0
   const mag=i===0?Math.min(s.battery||s.front||s.back?.82:1.02,105/(102+gearHeight)):Math.min(1.01,157/(153+gearHeight))
   return aim(i===0?-42:-26,7,-4,mag,dx,-gearHeight*.5)
 }
 if(i===0){
   if(id==='front'||id==='back')return aim(id==='front'?-49:131,6,-6,.982,0,1,id==='front'?20:-20)
   if(id==='battery')return aim(29,9,4,.9,-24,-5,0)
   if(id==='usb')return aim(-50,19,-5,1.14,12,-16)
 }
 if(i===1||i===3){
   if(id==='screen')return i===1?aim(-13,4,-5,1.06,18,0,8):aim(-16,5,-6,1.04,0,0)
   if(id==='filter')return aim(-33,6,-5,1.62,0,41,5)
   if(id==='zoom')return aim(-5,5,-5,1.03,i===1?s.screen*19:0,1)
   return aim(id==='pan'?-12:-43,8,-4,1.44,0,34)
 }
 if(id==='screen'){
   const t=s.screen
   return aim(-138+106*t,10,-3,Math.min(1,86/(66+45*t)),0,20*t,-6)
 }
 if(id==='battery')return aim(-31,11,-4,.7,21,0)
 if(id==='usb')return aim(42,20,4,.85,-19,0)
 if(id==='guard')return aim(-54,11,-7,.93,7,1,12)
 if(id==='wind')return aim(-13,13,-3,.92,7,-6,0)
 return aim(-16,7,-3,1.63,15,5,19+35*s.guard)
}
