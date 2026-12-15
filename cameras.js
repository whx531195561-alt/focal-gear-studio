import {addGear} from './gear.js?v=7'
import {Geometry} from './engine.js?v=7'
import {opticalGlass,display,pocketImage,label,engraving,symbol,paint} from './finish.js?v=7'

export const pose=[
  {extent:100,focal:337,angle:[-29,7,-15],image:'drift',scene:'deep',thumb:[-24,6,-8]},
  {extent:168,focal:510,angle:[-23,3,-13],image:'lights',scene:'polar',thumb:[-19,4,-7]},
  {extent:82,focal:238,angle:[-23,12,-10],image:'drift',scene:'deep',thumb:[-15,8,-4]},
  {extent:145,focal:510,angle:[-25,4,-14],image:'lights',scene:'polar',thumb:[-19,4,-6]},
  {extent:82,focal:232,angle:[-24,12,-11],image:'drift',scene:'deep',thumb:[-15,8,-4]}
]
export function makeModel(index,img){
 const g=new Geometry(),P=pose[index]
 Object.assign(g,P)
 const m=g.mat.bind(g),box=g.box.bind(g),disk=g.disk.bind(g),group=g.group.bind(g)
 const part=g.part.bind(g)
 g.index=index;g.displays=[]
 const panel=(x,y,z,w,h,r,col,b=.08,d=2*b+.015,N=9)=>box(x,y,z-d/2,w,h,d,r,b,col,N,3)
 const flatText=(txt,x,y,z,w,h,color='#96979b',weight=600,bg=0x292a2d)=>{
    const face=m(bg,.12,2,0,label(txt,color,w/h,weight))
    panel(x,y,z,w,h,.04,face,.01,.04,1)
 }
 const side=(sign,x,y,z,fn)=>group([sign*x,y,z],[sign*90,0,0],fn)
 const rear=fn=>group([0,0,0],[180,0,0],fn)
 const top=(y,fn)=>group([0,y,0],[0,-90,0],fn)
 const bottom=(y,fn)=>group([0,y,0],[0,90,0],fn)
 const coal=m(0x24252a,.43,8),body=m(0x323337,.58,13),edge=m(0x1b1d22,.77,7),gap=m(0x08090c,.09,2)
 const gloss=m(0x0c0d11,.45,1,1),rubber=m(0x25262b,.25,11),black=m(0x141518,.35,6),deep=m(0x111318,.58,5)
 const metal=m(0x47484c,.92,9),ring=m(0x33353b,.8,5),silver=m(0xa1a4a8,.78,4),chrome=m(0x949798,1.3,5)
 const white=m(0xe5e6e9,.22,5),ice=m(0xf6f7fa,.12,4),slate=m(0xb0b1b8,.25,4)
 const red=m(0xf63021,.1,0,3),orange=m(0xff6215,.08,0,3),teal=m(0x30dafa,.15,1,3),green=m(0x58ffb1,.1,0,3)
 const brass=m(0xc3974d,.93,4)
 const carbon=m(0x33353a,.52,10,4),grill=m(0x313238,.22,5,5),optic=m(0x0a0c17,1,1,2,opticalGlass())
 const ui=(ratio,mode,q)=>m(0x080a10,.34,1,1,display(img,ratio,mode,q))
 function screen(x,y,z,w,h,r,mode,quality){
    const rotor=index===3&&mode==='pocket'
    const face=rotor?m(0x080a10,.34,1,1,pocketImage(img,quality)):ui(w/h,mode,quality)
    g.displays.push({face,img,ratio:w/h,mode,quality,original:g.materials[face].tex,rotor})
    const start=g.v.length
    box(x,y,z,w,h,.11,r,.035,gloss,14,2,face)
    if(rotor)g.rotor={start,end:g.v.length,x,y}
 }
 function socket(y,light=false){
    bottom(y,()=>{
      disk(0,0,.15,5,.5,.2,light?slate:edge)
      for(let j=0;j<4;j++)disk(0,0,.39+j*.06,4-j*.42,.13,.04,j%2?gap:metal)
      for(const k of [-1,1])panel(k*11,0,.17,4,8,1.8,gap)
    })
 }
 function slot(x,y,z,w,h,light=false){
    panel(x,y,z,w,h,h*.45,light?slate:edge,.12,.31)
    panel(x,y,z+.07,w-.7,h-.6,(h-.6)*.5,gap,.07)
    panel(x,y,z+.13,w*.7,.6,.26,metal,.05)
 }
 function lens(x,y,z,r,depth,id,big=true){
 
    group([x,y,z],[0,0,0],()=>{
      const lat=(a,material,n=96,cycles=0)=>g.lathe(0,0,0,a.map(([R,Z,E,A=0])=>[R*r,Z*depth,E,A*r]),material,n,cycles)
      lat([[1,-.24,0],[1,.11,0],[.982,.17,39],[.955,.205,83],[.62,.205,90]],black)
      lat([[.976,.16,0],[.97,.24,32],[.94,.263,86],[.88,.264,90]],ring)
      disk(0,0,depth*.24,r*.848,1.1,.24,deep)
      disk(0,0,depth*.326,r*.64,.33,.075,metal)
      disk(0,0,depth*.36,r*.603,.38,.161,black)
      g.dome(0,0,depth*.362,r*.492,1.4,optic)
      part(id,()=>{
      disk(0,0,depth*.284,r*.92,1.02,.142,ring)
      group([0,0,depth*.213],[180,0,0],()=>{
        disk(0,0,.18,r*.841,.42,.15,black)
        disk(0,0,.39,r*.687,.24,.08,metal)
        disk(0,0,.54,r*.618,.24,.06,deep)
        g.dome(0,0,.68,r*.535,.61,optic)
      })
      lat([[.92,.25,0],[.92,.47,0],[.91,.5,25],[.87,.55,63],[.75,.56,88],[.69,.55,90]],deep)
      lat([[.923,.275,3,.006],[.922,.43,0,.019],[.885,.51,39,.014],[.85,.54,79,.011],[.834,.55,90]],coal,big?240:104,big?24:13)
      lat([[.824,.50,0],[.822,.58,16],[.786,.604,81],[.685,.606,90],[.674,.59,120]],edge)
      lat([[.718,.58,0],[.716,.606,17],[.7,.62,84],[.675,.615,90]],metal)
      disk(0,0,.564*depth,.698*r,.08*depth,.01,gap)
      g.dome(0,0,depth*.55,r*.686,depth*.47,optic)
      })
    })
 }
 function x6(){
   // Sculpted shell, split face plates and the textured wrap-around grip.
   box(0,0,0,50,100,25.25,10.4,5.25,carbon,14,8)
   for(const q of [1,-1])group([0,0,0],[q===1?0:180,0,0],()=>{
     box(0,0,10.85,48.3,98.45,4.2,9.4,2.04,gap,13,6)
     box(0,0,11.26,47.78,98.0,4.04,9.2,1.97,body,14,6)
     lens(0,27.35,13.06,18.45,7.42,q===1?'front':'back')
   })
   // Screen surround, capacitive controls and lower status bar.
   part('view',()=>{
     panel(0,-20.22,13.39,44,55.94,6.44,gap,.35,.95,14)
     panel(0,-20.22,13.58,43.7,55.62,6.35,gloss,.34,.93,14)
     screen(0,-20.14,13.67,37.52,46.98,4.25,'sphere','8K·50')
   })
   for(const s of [-1,1]){
      panel(s*16.76,11.43,13.36,6.24,4.71,2,gap)
      panel(s*16.76,11.45,13.48,5.88,4.37,1.93,rubber,.16,.55)
      if(s<0)panel(s*16.76,11.45,13.54,4.1,2.3,1.02,coal,.08)
   }
   panel(0,-48.28,12.92,8.6,.62,.3,teal)
   rear(()=>{
     panel(0,1.8,13.39,17.4,12.64,4.6,edge)
     panel(0,2,13.51,16.95,12.07,4.32,grill,.14)
     panel(0,-1.65,13.61,6.2,2.96,1.4,black)
     group([0,-16.25,13.32],[0,0,-90],()=>flatText('Insta360  X6',0,0,0,21.3,4,'#ccced3',650,0x333439))
     part('view',()=>{
       panel(0,-32.81,13.39,10.3,6.12,2.43,black)
       panel(0,-32.8,13.98,9.16,5.56,2.23,ring,.5,1.1)
     })
     panel(0,-39.26,13.34,7.5,1.23,.6,teal)
   })
   for(const s of [-1,1])side(s,24.91,0,0,()=>{
     panel(0,34.36,.34,10.3,11.93,3.2,gap,.32,1)
     panel(0,34.36,.64,9.92,11.58,3.05,ring,.48,1.15)
     panel(0,34.9,.72,6.17,7.24,1.43,grill)
     panel(0,27.61,.23,6.44,2.24,1,gap)
     if(s===1){
       panel(0,0,.28,12.32,32.2,3.9,gap)
       panel(0,0,.41,11.87,31.74,3.7,rubber)
       part('power',()=>{
         panel(0,8.6,1.28,9.52,10.8,2.65,coal,.75,1.75)
         panel(0,8.6,1.32,9,9.4,2,m(0x292b31,.32,4,0,symbol('power')))
       })
       part('shutter',()=>{
         disk(0,-7.74,.49,5.85,.45,.19,black)
         disk(0,-7.74,.8,5.2,.43,.1,red)
         disk(0,-7.74,1.05,4.8,.75,.35,ring)
       })
     }else{
       for(let a=0;a<2;a++)for(let j=0;j<4;j++)disk(1.33-a*2.66,21.52-j*1.99,.14,.61,.24,.08,gap)
     }
     const len=s===1?16:47
     panel(0,-42.0+len*.5,.32,15.6,len,2.54,gap)
     if(s===1)slot(0,-34,.355,9.2,3.66)
     else for(let i=0;i<5;i++)panel(i*1.7-3.4,-4,.35,1.08,3.51,.18,brass)
     part(s===1?'usb':'battery',()=>{
     if(s===1)box(0,-34,-.24,15.05,15.39,1.41,2.3,.58,rubber)
     panel(0,-42.0+len*.5,.54,15.08,len-.53,2.43,carbon)
     panel(0,-35,.74,8.23,7.37,1.91,black,.3,1.24)
     panel(0,-35,1.04,5.92,5.51,1.15,m(0x303136,.34,6,0,symbol('slot')))
     })
   })
   top(49.89,()=>{panel(0,0,.35,13.6,6,2,black);panel(0,0,.4,12,4.9,1.42,grill)})
   socket(-50)
 }
 function gimbal(luna){
    const main=luna?white:body, front=luna?ice:ring,edge1=luna?slate:edge, line=luna?slate:gap
    const off=luna?-25:-22.5
    box(0,off,0,31,96,25.8,7.1,6,main,12,6)
    box(0,off,10.8,28.5,89,5.5,5.7,2.7,main,12,5)
    const base=luna?19:21
    top(base,()=>{
      disk(0,0,2.6,11.8,5.5,1.36,main)
      disk(0,0,5.6,10.9,1,0.3,line)
      disk(0,0,8.91,11.1,6.1,1.22,main)
      disk(0,0,11.79,10,1,.42,front)
    })
    const headY=luna?65:59.4,headW=luna?42:27
    part("pan",()=>{
    group([0,(headY+base+9)/2,-8],[0,-21,0],()=>{
      box(0,0,0,14.4,headY-base-5,7.1,3.5,2.2,luna?white:coal)
    })
    box(0,headY,-12,headW+5.8,14.2,8.2,5.9,3.08,luna?white:coal)
    for(const s of [-1,1]){
      side(s,headW/2,headY,0,()=>{
          disk(0,0,1,11.6,4,.85,line)
          disk(0,0,2.13,11.6,3.8,1.12,front)
          disk(0,0,4,10.9,.43,.19,main)
          box(-s*7.15,0,.8,16.2,16.5,5.12,5.6,1.72,main)
      })
    }
    })
    part('tilt',()=>{
    box(0,headY,0,headW,luna?24:26,24,7.9,5.8,main,14,7)
    if(luna){
      panel(0,headY,12.34,38.62,20.8,6.87,slate,.44,1.12)
      panel(0,headY,12.7,38.12,20.43,6.62,gloss,.39,1.14)
      for(const s of [-1,1])part(s>0?'wide':'tele',()=>{
        const X=s*8.34,R=s>0?7.3:6.38
        disk(X,headY,12.91,R,.57,.26,ring)
        disk(X,headY,13.22,R-.41,.42,.18,deep)
        disk(X,headY,13.46,R-1,.44,.19,edge)
        g.dome(X,headY,13.57,R-1.21,1.4,optic)
      })
      panel(-.59,headY+5.65,12.96,3,2.61,1,m(0x375583,.44,2,1))
      flatText('LEICA',0,headY-7.69,12.95,7,2,'#cbc9cb',400,0x111115)
    }else{
      panel(0,headY,12.19,22.91,18.8,4.9,metal,.42,1.01)
      panel(0,headY,12.53,22.47,18.3,4.46,gloss,.32,.73)
      panel(0,headY,12.79,15.62,12.54,3.3,chrome,.26,.57)
      panel(0,headY,12.93,15.11,12.08,3.02,ring,.14,.4)
      disk(0,headY,13.04,5.67,.39,.14,deep)
      disk(0,headY,13.23,5.04,.44,.19,coal)
      g.dome(0,headY,13.5,4.74,1.1,optic)
    }
    })
    rear(()=>{
      panel(0,off-3,13.46,20.65,59.4,4.23,line,.2)
      panel(0,off-3,13.68,20.17,59,4.14,main,.27,.74)
      for(let i=0;i<7;i++)panel(0,off+17-i*1.23,13.77,11,.54,.23,luna?slate:black,.08)
      flatText(luna?'Insta360':'OSMO',0,off-5,13.75,16,4,luna?'#73757d':'#90959d',700,luna?0xe5e6e9:0x323337)
      panel(0,off-23,13.98,11,5.24,2.45,front,.3,.7)
    })
    panel(0,off+15,13.75,28,49,4.3,line,.26,.57)
    panel(0,off+15,13.98,27.7,48.6,4.1,main,.32,.86)
    const screenY=luna?0:1
    if(luna){
      panel(0,0,14.13,22,20,4,slate)
      panel(0,0,14.31,19,17,3.5,white)
      for(let k=-2;k<=2;k++)disk(k*2.75,0,14.41,.93,.35,.1,brass)
    }
    part('screen',()=>{
    box(0,screenY,16,50.3,30.5,5.91,4.32,1.45,main,12)
    panel(0,screenY,19.14,48.18,28.38,3.77,gloss,.24,.6)
    screen(0,screenY,19.27,44.55,25.15,2.05,'pocket',luna?'8K·30':'4K·60')
    if(luna){
      panel(0,-15,18.3,23.1,4.15,1.9,white,.5,1.22)
      for(const x of [-5.3,5.3])panel(x,-15,18.86,9.53,2.63,1.31,slate,.32,.75)
      for(const s of [-1,1])panel(s*19.25,0,13.06,3.75,15,1.51,slate,.13,.58)
    }
    })
    if(luna){
      flatText('Insta360',0,-24,14.12,15.64,4.01,'#878a90',600,0xe5e6e9)
    }else for(const x of [-6.62,6.62])part(x<0?'zoom':'panKey',()=>{
      disk(x,-21,14.01,4.38,.57,.24,coal)
      const knob=m(0x47484d,.47,4,0,symbol(x<0?'zoom':'C'))
      disk(x,-21,14.32,3.72,.63,.28,knob)
    })
    if(!luna){
      panel(0,-53,13.91,24.83,31.8,4.32,deep,.4,.9)
      panel(0,-53,14.12,24.36,31.33,4.16,rubber,.42,1.01)
      flatText('OSMO',0,-61,14.18,14.32,5.27,'#121214',700,0x25262b)
      panel(0,-33.4,13.96,8.46,2.35,.92,black,.25,.58)
      panel(0,-33.4,14.08,7.64,1.79,.75,grill)
      disk(-8,-33.3,13.84,.68,.29,.1,green)
      part('stick',()=>{
        disk(-7.5,-41.08,14.3,6.9,1.68,.72,ring)
        disk(-7.5,-41.08,15.26,5.62,1.4,.49,black)
        disk(-7.5,-41.08,16.63,3.85,2.18,.57,coal)
        disk(-7.5,-41.08,18.26,4.5,1.76,.6,ring,m(0x525259,.57,6,0,symbol('pips')))
      })
      part('shutter',()=>{
        disk(6.74,-41.1,14.38,4.79,.74,.29,gap)
        disk(6.74,-41.1,14.89,4.06,1.31,.49,ring)
        disk(6.74,-41.1,15.54,2.81,.26,.12,orange)
        disk(6.74,-41.1,15.67,2.21,.23,.09,coal)
      })
    }else{
      panel(0,-46,14.13,26,28.3,4.9,slate,.31,.77)
      panel(0,-46,14.31,25.32,27.68,4.55,ice,.42,1.05)
      part('stick',()=>{
        disk(-6.05,-39.05,14.68,5.18,1,.26,slate)
        disk(-6.05,-39.05,15.38,4.85,1.14,.36,orange)
        disk(-6.05,-39.05,16,4.53,1.77,.43,white,m(0xdedfe1,.36,5,0,symbol('pips')))
      })
      part('shutter',()=>{
        disk(-6.05,-51.01,14.7,3.67,1.1,.46,slate)
        disk(-6.05,-51.01,15,3.42,1.09,.35,white)
        disk(-6.05,-51.01,15.61,.85,.21,.08,red)
      })
      part('zoom',()=>{
        panel(5.81,-45.7,14.86,10.11,17.7,4,slate,.42,1.16)
        panel(5.81,-45.7,15.4,9.6,17.19,4,white,.62,1.42)
        panel(5.81,-45.7,16.28,8.21,11,2.5,slate,.67,1.47)
        panel(5.81,-46,16.89,8,6.17,1.9,ice,.56,1.22)
      })
      panel(5.81,-35,15.12,4,.72,.35,green)
    }
    for(const s of [-1,1])side(s,15.21,0,0,()=>{
      panel(0,9,.56,7.13,2.73,1.32,line,.21,.56)
      for(let i=0;i<4;i++)disk(-2.1+1.4*i,9,.64,.54,.3,.12,black)
      if(luna)part('power',()=>{panel(0,-51,.65,9.2,17,4.3,slate);disk(0,-55,.78,3.22,1.31,.38,orange)})
      else slot(0,-59,.41,10.3,3.15)
    })
    bottom(off-47.9,()=>slot(0,0,.4,10.7,3.6,luna))
 }
 function action(ace){
    const w=72,h=ace?52:47.2,x=ace?16.82:18.25,y=ace?7.04:5.4
    box(0,0,0,w,h,24,7.21,4.34,carbon,13,6)
    box(0,0,8.32,w-.33,h-.33,8.71,7.04,3.79,body,12,6)
    box(0,0,-9.16,w-.28,h-.28,7.77,6.88,2.91,edge,12,6)
    if(ace){
      rear(()=>{
        panel(0,0,13.13,65,43,4.94,black,.35,.93)
        flatText('Insta360',0,1,13.25,23,6,'#64676d',600,0x141518)
        for(const s of [-1,1])side(s,12,22,-13.8,()=>disk(0,0,0,1.83,12,.46,metal))
      })
    }
    part(ace?'screen':'view',()=>rear(()=>{
      if(ace)box(0,0,13.94,68,47.7,2.9,5.3,1.21,ring,11)
      group([0,0,ace?2.16:0],[0,0,0],()=>{
      panel(0,0,13.36,68,h-4.21,5.18,gloss,.34,.83)
      screen(0,0,13.45,60.36,34.27,2.8,'wave',ace?'4K·60':'4K·120')
      if(ace)for(const s of [-1,1])panel(31.8*s,0,13.59,.66,21,.31,ring)
      })
    }))
    if(ace){
      panel(x,y,14.62,35.21,35.07,8.47,gap,1.65,3.8)
      box(x,y,15.66,34.89,34.88,7.52,8.27,2.4,edge,12)
      disk(x,y,19.48,13,.55,.2,deep)
      g.dome(x,y,19.7,9.72,1.27,optic)
      part('guard',()=>{
      panel(x,y,19.69,33.36,33.36,8.21,ring,.52,1.07)
      panel(x,y,19.85,32.5,32.5,8.23,red,.35,.79)
      panel(x,y,19.96,30.68,30.68,7.82,deep,.2,.5)
      disk(x,y,20.15,15.16,.78,.24,ring,m(0x24252a,.35,3,0,engraving(true)))
      disk(x,y,20.57,12.31,.52,.21,black)
      disk(x,y,20.88,11.31,.54,.22,ring)
      g.dome(x,y,20.89,10.79,3.5,optic)
      })
      part('view',()=>{
      panel(-19.66,6,13.09,22.24,28,3.26,gap,.46,1.1)
      screen(-19.66,6,13.28,18.38,24.1,1.94,'mono')
      panel(-19.5,-8.02,13.18,11.06,.86,.41,red)
      })
      panel(-14.6,-18.2,13.18,37.71,10.23,2.6,edge,.44,.91)
      panel(-14.6,-18.2,13.57,36.4,9.47,2.23,body,.44,1.11)
      flatText('Insta360',-24.64,-18.51,13.66,15.22,3.96,'#eeeeee',700,0x323337)
      flatText('Ace',-12.91,-18.52,13.69,7.12,3.53,'#fff',600,0xd8211c)
      flatText('Pro 2',-4.74,-18.52,13.69,9.11,3.86,'#fefefe',600,0x141519)
      panel(19.53,-18,13.11,27.42,10.86,3.1,black,.52,1.23)
      for(let i=-4;i<=4;i++)slot(19.53+i*2.2,-18,13.19,1.63,1.34)
      part('wind',()=>{
        box(19.53,-18,13.84,26.42,9.85,2.02,2.82,.85,ring)
        panel(19.53,-18,14.98,25.16,8.82,2.65,grill,.45,1.12)
      })
    }else{
      part('view',()=>{
        panel(-17.69,3.2,12.87,31.4,34.57,2.59,black,.27,.66)
        panel(-17.69,3.2,13.09,31.2,34.36,2.5,gloss,.25,.69)
        screen(-17.69,3,13.21,26.6,26.6,1.9,'wave','4K·120')
      })
      flatText('ACTION',-22.7,-17.9,12.79,19.28,5.16,'#111216',500,0x323337)
      flatText('6',27.95,-17.61,12.81,7.5,9,'#141518',600,0x323337)
      panel(-6.8,-17.77,12.95,9.27,5.78,1.9,gloss,.25,.61)
      panel(-6.8,-17.77,13.09,5.6,3.76,1.2,white)
      disk(x,y,13.01,18,.87,.32,gap)
      disk(x,y,14.87,17.63,3.95,.41,edge)
      disk(x,y,16.89,15.59,.43,.18,ring)
      g.dome(x,y,16.99,10.52,2.67,optic)
      part('guard',()=>{
      g.lathe(x,y,16.12,[[17.17,-1.3,0],[17.86,-.61,0,.21],[17.8,2.74,0,.22],[17.28,3.53,45],[16.82,3.75,90]],coal,240,60)
      disk(x,y,19.67,16.98,.89,.41,metal)
      disk(x,y,20,16.49,.56,.2,deep,m(0x25252a,.36,4,0,engraving()))
      disk(x,y,20.26,10.61,.51,.23,gap)
      disk(x,y,20.56,10.19,.39,.19,ring)
      g.dome(x,y,20.77,9.9,1.91,optic)
      })
    }
    for(const s of [-1,1])side(s,w/2-.12,0,0,()=>{
       panel(0,-2,.29,17.29,h-11,2.4,gap)
       if(s<0)slot(0,-8,.35,10,4)
       else for(let i=-2;i<3;i++)disk(i*2,3,.32,.7,.2,.06,brass)
       part(s<0?(ace?'power':'usb'):'battery',()=>{
       panel(0,-2,.58,16.84,h-11.52,2.28,rubber,.3,.74)
       if(s<0)part('power',()=>disk(0,5,.92,5.1,1.38,.46,ring,m(0x363638,.4,1,0,symbol('power'))))
       else {panel(0,8,1.02,12.42,6,1.87,edge,.35,.77);panel(0,8,1.45,10,4.36,1.87,body)}
       panel(0,-12,.86,9.25,4.64,1.1,grill)
       })
    })
    top(h/2-.1,()=>{
       part('shutter',()=>{
         disk(-19.4,0,.35,7.3,1.01,.36,edge)
         disk(-19.4,0,.86,6.35,.72,.3,red)
         disk(-19.4,0,1.29,5.82,1.16,.43,ring)
       })
       for(let x=-1;x<=1;x++)slot(x*9+10,1,.39,7.48,1.74)
    })
    part('mount',()=>{
      bottom(-h/2+.12,()=>{
         panel(0,0,.58,45.53,14,2.71,black,.41,1)
         panel(0,0,.91,28,7.86,2.6,ring)
         for(const s of [-1,1])panel(s*18.3,0,1.01,5.7,10.2,1.5,edge)
      })
    })
 }
 if(index===0)x6()
 else if(index===1||index===3)gimbal(index===1)
 else action(index===2)
 addGear(g,{part,panel,box,group,disk,side,bottom,flatText,slot,black,body,rubber,coal,metal,brass,gap,edge,ring,slate,white,orange,gloss,deep,optic,green})
 return g.finish()
}
