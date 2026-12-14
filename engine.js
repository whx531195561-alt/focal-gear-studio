import { Matrix4, Euler, Vector3 } from './lib/three.core.min.js'

export const PI=Math.PI, rad=d=>d*PI/180
export const rotation=(yaw,pitch,roll)=>new Matrix4().makeRotationFromEuler(new Euler(rad(pitch),rad(yaw),rad(roll),'ZXY'))
export function project(m,point,focus){
  const v=new Vector3(...point).applyMatrix4(m)
  const scale=1/(1-v.z/focus)
  return [v.x*scale,v.y*scale,v.z]
}
export class Geometry {
  constructor(){
    this.v=[];this.f=[];this.materials=[];this.matrix=new Matrix4()
  }
  mat(color,shine=.5,grain=4,kind=0,tex=null){
    return this.materials.push({color,shine,grain,kind,tex})-1
  }
  group(pos,angles,fn){
    const save=this.matrix
    this.matrix=save.clone().multiply(rotation(...angles).setPosition(...pos))
    fn()
    this.matrix=save
  }
  vertex(x,y,z,nx,ny,nz,u=.5,v=.5){
    const a=this.matrix.elements
    this.v.push(x*a[0]+y*a[4]+z*a[8]+a[12],x*a[1]+y*a[5]+z*a[9]+a[13],x*a[2]+y*a[6]+z*a[10]+a[14],
       nx*a[0]+ny*a[4]+nz*a[8],nx*a[1]+ny*a[5]+nz*a[9],nx*a[2]+ny*a[6]+nz*a[10],u,v)
    return this.v.length/8-1
  }
  join(A,B,n,m){
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      this.f.push(A+i,A+j,B+i,m, A+j,B+j,B+i,m)
    }
  }
  cap(A,n,front,m){
    for(let i=1;i<n-1;i++)this.f.push(A,A+i+(!front?1:0),A+i+(front?1:0),m)
  }
  // Rounded rectangle swept through a sequence of parallel profiles.
  box(x,y,z,w,h,d,r,b,m,N=8,K=4,face=m){
    let prev=-1
    r=Math.min(w/2,h/2,r)
    b=Math.min(b,r,d/2)
    const n=4*(N+1)
    for(let step=0;step<=2*K+1;step++){
      let back=step<=K,phi=(step-K-(back?0:1))/K*PI*.5
      let R=r-b+b*Math.cos(phi),Z=z+(back?-1:1)*(d*.5-b)+b*Math.sin(phi)
      const id=this.v.length/8
      for(let side=0;side<4;side++)for(let i=0;i<=N;i++){
        let a=(side+i/N)*PI*.5,ca=Math.cos(a),sa=Math.sin(a)
        let X=(side===0||side===3?1:-1)*(w*.5-r)+R*ca,Y=(side<2?1:-1)*(h*.5-r)+R*sa
        this.vertex(x+X,y+Y,Z,ca*Math.cos(phi),sa*Math.cos(phi),Math.sin(phi),.5+X/(w-2*b),.5-Y/(h-2*b))
      }
      if(prev<0)this.cap(id,n,false,m)
      else this.join(prev,id,n,m)
      prev=id
    }
    this.cap(prev,n,true,face)
  }
  disk(x,y,z,r,d,b,m,face=m,N=12){
    this.box(x,y,z,2*r,2*r,d,r,b,m,N,3,face)
  }
  // [radius, depth, angle of normal to the radial plane, optional knurl amplitude]
  lathe(x,y,z,profile,m,N=80,cycles=0){
    let prev=-1
    for(const [r,d,el,amp=0] of profile){
      const id=this.v.length/8
      for(let j=0;j<N;j++){
        const a=j*2*PI/N,ca=Math.cos(a),sa=Math.sin(a),nr=Math.cos(rad(el))
        const ripple=amp*Math.cos(a*cycles),slope=-cycles*amp*Math.sin(a*cycles)/Math.max(r,.01)
        this.vertex(x+(r+ripple)*ca,y+(r+ripple)*sa,z+d,nr*(ca+sa*slope),nr*(sa-ca*slope),Math.sin(rad(el)),.5+ca*r/profile[0][0]/2,.5-sa*r/profile[0][0]/2)
      }
      if(prev>=0)this.join(prev,id,N,m)
      prev=id
    }
    if(profile.at(-1)[0]<.08)this.cap(prev,N,true,m)
  }
  dome(x,y,z,r,depth,m){
    const profile=[]
    for(let i=0;i<=18;i++){
      let a=(1-i/18)*PI*.47
      profile.push([Math.max(.008,r*Math.sin(a)),depth*Math.cos(a),90-a*180/PI])
    }
    this.lathe(x,y,z,profile,m,96)
  }
}

export class Studio {
  static async create(data){
    try{
      if(!data)data=await (await fetch(new URL('./lib/optics.wasm',import.meta.url))).arrayBuffer()
      const {instance}=await WebAssembly.instantiate(data)
      return new Studio(instance.exports)
    }catch{
      const js=await import('./lib/optics.js')
      const renderer=new Studio(js)
      renderer.portable=true
      return renderer
    }
  }
  constructor(core){
    this.core=core;this.mem=core.memory;this.g=null
  }
  reserve(pos){
    if(pos>this.mem.buffer.byteLength)this.mem.grow(Math.ceil((pos-this.mem.buffer.byteLength)/65536))
  }
  prepare(g){
    if(g===this.g)return
    this.g=g
    const V=this.core.__heap_base.value,F=V+4*g.v.length,M=F+4*g.f.length,view=M+36*g.materials.length,mat4=view+4*g.v.length
    let t=mat4+64
    this.reserve(t+g.materials.reduce((n,m)=>n+(m.tex?.data.length||0),0))
    const buffer=this.mem.buffer
    new Float32Array(buffer,V,g.v.length).set(g.v)
    new Int32Array(buffer,F,g.f.length).set(g.f)
    g.materials.forEach(({color,shine,grain,kind,tex},i)=>{
      const addr=M+i*36
      new Float32Array(buffer,addr,6).set([color>>16,(color>>8)&255,color&255,shine,grain,kind])
      new Uint32Array(buffer,addr+24,3).set([tex?t:0,tex?.width||0,tex?.height||0])
      if(tex){new Uint8Array(buffer,t,tex.data.length).set(tex.data);t+=tex.data.length}
    })
    this.offset=t;this.mat4=mat4;this.args=[V,g.v.length/8,F,g.f.length/4,M,mat4,view,t]
  }
  draw(g,ctx,width,height,scale,matrix,cx=0,cy=0,detail=true){
    this.prepare(g)
    const out=this.offset+width*height*28
    this.reserve(out+width*height*4)
    if(ctx.canvas.width!==width||ctx.canvas.height!==height){ctx.canvas.width=width;ctx.canvas.height=height}
    new Float32Array(this.mem.buffer,this.mat4,16).set(matrix.elements)
    this.core.render(...this.args,out,width,height,scale,g.focal,cx,cy,detail?1:0)
    const arr=new Uint8ClampedArray(this.mem.buffer,out,width*height*4)
    ctx.putImageData(new ImageData(arr,width,height),0,0)
  }
}
