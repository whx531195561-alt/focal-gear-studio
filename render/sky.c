// Portable 360 degree environment pass. Build with render/build.sh.
// UVs are evaluated in blocks for perspective, stereographic and equirectangular lenses.
typedef unsigned int U;
#define EX __attribute__((visibility("default")))
#define PI 3.14159265359f
static inline float min(float a,float b){return __builtin_fminf(a,b);}
static inline float max(float a,float b){return __builtin_fmaxf(a,b);}
static inline float clamp(float x,float y){return min(y,max(0,x));}
static inline float absf(float a){return __builtin_fabsf(a);}
static inline float sq(float x){return x*x;}
static inline float aim(float a,float b){
 float x=absf(a),y=absf(b),s=min(x,y)/(max(x,y)+.0000001f);
 float q=s*s;
 float t=s*(.999866f+q*(-.3302995f+q*(.180141f+q*(-.085133f+.0208351f*q))));
 t=y<x?PI*.5f-t:t;
 t=b<0?PI-t:t;
 return a<0?-t:t;
}
typedef struct{float u,v;} UV;
static inline UV project(float x,float y,float cp,float sp,int lens){
 float z=1;
 if(lens==1)z=1-(sq(x)+sq(y))*.25f;
 float Y=y*cp+z*sp,Z=z*cp-y*sp;
 return (UV){aim(x,Z)/(2*PI),aim(Y,__builtin_sqrtf(x*x+Z*Z))*(2/PI)};
}
static inline U mix(U a,U b,U t){
 const U k=0xff00ff;
 return (((a&k)*(256-t)+(b&k)*t)>>8&k)|(((a&0xff00)*(256-t)+(b&0xff00)*t)>>8&0xff00);
}
static inline U sample(U* tex,int w,int h,float x,float y){
 x=x-(x>=w?w:x<0?-w:0);
 y=clamp(y,h-1.002f);
 int ix=(int)x,iy=(int)y;
 if(ix>=w)ix=0;
 int n=ix+1==w?1-w:1;
 tex+=ix+w*iy;
 int q=(int)((x-(int)x)*256),r=(int)((y-iy)*256);
 return mix(mix(tex[0],tex[n],q),mix(tex[w],tex[w+n],q),r);
}
static inline int byte(float x){return (int)clamp(x,255);}
static inline U color(float r,float g,float b){return byte(r)|(byte(g)<<8)|(byte(b)<<16)|0xff000000;}
static inline int red(U a){return a&255;}
static inline int green(U a){return (a>>8)&255;}
static inline int blue(U a){return (a>>16)&255;}
static float trig[4096];
EX float* table(){return trig;}
static inline float s(float turns){return trig[((int)(turns*4096))&4095];}
static inline float wave(float x,float y,float time){
 return (s(y+time+.006f*x)+.53f*s(y*1.73f-time*.67f+x*.013f)+.21f*s(y*3.77f+time*1.42f+x*.033f));
}
static inline U polar(U *base,U *light,unsigned short *ridge,float u,float v,float t){
 float alt=absf(v),dry=v<0?1:0,water=0,k=0;
 if(v<0){
    float q=alt*(54+8/(alt+.08f));
    float a=22*s(u)+2*s(q*.048f+2*u);
    float h=wave(a,q+.34f*s(7*u+q*.6f),t*.36f)+.85f*s(q*5.22f-.19f*t+u*22)+.45f*s(q*14.51f+t*.49f+u*42);
    water=clamp(alt*1.9f,.76f);
    alt=clamp(alt+h*(.00093f+.011f*water),1);
    u+=.0006f*wave(a,q,t*.62f)*water;
    if(u<0)u++;if(u>=1)u--;
    k=(h*.11f);
 }
 U sky=sample(base,6144,1536,u*6144,1535.5f-1536*alt);
 float mr=red(sky),mg=green(sky),mb=blue(sky);
 float dy=alt*2048-ridge[((int)(8192*u))&8191];
 if(dy>0){
   float mask=clamp(dy*.45f,1);
   float warp=.015f*s(4*u+.032f*t+.64f*alt)+.009f*s(9*u-.044f*t+alt);
   float bend=.026f*s(u*6+t*.052f)+.019f*s(13*u-t*.036f+alt*.76f);
   float weight=(.89f+.185f*s(7*u-.067f*t+2*alt)+.118f*s(27*u-.18f*t)) * mask * clamp((1-alt)*5,1);
   U aur=sample(light,4096,1024,(u+warp)*4096,1023-1024*(alt+bend));
   mr+=weight*(red(aur)*.9f+green(aur)*.056f);
   mg+=weight*(green(aur)*1.39f+red(aur)*.091f);
   mb+=weight*blue(aur)*.89f;
 }
 if(!dry)return color(mr,mg,mb);
 float attenuation=(.76f-.43f*water+k*.37f)*clamp((1-alt)*2.56f,1);
 return color(mr*attenuation+3,mg*attenuation+12,mb*attenuation+22);
}
static inline float fix(float a,float ref){return a+(a-ref>.5f?-1:a-ref<-.5f?1:0);}
EX void sky(U*base,U*light,unsigned short *ridge,U* out,int w,int h,int scene,int lens,float yaw,float cp,float sp,float focal,float t){
 const int N=8;
 for(int j=0;j<h;j+=N)for(int i=0;i<w;i+=N){
  float x=(i+.5f-w*.5f)/focal,y=(h*.5f-j-.5f)/focal,d=N/focal;
  UV a,b,c,e;
  if(lens==2){
    a=(UV){(i+.5f)/w-.5f,1-2*(j+.5f)/h};b=(UV){a.u+(float)N/w,a.v};
    c=(UV){a.u,a.v-2.f*N/h};e=(UV){b.u,c.v};
  }else{
    a=project(x,y,cp,sp,lens);b=project(x+d,y,cp,sp,lens);
    c=project(x,y-d,cp,sp,lens);e=project(x+d,y-d,cp,sp,lens);
    b.u=fix(b.u,a.u);c.u=fix(c.u,a.u);e.u=fix(e.u,a.u);
  }
  int pole=lens!=2&&(absf(a.v)>.955f||absf(b.v)>.955f||absf(c.v)>.955f||absf(e.v)>.955f);
  int height=j+N<h?N:h-j,width=i+N<w?N:w-i;
  for(int l=0;l<height;l++){
    float alpha=(float)l/N,ul=a.u+(c.u-a.u)*alpha,vl=a.v+(c.v-a.v)*alpha,du=(b.u+(e.u-b.u)*alpha-ul)/N,dv=(b.v+(e.v-b.v)*alpha-vl)/N;
    U* row=out+(j+l)*w+i;
    for(int m=0;m<width;m++){
      UV p=pole?project(x+m/focal,y-l/focal,cp,sp,lens):(UV){ul+m*du,vl+m*dv};
      float u=p.u+yaw+.5f;u-=__builtin_floorf(u);
      row[m]=scene?polar(base,light,ridge,u,p.v,t):(sample(base,4096,2048,u*4096,(1-p.v)*1024)|0xff000000);
    }
  }
 }
}

// A modest radial reprojection for Natural Wide. The first derivative is
// one at the center. Strength is an illustrative framing curve, not a
// measured camera calibration. Use the identical mapping for JPEG and live.
EX void correct(U *src,U *dst,int w,int h,float strength){
 float sx=.5f*(w-1),sy=.5f*(h-1);
 float k=strength/(sx*sx+sy*sy);
 for(int y=0;y<h;++y){
  float dy=y-sy;
  for(int x=0;x<w;++x){
   float dx=x-sx,t=k*(dx*dx+dy*dy);
   float u=x-t*dx,v=y-t*dy;
   U value=sample(src,w,h,u,v);
   *dst++=value|0xff000000u;
  }
 }
}
