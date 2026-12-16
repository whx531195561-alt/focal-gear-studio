/*
 * Articulated people on the seafront. Metres, +x right, +y down the road, +z up.
 * Draw from the current lens position, including during a lane change. The small
 * depth buffer is reused for one pedestrian or bicycle at a time. No GPU needed.
 */
using U=unsigned;
static constexpr float pi=3.141592654f,turn=2*pi;
static inline float maxf(float a,float b){return __builtin_fmaxf(a,b);}
static inline float minf(float a,float b){return __builtin_fminf(a,b);}
static inline float sq(float a){return a*a;}
static inline float sat(float a){return maxf(0,minf(1,a));}
static inline float root(float a){return __builtin_sqrtf(maxf(0,a));}
static inline float fract(float a){return a-__builtin_floorf(a);}
static inline float sn(float a){
 float t=fract(a/turn+.5f)-.5f;
 float x=(.25f-__builtin_fabsf(__builtin_fabsf(t)-.25f))*turn;
 x=t<0?-x:x;
 return x*(1-x*x*(.16666667f-x*x*(.00833333f-x*x*(.000198413f-x*x*.000002756f))));
}
static inline float cs(float a){return sn(a+pi*.5f);}
struct V {
 float x,y,z;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(float f)const{return{x*f,y*f,z*f};}
};
constexpr V X={1,0,0},Y={0,1,0},Z={0,0,1};
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline V norm(V v){return v*(1/root(maxf(1e-10f,dot(v,v))));}
static inline V mix(V a,V b,float t){return a+(b-a)*t;}
static inline V rgb(U c){return {float((c>>16)&255),float((c>>8)&255),float(c&255)};}
static inline U byte(float c){return U(minf(255,maxf(0,c)));}
static constexpr U ink=0x20232c, carbon=0x292b30, chrome=0x9b9da1,sole=0xd9d3c4,skin=0xc28564,black=0x17181e,hair=0x211b1c;
static constexpr int size=1024;
static U image[size*size];
static float depth[size*size];
struct Vertex{float x,y,z;V c;};
static float eye,dist,lens,camX,ox,oy,yc,ys,unit;
static int width,height,detail,facets;
static V light;
static inline Vertex vertex(V p,V c){
 const float x=camX+unit*(p.x*yc+p.y*ys),y=dist+unit*(p.y*yc-p.x*ys),z=eye-unit*p.z;
 const float iz=1/maxf(.07f,y);
 return {ox+x*lens*iz,oy+z*lens*iz,iz,c};
}
static inline V shade(V col,V n,float ao){
 const float sun=sat(dot(n,light)*1.32f-.06f);
 const float env=.749f+n.z*.206f-n.x*.058f;
 const float rim=sq(sun)*(.33f+.68f*sat(n.y+.45f));
 V c=col*(env*ao);
 c.x+=sun*(.41f*col.x+23)+rim*55;
 c.y+=sun*(.205f*col.y+12)+rim*25;
 c.z+=sun*(.059f*col.z+5)+rim*8;
 return c+V{7,9,14}*(ao*.77f);
}
static inline void tri(Vertex a,Vertex b,Vertex c){
 float u=b.x-a.x,v=b.y-a.y,r=c.x-a.x,t=c.y-a.y;
 float det=u*t-v*r;
 if(det<.003f)return;
 int x0=int(maxf(0,__builtin_ceilf(minf(a.x,minf(b.x,c.x))))),x1=int(minf(width-1,maxf(a.x,maxf(b.x,c.x))));
 int y0=int(maxf(0,__builtin_ceilf(minf(a.y,minf(b.y,c.y))))),y1=int(minf(height-1,maxf(a.y,maxf(b.y,c.y))));
 if(x0>x1||y0>y1)return;
 float inv=1/det;u*=inv;v*=inv;r*=inv;t*=inv;
 V cb=b.c-a.c,cc=c.c-a.c;
 for(int y=y0;y<=y1;y++){
   float f=t*(x0-a.x)-r*(y-a.y),g=u*(y-a.y)-v*(x0-a.x);
   int k=width*y+x0;
   for(int x=x0;x<=x1;x++,k++,f+=t,g-=v){
     if(f<-.00005f||g<-.00005f||f+g>1.00005f)continue;
     float z=a.z+f*(b.z-a.z)+g*(c.z-a.z);
     if(z<=depth[k])continue;
     depth[k]=z;
     V q=a.c+cb*f+cc*g;
     image[k]=0xff000000|byte(q.x)|(byte(q.y)<<8)|(byte(q.z)<<16);
   }
 }
}
// Outward winding. The image's vertical axis points down.
static inline void quad(Vertex a,Vertex b,Vertex c,Vertex d){tri(a,d,b);tri(b,d,c);}
static constexpr int M=24;
static float sines[M+1][M],cosines[M+1][M];
struct Rings{
 V u,v,w;int n;Vertex prev[M],next[M];bool fresh;
 Rings(V axis,int count,V ref=X):n(count),fresh(true){
   w=norm(axis);
   if(__builtin_fabsf(dot(w,ref))>.96f)ref=Y;
   v=norm(cross(w,ref));u=cross(v,w);
 }
 void circle(V p,float rx,float ry,float tilt,U color,float ao=1,float drape=0,float offset=0){
   const V base=rgb(color);float s=sn(tilt),h=cs(tilt);
   for(int i=0;i<n;i++){
     float a=i*turn/n,ca=cosines[n][i],sa=sines[n][i];
     const float fold=drape*(sn(7*a+.62f+offset)+.53f*cs(4*a-offset)+.29f*sn(a*11));
     V normal=norm(u*(ca*ry)+v*(sa*rx));
     V q=p+u*(ca*rx)+v*(sa*ry)+normal*fold;
     float wrinkle=fold*18;
     if(drape>0){
       const float ripple=cs(7*a+.62f+offset)+.34f*sn(4*a-offset);
       normal=norm(normal+(v*ca-u*sa)*(-drape*34*ripple));
       wrinkle+=.041f*sn(a*11+offset*2)*minf(drape*185,1.f);
     }
     next[i]=vertex(q,shade(base,normal*h+w*s,ao+wrinkle));
   }
   if(!fresh)for(int i=0,j=n-1;i<n;j=i++)quad(prev[j],prev[i],next[i],next[j]);
   for(int i=0;i<n;i++)prev[i]=next[i];
   fresh=false;
 }
 void cap(bool top){
   for(int j=2;j<n;j++)if(top)tri(prev[0],prev[j],prev[j-1]);else tri(prev[0],prev[j-1],prev[j]);
 }
};
static void bar(U c,V a,V b,float r,float end=-1,int edges=0){
 Rings g(b-a,edges?edges:(detail>1?8:5));
 g.circle(a,r,r,0,c);g.cap(false);
 if(end<0)end=r;
 g.circle(b,end,end,0,c);g.cap(true);
}
static void oval(U c,V a,float rx,float ry,float rz,float tilt=0,float ao=1){
 V dir={0,sn(tilt),cs(tilt)};
 int count=detail>1?8:detail?5:4;
 Rings g(dir,facets);
 for(int j=0;j<=count;j++){
   float b=j*pi/count-pi*.5f,t=maxf(.0001f,cs(b));
   g.circle(a+dir*(rz*sn(b)),rx*t,ry*t,b,c,ao);
 }
}
static void panel(U c,V a,V halfX,V halfY,float ao=1){
 V tone=rgb(c)*ao;
 Vertex A=vertex(a-halfX-halfY,tone),B=vertex(a+halfX-halfY,tone),C=vertex(a+halfX+halfY,tone),D=vertex(a-halfX+halfY,tone);
 quad(A,B,C,D);quad(D,C,B,A);
}
static V joint(V a,V b,V bend,float upper,float lower){
 V d=b-a;float l=root(dot(d,d));d=d*(1/l);
 const float t=(l*l+upper*upper-lower*lower)/(.00001f+2*l);
 return a+d*t+norm(bend-d*dot(bend,d))*root(upper*upper-t*t);
}
// Wheels are geometric rings. Rim, tyre, spokes, fenders and reflectors have
// different depths. They turn towards the lens naturally during the pass.
static void rim(V hub,float radius,float gauge,float thickness,U color,float start,float stop,int steps){
 Vertex before[8],curr[8];
 const int n=detail?8:5;
 V base=rgb(color);
 for(int j=0;j<=steps;j++){
   float a=start+(stop-start)*j/steps;
   V r=Y*sn(a)+Z*cs(a);
   for(int i=0;i<n;i++){
     float b=turn*i/n;
     V point=hub+r*(radius+cs(b)*gauge)+X*(thickness*sn(b));
     V normal=r*cs(b)+X*sn(b);
     curr[i]=vertex(point,shade(base,normal,1));
   }
   if(j)for(int i=0,k=n-1;i<n;k=i++)quad(before[k],before[i],curr[i],curr[k]);
   for(int i=0;i<n;i++)before[i]=curr[i];
 }
}
static V pedal(float phase,int sign){return{.106f*sign,.16f*sign*sn(phase),.273f+.16f*sign*cs(phase)};}
static void bike(U paint,float phase,float roll){
 const V rear={0,-.423f,.321f},front={0,.627f,.321f},bb=Z*.273f,post={0,-.17f,.795f},head={0,.427f,.814f};
 const int div=detail>1?36:detail?22:12;
 for(int wheel=0;wheel<2;wheel++){
   V h=wheel?front:rear;
   rim(h,.297f,.024f,.023f,0x27252a,0,turn,div);
   if(detail)rim(h,.266f,.011f,.019f,paint,0,turn,div);
   rim(h,.339f,.010f,.037f,paint,wheel?-.93f:-1.65f,wheel?.61f:.68f,div/2);
   bar(chrome,h-X*.077f,h+X*.077f,.027f);
   if(detail>1){
     for(int i=0;i<20;i++){
       float a=roll+turn*i/20;
       bar(0x87888b,h+X*(i%2?.032f:-.032f),h+(Y*sn(a)+Z*cs(a))*.268f,.00145f,-1,3);
     }
     V rad=Y*sn(roll)+Z*cs(roll);
     bar(0xe1a047,h+rad*.162f,h+rad*.218f,.011f);
   }
 }
 for(int h=-1;h<=1;h+=2){
   V r=rear+X*(.059f*h);
   bar(paint,r,post,.015f);
   bar(paint,r,bb+X*(.03f*h),.019f);
   bar(paint,front+X*(.055f*h),head,.019f);
   bar(carbon,bb+X*(.051f*h),pedal(phase,h)-X*(h*.035f),.015f);
   bar(ink,pedal(phase,h)-X*(h*.051f),pedal(phase,h)+X*(h*.045f),.015f);
   if(detail)bar(chrome,r,r-Y*.263f+Z*.159f,.005f);
 }
 bar(paint,bb,post,.034f,.026f);
 bar(paint,bb,{0,.245f,.461f},.042f);
 bar(paint,{0,.245f,.461f},head,.042f,.031f);
 bar(paint,head,{0,.52f,.562f},.034f);
 bar(chrome,head,{0,.385f,1.065f},.019f);
 bar(carbon,post,Z*.857f-Y*.19f,.022f);
 oval(black,{-0.f,-.154f,.861f},.102f,.131f,.033f);
 // Step-through town frame, wheel lock and chain case.
 bar(paint,rear+X*.055f,bb+X*.055f,.047f,.078f);
 bar(0x35373c,{-0.079f,-.297f,.643f},{.079f,-.297f,.643f},.049f);
 bar(paint,{-0.061f,-.318f,.665f},{.061f,-.318f,.665f},.039f);
 bar(carbon,{-.041f,-.707f,.496f},{.041f,-.707f,.496f},.024f);
 oval(0xdf4532,{0,-.73f,.503f},.038f,.01f,.017f);
 if(detail){
   // Rear-wheel advertising skirt and reflective side strips.
   for(int h=-1;h<=1;h+=2){
     const V p={h*.039f,-.44f,.482f};
     panel(paint,p,Y*.127f,Z*.097f);
     panel(0xf5f1dc,p+X*(h*.003f),Y*.069f,Z*.011f);
   }
   panel(0xeae8d9,{0,-.357f,.674f},X*.024f,Z*.021f);
   panel(0x292d34,{0,-.359f,.675f},X*.015f,Z*.013f);
 }
 V middle={0,.39f,1.06f};
 for(int h=-1;h<=1;h+=2){
   V elbow={.174f*h,.393f,1.077f},tip={.287f*h,.306f,1.094f};
   bar(carbon,middle,elbow,.016f);
   bar(ink,elbow,tip,.021f);
   if(detail)bar(chrome,elbow+Z*.017f,tip+Y*.069f,.005f);
 }
 // Rectangular wire basket with lower solid plate and a coloured top lip.
 V basket={0,.664f,.845f};
 bar(carbon,head,basket,.022f);
 panel(0x272c35,basket,X*.163f,Y*.122f);
 for(int h=-1;h<=1;h+=2){
   V t=basket+Z*.205f;
   bar(paint,t+X*(h*.191f)-Y*.147f,t+X*(h*.191f)+Y*.147f,.011f);
   bar(paint,t+Y*(h*.146f)-X*.19f,t+Y*(h*.146f)+X*.19f,.011f);
   if(detail){
     for(int j=-4;j<=4;j++){
       bar(carbon,basket+X*(h*.159f)+Y*(j*.03f),t+X*(h*.19f)+Y*(j*.036f),.0044f,-1,4);
       bar(carbon,basket+Y*(h*.12f)+X*(j*.04f),t+Y*(h*.146f)+X*(j*.047f),.0044f,-1,4);
     }
     V mid=basket+Z*.098f;
     bar(carbon,mid+X*(h*.176f)-Y*.13f,mid+X*(h*.176f)+Y*.13f,.0045f);
     bar(carbon,mid+Y*(h*.13f)-X*.176f,mid+Y*(h*.13f)+X*.176f,.0045f);
   }
 }
}

