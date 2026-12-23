import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
// Спільні uniforms: один обʼєкт на всі матеріали
export const U={uCam:{value:new T.Vector3()},tOcc:{value:null},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Vector3()},uAmbS:{value:new T.Vector3()},uAmbG:{value:new T.Vector3()},uZen:{value:new T.Vector3()},uHor:{value:new T.Vector3()},uGlow:{value:new T.Vector3()},
 uTime:{value:0},uNight:{value:0},uFog:{value:1},uVeil:{value:1},uMist:{value:1},uLow:{value:new T.Vector4(0,0,0,0)},uLowG:{value:new T.Vector3(0,0,1)},tNoise:{value:null},tLight:{value:null},tA:{value:null},tB:{value:null},tHeight:{value:null},
 tSh0:{value:null},tSh1:{value:null},uSM0:{value:new T.Matrix4()},uSM1:{value:new T.Matrix4()},uShOn:{value:1},uShR:{value:500},uCloud:{value:.5},uRes:{value:new T.Vector2()},uStorm:{value:0},uWet:{value:0},uRain:{value:0},uRb:{value:0},uCov:{value:.5},uWind:{value:new T.Vector2(.35,.2)},uFlash:{value:0},uFlD:{value:new T.Vector3(0,.3,-1)},tCity:{value:null},tCIx:{value:null},uCR:{value:Array.from({length:48},()=>new T.Vector4())},uCN:{value:new Float32Array(48)}};
