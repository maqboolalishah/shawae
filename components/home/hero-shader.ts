// The hero's metal. Every piece is a closed tube worked out from two angles, so it can thin, pinch and close into a drop.
// K says which: 0 chain links (and loose drops), 1 rings, 2 the heart. One copy of each piece per instance.
export const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec2 g;                                  // the two angles
layout(location=1) in vec3 iC;layout(location=2) in vec3 iT;layout(location=3) in vec3 iN; // centre, long axis, axis through the hole
layout(location=4) in vec3 iD;layout(location=5) in vec4 iE;   // sizes; open or pinch, metal (0 gold, 1 silver), molten, rope
uniform int K;uniform float T,H,Y,F;                            // time, half height, where the word sits, camera distance
out vec3 P,Nn;out vec2 S;
vec3 B;
vec3 tube(float u,float v,out vec3 o){
 float c=cos(u),s=sin(u),cv=cos(v),sv=sin(v);
 if(K==0){float run=clamp(c*2.6,-1.,1.);run*=1.5-.5*run*run;
  vec3 out3=iT*c+B*s;o=out3*cv+iN*sv;
  float w=1.+iE.z*(.06*sin(2.1*o.x+T*3.+iC.x*9.)+.05*sin(2.4*o.y-T*2.3));
  return (iT*(iD.y*c+(iD.x-iD.y)*run*.95)+B*iD.y*s)*iE.x+o*iD.z*w;}
 if(K==1){float q=iE.x,m=iE.z*(1.-.8*q);
  float r=iD.z*(1.+m*(.34*sin(3.*u+.6+T*.3)+.2*sin(5.*u+2.-T*.36)))*(1.+max(iE.w,0.)*.2*cos(4.*v-22.*u));
  r*=mix(1.,.5+.5*cos(iD.y*u),q);
  float R=iD.x*(1.+m*(.035*sin(2.*u+1.+T*.2)+.02*sin(4.*u-T*.27)));
  vec3 d=iT*c+B*s;float wide=mix(iE.w<0.?-iE.w:1.,1.,q);
  float cw=wide>1.?sign(cv)*pow(abs(cv),.8):cv;
  o=d*cv*wide+iN*sv;
  return d*(R+r*cw)+iN*(r*sv*wide+m*iD.x*.07*sin(3.*u+T*.22));}
 float t=max(0.,abs(cv)-.06)/.94,x=pow(abs(s),3.)*sign(s),y=(13.*c-5.*cos(2.*u)-2.*cos(3.*u)-cos(4.*u))/16.;
 vec3 h=vec3(x*t,mix(-.12,y,t),0.);h.z=.47*sv*(1.-.22*smoothstep(.2,1.,-h.y));
 vec3 ball=vec3(s*t,c*t,sv)*iD.y;vec3 p=mix(ball,h,iE.x);
 p*=1.+.012*sin(5.*p.x+T*1.1)+.012*sin(6.*p.y-T*.9);
 o=iT*p.x+B*(p.y+.12*t)+iN*p.z*2.;return (iT*p.x+B*p.y+iN*p.z)*iD.x;}
void main(){
 B=cross(iN,iT);vec3 o,e;vec3 p=tube(g.x,g.y,o);
 vec3 n=cross(tube(g.x+.006,g.y,e)-p,tube(g.x,g.y+.02,e)-p);
 n=dot(n,n)<1e-18?o:normalize(dot(n,o)<0.?-n:n);if(K==0)n=mix(normalize(o),n,iE.x);Nn=normalize(n);
 // Inside faces of a link catch less light.
 S=vec2(iE.y,K==0?mix(1.,.5+.5*smoothstep(-1.,.25,cos(g.y)),iE.x):K==1?.62+.38*smoothstep(-1.,.1,cos(g.y)):1.);
 P=iC+p;float w=(F-P.z)/F;gl_Position=vec4(P.x,P.y/H+Y*w,-P.z*.25*w,w);
}`;
export const FRAGMENT = `#version 300 es
precision highp float;in vec3 P,Nn;in vec2 S;out vec4 O;
uniform sampler2D W;uniform vec2 R;uniform vec3 M;uniform float H,Y,F; // the word as a picture; canvas size; how far the word has melted
float letter(vec2 uv,float soft){float y=1.-uv.y;y=M.x+(y-M.z-M.x)/M.y;return textureLod(W,vec2(uv.x,y),soft).a;}
float bx(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}
vec3 env(vec3 r){float a=atan(r.x,r.z),y=r.y;vec3 c=mix(vec3(.05,.056,.062),vec3(.70,.73,.75),smoothstep(-.25,.75,y+.12*sin(a*2.+1.)));
 c=mix(c,vec3(.012,.014,.017),bx(y,-.12,.2,.07)*.92);
 c+=vec3(1.48,1.5,1.52)*bx(y,.42,.8,.05)*bx(a,-1.1,.75,.12);c+=vec3(1.26,1.29,1.32)*bx(a,1.05,1.4,.05)*bx(y,-.55,.75,.08);
 c+=vec3(.62,.67,.71)*bx(a,-2.05,-1.5,.09)*bx(y,-.6,.5,.12);c+=vec3(.50,.36,.78)*bx(y,-.85,-.38,.1);return c;}
void main(){
 // Whatever is behind the word is hidden by its letters.
 float seen=1.-letter(gl_FragCoord.xy/R,0.)*smoothstep(.012,-.012,P.z);if(seen<.01){O=vec4(0);return;}
 vec3 V=normalize(vec3(0,0,F)-P),n=normalize(Nn);if(dot(n,V)<0.)n=-n;vec3 r=reflect(-V,n);float spread=length(fwidth(r));
 vec3 c=env(r)*S.y;
 // And the metal shows the word back.
 float t=-P.z/r.z;if(t>0.&&t<2.5){vec2 h=P.xy+r.xy*t;c=mix(c,vec3(.96,.93,.88),letter(vec2(h.x,h.y/H+Y)*.5+.5,max(4.5+t*2.,log2(spread*t*1800.+1.)))*.55*(1.-t*.35));}
 float f=pow(1.-max(dot(V,n),0.),4.);
 float lit=dot(c,vec3(.3,.5,.2));c=mix(mix(c,vec3(lit),.75)*mix(vec3(.92,.54,.14),vec3(1.12,.86,.46),smoothstep(.75,2.2,lit))+vec3(.06,.028,.004),c*vec3(.95,.96,.99),S.x)+f*mix(vec3(.58,.37,.12),vec3(.55,.56,.64),S.x);
 c=mix(c,c*vec3(.62,.64,.66),smoothstep(0.,-.45,P.z)); // further away, dimmer
 c=c/(1.+c*.32)*1.16;c=pow(c,vec3(.86));O=vec4(c*seen,seen);}`;
