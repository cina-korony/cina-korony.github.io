import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U,COMMON,SHADOW,LIGHT,CITY,mat}from'./shader.js?v=2d2ab963';import{clamp,lerp,ss}from'./util.js?v=2d2ab963';
export const N=2048,M=1536,C=6.25,GG='1.75'; // GG: яскравість землі відносно дерев і будинків
// Клапті полів, спільні для землі, трави й посадок (JS-двійник нижче). Великі блоки мають свій напрям і розмір ділянок, межі м'яко вигнуті
// рисові тераси на схилах півдня: x,z,півосі,висота сходинки. Ті самі зони, що terraces у tools/geo.mjs
const TER=[[2356,1575,300,260,6],[660,3780,300,180,6],[-1975,3360,340,260,5],[990,2680,260,200,5],[1460,2980,220,220,4]],f1=v=>v.toFixed(2);
export const inTer=(x,z)=>TER.some(t=>((x-t[0])/t[2])**2+((z-t[1])/t[3])**2<.80);
const VF=[-4120,-2520,340]; // біля гірського села клапті дрібні: схил
export const FIELD=/*glsl*/`
// t: x — чи тераса, y — рівна сходинка, z — номер клаптя, w — відстань до межі
vec4 terr(vec2 P,float h){vec2 q;float st=0.;${TER.map(t=>`q=(P-vec2(${f1(t[0])},${f1(t[1])}))*vec2(${(1/t[2]).toFixed(6)},${(1/t[3]).toFixed(6)});if(dot(q,q)<.80)st=${f1(t[4])};`).join('')}if(st<1.)return vec4(0.);
 float v=h/st,l=floor(v+.5),k=h12(vec2(l,3.3));vec2 u=P/46.+vec2(k,k*7.3),c=floor(u);u-=c;u=min(u,1.-u)*46.;return vec4(1.,smoothstep(.13,.05,abs(v-l)),h12(c+l*3.7),min(u.x,u.y));}
struct Fd{float r,e,be,b,tr;vec2 q,c,o;mat2 R;};
// цілочисельний хеш і координати від середини блоку: відеокарта (32 біти) і JS (64) рахують однаково
float ih(ivec2 p){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u;h=(h^(h>>13))*1274126177u;return float((h^(h>>16))&65535u)/65536.;}
Fd fd0(vec2 P,float so,float sc){Fd f;P/=sc;vec2 w=P+vec2(sin(P.y*.011+1.3)+.5*sin(P.y*.027),sin(P.x*.009+2.1)+.5*sin(P.x*.023+.7))*8.,bs=so>.5?vec2(230.,180.):vec2(340.,250.),b=w/bs;int iy=int(floor(b.y));float sx=.37*float((iy+3000)%3);b.x+=sx;ivec2 bi=ivec2(int(floor(b.x)),iy);vec2 bf=b-vec2(bi),bc=vec2(float(bi.x)+.5-sx,float(iy)+.5)*bs;f.b=ih(bi);float a=f.b*3.1416,k=fract(f.b*7.3),l=fract(f.b*23.7);f.R=mat2(cos(a),-sin(a),sin(a),cos(a));f.q=f.R*(w-bc);
 vec2 cs=so>.5?vec2(40.+34.*k,20.+16.*l):vec2(74.+76.*k,26.+34.*l),c=floor(f.q/cs),u=f.q/cs-c;f.r=ih(ivec2(c)+bi*17+7);vec2 e=min(u,1.-u)*cs,g=min(bf,1.-bf)*bs;f.e=min(e.x,e.y);f.be=min(g.x,g.y);f.c=((c+.5)*cs*f.R+bc+P-w)*sc;f.q*=sc;f.e*=sc;f.be*=sc;f.o=bc;f.tr=f.be;return f;}
// дрібні клапті займають цілі великі блоки: межа двох малюнків іде польовою стежкою, а не ріже ділянки навпіл
Fd fieldAt(vec2 P,float so){Fd f=fd0(P,so,1.);if(so<.5&&distance(f.o,vec2(${VF[0]}.,${VF[1]}.))<${VF[2]}.){float be=f.be;f=fd0(P,so,.40);f.e=min(f.e,be);f.be=min(f.be,be);f.tr=be;/* стежка лише по межі великих блоків: інакше поруч лягали б дві */}return f;}
`;
const _h=(x,y)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))&65535)/65536};
function fd0(x,z,so,sc){x/=sc;z/=sc;const f=v=>v-Math.floor(v),wx=x+(Math.sin(z*.011+1.3)+.5*Math.sin(z*.027))*8,wz=z+(Math.sin(x*.009+2.1)+.5*Math.sin(x*.023+.7))*8,X=so?230:340,Z=so?180:250,iy=Math.floor(wz/Z),sx=.37*((iy+3000)%3),ix=Math.floor(wx/X+sx),bx=wx/X+sx-ix,by=wz/Z-iy,ox=(ix+.5-sx)*X,oz=(iy+.5)*Z,b=_h(ix,iy),a=b*3.1416,k=f(b*7.3),l=f(b*23.7),c=Math.cos(a),s=Math.sin(a),dx=wx-ox,dz=wz-oz,qx=c*dx+s*dz,qy=-s*dx+c*dz,cx=so?40+34*k:74+76*k,cy=so?20+16*l:26+34*l,ux=Math.floor(qx/cx),uy=Math.floor(qy/cy),px=qx/cx-ux,py=qy/cy-uy,mx=(ux+.5)*cx,my=(uy+.5)*cy;
 return{r:_h(ux+ix*17+7,uy+iy*17+7),e:sc*Math.min(Math.min(px,1-px)*cx,Math.min(py,1-py)*cy),be:sc*Math.min(Math.min(bx,1-bx)*X,Math.min(by,1-by)*Z),b,a,cx:sc*(c*mx-s*my+ox+x-wx),cz:sc*(s*mx+c*my+oz+z-wz),qx:qx*sc,qy:qy*sc,ox,oz}}