export const COMMON=/*glsl*/`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform vec3 uCam,uSun,uSunC,uAmbS,uAmbG,uZen,uHor,uGlow;uniform float uTime,uNight,uFog,uVeil,uMist,uShOn,uCloud;
uniform vec4 uLow;uniform vec3 uLowG;uniform float uWet;uniform sampler2D tNoise,tLight,tA,tB;
float sat(float x){return clamp(x,0.,1.);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 wuv(vec2 p){return (p+vec2(6400.,4800.))/vec2(12800.,9600.);}
vec3 skyBase(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-h*4.2));float s=max(dot(d,uSun),0.);
 c+=uGlow*(pow(s,5.)*.22+pow(s,40.)*.45)*(1.-.6*sat(h*1.4));return c;}
vec3 applyFog(vec3 c,vec3 P){vec3 v=P-uCam;float d=length(v);v/=d;
 float H=150.,y0=max(uCam.y,0.),dy=max(P.y,0.)-y0;float a=exp(-y0/H);float hf=abs(dy)>.5?a*H*(1.-exp(-dy/H))/dy:a;
 float t=d*uFog*uVeil*(1./13000.+hf*uMist/3900.);t*=t/(t+.12);
 vec3 f=skyBase(normalize(vec3(v.x,max(v.y,.015)*.6+.01,v.z)));
 // низовий туман: тонкий шар, що лежить у долині (uLow: x,z, висота, густина; uLowG: нахил шару й радіус)
 if(uLow.w>0.){vec2 q=P.xz-uLow.xy,e=uCam.xz-uLow.xy;float R=uLowG.z,k=min(1.,R*1.2/d),hC=uCam.y-uLow.z-dot(e,uLowG.xy),hP=mix(hC,P.y-uLow.z-dot(q,uLowG.xy),k),A=max(hC,0.),B=max(hP,0.),D=B-A;const float H2=5.;
  float n=.62+.38*sin(P.x*.043+uTime*.07+1.7*sin(P.z*.021))*sin(P.z*.051-uTime*.05),m=abs(D)>.05?H2*(exp(-A/H2)-exp(-B/H2))/D:exp(-A/H2);
  float w=max(smoothstep(1.5,.7,length(q)/R),smoothstep(1.5,.7,length(e)/R)*.8);c=mix(f*.95+uAmbS*.30,c,exp(-d*k*m*w*n*uLow.w));}
 vec3 tr=exp(-t*vec3(.86,1.,1.22));return c*tr+f*(1.-tr);}
float cloudShadow(vec3 P){vec2 q=P.xz+uSun.xz/max(uSun.y,.25)*(900.-P.y);float n=texture(tNoise,q/5200.+uTime*vec2(.0011,.0006)).r*.7+texture(tNoise,q/1700.+uTime*vec2(.002,.001)).g*.3;return mix(1.,smoothstep(.72,.42,n)*.72+.28,uCloud);}
float terrSun(vec3 P){vec3 l=texture(tLight,wuv(P.xz)).rgb;float e=atan(uSun.y,length(uSun.xz))/1.5708*1.6;float h=uSun.x>0.?l.g:l.b;return smoothstep(h-.02,h+.035,e);}
`;
export const SHADOW=/*glsl*/`
uniform sampler2DShadow tSh0,tSh1;uniform mat4 uSM0,uSM1;
float pcf(sampler2DShadow s,vec3 c,float t){return (texture(s,c+vec3(-t,-t*.4,0.))+texture(s,c+vec3(t*.4,-t,0.))+texture(s,c+vec3(t,t*.4,0.))+texture(s,c+vec3(-t*.4,t,0.)))*.25;}
float shadowAt(vec3 P,vec3 N,float ndl){if(uShOn<.5)return 1.;
 vec3 a=(uSM0*vec4(P+N*.12,1.)).xyz;vec3 q=abs(a-.5);if(max(q.x,q.y)<.49&&a.z<1.)return pcf(tSh0,a-vec3(0,0,.0006),.0007);
 a=(uSM1*vec4(P+N*.7,1.)).xyz;q=abs(a-.5);float m=max(q.x,q.y);if(m<.49&&a.z<1.)return mix(pcf(tSh1,a-vec3(0,0,.0009),.0007),1.,smoothstep(.40,.49,m));return 1.;}
`;
export const LIGHT=/*glsl*/`
/* жодна фарба не відбиває більше світла, ніж на неї впало: інакше яскраве полотно на сонці світиться, мов лампа. Відтінок не міняється */
vec3 knee(vec3 a){float m=max(a.r,max(a.g,a.b));return m>.66?a*((.66+.20*(1.-exp(-(m-.66)/.20)))/m):a;}
vec3 lit(vec3 alb,vec3 N,vec3 V,float ao,float sun,float rough,float spec,float trans){
 float nl=dot(N,uSun);float d=max(nl,0.);d=mix(d,sat(nl*.5+.5)*.8,trans);
 float up=N.y*.5+.5;vec3 amb=mix(uAmbG,uAmbS,up);amb+=uGlow*.10*sat(dot(N,normalize(vec3(uSun.x,.1,uSun.z))));
 vec3 c=alb*(uSunC*d*sun+amb*ao);
 if(spec>.001){vec3 h=normalize(uSun+V);float e=mix(120.,6.,rough);c+=uSunC*sun*spec*pow(max(dot(N,h),0.),e)*(e+8.)*.03*sat(nl*4.);float f=pow(1.-sat(dot(N,V)),4.);c+=mix(uHor,uZen,.4)*f*spec*ao*.5;}
 if(trans>0.){float b=pow(sat(dot(-V,uSun)),3.);c+=alb*uSunC*b*sun*trans*1.1;}
 return c;}
`;
// земля поселень, 1 м/піксель: r — бруківка, g — плити, b — втоптаний ґрунт, a — гравій/пісок; w0 — чи ми в межах маски
export const CITY=/*glsl*/`
uniform sampler2D tCity,tCIx;uniform vec4 uCR[48];uniform float uCN[48];
vec4 city(vec2 p,vec2 dx,vec2 dy,out float k){k=0.;vec2 q=wuv(p);if(min(q.x,q.y)<0.||max(q.x,q.y)>=1.)return vec4(0.);/* у клітинці 50 м можуть зустрітись до трьох місць: беремо всі, інакше на межі клітинок був би різкий шов */ivec4 I=ivec4(texelFetch(tCIx,ivec2(q*vec2(256.,192.)),0)*255.+.5);vec4 c=vec4(0.);vec2 s=1./vec2(textureSize(tCity,0));for(int i=0;i<3;i++){int id=I[i];if(id==0)break;vec4 r=uCR[id-1];float n=uCN[id-1];vec2 a=p-r.xy;float e=min(min(a.x,a.y),n-max(a.x,a.y));if(e<1.)continue;k=max(k,smoothstep(1.,26.,e));c=max(c,textureGrad(tCity,(a+r.zw)*s,dx*s,dy*s));}return c;}
`;
// грань із рангом k трохи виступає назустріч оку, щоб суміщені поверхні не миготіли; e — запас у кроках буфера глибини для вікон і балок здалеку
export const LIFT=/*glsl*/`in float aR;/* грань сусідньої площини підіймаємо назустріч оку. Рахуємо від ока, а не від центра світу: інакше float32 дає помилку глибини й далекі від центра будинки миготять. Зсув іде вздовж променя зору, тому на екрані точка не рухається й між гранями не лишається щілин */
vec4 liftr(vec3 r,vec3 n,float k,float e){r*=1.-min(k*.0025/max(abs(dot(n,r)),.08*length(r)+1e-3),.3);vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*r,1.);q.z-=(k*5.+e)*1.2e-7*q.w;return q;}
vec4 lift(vec3 P,vec3 n,float k,float e){return liftr(P-uCam,n,k,e);}`;
export function mat(o){return new T.ShaderMaterial({glslVersion:T.GLSL3,...o,uniforms:Object.assign({},U,o.uniforms||{})})}
// сітка зайнятих місць (town.js occupy): m=(1,0) — стоїть будь-яка річ, (0,1) — грядка чи поміст
export const OCC=/*glsl*/`uniform highp sampler2D tOcc;float occ(vec2 p,vec2 m){ivec2 q=ivec2(floor((p+vec2(6400.,4800.))/3.125));if(q.x<0||q.y<0||q.x>4095||q.y>3071)return 0.;int v=int(dot(texelFetch(tOcc,ivec2(q.x>>3,q.y),0).rg,m)*255.+.5);return float((v>>(q.x&7))&1);}`;
