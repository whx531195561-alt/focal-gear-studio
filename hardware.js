// Keep all geometry resident. Articulating a hinge changes vertices, while
// rotating the assembled body only changes camera uniforms.
const VS=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
uniform mat4 rotation;
uniform vec2 center, size;
uniform float scale, focus;
out vec3 N;
out vec2 UV;
void main(){
  vec3 p=mat3(rotation)*pos;
  float q=1.-p.z/focus;
  gl_Position=vec4((p.xy-center*q)*2.*scale/size,-p.z/300.,q);
  N=mat3(rotation)*normal;
  UV=uv;
}`
const FS=`#version 300 es
precision highp float;
in vec3 N;
in vec2 UV;
out vec4 frag;
uniform sampler2D art;
uniform bool printed;
uniform vec3 base;
uniform int kind;
uniform float shine, grain, scale, focus;
uniform vec2 center, size;
float spot(float x,float y){float u=1.+x*x+y*y;return 1./(u*u);}
float noiseAt(vec2 p){
 vec3 s=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 s+=dot(s,s.yzx+33.33);
 return fract((s.x+s.y)*s.z)-.5;
}
void main(){
 vec3 c=printed?texture(art,UV).rgb*255.:base;
 vec3 n=normalize(N);
 vec2 xy=(gl_FragCoord.xy-size*.5)/scale+center;
 vec2 ray=n.xy+.84*xy/focus;
 float x=ray.x,y=ray.y;
 float fr=1.-clamp(n.z-dot(n.xy,xy)/focus,0.,1.);
 fr*=fr;
 float cool=71.*fr*clamp(n.x+.3,0.,1.)+127.*spot(11.*x-10.615,2.35*y-.4935);
 float key=.95+189.*spot(10.*x+8.,1.6*y-.096)+140.*spot(3.*x+1.83,3.7*y-1.406)
    +183.*spot(1.4*x+.28,8.*y-6.8)+36.*spot(4.*x-1.96,6.*y-3.18)
    +fr*(clamp(.7*n.y-n.x,0.,1.)*131.+135.);
 if(kind==1){
   float glare=14.*smoothstep(0.,1.,.8-1.64*UV.x-1.3*UV.y-.004*xy.x);
   c=c*vec3(.97,.98,1.)+(3.+.3*cool+.4*key+glare)*shine*vec3(.9,1.,1.2);
 }else if(kind==2){
   float aperture=clamp(6.024-24.*dot(UV-.5,UV-.5),0.,1.);
   c+=shine*(aperture*(spot(4.*x-1.08,9.*y+4.05)*vec3(68,34,138)
     +spot(3.1*x+1.457,4.7*y-2.209)*vec3(38,88,128)
     +130.*spot(12.*x+7.56,13.*y-5.72)+72.*spot(30.*x+4.8,30.*y-5.7)
     +spot(9.*x+6.39,2.8*y-.504)*vec3(72,72,130))
     +fr*vec3(26,40,56)+cool*vec3(.27,.22,.51));
 }else if(kind!=3){
   float diffuse=.4+.11*n.y+.0025*(xy.y-xy.x*.44)+.66*clamp(.22+dot(n,vec3(-.68,.57,.41)),0.,1.);
   c=c*diffuse+shine*(key*vec3(.91,.98,1.09)+cool*vec3(1.03,.92,.90));
   c+=noiseAt(floor(gl_FragCoord.xy))*grain;
   if(kind==4||kind==5){
     vec2 p=UV*(kind==4?vec2(53.,195.):vec2(38.,15.));
     float sharp=1.-smoothstep(.3,.97,length(fwidth(p)));
     p.x+=.5*mod(floor(p.y),2.);
     p=fract(p)-.5;
     c+=sharp*((p.y-.8*p.x)*3.5-clamp(1.26-12.*dot(p,p),0.,1.)*(kind==4?6.:4.));
   }
 }
 frag=vec4(clamp(c/255.,0.,1.),1.);
}`
export function createHardware(canvas,redraw){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,preserveDrawingBuffer:true,failIfMajorPerformanceCaveat:true})
 if(!gl)return null
 try{
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,src);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const u={}
  for(const n of ['rotation','center','size','scale','focus','base','shine','grain','kind','printed'])u[n]=gl.getUniformLocation(program,n)
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL)
  const v=gl.createBuffer(),f=gl.createBuffer(),white=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,white)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))
  gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f)
  for(let i=0;i<3;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,12*i)
  }
  const anis=gl.getExtension('EXT_texture_filter_anisotropic')
  const degree=anis?Math.min(4,gl.getParameter(anis.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1
  let model,version,groups=[],textures
  function prepare(g){
   if(model!==g){
     for(const a of groups)if(a.map)gl.deleteTexture(a.map)
     const lists=g.materials.map(()=>[])
     for(let i=0;i<g.f.length;i+=4)lists[g.f[i+3]].push(g.f[i],g.f[i+1],g.f[i+2])
     const indices=new Uint32Array(3*g.f.length/4)
     let start=0
     groups=[]
     lists.forEach((list,i)=>{
       if(!list.length)return
       groups.push({index:i,start:start*4,count:list.length})
       indices.set(list,start);start+=list.length
     })
     gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
     gl.bufferData(gl.ARRAY_BUFFER,g.v,gl.DYNAMIC_DRAW)
     model=g;version=g.version;textures=-1
   }
   if(version!==g.version){gl.bufferSubData(gl.ARRAY_BUFFER,0,g.v);version=g.version}
   if(textures===g.textureVersion)return
   textures=g.textureVersion
   for(const a of groups){
     const t=g.materials[a.index].tex
     if(t===a.tex)continue
     a.tex=t
     if(!t)continue
     if(!a.map)a.map=gl.createTexture()
     gl.bindTexture(gl.TEXTURE_2D,a.map)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,t.width,t.height,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(t.data.buffer,t.data.byteOffset,t.data.byteLength))
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
     if(anis)gl.texParameterf(gl.TEXTURE_2D,anis.TEXTURE_MAX_ANISOTROPY_EXT,degree)
     gl.generateMipmap(gl.TEXTURE_2D)
   }
  }
  canvas.addEventListener('webglcontextlost',redraw,{once:true})
  return {draw(g,w,h,s,m,cx,cy){
    if(gl.isContextLost())return false
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w;canvas.height=h
      if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)return false
      gl.viewport(0,0,w,h)
    }
    prepare(g)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix4fv(u.rotation,false,m.elements)
    gl.uniform2f(u.center,cx,cy);gl.uniform2f(u.size,w,h)
    gl.uniform1f(u.scale,s);gl.uniform1f(u.focus,g.focal)
    for(const a of groups){
      const b=g.materials[a.index]
      gl.bindTexture(gl.TEXTURE_2D,b.tex?a.map:white)
      gl.uniform1i(u.printed,b.tex?1:0);gl.uniform1i(u.kind,b.kind)
      gl.uniform3f(u.base,b.color>>16,(b.color>>8)&255,b.color&255)
      gl.uniform1f(u.grain,b.grain);gl.uniform1f(u.shine,b.shine)
      gl.drawElements(gl.TRIANGLES,a.count,gl.UNSIGNED_INT,a.start)
    }
    return true
  }}
 }catch(e){
   console.warn('Using portable renderer',e)
   return {draw:()=>false}
 }
}
