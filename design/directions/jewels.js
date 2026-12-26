// Shared Shawae jewellery models. All procedural, no downloaded assets.
import * as T from './vendor/three.module.js';
const TAU=Math.PI*2;

export function makeEnv(renderer,{room='#d9d6de',floor='#3a3340',tint='#ffffff',dark='#0d0a10'}={}){
  const s=new T.Scene();
  const sky=new T.Mesh(new T.SphereGeometry(20,48,32),new T.ShaderMaterial({side:T.BackSide,
    uniforms:{a:{value:new T.Color(room)},b:{value:new T.Color(floor)}},
    vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;uniform vec3 a,b;void main(){float h=smoothstep(-.35,.3,p.y+.08*sin(p.x*5.));gl_FragColor=vec4(mix(b,a*.62,h),1.);}'}));
  s.add(sky);
  const box=(w,h,x,y,z,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
  box(9,3,0,11,2,'#ffffff',9); box(2.4,11,-11,2,5,'#ffffff',7); box(1.2,11,11,1,6,tint,7);
  box(6,1.2,3,4,12,'#ffffff',5); box(14,2.2,0,-9,5,tint,1.6);
  box(3.2,12,-6,0,11,dark,1); box(2.4,12,7,0,9,dark,1); box(12,1.4,0,5.4,-11,dark,1);
  const g=new T.PMREMGenerator(renderer),t=g.fromScene(s,.012).texture; g.dispose(); return t;
}
export const mats={
  silver:()=>new T.MeshStandardMaterial({color:'#f3f1f4',metalness:1,roughness:.07}),
  gold:()=>new T.MeshStandardMaterial({color:'#f6c667',metalness:1,roughness:.1}),
  pearl:()=>new T.MeshPhysicalMaterial({color:'#fff1ec',emissive:'#ffe3dc',emissiveIntensity:.2,metalness:.15,roughness:.2,clearcoat:1,clearcoatRoughness:.08,iridescence:.9,iridescenceIOR:1.6,iridescenceThicknessMinimum:180,iridescenceThicknessMaximum:420}),
  enamel:c=>new T.MeshPhysicalMaterial({color:c,emissive:c,emissiveIntensity:.28,roughness:.2,clearcoat:1,clearcoatRoughness:.03}),
  gem:c=>new T.MeshPhysicalMaterial({color:c,metalness:.55,roughness:.02,flatShading:true,clearcoat:1}),
};
function param(fn,nu,nv,closeU=true,closeV=true){
  const p=[],ix=[],U=closeU?nu:nu+1,V=closeV?nv:nv+1,v=new T.Vector3();
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){fn(i/nu*TAU,j/nv*TAU,v);p.push(v.x,v.y,v.z);}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i%U,b=(i+1)%U,c=j%V,d=(j+1)%V;ix.push(a*V+c,b*V+c,b*V+d,a*V+c,b*V+d,a*V+d);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
// inflated balloon-metal shape from a closed outline
function puff(out,h=.42,n=220,m=26){
  const p=[0,0,h],ix=[],o=new T.Vector2(),ring=(k,s)=>{const t=Math.sin(k/m*Math.PI/2),z=Math.cos(k/m*Math.PI/2);for(let i=0;i<n;i++){out(i/n*TAU,o);p.push(o.x*t,o.y*t,s*h*Math.pow(z,.9));}};
  for(let k=1;k<=m;k++)ring(k,1);const back=p.length/3;for(let k=m-1;k>=1;k--)ring(k,-1);p.push(0,0,-h);const last=p.length/3-1,rows=2*m-1;
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(0,1+i,1+j);for(let r=0;r<rows-1;r++){const a=1+r*n;ix.push(a+i,a+n+i,a+n+j,a+i,a+n+j,a+j);}const a=1+(rows-1)*n;ix.push(a+i,last,a+j);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
const outlines={
  heart:(a,o)=>{const s=Math.sin(a),x=.98*Math.pow(Math.abs(s),2.6)*Math.sign(s),y=(13*Math.cos(a)-3.9*Math.cos(2*a)-2*Math.cos(3*a)-.8*Math.cos(4*a))/16;o.set(x,y+.08);},
  star:(a,o)=>{const r=.66+.34*Math.pow(.5+.5*Math.cos(5*a),1.5)-.1*Math.pow(.5-.5*Math.cos(5*a),2);o.set(Math.sin(a)*r,Math.cos(a)*r);},
  flower:(a,o)=>{const r=.72+.26*Math.pow(Math.abs(Math.cos(2.5*a)),.8);o.set(Math.sin(a)*r,Math.cos(a)*r);},
  drop:(a,o)=>{o.set(Math.sin(a)*Math.pow(Math.sin(a/2),1.3)*.86,Math.cos(a)*1.02);},
  spark:(a,o)=>{const c=Math.cos(a),s=Math.sin(a),r=1/Math.pow(Math.pow(Math.abs(c),.62)+Math.pow(Math.abs(s),.62),1/.62);o.set(s*r*.95,c*r*1.15);},
};
export const charm=(k,mat,h)=>{const g=new T.Group();g.add(new T.Mesh(puff(outlines[k],h??(k=='spark'?.2:k=='star'?.36:.4)),mat));return g;};
export const bail=(mat,y=1.05,r=.15)=>{const m=new T.Mesh(new T.TorusGeometry(r,.045,16,40),mat);m.position.y=y;m.rotation.y=Math.PI/2;return m;};

export const hoops={
  molten:(R=1,mat)=>new T.Mesh(param((u,v,o)=>{const w=.2+.075*Math.sin(3*u+.6)+.05*Math.sin(5*u+2)+.03*Math.sin(8*u+v),k=1+.1*Math.sin(2*v+u*3);const r=R*1.12+w*k*Math.cos(v);o.set(Math.cos(u)*r,Math.sin(u)*r,w*1.3*Math.sin(v)+.05*Math.sin(3*u));},320,64),mat),
  twist:(R=1,mat)=>new T.Mesh(param((u,v,o)=>{const a=v+u*7,w=.17*(1+.34*Math.cos(3*v));const r=R*1.14+w*Math.cos(a);o.set(Math.cos(u)*r,Math.sin(u)*r,w*Math.sin(a));},480,72),mat),
  dome:(R=1,mat)=>new T.Mesh(param((u,v,o)=>{const k=.5+.5*Math.sin(u),w=.1+.2*Math.pow(k,1.6);const r=R*1.06+w*(.8*Math.cos(v)+.35);o.set(Math.cos(u)*r,Math.sin(u)*r,w*1.5*Math.sin(v));},240,64),mat),
  pearls:(R=1,mat,n=26)=>{const g=new T.Group(),r=R*1.14,s=r*Math.sin(Math.PI/n)*.985,geo=new T.SphereGeometry(s,40,28);for(let i=0;i<n;i++){const m=new T.Mesh(geo,mat);m.position.set(Math.cos(i/n*TAU)*r,Math.sin(i/n*TAU)*r,0);g.add(m);}return g;},
  chain:(R=1,mat,n=22)=>{const g=new T.Group(),r=R*1.14,l=r*TAU/n,geo=linkGeo(l*1.42,l*.86,l*.15);for(let i=0;i<n;i++){const a=i/n*TAU,m=new T.Mesh(geo,mat);m.position.set(Math.cos(a)*r,Math.sin(a)*r,0);m.rotation.order='ZXY';m.rotation.z=a;m.rotation.y=i%2?.8:-.77;g.add(m);}return g;},
  stone:(R=1,mat,gem)=>{const g=new T.Group();g.add(hoops.dome(R,mat));const s=new T.Mesh(new T.IcosahedronGeometry(R*.42,1),gem);s.scale.set(1,.72,1);s.position.y=R*1.62;g.add(s);for(let i=0;i<4;i++){const p=new T.Mesh(new T.CapsuleGeometry(R*.045,R*.34,6,14),mat),a=i/4*TAU+.78;p.position.set(Math.cos(a)*R*.36,R*1.56,Math.sin(a)*R*.36);p.rotation.set(Math.sin(a)*.22,0,-Math.cos(a)*.22);g.add(p);}return g;},
  cuff:(R=1,mat)=>{const g=new T.Group();[-.3,0,.3].forEach((z,i)=>{const m=new T.Mesh(new T.TorusGeometry(R*1.05,.085+.03*(i==1),28,160,TAU*.8),mat);m.position.z=z;m.rotation.z=-.95+i*.05;g.add(m);for(const e of[0,TAU*.8]){const b=new T.Mesh(new T.SphereGeometry(.15,32,24),mat);b.position.set(Math.cos(e)*R*1.05,Math.sin(e)*R*1.05,0);m.add(b);}});return g;},
};
export function linkGeo(len,wid,t){ // oval link, long axis on Y
  class C extends T.Curve{getPoint(u,o=new T.Vector3()){const a=u*TAU,s=len/2-t,w=wid/2-t*.2;return o.set(Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.8)*w,Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.8)*s,0);}}
  return new T.TubeGeometry(new C(),64,t,16,true);
}
// Sample catalogue. Names and prices are stand-ins until the real range arrives.
export const products=[
  {id:'drip',name:'Drip ring',price:2900,make:()=>hoops.molten(1,mats.silver()),rot:[-.5,.55,.1]},
  {id:'big-feelings',name:'Big Feelings pendant',price:3400,make:()=>{const m=mats.silver(),g=charm('heart',m,.5);g.add(bail(m,.6,.2));return g;},rot:[.05,-.45,.12]},
  {id:'twist',name:'Twist hoops',price:2600,make:()=>{const g=new T.Group(),a=hoops.twist(.72,mats.gold()),b=hoops.twist(.72,mats.gold());a.position.set(-.5,.2,.2);a.rotation.y=.7;b.position.set(.55,-.2,-.2);b.rotation.y=-.5;g.add(a,b);return g;},rot:[0,.1,0]},
  {id:'soft-launch',name:'Soft Launch pearls',price:3900,make:()=>hoops.pearls(1,mats.pearl()),rot:[-.75,.3,0]},
  {id:'main-character',name:'Main Character ring',price:3200,make:()=>hoops.stone(.8,mats.silver(),mats.gem('#ff5fa8')),rot:[.35,.5,-.12]},
  {id:'stack',name:'Stack cuff',price:1900,make:()=>hoops.cuff(1,mats.silver()),rot:[-.35,.75,.1]},
  {id:'north',name:'North star pendant',price:2700,make:()=>{const m=mats.silver(),g=charm('star',m,.4);g.add(bail(m,1.1,.17));return g;},rot:[.05,.45,-.12]},
  {id:'link-up',name:'Link Up bracelet',price:3600,make:()=>hoops.chain(1,mats.silver()),rot:[-.8,.25,0]},
];
export {T,TAU};