export function fieldAt(x,z,so){const f=fd0(x,z,so,1);if(so||Math.hypot(f.ox-VF[0],f.oz-VF[1])>=VF[2])return f;const g=fd0(x,z,so,.4);g.e=Math.min(g.e,f.be);g.be=Math.min(g.be,f.be);g.vf=1;return g}
// обхід меж великих блоків: fn(x,z,кут,b блоку,південь?,номер). Тут ростуть живоплоти, дерева й стоять кам'яні огорожі
export function fieldEdges(ter,fn){const un=(a,b)=>{let x=a,z=b;for(let k=0;k<3;k++){const wx=(Math.sin(z*.011+1.3)+.5*Math.sin(z*.027))*8,wz=(Math.sin(x*.009+2.1)+.5*Math.sin(x*.023+.7))*8;x=a-wx;z=b-wz}return[x,z]};
 const at=(a,b,ang,so)=>{if(Math.max(ter.c(a,b,2),ter.c(a+15,b,2),ter.c(a-15,b,2),ter.c(a,b+15,2),ter.c(a,b-15,2))<.3)return;/* живопліт і мурок стоять обіч стежки, а не на ній */const[x,z]=ang?un(a+3.3,b):un(a,b+3.3);if(fieldAt(x,z,so).be<2.6)return;if(so&&inTer(x,z)||fieldAt(x,z,so).vf)return;if((ter.region(x,z)>0?1:0)!=so||ter.c(x,z,1)>.05)return;const v=ang?un(a+4,b):un(a,b+4);fn(x,z,ang,fieldAt(v[0],v[1],so).b,so,Math.round(a/4)+Math.round(b/4)*7)};
 for(const so of[0,1]){const X=so?230:340,Z=so?180:250;for(let iy=Math.floor(-4800/Z);iy<=4800/Z;iy++){for(let a=-6300;a<6300;a+=4)at(a,iy*Z,0,so);const m=.37*(((iy%3)+3)%3);for(let ix=Math.floor(-6300/X);ix<=6300/X+1;ix++)for(let b=iy*Z+4;b<iy*Z+Z;b+=4)at((ix-m)*X,b,Math.PI/2,so)}}}
