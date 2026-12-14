#include <cmath>
#include <cstdio>
#include <algorithm>
#include <cstdint>
#include <vector>
using namespace std;
constexpr int W=8192,H=W/4,N=2140;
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
float elev[W][N];uint16_t horizon[W];
unsigned char out[W*H*3];
void rgb(int x,int y,col c){
 int q=((H-1-y)*W+x)*3;
 out[q]=sat(c.x/255.f)*255+.5f;out[q+1]=sat(c.y/255.f)*255+.5f;out[q+2]=sat(c.z/255.f)*255+.5f;
}
float terrain(float ang,float z){
 float X=sinf(ang),Z=cosf(ang),x=X*z,y=Z*z;
 float a=3.6f*x+15,b=3.6f*y-32;
 float f=0,amp=.47;
 float bend=v(a*1.06f,b*1.06f)*.21f;
 a+=bend;b+=.18f*v(a,b);
 for(int j=0;j<10;j++){
   float q=v(a,b);
   float ridge=1.f-fabsf(q);
   f+=amp*sq(ridge);
   amp*=.523f*(1.04f-.235f*fabsf(q));
   float A=(a*.8f+b*.6f)*2.09f;
   b=(b*.8f-a*.6f)*2.09f+7.2f;a=A;
 }
 float groups=.27f+.7f*sq(.5f+.5f*cosf(6*ang+.3f+1.53f*sinf(ang*3)))+.26f*sq(sinf(13*ang+4*z));
 float far=.45f*sat((z-1)*2.2f);
 float h=(f-.43f)*(.166f+groups*.155f)+.115f*groups+far*(.38f+.08f*sinf(ang*5));
 float e=sm((z-.49f)/.42f);
 return max(.003f*z,h*e+(.0135f+.019f*f+.008f*v(13*x,13*y)+.006f*sinf(7*ang))*(1-e));
}
int main(){
 #pragma omp parallel for schedule(dynamic)
 for(int x=0;x<W;x++){
  float a=(x/float(W)-.5f)*2*PI;
  for(int j=0;j<N;j++)elev[x][j]=terrain(a,.426f+j*.00096f);
 }
 #pragma omp parallel for schedule(dynamic)
 for(int x=0;x<W;x++){
   float a=(x/float(W)-.5f)*2*PI;
   int top=0;
   float dusk=powf(.5f+.5f*cosf(a+1.72f),5);
   for(int j=1;j<N-2;j++){
      float z=.426f+.00096f*j;
      float h=elev[x][j];
      int y1=atanf(h/z)*H/(PI/2);
      if(y1<top)continue;
      float tx=(elev[(x+1)%W][j]-elev[(x+W-1)%W][j])/(2*z*2*PI/W);
      float ty=(elev[x][j+1]-elev[x][j-1])/.00192f;
      float nx=-tx,ny=1,nz=-ty,nl=sqrtf(nx*nx+ny*ny+nz*nz);
      float light=sat((-nx*.84f+ny*.41f-nz*.38f)/nl);
      float center=v(x*.0023f+47,z*3.7f);
      float far=sat((z-.68f)*.54f),ao=1;
      for(int k=2;k<400&&j>k;k*=2)ao=min(ao,sat(1.f-(elev[x][j-k]-h)/(k*.00096f)*.82f));
      float snow=sat((h-.069f+center*.032f)*10.f+(1.f/nl-.72f)*1.54f-.18f+.13f*r(j*47821u+x));
      snow=sm(snow);
      float air=.07f+.71f*far+.18f*g(h*19);
      col haze=mix({35,66,105},{147,113,134},dusk);
      col rock=col{8,13,26}+col{32,47,59}*(.19f+.66f*light+.06f*r(j*555+x));
      col face=col{25,55,85}+col{70,93,110}*(.075f+light*.89f);
      face+=col{78,33,12}*(dusk*light);
      col c=mix(mix(rock,face,snow)*(.67f+.33f*ao),haze,air);
      if(z<.72f)c=mix(col{5,12,21}*(.6f+.4f*light),c,sm((z-.44f)/.24f));
      for(int y=top;y<=y1;y++){
        float grain=r(y*3527+x);
        rgb(x,y,c*(.95f+.051f*grain)+col{1,1,1}*(1.75f*grain));
      }
      top=y1+1;
   }
   horizon[x]=top;
   for(int y=top;y<H;y++){
    float elev=y*(PI*.5f)/H;
    float X=sinf(a)*cosf(elev),Y=sinf(elev),Z=cosf(a)*cosf(elev);
    float lat=X*.27f+Y*.857f-Z*.417f;
    float f=0,amp=.38,ax=(X*.78f-Z*.38f+Y*.46f)*8,ay=lat*13;
    for(int j=0;j<8;j++){f+=v(ax,ay)*amp; ax=ax*2.21f+1;ay=ay*2.2f;amp*=.687f;}
    float milky=g((lat+f*.105f)*7.45f)*(.43f+.57f*fabsf(f));
    col c=mix({9,19,43},{46,89,119},expf(-4*elev));
    c+=mix({21,42,34},{246,89,41},dusk)*g(elev*5.4f);
    c+=mix({43,63,75},{70,59,82},.5f+.5f*f)*(milky*(.88f+.52f*f));
    float star=r(x+y*W+76534);
    if(star>1.f-.015f*cosf(elev)*(1+milky*3))c+=mix({156,207,242},{255,214,177},.5f+r(y*312+x)*.5f)*(.16f+.72f*powf(fabsf(r(y*137+x)),5));
    c+=col{1,1,1}*(1.45f*r(y*2135+x)+3.8f*f);
    rgb(x,y,c);
   }
 }
 FILE *fp=fopen("peaks.ppm","wb");fprintf(fp,"P6\n%d %d\n255\n",W,H);fwrite(out,1,sizeof(out),fp);fclose(fp);
 fp=fopen("elev.bin","wb");fwrite(horizon,1,sizeof(horizon),fp);fclose(fp);
}
