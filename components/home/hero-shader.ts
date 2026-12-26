// Ray-marched liquid metal. A and B are the shapes it is between (0 ring, 1 chain, 2 couple, 3 heart), K how far along,
// W how melted, G how grown on first load, M and S the blob under the pointer, Q its rotation.
export const VERTEX = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;
export const FRAGMENT = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R,M;uniform float T,K,S,W,G;uniform int A,B;uniform mat3 Q;
float dot2(vec2 v){return dot(v,v);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float heart(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return sqrt(dot2(p-vec2(.25,.75)))-.35355;return sqrt(min(dot2(p-vec2(0.,1.)),dot2(p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
float star(vec2 p,float r,float rf){const vec2 k1=vec2(.809016994375,-.587785252292),k2=vec2(-k1.x,k1.y);p.x=abs(p.x);p-=2.*max(dot(k1,p),0.)*k1;p-=2.*max(dot(k2,p),0.)*k2;p.x=abs(p.x);p.y-=r;vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0,1);float h=clamp(dot(p,ba)/dot(ba,ba),0.,r);return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y);}
float puff(float d,float z,float k){return length(vec2(max(d+k,0.),z*.86))-k;}
float tor(vec3 p,float r,float w){return length(vec2(length(p.xy)-r,p.z))-w;}
float shp(int i,vec3 p){
 if(i==0){float a=atan(p.y,p.x);float w=.27+.085*sin(3.*a+.6+T*.25)+.05*sin(5.*a+2.-T*.3);return tor(p-vec3(0,0,.08*sin(3.*a)),1.05,w)*.8;}
 if(i==1){p/=.8;float c=.80902,s=.58779;p.xy=mat2(c,-s,s,c)*p.xy;float d=9.;
  for(int k=-1;k<=1;k++){vec3 q=p-vec3(0.,float(k)*1.,0.);if(k==0)q=q.zyx;q.y=abs(q.y)-min(abs(q.y),.3);d=min(d,length(vec2(length(q.xy)-.37,q.z))-.145);}return d*.72;}
 if(i==3){return puff(heart(p.xy/2.05+vec2(0,.56))*2.05,p.z,.62)-.02;}
 vec3 a=p-vec3(-.52,.18,0),b=p-vec3(.52,-.18,0);b=vec3(b.x,b.z*.86-b.y*.5,b.y*.86+b.z*.5).xzy;return min(tor(a,.8,.17),tor(vec3(b.x,b.y*.35+b.z*.93,b.z*.35-b.y*.93),.8,.17))*.9;}
float map(vec3 q){q.y+=W*1.15;vec3 p=Q*q;float m=sin(K*3.14159);float d=K>=1.?shp(B,p):mix(shp(A,p),shp(B,p),K);
 d+=m*.13*sin(p.x*3.1+T*2.)*sin(p.y*3.7-T*1.6)*sin(p.z*3.3+T);
 d=mix(d,length(p)-1.,m*.32);
 d=mix(length(p-vec3(0.,1.6*(1.-G),0.))-.16,d,G)+(1.-G)*.1*sin(p.y*4.+T*3.);
 for(int i=0;i<3;i++){float f=float(i);vec3 c=vec3(cos(T*.5+f*2.1)*(1.75+.2*f),sin(T*.7+f*1.9)*1.1,sin(T*.45+f)*.5);d=smin(d,length(q-c)-(.1+.035*f),.42);}
 if(W>.01){float w=W*7.;for(int i=0;i<3;i++){float f=float(i)-1.;vec3 c=q-vec3(f*.62+.05*sin(q.y*2.+T+f),0.,.05);float len=w*(1.-.22*abs(f+.35));c.y+=clamp(-c.y,.2,.2+len);d=smin(d,length(c)-(.1+.1*W+.05*smoothstep(-.6,0.,-q.y-len)),.45*min(1.,W*5.)+.001);}}
 d=smin(d,length(q-vec3(M.x,M.y+W*1.15,.35))-.2*S,.62*S+.001);return d;}
vec3 nor(vec3 p){vec2 e=vec2(.0016,-.0016);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float bx(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}
vec3 env(vec3 r){float a=atan(r.x,r.z),y=r.y;vec3 c=mix(vec3(.12,0.,.035),vec3(.95,.55,.7),smoothstep(-.25,.75,y+.12*sin(a*2.+1.)));
 c=mix(c,vec3(.035,0.,.012),bx(y,-.12,.2,.07)*.92);
 c+=vec3(1.5,1.4,1.45)*bx(y,.42,.8,.05)*bx(a,-1.1,.75,.12);c+=vec3(1.35,1.2,1.28)*bx(a,1.05,1.4,.05)*bx(y,-.55,.75,.08);
 c+=vec3(1.3,.35,.68)*bx(a,-2.05,-1.5,.09)*bx(y,-.6,.5,.12);c+=vec3(1.,.28,.5)*bx(y,-.78,-.42,.08)*.75;return c;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y*1.15);u.y-=R.x<R.y?.3:.1;float zf=R.x<R.y?2.35:2.9;vec3 ro=vec3(0,0,6.2),rd=normalize(vec3(u*(R.x<R.y?.92:1.),-zf));
 float t=3.6,h=1.,mn=9.;for(int i=0;i<76;i++){h=map(ro+rd*t);mn=min(mn,h/t);if(h<.0012||t>9.)break;t+=h*.86;}
 float px=1.6/min(R.x,R.y)/zf;if(t>9.||h>.02){float a=1.-smoothstep(0.,px*1.4,mn);O=vec4(vec3(.62,.26,.4)*a,a);return;}
 vec3 p=ro+rd*t,n=nor(p),r=reflect(rd,n);vec3 c=env(r);float s=.06,hh=1.;for(int i=0;i<18;i++){hh=map(p+n*.02+r*s);if(hh<.004||s>2.6)break;s+=max(hh,.02);}
 if(hh<.012){vec3 p2=p+r*s;c=env(reflect(r,nor(p2)))*vec3(.62,.45,.52);}
 float f=pow(1.-max(dot(-rd,n),0.),4.);c=c*vec3(.96,.93,.95)+f*vec3(.75,.42,.55);c=c/(1.+c*.32)*1.16;c=pow(c,vec3(.86));O=vec4(c,1.);}`;