struct Outfit {U top,pants,trim,paint; int style;};
// Familiar street clothes, in a palette matched to evening shade.
static constexpr Outfit looks[]={
 {0xe6dcc5,0x415268,0x82503b,0x148cb8,0}, // light shirt, indigo jeans, leather bag
 {0x3c5359,0xb7ab92,0x232d38,0xe3a829,1}, // cotton polo, khakis, daypack
 {0xc37b62,0x222b39,0xe8d8b7,0x199fc9,2}, // loose rust overshirt
 {0xd2cdbe,0x3d424c,0x425867,0xdfaa2a,3}, // T shirt, shorts
 {0x92abbe,0xe3d7bb,0x644b3d,0x1ba6b1,4}, // blue linen, shoulder bag
 {0x37323d,0x526677,0x3a302d,0xe4a339,5}, // charcoal and denim
 {0xf0e6cc,0x687369,0x5c4132,0xedb21d,6},
 {0xa09580,0x36343b,0x302e2d,0x21a2bf,7}
};
static void head(V neck,int style,float sway,bool cap){
 V p=neck+Z*.107f+Y*.021f;
 bar(skin,neck-Z*.104f,neck+Z*.064f,.051f,.06f);
 Rings g(Z,facets);
 g.circle(p-Z*.118f+Y*.043f,.038f,.047f,-.71f,skin,.68f);
 g.circle(p-Z*.077f+Y*.018f,.077f,.081f,-.34f,skin,.94f);
 g.circle(p+Y*.008f,.089f,.096f,.04f,skin);
 g.circle(p+Z*.057f,.086f,.092f,.32f,skin);
 g.cap(true);
 const bool woman=!(style%2);
 const U dark=style==4?0x322626:style==6?0x402b23:hair;
 oval(dark,p+V{0,-.03f,.021f},.101f,.097f,.121f,.24f);
 oval(dark,p+V{0,.002f,.074f},.101f,.111f,.069f,.14f);
 if(detail>1){
   for(int h=-1;h<=1;h+=2){
     oval(dark,p+V{h*.083f,.021f,.036f},.018f,.045f,.058f,.36f);
     for(int k=0;k<5;k++){
       V a=p+V{h*(.028f+.013f*k),.014f*k,.12f-.008f*k};
       V b=p+V{h*(.078f+.005f*k),-.066f+.014f*k,.027f-.012f*k};
       bar(k%2?dark:0x2c2020,a,b,.015f,.011f);
     }
     if(woman)bar(dark,p+V{h*.093f,.035f,.045f},p+V{h*.095f,.034f,-.067f},.009f,.001f);
   }
 }
 if(woman){
   if(style==4||style==2){
     const V tip=p+V{sway*.018f,-.089f,style==2?-.262f:-.169f};
     Rings waves(tip-p,facets);
     waves.circle(p+V{0,-.042f,.042f},.094f,.071f,-.29f,dark);
     waves.circle(p+V{0,-.053f,-.056f},.114f,.079f,.12f,dark,.93f,.006f);
     waves.circle(tip+Z*.022f,.127f,.047f,.34f,dark,1,.007f);
     waves.circle(tip,.112f,.034f,.62f,dark,1,.008f);waves.cap(true);
   }else{
     V tail=p-Y*.116f+Z*.032f;
     oval(dark,tail,.047f,.045f,.049f);
     if(style==6)oval(dark,p-Z*.047f-Y*.118f,.066f,.061f,.054f);
     else{
       V end=tail+V{.029f*sway,-.062f,-.217f};
       Rings pony(end-tail,facets);
       pony.circle(tail,.031f,.028f,0,dark);
       pony.circle(tail-Y*.037f-Z*.063f,.048f,.034f,0,dark,1,.004f);
       pony.circle(end+Z*.043f,.034f,.025f,.25f,dark,1,.006f);
       pony.circle(end,.013f,.009f,.71f,dark);pony.cap(true);
       if(detail>1){
         for(int i=0;i<8;i++)bar(i%2?dark:0x302222,tail-Y*.057f-Z*.091f+X*(.011f*i-.039f),
          end+X*(.0075f*i-.024f)+Z*(.018f*sn(2*i)),.008f,.001f);
       }
     }
   }
 }
 if(cap){
   U tone=style==3?0x394b58:0xd8cdbb;
   oval(tone,p+Z*.076f,.11f,.123f,.086f,-.11f);
   oval(tone,p+Z*.047f+Y*.102f,.099f,.094f,.009f,.12f);
   if(detail)oval(dark,p+V{0,-.118f,.061f},.043f,.006f,.017f);
 }
 if(detail){
   for(int h=-1;h<=1;h+=2){
     oval(skin,p+V{h*.086f,.008f,-.019f},.012f,.019f,.03f);
     if(!woman&&!cap)oval(dark,p+V{h*.077f,.003f,.041f},.019f,.069f,.052f);
     if(detail>1){
       bar(hair,p+V{h*.083f,.026f,.007f},p+V{h*.048f,.111f,-.002f},.0035f);
       oval(0x2b2829,p+V{h*.042f,.103f,0},.037f,.01f,.024f);
     }
   }
   if(detail>1)oval(skin,p+V{0,.106f,-.022f},.015f,.021f,.026f);
 }
}
static void shoe(V ankle,float angle,U trim){
 V foot=Y*cs(angle)+Z*sn(angle),up=Z*cs(angle)-Y*sn(angle);
 V mid=ankle+foot*.064f;
 oval(sole,mid-up*.070f,.053f,.141f,.017f,-angle);
 oval(trim,mid-up*.043f,.052f,.134f,.039f,-angle);
 oval(trim,ankle+foot*.017f-up*.025f,.05f,.079f,.049f,-angle);
 if(detail>1){
   for(int j=0;j<3;j++)bar(sole,mid+foot*(j*.012f)-X*.032f,mid+foot*(j*.012f)+X*.032f,.003f);
   oval(0x877867,mid-foot*.129f-up*.043f,.027f,.007f,.013f,-angle);
 }
}
static void leg(const Outfit &o,V hip,V ankle,float angle,int h,bool seated){
 const bool shorts=o.style==3||o.style==7;
 V knee=joint(hip,ankle,V{h*.056f,1,0},.451f,.443f);
 V thigh=knee-hip,shin=ankle-knee;
 U c=o.pants;
 Rings upper(thigh,facets);
 upper.circle(hip-thigh*.074f,.059f,.068f,-.56f,c,.79f);
 upper.circle(hip,.086f,.112f,-.02f,c,.87f,.003f);
 upper.circle(hip+thigh*.32f,.084f,.104f+.009f*shorts,.14f,c,.94f,.005f,.6f);
 if(shorts){
   upper.circle(hip+thigh*.676f,.087f,.092f,.02f,c,.96f,.006f);
   upper.circle(hip+thigh*.716f,.088f,.094f,.17f,c,.85f,.003f);upper.cap(true);
   bar(skin,hip+thigh*.59f,knee,.064f,.052f);
 }else{
   upper.circle(hip+thigh*.71f,.073f,.085f,.19f,c,1,.004f,.56f);
   upper.circle(hip+thigh*.877f,.067f,.074f,-.02f,c,.89f,.004f);
   upper.circle(knee,.064f,.071f,.04f,c,1,.003f);
   upper.circle(knee+thigh*.095f,.05f,.05f,.64f,c,.94f);upper.cap(true);
 }
 if(shorts)oval(skin,knee,.055f,.057f,.056f);
 U bottom=shorts?skin:c;
 Rings lower(shin,facets);
 lower.circle(knee-shin*.067f,shorts?.045f:.059f,shorts?.047f:.063f,-.5f,bottom);
 lower.circle(knee+shin*.058f,shorts?.048f:.064f,shorts?.051f:.07f,.13f,bottom);
 lower.circle(knee+shin*.29f,shorts?.052f:.067f,shorts?.062f:.074f,0,bottom,.95f,shorts?0:.004f);
 if(shorts){
   lower.circle(knee+shin*.688f,.035f,.041f,.064f,bottom);lower.circle(ankle,.028f,.032f,.01f,bottom);
 }else{
   lower.circle(knee+shin*.64f,.055f,.064f,.18f,c,.96f,.003f,.77f);
   lower.circle(knee+shin*.79f,.055f,.062f,-.07f,c,.92f,.005f);
   lower.circle(knee+shin*.85f,.058f,.061f,.36f,c,.89f,.005f,.44f);
   lower.circle(knee+shin*(seated?.88f:.92f),.053f,.057f,0,c,1,.003f);lower.cap(true);
 }
 bar(o.style==5?ink:sole,knee+shin*(shorts?.772f:.827f),ankle,.037f,.033f);
 shoe(ankle,angle,o.style==1||o.style==5?carbon:0xd6cfc1);
}
static void arm(const Outfit &o,V top,V bend,V hand,bool strap){
 const bool longSleeve=o.style==2||o.style==4;
 const V dir=bend-top,arm=hand-bend;
 const U sleeve=o.top;
 Rings upper(dir,facets);
 upper.circle(top-dir*.21f,.037f,.044f,-.74f,sleeve);upper.cap(false);
 upper.circle(top-dir*.08f,.058f,.064f,-.42f,sleeve);
 upper.circle(top+dir*.16f,.07f,.072f,-.03f,sleeve,1,.004f);
 upper.circle(top+dir*.52f,.066f,.072f,.143f,sleeve,.965f,.004f);
 upper.circle(top+dir*(longSleeve?.98f:.673f),.064f,.069f,.05f,sleeve,.87f,.003f);
 upper.circle(top+dir*(longSleeve?1.01f:.699f),.064f,.069f,.22f,sleeve,.97f,.003f);
 upper.cap(true);
 if(longSleeve){
   oval(sleeve,bend,.06f,.061f,.064f);
   bar(sleeve,bend,bend+arm*.5f,.062f,.05f);
   bar(skin,bend+arm*.428f,hand,.041f,.026f);
 }else{
   bar(skin,top+dir*.41f,bend,.053f,.039f);
   oval(skin,bend,.04f,.04f,.041f);
   Rings lower(arm,facets);
   lower.circle(bend,.038f,.039f,.1f,skin);
   lower.circle(bend+arm*.18f,.043f,.047f,-.132f,skin);
   lower.circle(hand,.026f,.03f,.06f,skin);
 }
 if(strap)bar(0x26252a,bend+arm*.805f,bend+arm*.895f,.033f);
 oval(skin,hand+norm(arm)*.022f,.032f,.043f,.047f);
}
static void body(const Outfit &o,V hip,V sh,V neck,float twist,float sway,bool seated,bool photo){
 V spine=sh-hip,back=norm(cross(spine,X));
 const bool loose=o.style==2||o.style==4;
 const float extra=o.style%2?.014f:0,fold=loose?.0065f:.004f;
 const U c=o.top;
 oval(o.pants,hip,.162f,.135f,.106f);
 Rings shirt(spine,detail>1?24:detail?16:9);
 shirt.circle(hip-spine*(seated?.061f:.084f),.184f+extra,.166f,-.1f,c,.83f,fold);
 shirt.cap(false);
 shirt.circle(hip+spine*.01f,.183f+extra,.163f,.07f,c,.96f,fold,.31f);
 shirt.circle(hip+spine*.09f,.171f+extra,.148f,.22f,c,1,fold,.45f);
 shirt.circle(hip+spine*.156f,.168f+extra,.146f,-.31f,c,.96f,fold,.55f);
 shirt.circle(hip+spine*.32f,.151f+extra,.125f,.08f,c,.95f,fold,.69f);
 shirt.circle(hip+spine*.55f,.158f+extra,.127f,.043f,c,1,fold*.71f,.83f);
 shirt.circle(hip+spine*.77f,.177f+extra,.116f,.12f,c,1,fold*.51f,.99f);
 shirt.circle(sh-spine*.024f,.199f+extra,.105f,.23f,c,1,fold*.33f);
 shirt.circle(sh+spine*.071f,.17f+extra,.083f,.72f,c,.95f,.002f);
 shirt.circle(sh+spine*.127f,.077f,.062f,1.09f,c,.77f);
 shirt.cap(true);
 head(neck,o.style,sway,o.style==3||o.style==6);
 const V mid=hip+spine*.54f-back*.167f;
 if(o.style==1||o.style==7||o.style==6){
   for(int h=-1;h<=1;h+=2){
     V strap=sh+X*(.121f*h)+Z*.049f;
     V edge=strap-back*.081f-Z*.061f;
     bar(o.trim,mid+X*(.096f*h),edge,.016f);
     bar(o.trim,edge,strap,.0165f);
     bar(o.trim,strap,strap+Y*.096f-Z*.079f,.016f);
   }
   Rings pack(spine,facets);
   pack.circle(mid-spine*.45f,.112f,.054f,-.68f,o.trim);pack.cap(false);
   pack.circle(mid-spine*.355f,.148f,.081f,-.17f,o.trim,.82f);
   pack.circle(mid+spine*.246f,.145f,.078f,.18f,o.trim);
   pack.circle(mid+spine*.355f,.106f,.06f,.456f,o.trim);
   pack.circle(mid+spine*.404f,.057f,.034f,1.13f,o.trim);pack.cap(true);
   V pocket=mid-back*.07f-spine*.19f;
   oval(o.trim,pocket,.12f,.039f,.087f);
   if(detail){
     bar(black,pocket-X*.104f+Z*.038f-back*.027f,pocket+X*.103f+Z*.038f-back*.027f,.005f);
     bar(0xa8865d,mid-back*.081f+Z*.067f-X*.025f,mid-back*.081f+Z*.067f+X*.025f,.012f);
   }
 }else if(o.style==0||o.style==4||o.style==5){
   V a=sh-X*.129f+Z*.047f,b=hip+X*.142f+Z*.063f;
   bar(o.trim,a,a+Y*.045f-Z*.012f,.011f);
   V prev=a;
   for(int j=1;j<=9;j++){
     float t=j/9.f;
     V next=mix(a,b,t)-back*(.087f+.073f*sn(pi*t));
     bar(o.trim,prev,next,.011f);prev=next;
   }
   V purse=b-back*.108f-X*.017f+Z*(sway*.008f);
   Rings leather(Z,facets);
   leather.circle(purse-Z*.082f,.084f,.041f,-.73f,o.trim,.73f);leather.cap(false);
   leather.circle(purse-Z*.056f,.113f,.054f,-.21f,o.trim,.83f);
   leather.circle(purse+Z*.039f,.111f,.048f,.12f,o.trim);
   leather.circle(purse+Z*.068f,.097f,.037f,.71f,o.trim);leather.cap(true);
   bar(0xb08e66,purse-back*.055f-X*.019f,purse-back*.055f+X*.019f,.006f);
 }
 for(int sign=-1;sign<=1;sign+=2){
   float h=float(sign);
   V a=sh+V{h*(.163f+extra),h*twist,-.021f},e,b;
   if(seated){
     b=V{h*.242f,.318f,1.119f};
     e=joint(a,b,{h*.45f,-1,-.55f},.285f,.272f);
   }else if(photo){
     b=neck+V{h*.071f,.322f,.079f+.009f*sway};
     e=joint(a,b,{h*.45f,0,-1},.287f,.27f);
   }else{
     e=a+V{h*.033f,twist*h*3.78f-.048f,-.266f};
     b=e+V{h*.011f,twist*h*2.92f+.047f,-.23f+.028f*h*sway};
   }
   arm(o,a,e,b,sign==-1&&detail);
 }
 if(photo){
   V device=neck+V{0,.33f,.098f+.009f*sway};
   panel(ink,device,X*.079f,Z*.041f);
   panel(0x848a95,device-Y*.004f,X*.072f,Z*.034f);
   panel(0xe8aa78,device-Y*.005f-Z*.017f,X*.07f,Z*.013f);
 }
}
static void person(int kind,int style,float phase,float roll,float stride){
 const Outfit &o=looks[style%8];
 const bool seated=kind==1,photo=kind==2;
 float t=sn(phase),s=cs(phase);
 V hip;float twist;
 if(seated){
   bike(o.paint,phase,roll);
   hip={.007f*sn(phase+.36f),-.144f,.959f+.003f*s*s};twist=.007f*t;
 }else if(photo){
   hip={.013f*t,0,.969f};twist=.019f;
 }else{
   // The heel-to-toe stance occupies 60% of each cycle. Both feet touch
   // during handoff. The planted foot travels backwards at the ground speed.
   hip={.024f*sn(phase-.23f),0,.926f+.042f*sq(sn(phase-.24f))};
   twist=-.031f*cs(phase+.055f);
 }
 for(int h=-1;h<=1;h+=2){
   V base=hip+X*(h*.084f);
   if(seated){
     float angle=-.11f-.112f*sn(phase+1.04f)*h;
     V foot=Y*cs(angle)+Z*sn(angle),up=Z*cs(angle)-Y*sn(angle);
     leg(o,base,pedal(phase,h)-foot*.111f+up*.097f,angle,h,true);
   }else if(photo){
     leg(o,base,V{h*.124f,h*.087f,.086f},0,h,false);
   }else{
     float f=fract(phase/turn+(h==1?0:.5f));
     float y=(.295f-f)*stride,angle=0,bob=0;
     if(f<.09f)angle=.202f*sq(1-f/.09f);
     if(f>.46f&&f<.6f)angle=-.52f*sq((f-.46f)/.14f);
     if(f>=.6f){
       float q=(f-.6f)/.4f;
       y+=stride*sq(q)*(3-2*q);
       bob=.046f*sq(sn(pi*q));
       angle=-.52f+.722f*sq(q)*(3-2*q)-.163f*sn(turn*q);
     }
     float z=.086f+bob+maxf(-.188f*sn(angle),.061f*sn(angle));
     leg(o,base+Y*(h*.03f*s),V{h*(.072f+.009f*sn(turn*f)),y,z},angle,h,false);
   }
 }
 V sh=hip+V{seated?-.015f*t:-.017f*t,seated?.172f+.035f*(style%2):.022f,.474f+.029f*(style%2)};
 V neck=sh+V{0,seated?.047f:.013f,.088f};
 body(o,hip,sh,neck,twist,t,seated,photo);
}
extern "C" U* actor(int w,int h,float offsetX,float offsetY,float focus,float cameraHeight,
                   float x,float y,float yaw,float scale,int kind,int style,float phase,float rotation,float stride){
 if(w<1||h<1||w>size||h>size)return nullptr;
 if(cosines[4][0]==0){
   for(int n=3;n<=M;n++)for(int i=0;i<n;i++){
     sines[n][i]=sn(i*turn/n);cosines[n][i]=cs(i*turn/n);
   }
 }
 width=w;height=h;eye=cameraHeight;lens=focus;camX=x;dist=y;
 ox=offsetX;oy=offsetY;yc=cs(yaw);ys=sn(yaw);unit=scale;
 light=V{-.82f*yc-.53f*ys,-.82f*ys+.53f*yc,.22f};
 detail=y<7.7f?2:y<24?1:0;facets=detail>1?16:detail?10:6;
 for(int i=0;i<w*h;i++){image[i]=0;depth[i]=0;}
 person(kind,style,phase,rotation,stride);
 // Darken contact areas under a hem, shoulder strap or mudguard. The sampling
 // distance scales with the subject, and skips silhouettes against open air.
 if(detail>0){
   const int step=int(maxf(1,lens*.016f/dist)), stridePx=width*step;
   const float gain=dist*dist*40;
   for(int j=0;j<h;j++)for(int i=0;i<w;i++){
     int k=j*w+i;
     U c=image[k];if(!c)continue;
     float occlusion=0;
     if(i>=step&&i+step<w&&j>=step&&j+step<h){
       const int offsets[4]={-step,step,stridePx,-stridePx};
       for(int m=0;m<4;m++){
         float delta=(depth[k+offsets[m]]-depth[k])*gain;
         occlusion+=sat(delta-.22f)*sat(1.6f-.126f*delta);
       }
     }
     U hash=U(i)*0x8935171du ^ U(j)*0x94d049bbu;hash^=hash>>16;
     float f=1-.087f*occlusion+float(int(hash&255)-127)*.00032f;
     image[k]=0xff000000|byte((c&255)*f)|(byte(((c>>8)&255)*f)<<8)|(byte(((c>>16)&255)*f)<<16);
   }
 }
 return image;
}
