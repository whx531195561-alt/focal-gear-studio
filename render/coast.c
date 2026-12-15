// Pinhole projection of the verge, paving, tarmac and grass. Coordinates in centimetres.
// Generate a seamless square of material once, then integrate it at four scales.
typedef unsigned int U;
typedef unsigned char B;
#define N 2048
static U tiles[N*N*4/3+1];
static B mark[120*200];
static inline int mini(int a,int b){return a<b?a:b;}
static inline float absf(float a){return __builtin_fabsf(a);}
static inline float clamp(float a){return __builtin_fmaxf(0,__builtin_fminf(1,a));}
static inline int c8(float a){return (int)__builtin_fmaxf(0,__builtin_fminf(255,a));}
static inline U rgb(float r,float g,float b){return 0xff000000u | c8(r) | (c8(g)<<8) | (c8(b)<<16);}
static inline float mix(float a,float b,float f){return a+(b-a)*f;}
static inline U lerp(U a,U b,U f){
 U x=a&0xff00ff,y=b&0xff00ff, g=a&0xff00,h=b&0xff00;
 return (0xff000000|((x+(((y-x)*f)>>8))&0xff00ff)|((g+(((h-g)*f)>>8))&0xff00));
}
static inline float hash(U a,U b){
 U x=a*0xb5297a4du+b*0x68e31da4u+0xa5a5a5a5u;
 x^=x>>16; x*=0x7feb352du; x^=x>>15; x*=0x846ca68bu; x^=x>>16;
 return (x&65535)/65536.f-.5f;
}
static inline float noise(U x,U y,int p){
 U l=x>>p,t=y>>p,m=(N>>p)-1;
 float u=(x&((1u<<p)-1))/(float)(1u<<p),v=(y&((1u<<p)-1))/(float)(1u<<p);
 return mix(mix(hash(l&m,t&m),hash((l+1)&m,t&m),u),
            mix(hash(l&m,(t+1)&m),hash((l+1)&m,(t+1)&m),u),v);
}
B * stencil(void){return mark;}
void prepare(void){
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){
  float grit=hash(x,y),d=hash(x+194,y),speck=hash(x,y+678);
  float small=noise(x,y,2),med=noise(x,y,5),big=noise(x,y,7);
  float delta=grit*28+small*13+med*14+big*21;
  int q=__builtin_abs(x-640);
  U col;
  if(q<=236){
   // Small aggregate flecks, patched seams, tyre paths and worn thermoplastic.
   int u=(x-640+1185)%158-79;
   float tire=clamp(1.f-absf(u+6*big)/39);
   float polished=noise(x,y>>0,6);
   float c=delta+speck*12+noise(x,y,3)*8+tire*(9+polished*27)+hash(x>>1,4)*4;
   if(speck>.477f)c+=18+36*d;
   if(grit<-.448f)c-=17;
   if(y==1238+(int)(noise(x,y,3)*8+med*17) && x<646)c-=24;
   float paint=0;
   if((absf(q-227)<2.55f+small*1.4f)||(absf(q-79)<2.35f+grit*1.2f&&(y%512)<202))paint=.85f;
   if(u>=-60&&u<60&&y>=1270&&y<1470)paint=mark[(1469-y)*120+u+60]*.00335f;
   float a=clamp(paint*(.98f+med*.39f+grit*.23f-(speck>.455f?.45f:0)));
   float v=100+12*big+delta*.4f;
   col=rgb(mix(107+c,121+v,a),mix(76+c*.96f,115+v,a),mix(71+c*.91f,102+v,a));
  }else if(q<=248||x<32||(x>=302&&x<317)||(x>=1170&&x<1188)){
   float c=157+delta*.67f+hash(x>>5,y>>6)*13;
   if((y&63)==0)c-=53;
   if(q==237||x==32||x==302)c-=28;
   if(q==248||x==0||x==316)c+=46;
   col=rgb(c+9,c,c-7);
  }else if(x<302||(x>=1188&&x<1360)){
   int u=x>>5,v=(y+((u&1)*32))&2047;
   float c=157+delta*.78f+hash(u,v>>6)*28+med*12;
   if(!(x&31)||!(v&63))c-=55+grit*31;
   if((x&31)==1||(v&63)==63)c+=12;
   if(x>275)c-=18;
   col=rgb(c+4,c-1,c-5);
  }else if((q<258&&x>640)||(q<256&&x<640)){
   float c=66+delta-((y%4!=0&&(y%64)>1)?17:0);
   col=rgb(c+4,c,c+1);
  }else{
   float grain=delta*1.35f+speck*28+med*12+big*14+noise(x,y,4)*21;
   float v=med+big+small*.35f;
   if(d>.46f)grain+=38;
   if(q<271)grain-=14;
   col=rgb(85+grain+v*20,93+grain,48+grain*.65f+v*8);
  }
  tiles[y*N+x]=col;
 }
 U* previous=tiles;
 for(int n=N;n>128;n>>=1){
  U *next=previous+n*n;
  for(int y=0;y<n;y+=2)for(int x=0;x<n;x+=2){
   U* p=previous+y*n+x;
   next[(y>>1)*(n>>1)+(x>>1)]=lerp(lerp(p[0],p[1],128),lerp(p[n],p[n+1],128),128);
  }
  previous=next;
 }
}
// A sub-pixel shift must move the road smoothly even at walking speed.
void ground(U *out, float *row, int width,int height){
 for(int j=0;j<height;j++,row+=5,out+=width){
  float cx=row[0], dx=row[1], v=row[2],foot=row[3],haze=row[4];
  int begin=__builtin_fmaxf(0,__builtin_fminf(width,__builtin_ceilf(cx-640.f/dx)));
  for(int i=0;i<begin;i++)out[i]=0;
  int shift=foot<1.7f?0:foot<3.6f?1:foot<7.3f?2:foot<16.f?3:4;
  int S=N>>shift,M=S-1,b=11-shift;
  U *p=tiles+(N*N-S*S)*4/3;
  int step=(int)(dx*(65536>>shift));
  int u=(int)((640.f+(begin-cx)*dx)*(65536>>shift));
  int y=(int)(v*(65536>>shift)),fy=(y>>8)&255;
  U *a=p+(((y>>16)&M)<<b),*c=p+((((y>>16)+1)&M)<<b);
  int fog=(int)(clamp(haze)*256);
  for(int i=begin;i<width;i++,u+=step){
   int x=u>>16,fx=(u>>8)&255;
   if(x>=S)x=(1480>>shift)+(x&(511>>shift));
   x=x<0?0:x;int x1=(x+1)&M;
   U col=lerp(lerp(a[x],a[x1],fx),lerp(c[x],c[x1],fx),fy);
   out[i]=fog?lerp(col,0xff999bb6u,fog):col;
  }
 }
}