// Луки: колір трави за землею, вологою й висотою. dry — суха трава, tall — висока, hea — верес
export const MEADOW=/*glsl*/`
vec3 meadow(vec4 n1,vec4 n2,vec4 n3,float nan,float hin,float h,float forest,float alp,out float dry,out float tall,out float hea){float est=1.-max(nan,hin);
 dry=smoothstep(.45,.60,n1.r*.50+n2.b*.42+n3.g*.10+alp*.30+est*.055-hin*.05-forest*.25);tall=smoothstep(.50,.60,n2.g*.8+n3.a*.2)*(1.-forest);hea=est*smoothstep(.50,.62,n1.a*.55+n2.r*.33+n3.b*.12+smoothstep(50.,170.,h)*.10)*smoothstep(22.,60.,h)*(1.-forest);
 vec3 t=mix(vec3(.60,.60,.58),vec3(.60,.655,.52),nan);t=mix(t,vec3(.48,.66,.62),hin);t*=.78+.46*n2.g;t=mix(t,t*vec3(1.10,.97,.76),n1.b*.42+est*.10);t*=mix(1.,.72+.62*smoothstep(.30,.70,n1.a*.45+n2.r*.55),.65);t=mix(t,t*vec3(.72,.92,.80),smoothstep(.58,.72,n2.a*.7+n3.r*.3)*.7);
 return mix(t,vec3(.78,.50,.62)*(.75+.5*n3.g),hea*.62);}
`;
export class Terrain{
 constructor(D,ga,gn,W,q){this.H=D.H;this.ctl=D.ctl;this.zone=D.zone;this.W=W;
  const g=32,pos=[],ix=[];for(let y=0;y<=g;y++)for(let x=0;x<=g;x++)pos.push(x/g,0,y/g);
  for(let y=0;y<g;y++)for(let x=0;x<g;x++){const i=y*(g+1)+x;(x+y)&1?ix.push(i,i+g+1,i+1,i+1,i+g+1,i+g+2):ix.push(i,i+g+1,i+g+2,i,i+g+2,i+1)}
  // спідниця проти щілин
  const edge=(f,o)=>{for(let k=0;k<g;k++){const[a,b]=[f(k),f(k+1)],n=pos.length/3;pos.push(pos[a*3],-1,pos[a*3+2],pos[b*3],-1,pos[b*3+2]);o?ix.push(a,b,n,b,n+1,n):ix.push(a,n,b,b,n,n+1)}};
  edge(k=>k,1);edge(k=>g*(g+1)+k,0);edge(k=>k*(g+1),0);edge(k=>k*(g+1)+g,1);
  const G=new T.InstancedBufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setIndex(ix);
  this.max=1500;this.inst=new T.InstancedBufferAttribute(new Float32Array(this.max*4),4).setUsage(T.DynamicDrawUsage);G.setAttribute('iP',this.inst);this.G=G;
  // квадродерево мін/макс висот
  this.lv=[];const leaf=100,cells=leaf/C;let w=Math.ceil(12800/leaf),h=Math.ceil(9600/leaf),a=new Float32Array(w*h*2);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let mn=1e9,mx=-1e9;for(let v=0;v<=cells;v+=1)for(let u=0;u<=cells;u+=1){const e=this.H[Math.min(M-1,y*cells+v|0)*N+Math.min(N-1,x*cells+u|0)];if(e<mn)mn=e;if(e>mx)mx=e}a[(y*w+x)*2]=mn;a[(y*w+x)*2+1]=mx}
  this.lv.push({w,h,a,s:leaf});for(let k=0;k<5;k++){const p=this.lv[k],W2=Math.ceil(p.w/2),H2=Math.ceil(p.h/2),b=new Float32Array(W2*H2*2);for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){let mn=1e9,mx=-1e9;for(let v=0;v<2;v++)for(let u=0;u<2;u++){const X=x*2+u,Y=y*2+v;if(X<p.w&&Y<p.h){mn=Math.min(mn,p.a[(Y*p.w+X)*2]);mx=Math.max(mx,p.a[(Y*p.w+X)*2+1])}}b[(y*W2+x)*2]=mn;b[(y*W2+x)*2+1]=mx}this.lv.push({w:W2,h:H2,a:b,s:p.s*2})}
  const or=W.sites.find(s=>s.id=='orchid');
  // відстань зі знаком до осі найближчої дороги: за нею шейдер кладе колії й смугу трави посередині
  const NX=2048,NZ=1536,rd=new Uint8Array(NX*NZ).fill(255),rb=new Float32Array(NX*NZ).fill(13),own=new Uint16Array(NX*NZ);let me=0;const axis=p=>{me++;for(let i=0;i+3<p.length;i+=2){const x=p[i],z=p[i+1],X=p[i+2]-x,Z=p[i+3]-z,l=X*X+Z*Z;if(l<.01)continue;const L=Math.sqrt(l),g=(v,o,n)=>Math.max(0,Math.min(n-1,Math.floor((v+o)/6.25)));for(let j=g(Math.min(z,z+Z)-13,4800,NZ),J=g(Math.max(z,z+Z)+13,4800,NZ);j<=J;j++)for(let k=g(Math.min(x,x+X)-13,6400,NX),K=g(Math.max(x,x+X)+13,6400,NX);k<=K;k++){const u=(k+.5)*6.25-6400-x,v=(j+.5)*6.25-4800-z,t=Math.max(0,Math.min(1,(u*X+v*Z)/l)),d=Math.hypot(u-X*t,v-Z*t),q=j*NX+k;/* де дороги лежать одна на одній, лишається перша: інакше знак стрибав би від клітинки до клітинки */if(d<rb[q]-(own[q]&&own[q]!=me?2.5:0)){rb[q]=d;own[q]=me;rd[q]=Math.max(0,Math.min(255,Math.round(128+(u*Z-v*X)/L*9)))}}}};
  for(const r of W.roads)axis(r);for(const r of W.ways)axis(r.p);const tRd=new T.DataTexture(rd,NX,NZ,T.RedFormat);tRd.minFilter=tRd.magFilter=T.LinearFilter;tRd.unpackAlignment=1;tRd.needsUpdate=true;
  this.mat=mat({uniforms:{tGA:{value:ga},tGN:{value:gn},uMean:{value:ga.mean},tHeight:U.tHeight,tRd:{value:tRd},uLod:{value:q.lod},uOrch:{value:new T.Vector3(or.x,or.z,330)},uDet:{value:q.detail},uAlp:{value:0}},
   vertexShader:COMMON+/*glsl*/`
   uniform sampler2D tHeight;uniform float uLod;in vec4 iP;out vec3 vRr;out vec3 vP;out vec3 vF;
   vec2 hG;/* нахил тієї самої клітинки, з якої взято висоту */float hAt(vec2 p){vec2 q=(p+vec2(6400.,4800.))/6.25-.5;q=clamp(q,vec2(0.),vec2(2046.99,1534.99));ivec2 i=ivec2(q);vec2 f=q-vec2(i);
    float a=texelFetch(tHeight,i,0).r,b=texelFetch(tHeight,i+ivec2(1,0),0).r,c=texelFetch(tHeight,i+ivec2(0,1),0).r,d=texelFetch(tHeight,i+ivec2(1,1),0).r;hG=vec2(mix(b-a,d-c,f.y),mix(c-a,d-b,f.x))/6.25;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
   void main(){float s=iP.z;vec2 g=position.xz;vec2 p=iP.xy+g*s;float R=s*uLod;float d=distance(vec3(p.x,iP.w,p.y),uCam);
    float k=smoothstep(R*1.45,R*1.92,d);vec2 od=fract(g*16.)*2.*(1./32.);p-=od*s*k;
    float h=hAt(p);float ny=inversesqrt(1.+dot(hG,hG));vF=vec3(-hG*ny,smoothstep(.66,.88,ny));if(position.y<0.)h-=s*.13+2.;vP=vec3(p.x,h,p.y);vRr=vP-uCam;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*vRr,1.);}`,
   fragmentShader:COMMON+SHADOW+LIGHT+CITY+FIELD+MEADOW+/*glsl*/`
   uniform sampler2DArray tGA,tGN;uniform sampler2D tRd;uniform vec3 uMean[12];uniform vec3 uOrch;uniform float uDet,uShR,uAlp,uRain;in vec3 vP,vRr;in vec3 vF;out vec4 o;
   const float GG=${GG};vec3 aA,aN;float aW;vec2 gx,gy;float nearK;
   void L(int l,float w,vec2 uv,float sc,vec3 tint){if(w<.035)return;w=(w-.035)*1.036;vec3 a=uMean[l];vec3 n=vec3(.5,.5,0.);if(nearK>.01){vec2 q=uv*sc;vec3 t=textureGrad(tGA,vec3(q,float(l)),gx*sc,gy*sc).rgb;a=mix(a,t*t,nearK);n=mix(n,textureGrad(tGN,vec3(q,float(l)),gx*sc,gy*sc).rgb,nearK);}aA+=a*tint*w;aN+=(n-.5)*w;aW+=w;}
   void LM(int l,float w,vec2 uv,float sc,vec3 c){if(w<.035)return;w=(w-.035)*1.036;vec3 a=uMean[l],n=vec3(.5,.5,0.);float m=dot(a,vec3(.3,.6,.1));if(nearK>.01){vec3 q=vec3(uv*sc,float(l)),t=textureGrad(tGA,q,gx*sc,gy*sc).rgb;a=mix(a,t*t,nearK);n=mix(n,textureGrad(tGN,q,gx*sc,gy*sc).rgb,nearK);}float k=dot(a,vec3(.3,.6,.1))/m;aA+=mix(vec3(.045,.070,.020),c*.72,smoothstep(.45,1.25,k))*(.50+.50*k)*w;aN+=(n-.5)*w;aW+=w;}
   // скеля: колір у спільну суму, а рельєф повертаємо окремо, бо він лежить у площині стіни
   vec2 LR(float w,vec2 uv,float sc,vec3 tint,float k){if(w<.035)return vec2(0.);w=(w-.035)*1.036;vec3 a=uMean[4],q=vec3(uv*sc,4.);vec2 n=vec2(0.);if(k>.01){vec3 t=textureGrad(tGA,q,gx*sc,gy*sc).rgb;a=mix(a,t*t,k);n=(textureGrad(tGN,q,gx*sc,gy*sc).rg-.5)*k;}aA+=a*tint*w;aW+=w;return n*w;}
   // малюнок скелі вздовж стіни: товсті пласти, тонкі полиці, короткі тріщини. hz — горизонталь стіни, v — висота з нахилом пласта
   vec3 strata(float hz,float v,vec2 dh,vec2 dy,vec4 sc){vec2 q=vec2(dh.x,dy.x),r=vec2(dh.y,dy.y);
    return vec3(textureGrad(tNoise,vec2(hz,v)/sc.xy,q/sc.xy,r/sc.xy).r,textureGrad(tNoise,vec2(hz,v)/sc.zw+.37,q/sc.zw,r/sc.zw).g,textureGrad(tNoise,vec2(hz+v*.35,v)/vec2(23.,47.),q/vec2(23.,47.),r/vec2(23.,47.)).b);}
   void main(){vec2 uv=wuv(vP.xz);vec3 dx=dFdx(vRr),dy=dFdy(vRr);vec4 A=texture(tA,uv),B=texture(tB,uv);vec4 lt4=texture(tLight,uv);vec3 lt=lt4.rgb;float lt2=lt4.a;vec3 V=uCam-vP;float dist=length(V);V/=dist;
    if(vP.y<-34.){o=vec4(applyFog(vec3(.010,.028,.036)*(uSunC*max(uSun.y,.05)+uAmbS),vP),1.);return;} // дно під непрозорим морем
    vec3 N;N.xz=A.xy*2.-1.;N.y=sqrt(max(1.-dot(N.xz,N.xz),.02));
    vec4 n1=texture(tNoise,vP.xz/610.),n2=texture(tNoise,vP.xz/93.),n3=texture(tNoise,vP.xz/21.);
    float slope=1.-N.y,h=vP.y;float forest=A.z,road=A.w,field=B.w,coast=(B.x-.502)*425.,reg=B.y,wet=B.z;float nan=smoothstep(.25,.4,reg)*smoothstep(.75,.6,reg),hin=smoothstep(.75,.9,reg),est=1.-smoothstep(.1,.3,reg);
    nearK=1.-smoothstep(500.*uDet,1500.*uDet,dist);gx=dx.xz;gy=dy.xz;
    float nn=n2.r*.5+n3.g*.5;
    float rock=smoothstep(.17,.30,slope+(nn-.5)*.12);float vol=smoothstep(1050.,620.,distance(vP.xz,vec2(3540.,-960.)));float snowL=mix(mix(440.,330.,smoothstep(-1500.,-3600.,vP.z)*est),620.,nan);snowL=mix(snowL,520.,hin);
    // на кручах шум беремо з площини стіни, а не згори: інакше сніг і плями розтягуються смугами. Удалині лишаються жолоби
    vec4 m2=n2,m3=n3;float mF=.5,nr=1.-smoothstep(900.*uDet,1700.*uDet,dist);
    if(nr>.01&&(slope>.09||h>snowL-240.)){float k=smoothstep(.09,.24,slope)*nr,fl=1.-smoothstep(.09,.24,slope);if(fl>.01)mF+=(texture(tNoise,vP.xz/5.9).r-.5)*fl;
     if(k>.01){float e=smoothstep(.4,.6,abs(N.x)/(abs(N.x)+abs(N.z)+.001));vec4 a=vec4(0.),b=a;float c=0.;
      if(e<.99){a+=(1.-e)*textureGrad(tNoise,vP.xy/vec2(61.,83.),dx.xy/vec2(61.,83.),dy.xy/vec2(61.,83.));b+=(1.-e)*textureGrad(tNoise,vP.xy/19.,dx.xy/19.,dy.xy/19.);c+=(1.-e)*textureGrad(tNoise,vP.xy/5.3,dx.xy/5.3,dy.xy/5.3).r;}
      if(e>.01){a+=e*textureGrad(tNoise,vP.zy/vec2(61.,83.),dx.zy/vec2(61.,83.),dy.zy/vec2(61.,83.));b+=e*textureGrad(tNoise,vP.zy/19.,dx.zy/19.,dy.zy/19.);c+=e*textureGrad(tNoise,vP.zy/5.3,dx.zy/5.3,dy.zy/5.3).r;}
      m2=mix(n2,a,k);m3=mix(n3,b,k);mF+=(c-.5)*(1.-fl);}}
    float snow=smoothstep(snowL-50.,snowL+70.,h+(m2.g-.5)*170.+(m3.g-.5)*50.+(.74-lt.r)*210.)*smoothstep(.50,.24,slope+(m3.r-.5)*.20);
    snow=mix(snow,smoothstep(.17,.50,snow+(mF-.5)*.80+(m3.b-.5)*.30),nr*step(.001,snow));
    float alp=smoothstep(snowL-260.,snowL-60.,h+(n2.b-.5)*90.);
    float sand=smoothstep(4.6,1.5,h+(nn-.5)*2.6)*smoothstep(130.,20.,coast)*(1.-rock);sand=max(sand,step(h,.3));float peb=est*smoothstep(.44,.54,n1.r*.7+n2.r*.3);
    float grav=max(alp*.8*smoothstep(.36,.60,n2.r*.6+n3.g*.4+alp*.12),smoothstep(.10,.19,slope)*smoothstep(.50,.62,n2.g*.62+n3.b*.38+vol*.3)*.85)*(1.-rock);grav=max(grav,smoothstep(.925,.99,wet+(nn-.5)*.10)*.92);
    float inC;vec4 cg=city(vP.xz,dx.xz,dy.xz,inC);road*=1.-inC;/* пляжний пісок не проступає між домами й у дворах портів */sand*=1.-smoothstep(.35,.85,inC)*smoothstep(1.3,2.3,h);vec2 en=vec2(n3.g-.5,texture(tNoise,vP.xz/5.3).r-.5);/* на стику бруківки, плит, гравію та ґрунту трава не проступає: спершу спільний край, потім поділ між видами */{float e0=en.x*.34+en.y*.42;vec2 cu=smoothstep(vec2(.36),vec2(.64),vec2(cg.r+cg.g,dot(cg,vec4(1.)))+e0);float cq=cg.g/max(.004,cg.r+cg.g),cb=cg.b/max(.004,cg.b+cg.a),rs=(cu.y-cu.x)/max(.02,1.-cu.x),cs=smoothstep(.36,.64,cb+e0);cg=vec4(cu.x,cu.x*smoothstep(.36,.64,cq+e0),rs*cs,rs*(1.-cs));}if(inC<.999){float kk=smoothstep(.22,.78,inC*1.3-.15+en.x*.9+en.y*.7);cg.b=max(cg.b,max(cg.r,cg.g)*(1.-kk));cg.rg*=kk;}/* бруківка міста поступово переходить у ґрунт */float flg=cg.g,cob=max(smoothstep(.52,.78,road+(n3.g-.5)*.12+((n3.a-.5)*.55+(n2.r-.5)*.35)*smoothstep(.47,.58,road)*smoothstep(.95,.80,road)),max(cg.r,flg)),dirt=max(smoothstep(.12,.36,road+(nn-.5)*.16),cg.b)*(1.-cob),pgr=cg.a*(1.-cob);
    vec4 tz=vec4(0.);if(field>.02&&nan>.5){tz=terr(vP.xz,h);rock*=1.-.45*tz.x;}
    dirt*=1.-.9*smoothstep(.12,.21,slope+(nn-.5)*.05);/* втоптана земля на кручі не тримається: там скеля */
    float w=1.;aA=vec3(0.);aN=vec3(0.);aW=0.;
    float rut=0.;if(dirt>.05&&dist<300.){vec2 rc=uv*vec2(2048.,1536.)-.5;ivec2 ri=ivec2(floor(rc));rc=fract(rc);ivec2 rm=ivec2(2047,1535);float ra=texelFetch(tRd,clamp(ri,ivec2(0),rm),0).r,rb=texelFetch(tRd,clamp(ri+ivec2(1,0),ivec2(0),rm),0).r,re=texelFetch(tRd,clamp(ri+ivec2(0,1),ivec2(0),rm),0).r,rf=texelFetch(tRd,clamp(ri+ivec2(1,1),ivec2(0),rm),0).r;float q=max(max(ra,rb),max(re,rf))-min(min(ra,rb),min(re,rf))>.335?9.:abs(mix(mix(ra,rb,rc.x),mix(re,rf,rc.x),rc.y)*255.-128.)/9.,k=1.-smoothstep(110.,300.,dist),wb=(n3.r-.5)*.55+(n3.a-.5)*.3;rut=smoothstep(.46,.08,abs(q+wb*.45-.88))*smoothstep(.26,.50,n2.g*.55+n3.b*.45)*k;dirt*=1.-smoothstep(.62,.18,q+wb*.5)*smoothstep(.44,.58,n2.r*.6+n3.g*.4)*.62*k*(1.-inC);}
    float wCob=cob;w-=wCob;float wPg=pgr*w;w-=wPg;float wSnow=snow*w;w-=wSnow;float wDirt=dirt*w;w-=wDirt;float wRock=rock*w;w-=wRock;float wSand=sand*w;w-=wSand;float wGrav=grav*w;w-=wGrav;
    Fd F;float wField=0.,wTr=0.;if(tz.x>.5)wField=smoothstep(.25,.55,field)*w;else if(field>.02){F=fieldAt(vP.xz,step(.3,reg));/* польова стежка вздовж межі великих блоків: залежить лише від плавної межі полів, тому не рветься від клаптя до клаптя, а звужується й сходить нанівець */if(F.tr<2.6){vec2 q=vec2(42./12800.,0.),r=vec2(0.,42./9600.);/* стежка лише там, де довкола справді поля: інакше на луці лежали б обривки, що нікуди не ведуть */float fa=.25*(textureLod(tB,uv+q,0.).w+textureLod(tB,uv-q,0.).w+textureLod(tB,uv+r,0.).w+textureLod(tB,uv-r,0.).w);wTr=smoothstep(1.75,.65,F.tr+(n3.r-.5)*.66+(n3.g-.5)*.42+1.5*smoothstep(.62,.26,field)+1.9*smoothstep(.46,.28,fa))*.78*w;}w-=wTr;wField=step(.34,textureLod(tB,wuv(F.c),0.).w)*smoothstep(.02,.20,field)*/* ріллі на кручі не буває: далі йде трава, щебінь, скеля */smoothstep(.15,.09,slope+(nn-.5)*.02)*w;}float wF=smoothstep(.18,.6,forest+(nn-.5)*.35)*(w-wField);
    vec2 P=vP.xz;vec3 rN=vec3(0.);if(wTr>.004)L(3,wTr,P,.17,vec3(.66,.64,.62));
    L(8,wCob*flg,P,.105,mix(vec3(.66,.65,.64),vec3(.74,.69,.62),nan)*(.84+.32*n2.b));L(5,wPg,P,.30,mix(vec3(.84,.80,.72),vec3(1.05,1.02,.98),hin)*(.86+.28*n3.r));L(8,wCob*(1.-flg),P,.22,mix(vec3(.50,.50,.52),vec3(.60,.555,.49),nan)*(.8+.4*n2.b));L(6,wSnow,P,.06,vec3(1.));L(3,wDirt,P,.17,mix(vec3(.62,.66,.74),vec3(.70,.68,.66),nan)*(.82+.36*n2.r));
    // скеля: проекція по домінантній осі
    if(wRock>.03){/* пласкі уступи: справжня поверхня рівна, хоч спечена нормаль каже «круча» — там скелю кладемо згори, щоб не тяглася смугами */float fk=1.-smoothstep(350.,700.,dist),tp=smoothstep(.3,.7,vF.z*fk);vec2 sN=abs(mix(N.xz,vF.xy,fk));vec2 sgx=gx,sgy=gy;float ax=smoothstep(.4,.6,sN.x/(sN.x+sN.y+.001));vec3 rt;
     float v=vP.y+dot(P,mix(vec2(.10,.06),vec2(-.03,.05),nan))+(n1.g-.5)*34.+(n2.g-.5)*7.;vec4 sc=mix(vec4(430.,62.,120.,15.),vec4(300.,96.,60.,24.),nan);sc=mix(sc,vec4(260.,120.,30.,74.),hin);float sf=smoothstep(1100.,1600.,dist);vec3 st=vec3(0.);if(sf<1.){if(ax<.995)st+=strata(vP.x,v,vec2(dx.x,dy.x),vec2(dx.y,dy.y),sc)*(1.-ax);if(ax>.005)st+=strata(vP.z,v,vec2(dx.z,dy.z),vec2(dx.y,dy.y),sc)*ax;}st=mix(st,vec3(.5),max(sf,tp*.85));
     float ffr=smoothstep(180.,900.,dist),pt=smoothstep(.34,.62,m2.b*.6+m3.a*.4);float led=mix(smoothstep(.32,.66,st.y*.62+m3.g*.38),.56,min(.92,.22+.62*ffr+.40*smoothstep(snowL-110.,snowL+30.,h))),ck=smoothstep(.42,.27,st.z)*smoothstep(.62,.40,st.y+st.x*.2)*(1.-.85*ffr),bd=mix(.5,smoothstep(.30,.70,st.x*.7+m2.r*.3),.22+.36*pt);
     vec3 r0=mix(vec3(.47,.50,.55),vec3(.80,.72,.60),nan),r1=mix(vec3(.66,.66,.66),vec3(.98,.93,.82),nan);r0=mix(r0,mix(vec3(.30,.285,.29),vec3(.17,.180,.205),vol),hin);r1=mix(r1,mix(vec3(.43,.385,.36),vec3(.27,.245,.25),vol),hin);rt=mix(r0,r1,bd)*(.52+.62*led)*(1.-.62*ck)*(.80+.40*m2.r);
     rt=mix(rt,rt*mix(vec3(1.10,.94,.76),vec3(1.12,.90,.66),nan),smoothstep(.54,.70,m2.b*.6+st.x*.4)*.6);rt=mix(rt,rt*vec3(.52,.53,.55),nan*smoothstep(.50,.66,m3.r*.35+n1.a*.3+st.z*.35)*.55);
     rt=mix(rt,mix(vec3(.42,.47,.30),vec3(.40,.50,.24),nan)*(.55+.6*m3.g),smoothstep(.53,.68,led*.24+m3.a*.18+m2.a*.20+N.y*.46)*.62*(1.-snow)*smoothstep(snowL-20.,snowL-150.,h)*(1.-vol*.8));
     rt=mix(rt,vec3(1.75,1.85,2.0),smoothstep(snowL-70.,snowL+90.,h)*smoothstep(.42,.72,led*.16+m3.g*.34+m2.g*.46+(N.y-.5)*.62)*.62);
     /* упритул до скелі — дрібне зерно, інакше камінь розмитий */vec2 mg=vec2(0.);float fn=(1.-smoothstep(12.,44.,dist))*step(.15,wRock)*(tp>.5?smoothstep(.5,.72,tp):smoothstep(.5,.28,tp)*(.12+.88*smoothstep(0.,.45,abs(ax-.5)*2.)));if(fn>.01){bool pt3=tp>.5,px=ax>.5;vec2 q=pt3?P:px?vP.zy:vP.xy,qx=pt3?dx.xz:px?dx.zy:dx.xy,qy=pt3?dy.xz:px?dy.zy:dy.xy;vec3 mt=textureGrad(tGA,vec3(q*.61+.3,4.),qx*.61,qy*.61).rgb;mt*=mt;rt*=mix(1.,clamp(dot(mt,vec3(.3,.6,.1))/dot(uMean[4],vec3(.3,.6,.1)),.35,1.7),fn*.75);mg=(textureGrad(tGN,vec3(q*.61+.3,4.),qx*.61,qy*.61).rg-.5)*fn*.8*wRock;}
     float ff=smoothstep(140.,460.,dist),kR=1.-smoothstep(1700.*uDet,4600.*uDet,dist),w1=wRock*(1.-ax)*(1.-tp),w2=wRock*ax*(1.-tp),w3=wRock*tp;vec2 g0=vec2(0.),g1=vec2(0.),g2=vec2(0.);if(w3>.03){g2+=LR(w3*.45,P,.024,rt,kR);g2+=LR(w3*.55*(1.-ff),P,.13,rt,kR);g2+=LR(w3*.55*ff,P,.0061,rt,kR);}
     /* здалеку плитка 41 м складалася у в'язаний візерунок: гасимо її й кладемо велику, повернуту на 37° */float fg=smoothstep(380.,900.,dist);const mat2 RT=mat2(.7986,.6018,-.6018,.7986);vec2 wx=vP.xy,wz=vP.zy;if(ff>.01){if(w1>.03)wx+=(textureLod(tNoise,vP.xy/vec2(1300.,900.),4.).rg-.5)*vec2(200.,150.);if(w2>.03)wz+=(textureLod(tNoise,vP.zy/vec2(1300.,900.)+.31,4.).rg-.5)*vec2(200.,150.);}
     gx=dx.xy;gy=dy.xy;g0+=LR(w1*.45*(1.-fg),vP.xy,.024,rt,kR);g0+=LR(w1*.55*(1.-ff),vP.xy,.13,rt,kR);g0+=LR(w1*.55*ff,wx,.0061,rt,kR);if(fg>.01&&w1>.03){gx=RT*gx;gy=RT*gy;g0+=LR(w1*.45*fg,RT*wx,.0097,rt,kR)*RT;}
     gx=dx.zy;gy=dy.zy;g1+=LR(w2*.45*(1.-fg),vP.zy,.024,rt,kR);g1+=LR(w2*.55*(1.-ff),vP.zy,.13,rt,kR);g1+=LR(w2*.55*ff,wz,.0061,rt,kR);if(fg>.01&&w2>.03){gx=RT*gx;gy=RT*gy;g1+=LR(w2*.45*fg,RT*wz,.0097,rt,kR)*RT;}rN=vec3(g0.x+g2.x,g0.y+g1.y,g1.x+g2.y);if(fn>.01)rN+=tp>.5?vec3(mg.x,0.,mg.y):ax>.5?vec3(0.,mg.y,mg.x):vec3(mg.x,mg.y,0.);rN.y+=(led-.5)*.20*wRock*kR;
     gx=sgx;gy=sgy;}
    vec3 sTint=mix(vec3(.62,.61,.60),mix(vec3(.84,.80,.72),vec3(.60,.58,.56),hin),max(nan,hin))*mix(vec3(1.),vec3(.40,.38,.27),smoothstep(.30,.05,abs(h-1.75-(n2.r-.5)*1.3))*smoothstep(.44,.60,n3.g)*.8);L(7,wSand*(1.-peb),P,.12,sTint);L(5,wSand*peb,P,.24,vec3(.62,.64,.68)*(.8+.4*n3.r));vec3 gT=mix(vec3(.60,.61,.63),vec3(.72,.68,.60),nan);gT=mix(gT,vec3(.34,.32,.33),max(hin*.75,vol));L(5,wGrav,P,.17,gT*(.82+.36*n3.a));
    float pad=0.,fld=0.;vec2 prow=vec2(0.);if(wField>.012){ // клапті полів
     if(tz.x>.5){ // тераса: залита сходинка, вузька гребля з трави
      float r=tz.z,bd=smoothstep(.5,1.5,tz.w+(n3.r-.5)*.8)*tz.y,wf=wField*bd,vr=fract(r*9.);pad=step(r,.74)*bd*smoothstep(.05,.018,slope);fld=pad*smoothstep(.50,.42,r);prow=P.yx;
      if(r<.74)L(11,wf,P,.16,mix(vec3(.58,.80,.48),vec3(.96,1.02,.52),vr)*(.84+.32*n2.r));else if(r<.88)L(9,wf,P,.16,vec3(.56,.60,.44));else L(11,wf,P,.13,vec3(.62,.74,.48));w-=wf;}else{
     bool so=reg>.3;vec2 q=F.q;float r=F.r;vec2 sg=gx,sh=gy;gx=F.R*gx;gy=F.R*gy;float ed=(n3.r-.5)*1.9+(n3.g-.5)*1.2,bd=smoothstep(.9,2.6,F.e+ed)*smoothstep(3.6,5.6,F.be+ed),wf=wField*bd,vr=fract(r*9.),ton=(.84+.32*n2.r);
     float orch=(1.-smoothstep(uOrch.z*.6,uOrch.z,distance(P,uOrch.xy)))*nan;
     if(orch>.4){float hb=fract(F.b*5.3)*.72+r*.28;vec3 cc=hb<.30?vec3(.300,.070,.205):hb<.55?vec3(.385,.170,.265):hb<.76?vec3(.190,.095,.330):vec3(.400,.330,.330);cc=mix(cc,cc*1.25+.05,smoothstep(.52,.70,n3.r*.6+n2.b*.4)*.6);/* ряди квітів і зелені міжряддя */float rw=mix(.62,smoothstep(.30,.62,.5+.5*sin(q.y*1.75+n3.g*1.4)),smoothstep(260.,110.,dist));cc=mix(vec3(.070,.110,.040),cc*1.42,clamp(rw*(.80+.45*smoothstep(.34,.52,n3.g*.6+n2.r*.4)),0.,1.));LM(11,wf*.86,q,.14,cc*ton);w+=wf*.14;}
     else if(so){float rs=hin>.5?.62:.70;if(r<rs){pad=smoothstep(.028,.010,slope)*smoothstep(1.2,2.4,F.e+ed*.5);L(11,wf,q,.16,mix(vec3(.62,.86,.50),vec3(1.05,1.10,.52),vr)*ton);prow=q;}else if(r<.84)L(9,wf,q,.16,vec3(.56,.60,.44)*ton);else if(r<.93)L(10,wf,q,.12,vec3(.70,.66,.62));else L(11,wf,q,.13,vec3(.66,.80,.52)*ton);}
     else{if(r<.18)L(9,wf,q,.15,vec3(.50,.52,.72)*ton);else if(r<.30)L(9,wf,q,.15,vec3(.47,.46,.56)*(.84+.32*vr)*ton);else if(r<.50)L(10,wf,q,.12,vec3(.80,.72,.64)*ton);else if(r<.64)L(11,wf,q,.13,vec3(.74,.66,.60)*ton);else if(r<.660){/* лаванда: пухкі ряди й земля з травою між ними */float lr=mix(.50,smoothstep(.20,.62,.5+.5*sin(q.y*2.1+(n3.g-.5)*1.6)),smoothstep(420.,170.,dist));LM(11,wf,q,.13,mix(vec3(.070,.072,.036),mix(vec3(.128,.088,.150),vec3(.098,.104,.092),smoothstep(.40,.66,n2.r*.6+n3.b*.4)),lr)*ton);}else if(r<.84){L(1,wf,P,.16,vec3(.70,.66,.60)*ton);}else{L(0,wf,P,.18,vec3(.62,.62,.50)*ton);}
      }
     gx=sg;gy=sh;w-=wf;}wF=min(wF,max(w,0.));}
    L(2,wF,P,.13,mix(mix(vec3(1.),vec3(.66,1.35,.85),smoothstep(.42,.62,n2.b*.6+n3.r*.4)*.85),vec3(1.05,1.08,.85),nan*.6));w=max(w-wF,0.);
    float dry,tall,hea;vec3 gt=meadow(n1,n2,n3,nan,hin,h,forest,alp,dry,tall,hea);gt=mix(gt,gt*vec3(1.10,1.02,.80),tall*.5)*mix(.90,.62+.76*n3.r*.6+.44*n3.a*.7,.55+.35*smoothstep(80.,400.,dist));
    float mw=max(w,0.);
    if(w>.02&&nearK>.01){vec2 g0=gx,g1=gy;mat2 R=mat2(.80,.60,-.60,.80);vec2 q=R*P;gx=R*gx;gy=R*gy;vec3 b=textureGrad(tGA,vec3(q*.043,0.),gx*.043,gy*.043).rgb;gt*=mix(1.,clamp(dot(b*b,vec3(.3,.6,.1))/dot(uMean[0],vec3(.3,.6,.1)),.45,1.8),.55*nearK);gx=g0;gy=g1;}
    L(0,w*(1.-dry),P,.19,gt);L(1,w*dry,P,.17,gt*vec3(1.0,.92,.80));
    vec3 alb=aA/max(aW,.001);vec3 dn=aN/max(aW,.001);dn*=mix(.16,1.,smoothstep(-1.8,.1,vP.y));/* під морем піщані брижі ледь помітні: світло там розсіяне */
    {float od=(1.-smoothstep(170.,320.,distance(P,uOrch.xy)))*nan*(1.-forest)*min(mw,1.);if(od>.01){vec4 n5=texture(tNoise,P/6.1);float a=smoothstep(.47,.66,n3.b*.50+n2.g*.50+(n3.r-.5)*.30)*(.22+.95*smoothstep(.45,.60,n5.g*.6+n5.r*.4));alb=mix(alb,(n2.a>.5?vec3(.30,.105,.235):vec3(.235,.150,.330))*(.55+.9*n3.a),a*od*.66*smoothstep(8.,60.,dist));}} // дикі орхідеї купинами в траві
    // макро-варіація і деталь здалеку
    alb*=(.74+.46*n1.a)*GG;if(nearK<1.)alb*=mix(1.,.62+.76*n3.r*.6+.3*n2.a,(1.-nearK)*(.35+.25*wRock));
    float cover=smoothstep(.12,.6,forest)*(1.-field);vec3 can=mix(vec3(.030,.044,.024),vec3(.052,.068,.024),nan);can=mix(can,vec3(.045,.055,.030),hin);can*=.7+.8*n3.g;
    alb=mix(alb,can,cover*smoothstep(900.,3200.,dist)*.85);
    float wetS=smoothstep(1.25,.45,h+(n3.r-.5)*.5)*wSand;alb*=mix(1.,.50,max(wetS,smoothstep(.965,.995,wet)*wGrav*.5));
    rut*=smoothstep(.2,.7,wDirt);alb*=1.-rut*(.30+.22*uWet);
    N=normalize(vec3(N.x+dn.x*1.5*N.y,N.y,N.z+dn.y*1.5*N.y)+rN*2.3);
    float ao=mix(1.,lt.r,.60)*(1.-.30*cover*smoothstep(60.,240.,dist)-.20*cover);/* більше не можна: ввечері без сонця земля на рідколіссі ставала чорною */
    float nl=dot(N,uSun);float s=terrSun(vP)*cloudShadow(vP)*shadowAt(vP,N,nl)*(1.-.62*cover*smoothstep(uShR*.75,uShR*1.5,dist));
    float mir=pad*wField*max(fld,smoothstep(.45,.75,n2.a*.4+n1.g*.6+.10));if(mir>.01){vec3 Nw=normalize(vec3((n3.r-.5)*.02,1.,(n3.g-.5)*.02));N=normalize(mix(N,Nw,mir*.9));alb=mix(alb,mix(alb*vec3(.55,.52,.42),vec3(.040,.045,.028),fld*.62),mir*.80);}// калюжі після зливи: улоговини шуму й колії на втоптаній землі. Нових вибірок текстур немає
    float pud=0.;if(uWet>.5&&wDirt>.15&&dist<130.){float pw=smoothstep(.5,.95,uWet);alb*=mix(vec3(1.),vec3(.70,.64,.60),wDirt*pw*.7);pud=smoothstep(.055,.105,en.y*.62+(n3.a-.5)*.42+(n2.b-.5)*.40+rut*.10-.10*(1.-pw))*smoothstep(.25,.6,wDirt)*smoothstep(.075,.03,slope)*smoothstep(130.,70.,dist)*pw;
     if(pud>.01){vec2 rp=vec2(sin(vP.x*9.+uTime*7.+n3.r*20.),sin(vP.z*8.3-uTime*6.3+n3.g*20.))*(.004+.028*uRain)*smoothstep(40.,8.,dist);N=normalize(mix(N,normalize(vec3(rp.x,1.,rp.y)),pud));alb=mix(alb,alb*vec3(.34,.32,.30),pud*.85);}}
    float paddy=0.;vec3 c=lit(alb,N,V,ao,s,mix(.75,.35,wSnow),.05+wSnow*.18+wetS*.5+smoothstep(.95,1.,wet)*wGrav*.35+uWet*(.10+.35*(wCob+wDirt*.6)+rut*.45),0.);
    c+=alb*uSunC*max(uSun.y,.05)*.17*smoothstep(.08,.6,slope)*(1.-s*step(0.,nl))*(1.-uNight); // світло, відбите від землі на стрімкі схили
    if(mir>.01){vec3 R=reflect(-V,N);R.y=abs(R.y);float F2=.05+.95*pow(1.-max(dot(N,V),0.),4.),rw=smoothstep(.25,.6,abs(sin(prow.y*3.6))+(n3.r-.5)*.5);c=mix(c,skyBase(R)*.92,mir*max(F2,fld*.34)*mix(1.,.55,rw*(1.-smoothstep(120.,500.,dist))));}c*=1.-.30*uWet*(1.-wSnow)*(1.-pud);if(pud>.01){vec3 R=reflect(-V,N);R.y=abs(R.y);float F2=.06+.94*pow(1.-max(dot(N,V),0.),4.);c=mix(c,skyBase(R)*1.05,pud*F2*.92);}
    // рожевий відблиск на вершинах, коли сонце біля обрію: лежить на всіх схилах, і на тих, що проти світла
    if(uAlp>.01&&h>220.){float pk=uAlp*smoothstep(230.,440.,h+(n2.g-.5)*60.)*min(1.,wSnow+wRock*.85+wGrav*.6);c=mix(c,vec3(1.42,.60,.70)*dot(c,vec3(.3,.6,.1))+alb*vec3(.200,.040,.066),pk);}if(uNight>.02)c+=alb*vec3(1.65,.84,.31)*lt2*uNight*(.45+.9*n3.r);
    if(vP.y<-.2)c*=exp(vP.y*vec3(.35,.16,.12));
    o=vec4(applyFog(c,vP),1.);}`});
  this.mesh=new T.Mesh(G,this.mat);this.mesh.frustumCulled=false;this.fr=new T.Frustum();this.pm=new T.Matrix4();this.box=new T.Box3()}
 h(x,z){let u=(x+6400)/C-.5,v=(z+4800)/C-.5;if(u<0||v<0||u>=N-1||v>=M-1)return -40;const X=u|0,Y=v|0,a=u-X,b=v-Y,i=Y*N+X,H=this.H;return(H[i]*(1-a)+H[i+1]*a)*(1-b)+(H[i+N]*(1-a)+H[i+N+1]*a)*b}
 c(x,z,k){const X=clamp((x+6400)/C|0,0,N-1),Y=clamp((z+4800)/C|0,0,M-1);return this.ctl[(Y*N+X)*3+k]/255}
 region(x,z){const X=clamp((x+6400)/12.5|0,0,1023),Y=clamp((z+4800)/12.5|0,0,767),v=this.zone[(Y*1024+X)*3+1];return v>200?2:v>64?1:0}
 coast(x,z){const X=clamp((x+6400)/12.5|0,0,1023),Y=clamp((z+4800)/12.5|0,0,767);return(this.zone[(Y*1024+X)*3]-128)/.6}
 update(cam){{const e=U.elev??1;this.mat.uniforms.uAlp.value=.80*ss(.21,.05,e)*ss(-.14,-.03,e)*(U.uSun.value.x<0||U.isNight?1:.6)*(1-ss(.62,.86,U.uCov.value))}const cp=cam.position,F=this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),a=this.inst.array,lod=this.mat.uniforms.uLod.value;let n=0;
  const rec=(l,x,y)=>{const L=this.lv[l];if(x>=L.w||y>=L.h||n>=this.max)return;const i=(y*L.w+x)*2,mn=L.a[i],mx=L.a[i+1],s=L.s,X=x*s-6400,Z=y*s-4800;if(mx<-34)return;this.box.min.set(X,mn-s*.06,Z);this.box.max.set(X+s,mx+2,Z+s);if(!F.intersectsBox(this.box))return;
   const dx=Math.max(X-cp.x,0,cp.x-X-s),dz=Math.max(Z-cp.z,0,cp.z-Z-s),dy=Math.max(mn-cp.y,0,cp.y-mx),d=Math.hypot(dx,dy,dz);
   if(l>0&&d<s*lod*.95){rec(l-1,x*2,y*2);rec(l-1,x*2+1,y*2);rec(l-1,x*2,y*2+1);rec(l-1,x*2+1,y*2+1)}else{a[n*4]=X;a[n*4+1]=Z;a[n*4+2]=s;a[n*4+3]=(mn+mx)/2;n++}};
  const top=this.lv[5];for(let y=0;y<top.h;y++)for(let x=0;x<top.w;x++)rec(5,x,y);this.G.instanceCount=n;this.inst.clearUpdateRanges();this.inst.addUpdateRange(0,n*4);this.inst.needsUpdate=true}
}
