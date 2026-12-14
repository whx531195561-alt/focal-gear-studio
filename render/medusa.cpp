// Parametric sea nettle. Participating tissues are sampled in 3D and integrated as light densities.
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cstdint>
using namespace std;
constexpr float pi=3.14159265359f, tau=2*pi;
float sat(float x){return min(1.f,max(0.f,x));}
float sq(float x){return x*x;}
float ga(float x){return expf(-x*x);}
struct v{
 float x,y,z;
 v operator+(v b)const{return {x+b.x,y+b.y,z+b.z};}
 v operator-(v b)const{return {x-b.x,y-b.y,z-b.z};}
 v operator*(float s)const{return {x*s,y*s,z*s};}
 void operator+=(v b){x+=b.x;y+=b.y;z+=b.z;}
};
v lerp(v a,v b,float t){return a+(b-a)*t;}
float randF(int a){uint32_t n=a*12345679u+203u;n=(n^(n>>16))*0x21f0aaadu;n=(n^(n>>15))*0x735a2d97u;return ((n^(n>>15))&0xffffff)/16777216.f;}
v white={1,.96,.82},amber={1,.36,.099},rust={.94,.16,.03},rose={1,.38,.23},turq={.14,.58,1},pearl={.58,.85,1};
struct Jelly{
 int W,H;float t,R,breath,S,ax,az,ca,sa,cb,sb,seed;
 vector<v> src;
 bool blue;
 Jelly(int w,int h,float p,bool cobalt):W(w),H(h),t(p),S(w/3.5f),src(w*h),blue(cobalt){
  seed=blue?1289:856;
  if(blue)t+=1.4;
  breath=.5f+.414f*sinf(t)+.131f*sinf(2*t-.78);
  R=1.18f-.207f*breath;
  ax=(blue?-.43f:.23f)+.161f*sinf(t-.9);
  az=(blue?-.34f:.26f)+.085f*cosf(t);
  ca=cosf(ax);sa=sinf(ax);cb=cosf(az);sb=sinf(az);
 }
 void light(float x,float y,float z,v L){
  float X=x*cb-(y*ca-z*sa)*sb,Y=(y*ca-z*sa)*cb+x*sb;
  float depth=1.f+0.052f*(z*ca+y*sa);
  float u=W*.5f+S*(X*depth+.075f+.21f*Y), w=S*(1.42f+Y*depth);
  if(blue)u=W*.5f+S*(X*depth-.145f-.285f*Y);
  int i=int(u),j=int(w);
  if(i<0||i>=W-1||j<0||j>=H-1)return;
  float tx=u-i,ty=w-j;
  v* a=&src[j*W+i];
  a[0]+=L*((1-tx)*(1-ty));a[1]+=L*(tx*(1-ty));a[W]+=L*((1-tx)*ty);a[W+1]+=L*(tx*ty);
 }
 float edge(float a){return .03f*cosf(8*a)+.019f*cosf(16*a-.8f)+.012f*cosf(32*a+.2f)+.014f*cosf(5*a+.15f*t);}
 v mantle(float u,float a,float shell=1){
   const float bend=1.45f+.25f*breath;
   float r=R*sinf(u*bend)*shell, y=-(blue?.66f:.818f)*cosf(u*1.55f)*(1+.19f*breath)*shell;
   float s=sinf(6*a+u*3+cosf(t)*.45);
   r*=1.f+(.025f*cosf(3*a+.37f*tau+.14f*sinf(t))+.012f*s+.014f*cosf(16*a)+.012f*cosf(32*a+.38f*s))*u*u;
   y+=edge(a)*sq(u)*u+.027f*u*s+.06f*sinf(2*a+t)*u;
   return {r*cosf(a),y,r*sinf(a)};
 }
 void hood(){
   const int n=S*2.65f,m=S*10.2f;
   const v flesh=blue?v{.07,.43,.99}:v{1,.202,.031}, rim=blue?v{.37,.93,1}:v{1,.63,.26};
   for(int i=0;i<n;i++){
    float u=(i+.5f)/n;
    for(int j=0;j<m;j++){
      float a=(j+.5f)/m*tau;
      float taper=sinf(1.55f*u);
      float A=a+.018f*sinf(6*u+2*a+.3f*sinf(t))+.004f*sinf(11*a+20*u);
      float ridge=powf(.5f+.5f*cosf(16*A),4);
      float lobe=powf(.5f+.5f*cosf(8*A),4);
      float gap=powf(.5f+.5f*cosf(32*A),12);
      float spot=randF(i*m+j);
      v p=mantle(u,a);
      float lit=sat(.41f-.52f*p.x-.51f*p.y+.15f*p.z);
      float spec=ga((p.x+.54f)*6.8f)*ga((p.y+.67f)*17)*sat(p.z*6);
      float grooves=powf(.5f+.5f*sin(133*A+13*u+1.4*sin(23*a+12*u)+sin(89*u+14*a)),4);
      float c=(.14f+.24f*lit+.05f*grooves+.09f*gap+.42f*ridge+.4f*lobe)*(.76f+.5f*spot);
      float band=ga((u-.912f)*71)+ga((u-.96f)*180)+2*ga((u-.994f)*260);
      const v color=flesh*(.115f+.45f*ridge+.245f*lobe)+rim*(.09f+.23f*lit+.035f*grooves)+pearl*(.045f+.039f*lit);
      v lightC=color*c+rim*(.37f*band+.055f*grooves)+white*(spec*1.2f+ga((u-.984f)*170)*.2f)+pearl*(spot>.997f?.77f:0);
      light(p.x,p.y,p.z,lightC*(taper*.218f));
      if(j%2==0&&i%2==0){
        v q=mantle(u,a,.907f);
        light(q.x,q.y+.018,q.z,flesh*(taper*.193f*(lobe+.43f*gap+.18f)));
      }
    }
   }
   // Branching radial canals and pearl-like marginal lappets.
   for(int k=0;k<32;k++){
     for(int b=-1;b<=1;b++){
       int n=S*3.8;
       float cut=.34f+randF(k*34)*.32f;
       for(int j=0;j<n;j++){
         float u=.043f+.957f*j/n;
         float a=k*tau/32+.012f*sinf(5*u+k*.4f)+.0041f*sinf(24*u+k)+.0023f*cosf(60*u+k*.35f);
         if(b&&u<cut)continue;
         a+=b*(u-cut)*.24f;
         v p=mantle(u,a);
         float s=.042f+.082f*randF(k*250+j/6);
         light(p.x,p.y,p.z,rim*((b?.53f:1.1f)*s*(k%2?.68f:1)));
       }
     }
     for(int j=0;j<S*24;j++){
        float a=(k+.5f)*tau/32+(randF(j+k*21)-.5f)*.045f;
        v p=mantle(.935f+randF(j*31+73)*.062f,a);
        light(p.x,p.y,p.z,rim*(.008f+.063f*randF(j/8+k)));
     }
   }
   // Internal gastric channels and folded gonads visible through the dome.
   for(int k=0;k<4;k++){
    for(int i=0;i<1660;i++){
     float u=i/1660.f, a=(k+u*.84f-.42f)*pi/2+.4f*t+.4f*(sinf(t)-t);
     float r=.13f+.285f*powf(sinf(u*pi),.7f);
     float rr=r*(1+.28f*sinf(u*7+k));
     for(int j=0;j<196;j++){
       float h=j/196.f,b=a+.088f*cosf(u*37+h*17),w=rr+.051f*cosf(60*u+h*5.2f)+.019f*sinf(u*175+h*15);
       light(w*cosf(b),-.194f-.44f*h+.047f*sinf(u*37+h*2),w*sinf(b),lerp(flesh,rim,.49f*sq(1-h))*(.038f*sq(S/380.f)));
     }
    }
   }
 }
 void trails(){
    const v tip=blue?pearl:v{1,.83,.62};
    const v warm=blue?turq:rose;
    float ex=sq(S/380.f);
    for(int j=0;j<(blue?96:72);j++){
      float a=tau*(j+.19f*sinf(j*1.8f))/(blue?96:72);
      v p=mantle(.991f,a);
      float length=(.8f+randF(j*13+seed)*1.76f)*(j%4==0?1.15f:.67f);
      if(j%5==1)length*=.27f;
      float phase=randF(j+246)*tau,drift=.3f*(randF(j*3)-.5f);
      for(int i=0;i<2250;i++){
       float u=i/2250.f;
       float y=u*length;
       float x=p.x+y*(.21f*cosf(a)+drift-.078f*y)+.18f*(sinf(4.4f*y-2*t+phase)-sinf(phase-2*t))*u+.038f*u*sinf(y*8+phase-t);
       float z=p.z+y*.19f*sinf(a)+.081f*u*sinf(y*4-2*t+phase);
       x+=.19f*y*sinf(t-1.6f*y)+.026f*u*sinf(phase+18*y-2*t)+.005f*sinf(y*69+phase);
       if(blue)x+=.16f*y;
       float energy=(.22f+.78f*randF(j+226))*powf(1-u,.44f)*(.76f+.24f*cosf(44*y+phase));
       light(x,p.y+y,z,lerp(tip,warm,.55f*u)*(.228f*energy*length*ex));
      }
    }
 }
 void arms(){
   float ex=sq(S/380.f);
   // Eight folded three-dimensional oral ribbons, each with a frilled free margin.
   for(int k=0;k<8;k++){
    float a=tau*k/8+seed*.06f;
    float L=1.58f+randF(k+273)*1.58f;
    float ph=randF(k*3+25)*tau;
    int n=2840,m=248;
    v arm=blue?lerp(turq,pearl,randF(k*812)):lerp(rust,amber,randF(k*135));
    v silk=blue?v{.51,.82,1}:v{1,.665f,.44f};
    if(k%3==0)arm=silk*.71f;
    for(int i=0;i<n;i++){
     float u=i/float(n),y=-.24f+L*u;
     float wave=1.87f*y-t;
     float ang=a+.49f*sinf(wave+ph)+.28f*sinf(3.7f*y+ph-t)+.21f*y;
     float r=.168f+.099f*cosf(5.3f*y+ph-t)+u*.34f;
     float x=r*cosf(ang)+y*(.144f*sinf(wave+.62f)-.063f*y+.085f);
     if(blue)x+=.185f*y;
     float z=r*sinf(ang)+.21f*y*cosf(wave+.48f);
     float twist=7.3f*y+a-.6f*sinf(t)+1.53f*cosf(2.65f*y-t+ph);
     float width=(.12f+.064f*cosf(5.5f*y+ph-t)+.055f*sinf(11*y+ph))*powf(1-u,.43f)+.01f;
     float ca=cosf(twist),sa=sinf(twist);
     float density=ex*L*.031f*sat((1-u)*5);
     for(int j=0;j<m;j++){
       float f=j/float(m),w=(f-.47f)*2;
       float q=(24+5*sinf(ph))*y-1.65f*sinf(t)+ph+f*2.8f+1.36f*sinf(10*y+ph+f);
       float b=77*y+2.35f*sinf(q)+f*4.6f+ph+1.35f*sinf(31*y+f+ph);
       float h=187*y+2.2f*sinf(b)+f*4.1f;
       float fold=sinf(q)+.42f*sinf(b)+.127f*sinf(h)+.043f*sinf(570*y+2.3f*sinf(h)+f);
       float l=width*(w+.14f*fold),d=width*fold*(.084f+.65f*f*f);
       float yy=y+.039f*cosf(q)*f*f+.011f*cosf(b)*f+.004f*cosf(h)*f*f;
       float rad=.36f+.78f*sq(f)+.035f*sinf(83*f+q);
       float fr=.31f*sq(f)+.43f*powf(f,14)+.12f*ga((f-.74f)*31);
       v col=lerp(arm,silk,fr);
       light(x+ca*l-sa*d,yy,z+sa*l+ca*d,col*(rad*density*(.69f+.42f*randF(i*419+j))));
     }
    }
   }
 }
 void blur(vector<v>& in, int r){
   vector<v> tmp(W*H);
   float h=1.f/(r*2+1);
   for(int y=0;y<H;y++){
     v a={};for(int x=-r;x<W;x++){
       if(x+r<W)a+=in[y*W+x+r];
       if(x>r)a=a-in[y*W+x-r-1];
       if(x>=0)tmp[y*W+x]=a*h;
     }
   }
   for(int x=0;x<W;x++){
     v a={};for(int y=-r;y<H;y++){
       if(y+r<H)a+=tmp[(y+r)*W+x];
       if(y>r)a=a-tmp[(y-r-1)*W+x];
       if(y>=0)in[y*W+x]=a*h;
     }
   }
 }
 vector<unsigned char> render(){
   hood();trails();arms();
   vector<v> haze=src;
   blur(haze,1);
   for(int i=0;i<W*H;i++)src[i]=lerp(src[i],haze[i],.37f);
   for(int r:{4,19,47}){
     blur(haze,max(2,int(r*S/380.f)));blur(haze,max(1,int(.67f*r*S/380.f)));
     for(int i=0;i<W*H;i++)src[i]+=haze[i]*(r==4?.25f:r==19?.16f:.115f);
   }
   vector<unsigned char>b(W*H*3);
   for(int j=0;j<H;j++)for(int i=0;i<W;i++){
     int id=i+W*j;
     float f=sat(min(min(i,W-1-i),min(j,H-1-j))/(S*.18f));
     auto tonemap=[&](float x){return int(255*powf(max(0.f,1-expf(-x*1.19f*f)),.82f)+.5f);};
     b[id*3]=tonemap(src[id].x);b[id*3+1]=tonemap(src[id].y);b[id*3+2]=tonemap(src[id].z);
   }
   return b;
 }
};
int main(int argc,char** argv){
 int w=atoi(argv[1]),h=atoi(argv[2]),N=atoi(argv[3]),k=atoi(argv[4]);
 bool blue=atoi(argv[5]);
 #pragma omp parallel for schedule(dynamic)
 for(int i=0;i<N;i++){
  Jelly scene(w,h,tau*(k+i)/N,blue);
  auto buf=scene.render();char name[300];
  sprintf(name,"frames/%s%03d.ppm",blue?"moon":"gold",i);
  FILE* f=fopen(name,"wb");fprintf(f,"P6\n%d %d\n255\n",w,h);fwrite(buf.data(),1,buf.size(),f);fclose(f);
 }
}
