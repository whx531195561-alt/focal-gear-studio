// Accelerate the same projection as render/sky.c on WebGL 2 devices.
// Passed on to the 2D compositor so the HUD never appears in a capture.
const vertex=`#version 300 es
void main(){
 vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(p*2.-1.,0.,1.);
}`
const fragment=`#version 300 es
precision highp float;
precision highp usampler2D;
uniform sampler2D baseMap;
uniform sampler2D ribbons;
uniform usampler2D horizon;
uniform vec2 size;
uniform vec4 facing;
uniform float seconds;
uniform int style;
uniform int polar;
out vec4 color;
const float tau=6.28318530718;
float S(float x){return sin(tau*x);}
float wave(float x,float y,float t){
 return S(y+t+.006*x)+.53*S(y*1.73-t*.67+x*.013)+.21*S(y*3.77+t*1.42+x*.033);
}
vec2 sphere(){
 if(style==2)return vec2(fract(gl_FragCoord.x/size.x+facing.x),2.*gl_FragCoord.y/size.y-1.);
 vec2 p=(gl_FragCoord.xy-.5*size)/facing.w;
 float z=style==1?1.-dot(p,p)*.25:1.;
 float y=p.y*facing.y+z*facing.z;
 z=z*facing.y-p.y*facing.z;
 float lon=atan(p.x,z);
 return vec2(fract(.5+lon/tau+facing.x),4.*atan(y,length(vec2(p.x,z)))/tau);
}
vec3 north(float u,float v){
 float t=seconds,alt=abs(v),water=0.,k=0.;
 if(v<0.){
   float q=alt*(54.+8./(alt+.08));
   float a=22.*S(u)+2.*S(q*.048+2.*u);
   float h=wave(a,q+.34*S(7.*u+q*.6),t*.36)+.85*S(q*5.22-.19*t+u*22.)+.45*S(q*14.51+t*.49+u*42.);
   water=min(alt*1.9,.76);
   alt=clamp(alt+h*(.00093+.011*water),0.,1.);
   u=fract(u+.0006*wave(a,q,t*.62)*water);
   k=h*.11;
 }
 vec3 sky=texture(baseMap,vec2(u,1.-alt)).rgb;
 float height=float(texelFetch(horizon,ivec2(int(8192.*u)&8191,0),0).r);
 float mask=clamp((alt*2048.-height)*.45,0.,1.);
 float warp=.015*S(4.*u+.032*t+.64*alt)+.009*S(9.*u-.044*t+alt);
 float bend=.026*S(u*6.+t*.052)+.019*S(13.*u-t*.036+alt*.76);
 float weight=(.89+.185*S(7.*u-.067*t+2.*alt)+.118*S(27.*u-.18*t))*mask*clamp((1.-alt)*5.,0.,1.);
 vec3 aur=texture(ribbons,vec2(u+warp,1.-alt-bend)).rgb;
 sky+=weight*(aur*vec3(.90,1.39,.89)+aur.grb*vec3(.056,.091,0.));
 if(v>=0.)return sky;
 return sky*(.76-.43*water+k*.37)*clamp((1.-alt)*2.56,0.,1.)+vec3(3.,12.,22.)/255.;
}
void main(){
 vec2 uv=sphere();
 if(polar==0)color=vec4(texture(baseMap,vec2(uv.x,.5-.5*uv.y)).rgb,1.);
 else color=vec4(north(uv.x,uv.y),1.);
}`
export function startGPU(){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true,powerPreference:'low-power'})
 if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192)return null
 const program=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,code);gl.compileShader(shader)
   gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const loc=k=>gl.getUniformLocation(program,k)
 const [size,dir,sec,style,polar]=['size','facing','seconds','style','polar'].map(loc)
 const samplers=['baseMap','ribbons','horizon'].map((name,i)=>{
   const map=gl.createTexture()
   gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,map)
   gl.uniform1i(loc(name),i)
   for(const filter of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,i===2?gl.NEAREST:gl.LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   return map
 })
 const load=(i,img)=>{
   gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,samplers[i])
   if(i===2)gl.texImage2D(gl.TEXTURE_2D,0,gl.R16UI,8192,1,0,gl.RED_INTEGER,gl.UNSIGNED_SHORT,img?new Uint16Array(img):null)
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 }
 return {
   set(night,art){
     load(0,night?art.ridge:art.sea)
     load(1,night?art.aurora:art.blue)
     load(2,night?art.rim:null)
     gl.uniform1i(polar,night?1:0)
     if(gl.getError()!==gl.NO_ERROR)throw Error('Texture upload')
   },
   paint(k,w,h,view,focal,t){
     if(gl.isContextLost())throw Error('Context lost')
     if(canvas.width!==w||canvas.height!==h){
       canvas.width=w;canvas.height=h
       if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)throw Error('Size limit')
       gl.viewport(0,0,w,h);gl.uniform2f(size,w,h)
     }
     gl.uniform1i(style,view.lens)
     gl.uniform4f(dir,view.yaw/(2*Math.PI),Math.cos(view.pitch),Math.sin(view.pitch),focal)
     gl.uniform1f(sec,t)
     gl.drawArrays(gl.TRIANGLES,0,3)
     k.drawImage(canvas,0,0)
   }
 }
}
