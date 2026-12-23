import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U,COMMON,mat}from'./shader.js?v=2d2ab963';
// Обʼємні хмари. Марш променем дорогий, тож малюємо купол неба в текстуру шматками (по одному за кадр)
// і плавно переходимо від попереднього повного купола до нового; рух камери компенсує перепроєкція.
const F3=(a,b)=>{const m=new T.Mesh(a,b);m.frustumCulled=false;return m};
export const CLD=/*glsl*/`
uniform sampler2D tCl0,tCl1;uniform vec3 uCl0,uCl1;uniform float uClK;
const float CR=1.8e5,CB=2700.,CT=4300.;
float shell(float y0,float dy,float h){float b=(CR+y0)*dy;return -b+sqrt(max(0.,b*b+(CR+h)*(CR+h)-(CR+y0)*(CR+y0)));}
vec2 dome(vec3 d){float r=1.-pow(max(d.y,0.),.8);vec2 h=d.xz/max(length(d.xz),1e-4);return h*r*.5+.5;}
vec4 clouds(vec3 d){if(d.y<.002)return vec4(0.);vec3 P=uCam+d*shell(uCam.y,d.y,CB+500.);vec3 a=normalize(P-uCl0),b=normalize(P-uCl1);a.y=max(a.y,.002);b.y=max(b.y,.002);/* поки купол домальовується після різкої зміни висоти, хмари не обриваються рівною рискою над обрієм */return mix(textureLod(tCl0,dome(a),0.),textureLod(tCl1,dome(b),0.),uClK)*smoothstep(.002,.03,d.y);}
`;
export class Clouds{
 constructor(G){this.G=G;const q=G.q,[n,k,st,ls]={low:[480,6,16,3],mid:[896,7,26,4],high:[1536,6,44,5]}[q.n];this.n=n;this.k=k;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));this.sc=new T.Scene();this.cam=new T.Camera();
  // тайловий обʼємний шум 64³: перлін-ворлі в r, дрібні завитки в g
  const N=this.N3=new T.WebGL3DRenderTarget(64,64,64,{format:T.RGBAFormat,type:T.UnsignedByteType,depthBuffer:false});const t=N.texture;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;
  const m3=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{z:{value:0}},vertexShader:`out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:/*glsl*/`precision highp float;in vec2 v;out vec4 o;uniform float z;
   vec3 h(vec3 p,float n){p=mod(p,n);p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
   float wo(vec3 p,float n){p*=n;vec3 i=floor(p),f=p-i;float d=1.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 g=vec3(a,b,c);vec3 r=g+h(i+g,n)-f;d=min(d,dot(r,r));}return 1.-sqrt(d);}
   float pe(vec3 p,float n){p*=n;vec3 i=floor(p),f=p-i,u=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-u,u,g);r+=w.x*w.y*w.z*dot(h(i+g,n)*2.-1.,f-g);}return r;}
   void main(){vec3 p=vec3(v,z);float P=.5+.62*(pe(p,4.)+.5*pe(p,8.)+.25*pe(p,16.));float W=wo(p,4.)*.6+wo(p,8.)*.28+wo(p,16.)*.12;float e=wo(p,8.)*.55+wo(p,16.)*.3+wo(p,32.)*.15;o=vec4(clamp(mix(P,W,.55)*1.15-.05,0.,1.),e,P,W);}`});
  this.quad=F3(g,m3);this.sc.add(this.quad);for(let i=0;i<64;i++){m3.uniforms.z.value=(i+.5)/64;G.r.setRenderTarget(N,i);G.r.render(this.sc,this.cam)}m3.dispose();
  const mk=()=>new T.WebGLRenderTarget(n,n,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});this.rt=[mk(),mk(),mk()];this.at=[0,1,2].map(()=>new T.Vector3());this.i=0;this.m=mat({depthTest:false,depthWrite:false,uniforms:{tN3:{value:t},uC:{value:new T.Vector3()},uOff:{value:new T.Vector2()}},vertexShader:`out vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:COMMON+CLD.replace(/uniform.*\n/,'\n').replace(/vec4 clouds[\s\S]*/,'')+/*glsl*/`precision highp sampler3D;uniform sampler3D tN3;uniform vec3 uC;uniform vec2 uOff;uniform float uCov,uFlash,uStorm;uniform vec3 uFlD;in vec2 v;out vec4 o;
   #define ST ${st}
   #define LS ${ls}
   const mat3 RM=mat3(0.,.80,.60,-.80,.36,-.48,-.60,-.48,.64);/* шум повернуто в просторі: інакше його ґратка лежить по осях і хмари виходять схожими на коробки */
   float cov(vec2 p){float a=texture(tNoise,p/34000.).r*.62+texture(tNoise,p/12500.+.37).g*.38;return a;}
   float den(vec3 p,float h,bool fine){vec2 q=p.xz+uOff+vec2(h*600.,h*200.);float c=cov(q);float C=smoothstep(1.02-uCov,1.36-uCov*.92,c+.28);if(C<.01)return 0.;
    vec2 wq=(texture(tNoise,q/5200.+.61).rg-.5)*760.;vec4 n4=texture(tN3,RM*vec3(q.x+wq.x,p.y*1.7,q.y+wq.y)/5200.);float n=mix(n4.r,n4.b,.42);float pr=smoothstep(0.,.12,h)*smoothstep(1.,mix(.35,.75,C),h);float d=sat((n*pr-(1.-C)*.83)/max(.26,C*.90));/* на околиці хмари — легкі клапті, а не щільні грудки */float thin=mix(.03,1.,smoothstep(.22,.92,C));if(d<.004||!fine)return d*thin;
    vec3 w=RM*vec3(q.x,p.y,q.y);vec3 cu=texture(tN3,w/2300.+.17).rgb-.5;w+=vec3(cu.x+cu.z,cu.y*.5,cu.z-cu.x)*420.*(1.-d);float e=texture(tN3,w/1350.).g*.58+texture(tN3,w/430.+.3).g*.42;d=sat((d-e*mix(.92,.26,smoothstep(0.,.75,d)))/(1.-e*.40));return d*sqrt(d)*thin*1.25;}
   void main(){float r=length(v);if(r>1.0){o=vec4(0.);return;}float y=pow(1.-r,1.25);vec2 hd=r>1e-4?v/r:vec2(0.);vec3 d=vec3(hd.x*sqrt(1.-y*y),y,hd.y*sqrt(1.-y*y));
    float t0=shell(uC.y,d.y,CB),t1=min(shell(uC.y,d.y,CT),t0+9000.);float dt=(t1-t0)/float(ST),t=t0+dt*h12(gl_FragCoord.xy+fract(uTime)*37.);
    vec3 L=normalize(vec3(uSun.x,max(uSun.y,.16),uSun.z));float mu=dot(d,uSun);float g1=.62,g2=-.22;float ph=mix((1.-g1*g1)/pow(1.+g1*g1-2.*g1*mu,1.5),(1.-g2*g2)/pow(1.+g2*g2-2.*g2*mu,1.5),.42)*.25;
    float T=1.;vec3 S=vec3(0.);float K=.0052*(1.+uCov*.5);vec3 top=uAmbS*1.05+uZen*.55,bot=mix(uAmbS,uHor,.35)*.62+uAmbG*.45;float sD=uStorm*(1.-uNight*.7);/* гроза: синьо-чорні днища, між ними сталь */top*=mix(vec3(1.),vec3(.74,.80,.88),sD);bot*=mix(vec3(1.),vec3(.27,.32,.42),sD);float aD=0.,aW=0.;
    for(int i=0;i<ST;i++){vec3 p=uC+d*t;float H=length(p+vec3(-uC.x,CR,-uC.z))-CR,h=sat((H-CB)/(CT-CB));p.y=H;float D=den(p,h,true);
     if(D>.004){float s=0.,lt=70.;for(int j=0;j<LS;j++){vec3 q=p+L*lt;float hh=(q.y-CB)/(CT-CB);if(hh<1.)s+=den(q,max(hh,0.),false)*lt*.9;lt*=1.9;}
      float od=s*K;float li=max(exp(-od),exp(-od*.22)*.32);float pw=1.-exp(-D*5.5);vec3 c=mix(uSunC,vec3(dot(uSunC,vec3(.33))),.38*smoothstep(.12,.5,uSun.y))*li*(ph*1.5+.20)*mix(.55,1.,pw)*mix(3.7,.42,uNight)+mix(bot,top,h*h*.7+h*.3)*(.62+.38*(1.-D))*mix(1.,.55,uNight);c+=uFlash*vec3(1.1,1.25,1.7)*(.5+2.*pow(max(dot(d,uFlD),0.),14.))*(.4+.6*(1.-h));
      float a=exp(-D*K*dt*1.6);S+=T*(1.-a)*c;aD+=T*(1.-a)*t;aW+=T*(1.-a);T*=a;if(T<.02){T=0.;break;}}t+=dt;}
    float A=1.-T;if(A>.001){float D=aD/max(aW,1e-4);float f=1.-exp(-pow(D/27000.,1.5));S=mix(S,skyBase(d)*A,f);float z=smoothstep(.0,.045,d.y);S*=z;A*=z;}o=vec4(S,A);}`});
  Object.assign(U,{tCl0:{value:this.rt[0].texture},tCl1:{value:this.rt[1].texture},uCl0:{value:this.at[0]},uCl1:{value:this.at[1]},uClK:{value:1}});this.w=2;this.off=this.m.uniforms.uOff.value;this.vis=1;this.full()}
 tile(i){const r=this.G.r,s=this.n/this.k,t=this.rt[this.w];t.viewport.set(0,0,this.n,this.n);t.scissorTest=true;t.scissor.set((i%this.k)*s,(i/this.k|0)*s,s,s);const a=r.autoClear;r.autoClear=false;r.setRenderTarget(t);this.quad.material=this.m;r.render(this.sc,this.cam);r.autoClear=a;t.scissorTest=false}
 begin(){this.at[this.w].copy(U.uCam.value);this.m.uniforms.uC.value=this.at[this.w]}
 swap(){const w=this.w,b=this.cur??1,a=3-w-b;U.tCl0.value=this.rt[b].texture;U.uCl0.value=this.at[b];U.tCl1.value=this.rt[w].texture;U.uCl1.value=this.at[w];this.cur=w;this.w=a;U.uClK.value=0;this.i=0}
 // негайно перемалювати весь купол (перший кадр, різка зміна часу)
 full(){for(let k=0;k<2;k++){this.begin();for(let i=0;i<this.k*this.k;i++)this.tile(i);this.swap()}U.uClK.value=1}
 update(dt){const w=U.uWind.value;this.off.x-=dt*w.x*26;this.off.y-=dt*w.y*26;if(this.now){this.now=false;this.full();return}if(!this.i)this.begin();this.tile(this.i++);U.uClK.value=Math.min(1,this.i/(this.k*this.k-1));if(this.i>=this.k*this.k)this.swap()}
}
