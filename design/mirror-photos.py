# Makes the four About hero pictures. python design/mirror-photos.py <original portrait from Burst> <output folder>
# Needs opencv-python and numpy. Convert the PNGs to webp (quality 82) into public/photos.
import cv2,numpy as np,sys
im=cv2.imread(sys.argv[1]);h,w=im.shape[:2];k=w/1133
P=lambda a:np.array([[int(x*k),int(y*k)] for x,y in a],np.int32)
# violet wall instead of teal, richer gold thread
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32);H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]
t=np.clip((H-62)/14,0,1)*np.clip((132-H)/8,0,1)
b0=cv2.morphologyEx((t>.5).astype(np.uint8),cv2.MORPH_OPEN,np.ones((int(9*k),)*2,np.uint8))
n_,lab,st,_=cv2.connectedComponentsWithStats(b0);wall=np.isin(lab,[i for i in range(1,n_) if st[i,4]>.012*h*w]).astype(np.uint8)
leg=np.zeros((h,w),np.uint8);cv2.fillPoly(leg,[P([(700,1300),(850,975),(1000,930),(1080,1000),(1133,1075),(1133,1700),(100,1700),(125,950),(170,700),(330,620),(560,700),(700,640),(850,620),(900,790),(890,960),(840,980)])],1);wall[(leg>0)&(cv2.erode(leg,np.ones((3,3),np.uint8))>0)]=0
near=cv2.GaussianBlur(cv2.dilate(wall,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(26*k),)*2)).astype(np.float32),(0,0),4*k)
core=cv2.GaussianBlur(wall.astype(np.float32),(0,0),1.5*k)
pale=np.clip((105-S)/45,0,1)*np.clip((V-60)/50,0,1)
ear=np.zeros((h,w),np.uint8);cv2.fillPoly(ear,[P([(674,530),(690,532),(724,575),(728,628),(700,630),(666,606),(664,572),(676,562)])],1);pale=pale*(1-cv2.GaussianBlur(ear.astype(np.float32),(0,0),k))
X=np.arange(w)[None,:]/k;Y=np.arange(h)[:,None]/k
teal=np.clip((H-48)/16,0,1)*np.clip((150-H)/12,0,1)
curl=np.clip((455-X)/25,0,1)*np.clip((Y-40)/20,0,1) # loose hair on the left, well away from the face
t=np.clip(np.maximum(core*np.maximum(teal,curl),near*np.maximum(teal*np.clip((S-12)/14,0,1),pale*curl)),0,1)
t=cv2.GaussianBlur(t.astype(np.float32),(0,0),.8*k)
vio=cv2.cvtColor(np.dstack([np.full_like(H,137),np.clip(S*.95,92,120),V*.58]).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
H2,S2=H.copy(),S.copy()
g=np.clip((H-10)/6,0,1)*np.clip((34-H)/6,0,1)*np.clip((S-60)/40,0,1);S2=np.clip(S2*(1+.35*g),0,255);V2=np.clip(V*(1+.06*g),0,255)
rgb=cv2.cvtColor(np.dstack([H2,S2,V2]).astype(np.uint8),cv2.COLOR_HSV2BGR);rgb=np.clip(rgb*(1-t[...,None])+vio*t[...,None],0,255).astype(np.uint8)
# the plate's lettering becomes a plain hammered dot pattern
pm=np.zeros((h,w),np.uint8);cv2.fillPoly(pm,[P([(461,503),(461,488),(468,473),(480,463),(494,460),(508,463),(520,473),(527,488),(527,503)])],255)
pa=cv2.GaussianBlur((pm/255).astype(np.float32),(0,0),1.2*k)[...,None]
flat=cv2.GaussianBlur(cv2.medianBlur(rgb,2*int(5*k)+1),(0,0),3*k).astype(np.float32)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)/k;row=np.floor(yy/5.2);dx=(xx+(row%2)*2.6)%5.2-2.6;dy=yy%5.2-2.6;r=np.sqrt(dx*dx+dy*dy)
dots=(np.clip(1.9-r,0,1)*(-26-14*(dx+dy)/1.9))[...,None]
bright=np.clip(rgb*(1-pa)+(flat*1.04+dots)*pa,0,255).astype(np.uint8)
# jewellery only: both earrings painted out
m=np.zeros((h,w),np.uint8)
cv2.fillPoly(m,[P([(488,404),(506,400),(510,425),(506,452),(528,470),(536,518),(512,528),(530,560),(530,600),(450,600),(450,560),(478,528),(452,516),(454,478),(478,456),(492,430)])],255)
cv2.fillPoly(m,[P([(674,530),(690,532),(724,575),(728,628),(700,630),(666,606),(664,572),(676,562)])],255)
m=cv2.dilate(m,np.ones((int(5*k),)*2,np.uint8))
sm=cv2.resize(im,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);mm=(cv2.resize(m,(sm.shape[1],sm.shape[0]))>0).astype(np.uint8)*255
f=cv2.inpaint(sm,mm,9,cv2.INPAINT_NS).astype(np.float32);q=(mm>0)[...,None]
for _ in range(500): f=np.where(q,cv2.blur(f,(5,5)),f)
f=cv2.resize(f,(w,h),interpolation=cv2.INTER_CUBIC);e=cv2.GaussianBlur((m/255).astype(np.float32),(0,0),2.2*k)[...,None]
bare=np.clip(im*(1-e)+f*e,0,255).astype(np.uint8)
far=np.zeros((h,w),np.uint8);cv2.fillPoly(far,[P([(674,530),(690,532),(724,575),(728,628),(700,630),(666,606),(664,572),(676,562)])],255)
x0=int(640*k);t=cv2.inpaint(im,far,int(5*k),cv2.INPAINT_TELEA);bare[:,x0:]=t[:,x0:]
n=np.random.default_rng(3).normal(0,3.2,(h,w,1));a=cv2.GaussianBlur((m/255).astype(np.float32),(0,0),4)[...,None]
bare=np.clip(bare+n*a,0,255).astype(np.uint8)
# in shadow: no colour, low light, a trace of plum
l=cv2.cvtColor(bare,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;l=np.clip(l*1.02,0,1)**1.5*.44
dark=np.dstack([l*1.10+.035,l*.96+.02,l*1.02+.028])*255
dark=np.clip(dark,0,255).astype(np.uint8)
# wide screens: the wall carries on to the left. phones: an upright crop.
def wide(a):
    W,Ht,pw=2400,1500,1500;s=pw/w;b=cv2.resize(a,(pw,int(h*s)),interpolation=cv2.INTER_AREA)[int(18*k*s):][:Ht].astype(np.float32);g=W-pw
    ref=b[:,:96].copy();low=cv2.GaussianBlur(ref,(0,0),14);tex=ref-low
    edge=cv2.GaussianBlur(b[:,:24].mean(1).astype(np.float32),(1,61),0,borderType=cv2.BORDER_REPLICATE).reshape(Ht,1,3)
    tile=np.concatenate([tex[:,::-1] if i%2==0 else tex for i in range(g//96+1)][::1],1)[:,-g:]*.7
    left=edge+tile;out=np.concatenate([left,b],1);f=np.linspace(1,0,60)[None,:,None];out[:,g:g+60]=(edge+tex[:,:60])*f+out[:,g:g+60]*(1-f)
    return np.clip(out,0,255).astype(np.uint8)
def tall(a): return cv2.resize(a[int(20*k):int(1420*k),int(165*k):int(952*k)],(1080,1921),interpolation=cv2.INTER_AREA)[:1920]
for n,a in(('bright',bright),('dark',dark)):
    for t,f in(('',wide),('-phone',tall)): cv2.imwrite(f'{sys.argv[2]}/mirror-{n}{t}.png',f(a))
