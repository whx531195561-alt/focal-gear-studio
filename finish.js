const tau=Math.PI*2
export function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const k=c.getContext('2d',{willReadFrequently:true})
  fn(k,w,h)
  return k.getImageData(0,0,w,h)
}
function rect(c,x,y,w,h,r,fill,stroke,line=2){
  c.beginPath();c.roundRect(x,y,w,h,r)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function disc(c,x,y,r,fill,stroke,line=1){
  c.beginPath();c.arc(x,y,r,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function type(c,txt,x,y,sz,color='white',weight=600){
  c.fillStyle=color;c.font=Math.round(weight/100)*100+' '+Math.round(sz)+'px Inter,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y)
}
export function label(txt,color='#ddd',ratio=4,weight=600){
  return paint(Math.round(96*ratio),96,(c,w,h)=>{
    c.font=Math.round(weight/100)*100+' 80px Inter,Arial,sans-serif'
    const size=80*Math.min(1,w*.94/c.measureText(txt).width)
    type(c,txt,w/2,h*.54,size,color,weight)
  })
}
export function symbol(id){
  return paint(128,128,c=>{
    c.lineWidth=7;c.lineCap='round';c.strokeStyle='#0e1115'
    if(id==='power'){
      c.beginPath();c.arc(64,69,31,-.99,Math.PI+.99);c.stroke()
      c.beginPath();c.moveTo(64,25);c.lineTo(64,62);c.stroke()
    } else if(id==='zoom'){
      disc(c,60,60,29,null,'#1a1b1d',5)
      type(c,'+',60,61,38,'#1a1b1d')
      c.beginPath();c.moveTo(81,81);c.lineTo(96,97);c.stroke()
    } else if(id==='pips'){
      for(let x=5;x<=128;x+=12)for(let y=5;y<=128;y+=12)disc(c,x,y,3,'#18191f','#737378',2)
    } else if(id==='slot'){
      c.beginPath();c.moveTo(42,56);c.lineTo(64,80);c.lineTo(86,56);c.stroke()
    } else type(c,id,64,68,57,'#14191c')
  })
}
function radial(c,x,y,r,stops){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  for(let i=0;i<stops.length;i++)g.addColorStop(stops[i][0],stops[i][1])
  disc(c,x,y,r,g)
}
export function opticalGlass(){
  return paint(640,640,(c,w,h)=>{
    c.translate(w/2,h/2)
    radial(c,0,0,322,[[0,'#050610'],[.48,'#090910'],[.57,'#262435'],[.62,'#0a0c15'],[.72,'#1d222e'],[.81,'#10111c'],[.92,'#171a22'],[.984,'#0c0c10'],[1,'#444a5d']])
    for(let j=0;j<19;j++)disc(c,0,0,199+j*5,null,j%3?'#242738':'#10131b',1.8)
    for(let j=0;j<6;j++){
      c.save();c.rotate(j*.75)
      const ring=c.createLinearGradient(-200,0,200,0);ring.addColorStop(0,'#030407');ring.addColorStop(.55,'#1c1f2e');ring.addColorStop(1,j===3?'#6b7797':'#39405f')
      disc(c,0,0,[315,302,206,202,187,169][j],null,ring,[5,3,7,2,5,2][j]);c.restore()
    }
    radial(c,3,-2,165,[[0,'#090d14'],[.55,'#111921'],[.63,'#0c1421'],[.92,'#05070a'],[1,'#171925']])
    radial(c,6,4,103,[[0,'#030408'],[.4,'#050712'],[.55,'#1f292f'],[.69,'#091012'],[.8,'#152633'],[.83,'#091722'],[1,'#10151f']])
    for(let n=0;n<30;n++)disc(c,6,2,44+3.75*n,null,n%4===0?'#6e86ab33':'#03040675',1.5)
    radial(c,-42,-48,92,[[0,'#5882a790'],[.55,'#24367165'],[1,'#28457b00']])
    radial(c,-7,-6,34,[[0,'#090a0f'],[.55,'#0f1d2a'],[.85,'#364366'],[1,'#222333']])
    for(const [x,y,r,color] of [[-18,-19,9,'#cbfff5'],[-9,-27,5,'#80cedd'],[31,42,37,'#2b468e'],[10,12,7,'#75a58c'],[77,80,24,'#213859'],[-53,-62,24,'#779aca']])
      radial(c,x,y,r,[[0,color],[.58,color+'99'],[1,color+'00']])
    for(let i=0;i<12;i++){
      c.beginPath();c.arc(2,0,304-i*1.32,3.1+i*.01,4.74-i*.015);c.lineWidth=2;c.strokeStyle='rgba(156,158,242,'+(.29-.021*i)+')';c.stroke()
    }
    radial(c,-150,-182,165,[[0,'#5c57bf70'],[1,'#23285b00']])
    radial(c,136,149,130,[[0,'#45617e45'],[1,'#1a346300']])
  })
}
// The rotating Pocket panel samples the same level image throughout a turn.
export function pocketImage(img,label,{factor=1,dim=false,review=false}={}){
 return paint(700,700,(k,w,h)=>{
   const ratio=Math.max(w/img.width,h/img.height)*factor
   k.drawImage(img,(w-img.width*ratio)*.5,(h-img.height*ratio)*.5,img.width*ratio,img.height*ratio)
   if(dim){k.fillStyle='#02091464';k.fillRect(0,0,w,h)}
   const y=.672*h
   rect(k,.398*w,y-22,.204*w,44,21,'#071019ad')
   disc(k,.43*w,y,7,review?'#fcdb49':'#ff4d35')
   type(k,review?'PLAY':label,.518*w,y+1,25,'white',550)
 })
}
export function display(img,ratio,mode='normal',quality='8K·50',{portrait=false,factor=1,dim=false,review=false}={}){
  if(portrait){
    const src=display(img,1/ratio,mode,quality,{factor,dim,review})
    const canvas=document.createElement('canvas')
    canvas.width=src.width;canvas.height=src.height
    canvas.getContext('2d').putImageData(src,0,0)
    return paint(src.height,src.width,(k,w,h)=>{
      k.translate(0,h);k.rotate(-Math.PI/2)
      k.drawImage(canvas,0,0)
    })
  }
  const W=ratio>1?680:500,H=Math.round(W/ratio)
  return paint(W,H,(c,w,h)=>{
    c.fillStyle='#090b0e';c.fillRect(0,0,w,h)
    if(mode==='mono'){
      c.scale(w/500,h/610)
      type(c,'▣  2h59m',205,72,45);rect(c,360,54,64,34,3,'white')
      rect(c,115,171,190,132,10,null,'white',7)
      c.fillStyle='white';c.beginPath();c.moveTo(322,213);c.lineTo(382,183);c.lineTo(382,288);c.lineTo(322,259);c.fill()
      type(c,'00:05',250,395,84);disc(c,139,513,15,'#ff4040')
      type(c,'REC',270,513,63)
      return
    }
    if(review){
      // Show the full captured frame, preserving its framing on a differently shaped LCD.
      const scale=Math.min(w/img.width,h/img.height)
      const dw=img.width*scale,dh=img.height*scale
      const cover=Math.max(w/img.width,h/img.height)*1.12
      c.save()
      c.globalAlpha=.32
      if('filter' in c)c.filter='blur(16px)'
      c.drawImage(img,(w-img.width*cover)/2,(h-img.height*cover)/2,img.width*cover,img.height*cover)
      c.restore()
      c.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh)
      const d=w*.04
      c.fillStyle='#ffffffed'
      c.beginPath();c.moveTo(d,d);c.lineTo(2*d,d*1.6);c.lineTo(d,d*2.2);c.closePath();c.fill()
      type(c,'PLAY',3.6*d,1.63*d,d*.9)
      return
    }
    const s=Math.max(w/img.width,h/img.height)*(mode==='pocket'?1.11:1)*factor
    const x=(w-s*img.width)*.5,y=(h-s*img.height)*.47
    c.drawImage(img,x,y,s*img.width,s*img.height)
    if(dim){c.fillStyle='rgba(9,21,38,.39)';c.fillRect(0,0,w,h)}
    const G=c.createLinearGradient(0,0,0,h)
    G.addColorStop(0,'#07121d77');G.addColorStop(.27,'#00000000');G.addColorStop(.78,'#00000000');G.addColorStop(1,'#06081560')
    c.fillStyle=G;c.fillRect(0,0,w,h)
    c.scale(w/500,w/500);const H=500/ratio
    c.shadowColor='#00000077';c.shadowBlur=3
    rect(c,22,25,33,27,4,'#ffffff')
    type(c,'SD',39,40,19,'#252835',800)
    type(c,'2h18m',105,40,26)
    rect(c,430,24,47,24,4,null,'white',3);rect(c,480,31,4,10,1,'white')
    rect(c,434,28,34,16,1,mode==='pocket'?'#53dd77':'white')
    const hasStrip=mode==='sphere'
    if(hasStrip){
      c.fillStyle='rgba(13,24,44,.6)';c.fillRect(0,H-93,500,94)
      c.fillStyle='#ffffff66';c.fillRect(249,H-93,2,93)
      disc(c,125,H-46,22,'#ff3430','white',3)
      rect(c,345,H-62,42,31,4,'white')
      c.fillStyle='white';c.beginPath();c.moveTo(391,H-53);c.lineTo(404,H-61);c.lineTo(404,H-32);c.lineTo(391,H-40);c.fill()
    }
    const offset=hasStrip?140:36
    rect(c,176,H-offset-23,148,46,20,'#00000070')
    type(c,quality,250,H-offset+2,hasStrip?30:24,'white',500)
    rect(c,436,H-offset-16,34,32,7,null,'white',3)
    disc(c,453,H-offset,9,null,'white',3)
    for(let i=0;i<3;i++)rect(c,20,H-offset-13+10*i,33,3,1,'white')
  })
}
export function engraving(ace=false){
 return paint(600,600,c=>{
   const words=ace?['LEICA','SUPER-SUMMARIT-A  1:2.6/13  ASPH.']:['F2.0 - 4.0','FOV 155°               1/1.1″']
   for(let j=0;j<2;j++){
     const step=j?(ace?.073:.086):.092
     for(let i=0;i<words[j].length;i++){
       c.save();c.translate(300,300);c.rotate((i-(words[j].length-1)/2)*(j?-step:step))
       type(c,words[j][i],0,(j?1:-1)*263,j&&ace?23:29,'#ddd',400);c.restore()
     }
   }
 })
}
