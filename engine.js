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
    this.segments=[];this.version=0;this.textureVersion=0;this.v=[];this.f=[];this.materials=[];this.matrix=new Matrix4()
  }
  // Record a rigid subassembly in the shared vertex buffer. Innermost picks win.
  part(id,fn){
    const item={id,start:this.v.length,first:this.f.length}
    this.segments.push(item)
    fn()
    item.end=this.v.length;item.last=this.f.length
  }
  finish(){
    this.v=Float32Array.from(this.v); this.f=Int32Array.from(this.f)
    this.rest=this.v.slice()
    this.hits=new Array(this.f.length/4).fill('')
    for(const p of this.segments)this.hits.fill(p.id,p.first/4,p.last/4)
    return this
  }
  articulate(matrices){
    const r=this.rest,v=this.v
    for(const part of this.segments){
      const transform=matrices[part.id]
      if(transform===false){v.fill(0,part.start,part.end); continue}
      if(!transform)continue
      const a=transform.elements
      for(let i=part.start;i<part.end;i+=8){
        const x=r[i],y=r[i+1],z=r[i+2],nx=r[i+3],ny=r[i+4],nz=r[i+5]
        v[i]=x*a[0]+y*a[4]+z*a[8]+a[12]
        v[i+1]=x*a[1]+y*a[5]+z*a[9]+a[13]
        v[i+2]=x*a[2]+y*a[6]+z*a[10]+a[14]
        v[i+3]=nx*a[0]+ny*a[4]+nz*a[8]
        v[i+4]=nx*a[1]+ny*a[5]+nz*a[9]
        v[i+5]=nx*a[2]+ny*a[6]+nz*a[10]
        v[i+6]=r[i+6];v[i+7]=r[i+7]
      }
    }
    this.version++
  }
  // Projected pointer angle on a plane through the rotating LCD hinge.
  panelPoint(view,u,v,z=16){
    const a=view.elements,d=this.focal
    const x=a[2]*d,y=a[6]*d,k=a[10]*d
    const dz=a[8]*u+a[9]*v-k
    if(Math.abs(dz)<.12*d)return null
    const t=(z-k)/dz
    return [x+t*(a[0]*u+a[1]*v-x),y+t*(a[4]*u+a[5]*v-y)-1]
  }
  // Ray in body coordinates. Test even the shell so a hidden button cannot fire.
  pick(view,u,v){
    const a=view.elements, d=this.focal
    const ox=a[2]*d,oy=a[6]*d,oz=a[10]*d
    const dx=a[0]*u+a[1]*v-ox,dy=a[4]*u+a[5]*v-oy,dz=a[8]*u+a[9]*v-oz
    const vertices=this.v,faces=this.f
    let distance=Infinity,part=''
    for(let j=0;j<faces.length;j+=4){
      const A=8*faces[j],B=8*faces[j+1],C=8*faces[j+2]
      const x=vertices[A],y=vertices[A+1],z=vertices[A+2]
      const bx=vertices[B]-x,by=vertices[B+1]-y,bz=vertices[B+2]-z
      const cx=vertices[C]-x,cy=vertices[C+1]-y,cz=vertices[C+2]-z
      const px=dy*cz-dz*cy,py=dz*cx-dx*cz,pz=dx*cy-dy*cx
      const det=bx*px+by*py+bz*pz
      if(det<1e-7)continue
      const sx=ox-x,sy=oy-y,sz=oz-z
      const U=sx*px+sy*py+sz*pz
      if(U<0||U>det)continue
      const qx=sy*bz-sz*by,qy=sz*bx-sx*bz,qz=sx*by-sy*bx
      const V=dx*qx+dy*qy+dz*qz
      if(V<0||U+V>det)continue
      const t=(cx*qx+cy*qy+cz*qz)/det
      if(t>0&&t<distance){distance=t;part=this.hits[j/4]}
    }
    return part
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
    if(g===this.g&&this.textures===g.textureVersion){
      if(this.version!==g.version){
        new Float32Array(this.mem.buffer,this.args[0],g.v.length).set(g.v)
        this.version=g.version
      }
      return
    }
    this.g=g;this.textures=g.textureVersion;this.version=g.version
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
  draw(g,ctx,W,H,scale,matrix,cx=0,cy=0){
    this.prepare(g)
    // Crop empty tiles only, by an integer offset. The resolution, optical
    // center and pixel grid stay identical to a full view render.
    const a=matrix.elements,v=g.v,d=g.focal
    let l=W,r=0,t=H,b=0
    for(let i=0;i<v.length;i+=8){
      const x=v[i],y=v[i+1],z=v[i+2]
      const k=scale/(1-(a[2]*x+a[6]*y+a[10]*z)/d)
      const u=W*.5+(a[0]*x+a[4]*y+a[8]*z)*k-scale*cx
      const q=H*.5-(a[1]*x+a[5]*y+a[9]*z)*k+scale*cy
      if(u<l)l=u;if(u>r)r=u;if(q<t)t=q;if(q>b)b=q
    }
    l=Math.max(0,Math.floor(l)-3);t=Math.max(0,Math.floor(t)-3)
    r=Math.min(W,Math.ceil(r)+3);b=Math.min(H,Math.ceil(b)+3)
    const width=r-l,height=b-t
    if(ctx.canvas.width!==W||ctx.canvas.height!==H){ctx.canvas.width=W;ctx.canvas.height=H}
    else if(this.previous?.ctx===ctx)ctx.clearRect(...this.previous.rect)
    else ctx.clearRect(0,0,W,H)
    if(width<=0||height<=0)return
    this.previous={ctx,rect:[l,t,width,height]}
    const out=this.offset+width*height*28
    this.reserve(out+width*height*4)
    new Float32Array(this.mem.buffer,this.mat4,16).set(a)
    this.core.render(...this.args,out,width,height,scale,d,cx+(l+r-W)*.5/scale,cy-(t+b-H)*.5/scale,1)
    const arr=new Uint8ClampedArray(this.mem.buffer,out,width*height*4)
    ctx.putImageData(new ImageData(arr,width,height),l,t)
  }
}
