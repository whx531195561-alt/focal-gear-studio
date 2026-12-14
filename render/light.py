from PIL import Image,ImageDraw
import numpy as np, math, random
from scipy.ndimage import gaussian_filter as blur, gaussian_filter1d as blur1
random.seed(44);rng=np.random.default_rng(132)
W=8192
im=Image.open('peaks.ppm')
H=W//4
d=ImageDraw.Draw(im)
for x in range(W):
  a=x/W*math.tau
  y=H-9-7*math.sin(14*a+2*math.cos(4*a))-4*math.sin(a*24)
  h=random.triangular(1,29,5)*(.69+.31*math.cos(a*18))
  y=min(H,y)
  for j in range(int(h)):
    width=int(.16*(h-j)*random.random()+.5)
    d.line((x-width,y-j,x+width,y-j),fill=(6,14,23))
pix=np.float32(im)
lamp=np.zeros((H,W),dtype='float32')
for nx in [180,520,920,1512,2200,2450,2790,2900,3670,3900,4120,4340,4440,4860,5050,5390,6050,7040,7620]:
 for i in range(random.randint(15,85)):
   x=int(random.gauss(nx,random.randint(12,68)))%W;y=int(H-abs(random.gauss(5,3))-.71-.045*abs(x-nx))
   p=random.random()**3*620
   lamp[y,x]=p
   if random.random()<.4:lamp[y,x-1]=p*.8
lamp=lamp[-40:]
glow=blur(lamp,.59)*.82+blur(lamp,2.34)*.66+blur(lamp,10)*1.7
pix[-40:]+=np.stack([glow,glow*.473+lamp*.18,glow*.12+lamp*.172],axis=-1)
for k in range(2800):
 x=random.randrange(W)
 y=random.randrange(H)
 if y+2>=H-410:continue
 g=13+random.random()**6*58
 pix[y,x]+=g*2
 pix[y-1:y+2,x-1:x+2]+=g*.58
pix=np.uint8(np.clip(pix,0,255))
Image.fromarray(pix).resize((6144,1536),Image.Resampling.LANCZOS).save('ridge.webp',quality=92,method=5)
# High latitude atmospheric emission. Integrate overlapping curtains at varying azimuth and altitude.
del pix
W=4096;H=1024
out=np.zeros((H,W,3),np.float32)
def rnd1(f):
 a=blur1(rng.normal(size=W),f,mode='wrap');return a/a.std()
x=np.arange(W)
A=(x/W-.5)*math.tau
Y=np.linspace(math.pi/2,0,H,endpoint=False)[:,None]
def light(k):
 major=.78 if k==0 else .48
 y=.41+.21*np.sin(A*2+.37+k)+.083*np.sin(A*5+1.8+k)+.086*np.sin(10*A+.6+k)+.34*k+.045*rnd1(33)
 strength=(.76+.28*np.cos(A*6+k*1.1)+.41*rnd1(110))*(.79+.18*rnd1(14)+.106*rnd1(3)+.081*rnd1(.66))
 strength=np.clip(strength,.04,1.85)
 for t in range(24):
  h=H*t//24;tail=H*(t+1)//24
  yy=Y[h:tail]
  u=np.mod(x+(.5*k+.52)*np.sin(3*A+1.7)*yy*150+np.sin(A*3+yy*6)*16,W)
  ix=u.astype(int);ix1=(ix+1)%W
  def sample(a):return a[ix]+(a[ix1]-a[ix])*(u-ix)
  alpha=sample(strength)
  height=sample(y)
  d=yy-height
  start=1/(1+np.exp(-np.maximum(-25,(d+.016)*82)))
  base=np.exp(-np.abs(d)*7)
  green=(start**1.3)*np.exp(-np.maximum(d,0)*6)*alpha
  violet=np.exp(-np.abs(d-.216)*6.1)*alpha
  teal=np.exp(-np.abs(d-.075)*6)*(.52+.48*alpha)
  c=np.clip(.46+.54*np.sin(A*4.0+1.3*k),0,1)
  rgb=np.stack((17*teal+38*green+violet*104*c,163*green+39*teal+16*violet,green*(74+45*(1-c))+124*violet+68*teal),axis=-1)
  out[h:tail]+=rgb*major*np.clip((1.57-yy)*3,0,1)[:,:,None]
light(0);light(1)
out=out*.78+blur(out,(12,28,0),mode='wrap')*.14+blur(out,(54,87,0),mode='wrap')*.08
Image.fromarray(np.uint8(np.clip(out,0,255))).save('aurora.webp',quality=95)
Image.fromarray(np.uint8(np.clip(out,0,255))).resize((1500,375)).save('halo.png')
