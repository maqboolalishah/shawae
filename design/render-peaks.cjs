// Draws public/peaks.webp and public/peaks-phone.webp, the mountains behind the name on the About page.
// node design/render-peaks.cjs <path to playwright>
const path = require("path"), sharp = require("sharp"), { chromium } = require(process.argv[2] || "playwright");
const frag = `#version 300 es
precision highp float;out vec4 o;uniform vec2 S,O;uniform float F;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 nd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=h(i),b=h(i+vec2(1,0)),c=h(i+vec2(0,1)),e=h(i+1.);
return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
const mat2 M=mat2(.8,-.6,.6,.8);
float ter(vec2 p,int n){vec2 q=p*.32,d=vec2(0);float a=0.,b=1.;for(int i=0;i<n;i++){vec3 k=nd(q+7.3);d+=k.yz;float r=1.-abs(k.x*2.-1.);a+=b*mix(k.x,r*r,.42)/(1.+dot(d,d)*.62);b*=.5;q=M*q*2.;}
float valley=smoothstep(0.,7.,length(p-vec2(0,-2.)));return a*2.55*(.25+.75*valley)+p.y*.035;}
vec3 sky(vec3 d){float t=clamp(d.y*2.3,0.,1.);vec3 c=mix(vec3(.86,.55,.26),vec3(.36,.21,.42),smoothstep(0.,.32,t));c=mix(c,vec3(.075,.055,.12),smoothstep(.2,.95,t));return c+vec3(.5,.26,.08)*pow(max(0.,1.-abs(d.y-.03)*5.),3.)*.35;}
void main(){vec3 col=vec3(0);for(int s=0;s<4;s++){vec2 uv=((gl_FragCoord.xy+O+vec2(s%2,s/2)*.5)*2.-S)/S.y;
vec3 ro=vec3(0,1.75,-4.5),rd=normalize(vec3(uv.x,uv.y*1.+.17,F));vec3 L=normalize(vec3(-.78,.30,.10));
float t=.4,q=0.;bool hit=false;for(int i=0;i<420;i++){vec3 p=ro+rd*t;float d=p.y-ter(p.xz,9);if(d<.0009*t){hit=true;break;}t+=d*.32;if(t>46.)break;}
vec3 c=sky(rd);if(hit){vec3 p=ro+rd*t;float e=.0011*t;vec3 n=normalize(vec3(ter(p.xz-vec2(e,0),13)-ter(p.xz+vec2(e,0),13),2.*e,ter(p.xz-vec2(0,e),13)-ter(p.xz+vec2(0,e),13)));
float sh=1.;float u=.03;for(int i=0;i<70;i++){vec3 r=p+n*.01+L*u;float d=r.y-ter(r.xz,7);sh=min(sh,14.*d/u);if(sh<.0)break;u+=max(.03,d*.6);if(u>9.)break;}sh=clamp(sh,0.,1.);
float snow=smoothstep(.42,.72,n.y+.16*nd(p.xz*5.).x)*smoothstep(.75,1.5,p.y+.35*nd(p.xz*2.).x);
vec3 a=mix(vec3(.10,.085,.10)*(.7+.6*nd(p.xz*22.).x),vec3(.80,.80,.90),snow);float dif=max(0.,dot(n,L))*sh;
c=a*(dif*vec3(3.1,1.75,.72)+(.5+.5*n.y)*vec3(.15,.12,.27)+max(0.,dot(n,normalize(vec3(.7,.2,-.4))))*vec3(.05,.035,.08));
float fog=1.-exp(-pow(t*.045,1.7));c=mix(c,sky(normalize(vec3(rd.x,.05,rd.z)))*.62,fog);}
c=1.-exp(-c*1.25);col+=pow(c,vec3(.4545));}
col/=4.;col=mix(col,col*col*(3.-2.*col),.55);o=vec4(col,1);}`;
(async () => {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }), page = await b.newPage();
  for (const [name, W, H, F] of [["peaks", 2400, 1500, 1.7], ["peaks-phone", 1080, 1920, 2.3]]) {
    const T = 240, bits = [];
    for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) {
      const url = await page.evaluate(([frag, W, H, F, T, x, y]) => {
        const g = (window.g ??= (() => { const c = document.createElement("canvas"); c.width = c.height = T; const g = c.getContext("webgl2", { preserveDrawingBuffer: true }), p = g.createProgram();
          for (const [k, s] of [[g.VERTEX_SHADER, "#version 300 es\nvoid main(){gl_Position=vec4(vec2[](vec2(-1),vec2(3,-1),vec2(-1,3))[gl_VertexID],0,1);}"], [g.FRAGMENT_SHADER, frag]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
          g.linkProgram(p); g.useProgram(p); g.p = p; return g; })());
        const u = (n) => g.getUniformLocation(g.p, n); g.uniform2f(u("S"), W, H); g.uniform2f(u("O"), x, H - y - T); g.uniform1f(u("F"), F); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); return g.canvas.toDataURL();
      }, [frag, W, H, F, T, x, y]);
      bits.push({ input: Buffer.from(url.split(",")[1], "base64"), left: x, top: y });
    }
    const full = await sharp({ create: { width: Math.ceil(W / T) * T, height: Math.ceil(H / T) * T, channels: 3, background: "#000" } }).composite(bits).png().toBuffer();
    await sharp(full).extract({ left: 0, top: 0, width: W, height: H }).webp({ quality: 84 }).toFile(path.join(__dirname, `../public/${name}.webp`));
  }
  await b.close();
})();
