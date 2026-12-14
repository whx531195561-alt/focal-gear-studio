#include <cmath>
#include <cstdio>
#include <algorithm>
#include <cstdint>
using namespace std;
constexpr int W=4096,H=W/2;
constexpr float PI=3.14159265f;
inline float mix(float a,float b,float f){return (b-a)*f+a;}
inline float sq(float x){return x*x;}
inline float sat(float a){return min(max(0.f,a),1.f);}
inline float g(float a){return expf(-a*a);}
inline float sm(float f){f=sat(f);return f*f*(3-2*f);}
inline float r(uint32_t n){n=(n^(n>>16))*0x21f0aaadu;n=(n^(n>>15))*0x735a2d97u;return ((n^(n>>15))&0xffffff)/8388608.f-1;}
inline float v(float x,float y){
 int X=floorf(x),Y=floorf(y);x=sm(x-X);y=sm(y-Y);
 unsigned q=X+Y*13919;
 return mix(mix(r(q),r(q+1),x),mix(r(q+13919),r(q+13920),x),y);
}
struct col {
 float x,y,z;
 col operator+(col b)const{return {x+b.x,y+b.y,z+b.z};}
 col operator*(float k)const{return {x*k,y*k,z*k};}
 void operator+=(col b){x+=b.x;y+=b.y;z+=b.z;}
};
inline col mix(col a,col b,float f){return a*(1-f)+b*f;}
unsigned char img[W*H*3];
float fb(float x,float y,int n){
 float f=0,amp=.545;
 for(int k=0;k<n;k++){
   f+=v(x,y)*amp;float q=x*1.54f-y*1.342f+17;
   y=x*1.342f+y*1.54f+11;x=q;amp*=.544f;
 }
 return f;
}
int main(){
 #pragma omp parallel for
 for(int i=0;i<W;i++)for(int j=0;j<H;j++){
  float a=(i/float(W)-.5f)*2*PI,t=(.5f-j/float(H))*PI;
  float Y=sinf(t),X=sinf(a)*cosf(t),Z=cosf(a)*cosf(t);
  float sun=sat(-.498f*X+.761f*Y+.412f*Z);
  float spot=powf(sun,3.65f),shine=powf(sun,48);
  float rays=0,u=X+.498f,w=Z-.412f;
  float loc=atan2f(u,w);
  for(int k=0;k<4;k++){
    float nx=sinf(loc),ny=cosf(loc);
    float b=fb(9*nx+ny*31+k*5,ny*11+nx*29,5);
    rays+=b*.25f;loc+=.024f*Y;
  }
  float blaze=sat(.1f+.98f*spot+.126f*Y);
  col water=mix({.7f,4,15},{2,23,56},sat(.78f+.71f*Y+.26f*sinf(a*2)*cosf(t)));
  water+=col{0,47,62}*(blaze*(.68f+1.31f*rays));
  water+=col{22,74,85}*(shine*(.89f+.5f*rays));
  water+=col{5,26,32}*(sat(.15f+.21f*Y+.17f*fb(4*X+3*Y,Z*4-7*Y,4)));
  if(t>.195f){
    float x=X/Y,z=Z/Y;
    float n=fb(3*x,8*z,5);
    float yy=z+fb(x*7,13*z,6)*.061f+n*.12f;
    float lens=fb(24*yy,10*x+n,4);
    float crest=sq(1-fabsf(lens));
    float tex=fb(x*14+crest*.8,yy*39,6);
    float rel=(.1f+.87f*spot+shine)*(powf(sat(.55f+tex),4)+.61f*crest*crest+.26f*n);
    water+=col{77,129,140}*(rel*sm((t-.195f)*1.46f));
  }
  for(int k=0;k<3;k++){
    float x=sinf(a)*7.4f+k*13,z=cosf(a)*7.4f+k*31;
    float floor=-.33f-.22f*k+.15f*sin(3*a+.5+k)+.167f*fb(x,z,5);
    float m=sm((floor-t)*9);
    float p=fb((x+13*t)*1.28,(z-25*t)*1.48,6);
    water=mix(water,col{.6f,6,15}*(.73f+.78f*p+.18f*k),m*.55f*cosf(t));
  }
  float grain=r(i+j*W)*1.28f;
  int off=3*(j*W+i);
  img[off]=sat((water.x+grain)/255)*255+.5f;
  img[off+1]=sat((water.y+grain)/255)*255+.5f;
  img[off+2]=sat((water.z+grain)/255)*255+.5f;
 }
 FILE*f=fopen("sea.ppm","wb");fprintf(f,"P6\n%d %d\n255\n",W,H);fwrite(img,1,sizeof(img),f);fclose(f);
}
