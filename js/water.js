import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U,COMMON,SHADOW,LIGHT,mat}from'./shader.js?v=cb3d831c';
export function waveTex(noise){const N=256,s=noise.image.data,o=new Uint8Array(N*N*4),g=(x,y)=>s[(((y+N)%N)*N+(x+N)%N)*4+1]*.6+s[(((y+N)%N)*N+(x+N)%N)*4+2]*.4;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;o[i]=128+Math.max(-127,Math.min(127,(g(x+1,y)-g(x-1,y))*3.2));o[i+1]=128+Math.max(-127,Math.min(127,(g(x,y+1)-g(x,y-1))*3.2));o[i+2]=g(x,y);o[i+3]=255}
 const t=new T.DataTexture(o,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
// глибина береться зі справжнього дна, тож мілини, коси й острівці з'являються самі
const FS=(river)=>COMMON+SHADOW+LIGHT+/*glsl*/`
 uniform sampler2D tWave,tHeight;uniform float uSh;uniform vec4 uIm,uIr;in vec3 vP;in vec4 vD;in vec2 vL;out vec4 o;
 float hAt(vec2 p){vec2 q=clamp((p+vec2(6400.,4800.))/6.25-.5,vec2(0.),vec2(2046.99,1534.99));ivec2 i=ivec2(q);vec2 f=q-vec2(i);float a=texelFetch(tHeight,i,0).r,b=texelFetch(tHeight,i+ivec2(1,0),0).r,c=texelFetch(tHeight,i+ivec2(0,1),0).r,d=texelFetch(tHeight,i+ivec2(1,1),0).r;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
 // відбиття берега: промінь іде над мапою висот, ліс додає свою висоту
 vec4 shore(vec3 P,vec3 R,float t,float q,const int n){if(uSh<.05)return vec4(0.);q=pow(q,1./uSh);int m=int(ceil(float(n)*uSh));R.y=max(R.y,.02);float k=0.,sw=.055;if(n<10){sw=.24;t*=mix(1.,q,h12(floor(gl_FragCoord.xy))*.55);}// річка й море крокують рідко: край відбиття м'який; озеро — часто, без зерна
  vec2 hu=vec2(0.);float hh=0.;for(int i=0;i<n;i++){if(i>=m)break;vec3 e3=P+R*t;vec2 u=wuv(e3.xz);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float tz=textureLod(tA,u,0.).z*9.,h=texelFetch(tHeight,ivec2(u*vec2(2048.,1536.)),0).r+tz;if(n>10&&abs(h-e3.y)<.09*t+4.)h=hAt(e3.xz)+tz;float e=smoothstep(-.04*t,sw*t,h-e3.y);if(e>k){k=e;hu=u;hh=h;if(e>.98)break;}t*=q;}
  if(k<.01)return vec4(0.);vec4 A=textureLod(tA,hu,0.);vec2 nx=A.xy*2.-1.;vec3 N=vec3(nx.x,sqrt(max(.05,1.-dot(nx,nx))),nx.y);float sl=1.-N.y;vec3 a=mix(vec3(.085,.115,.035),vec3(.15,.14,.125),smoothstep(.14,.3,sl));a=mix(a,vec3(.030,.046,.020),smoothstep(.15,.6,A.z));float rg=textureLod(tB,hu,0.).y,na=smoothstep(.25,.4,rg)*smoothstep(.75,.6,rg),hi=smoothstep(.75,.9,rg),sn=mix(mix(420.,620.,na),520.,hi);a=mix(a,vec3(.75,.80,.88),smoothstep(sn-50.,sn+70.,hh)*smoothstep(.5,.3,sl));
  float hz=uSun.x>0.?textureLod(tLight,hu,0.).g:textureLod(tLight,hu,0.).b,e=atan(uSun.y,length(uSun.xz))/1.5708*1.6;return vec4(a*(uSunC*max(dot(N,uSun),0.)*smoothstep(hz-.02,hz+.035,e)+uAmbS*.8),k);}
 // намальовані відбиття: павільйон-лотос на озері та червоні ворота в морі. Промінь міряємо до осі чи площини, тож це коштує кілька дій
 float bx(vec2 p,vec2 c,vec2 h,float s){vec2 q=abs(p-c)-h;return smoothstep(s,-s,max(q.x,q.y));}
 vec4 lotusR(vec3 P,vec3 R){vec2 C=uIm.xz-P.xz;float t=dot(C,R.xz)/max(dot(R.xz,R.xz),1e-4);if(t<2.)return vec4(0.);vec2 q=P.xz+R.xz*t-uIm.xz;float x=length(q)*sign(q.x*R.z-q.y*R.x),ax=abs(x),y=P.y+R.y*t-uIm.y,s=.25+t*.004;
  vec3 am=uSunC*max(uSun.y,.05)*.55+uAmbS*.9,c=vec3(0.);float a=0.,m;
  m=bx(vec2(x,y),vec2(0.,4.6),vec2(7.6,2.5),s);c=mix(c,vec3(.34,.05,.03)*am+vec3(2.4,1.15,.36)*uNight*step(.35,fract(x*.42+.2)),m);a=max(a,m);
  for(int i=0;i<3;i++){float f=float(i),w=mix(10.6,4.6,f*.5),yy=6.6+f*3.1;m=bx(vec2(x,y),vec2(0.,yy+1.6),vec2(w*.52,1.3),s);c=mix(c,vec3(.32,.05,.03)*am+vec3(2.0,.95,.30)*uNight*step(.4,fract(x*.6)),m);a=max(a,m);float r=w-(y-yy)*2.6;m=smoothstep(-s,s,r-ax)*smoothstep(yy-s,yy+s,y+ax*ax*.004)*smoothstep(yy+1.5+s,yy+1.5-s,y);c=mix(c,vec3(.045,.10,.075)*am,m);a=max(a,m);}
  m=smoothstep(s,-s,ax-max(.0,(19.6-y)*.35))*step(14.4,y);c=mix(c,vec3(.75,.50,.16)*am,m);a=max(a,m);
  float pt=mix(1.2,5.2,pow(abs(cos(x*.42)),.7))*mix(1.,.82,smoothstep(8.,19.,ax));m=smoothstep(s*1.6,-s*1.6,y-pt)*smoothstep(18.6+s+y*.45,17.6-s+y*.45,ax);c=mix(c,mix(vec3(.86,.62,.36),vec3(.90,.34,.26),smoothstep(.5,4.6,y))*(am*.95+vec3(.10,.05,.03)*uNight),m);return vec4(c,max(a,m));}
 vec4 toriiR(vec3 P,vec3 R){vec2 n=vec2(sin(uIr.w),cos(uIr.w)),e=vec2(n.y,-n.x),D=uIr.xy-P.xz;float dn=dot(R.xz,n),t=dot(D,n)/(abs(dn)<.03?.03*(dn<0.?-1.:1.):dn);if(t<1.||t>900.)return vec4(0.);float x=dot(P.xz+R.xz*t-uIr.xy,e)/uIr.z,y=(P.y+R.y*t+3.)/uIr.z,s=.04+t*.0008;
  float ax=abs(x),a=bx(vec2(ax+y*.023,y),vec2(2.6,2.9),vec2(.29,3.1),s);a=max(a,bx(vec2(ax,y),vec2(0.,4.35),vec2(3.25,.2),s));a=max(a,bx(vec2(ax,y),vec2(0.,5.1),vec2(.2,.6),s));float up=ax*ax*.022,k=bx(vec2(ax,y-up),vec2(0.,6.42),vec2(3.95,.13),s);a=max(a,bx(vec2(ax,y-up),vec2(0.,6.05),vec2(3.75,.26),s));
  vec3 am=uSunC*max(uSun.y,.05)*.5+uAmbS*.85;return vec4(mix(vec3(.48,.07,.035),vec3(.03),k)*am,max(a,k));}
 vec3 wv(vec2 p,float d){float f1=1.-smoothstep(150.,900.,d),f2=1.-smoothstep(900.,5000.,d);
  vec2 a=texture(tWave,p/9.+uTime*vec2(.021,.013)).xy+texture(tWave,p.yx/14.-uTime*vec2(.015,.018)).xy-1.004;vec2 b=texture(tWave,p/57.+uTime*vec2(.0052,-.0043)).xy+texture(tWave,p.yx/83.-uTime*vec2(.0047,.0036)).xy-1.004;vec2 c=texture(tWave,p/430.+uTime*vec2(.0009,.0013)).xy-.502;
  vec2 n=a*.5*f1+b*.42*f2+c*.5;return vec3(n.x,1.,n.y);}
 void main(){vec3 V=uCam-vP;float d=length(V);V/=d;${river?'float reg=texture(tB,wuv(vP.xz)).y,nan=smoothstep(.25,.4,reg)*smoothstep(.75,.6,reg),hin=smoothstep(.75,.9,reg);':/* межі земель на мапі прямокутні, тож море фарбуємо плавно, без швів */'vec2 rq=vP.xz+(texture(tNoise,vP.xz/5200.).rg-.5)*900.;float hin=smoothstep(1100.,2500.,rq.x)*smoothstep(1100.,100.,rq.y),nan=(1.-hin)*smoothstep(-700.,600.,rq.y-mix(1120.,-1088.,smoothstep(-3000.,600.,rq.x)));'}
  float sun=terrSun(vP)*cloudShadow(vP)*shadowAt(vP,vec3(0,1,0),1.);
  ${river?/*glsl*/`
  float dp=vP.y-hAt(vP.xz);if(dp<-.02&&d<700.)discard;dp=max(dp,0.);float lk=step(vD.w,-.5),st=lk>.5?0.:vD.w;vec2 fl=normalize(vD.xy),q=vL;float far=1.-smoothstep(200.,1400.,d);
  float fall=smoothstep(.30,.75,st),rap=smoothstep(.022,.16,st)*(1.-lk),riff=smoothstep(.95,.25,dp)*(1.-lk)*(.10+rap);
  vec2 a;if(lk>.5)a=(texture(tWave,vP.xz/17.+uTime*vec2(.010,.007)).xy+texture(tWave,vP.zx/27.-uTime*vec2(.008,.009)).xy-1.004)*.16*(1.-smoothstep(40.,420.,d))*(.35+.9*texture(tNoise,vP.xz/310.+uTime*.002).r)+(texture(tWave,vP.xz/160.+uTime*.003).xy-.502)*.10;
  else{a=(texture(tWave,q/vec2(6.,12.)-vec2(0.,uTime*.17)).xy+texture(tWave,q/vec2(10.,21.)-vec2(.3,uTime*.12)).xy-1.004)*(.26+.55*rap+.3*riff)*far;a+=(texture(tWave,vP.xz/48.+uTime*.01).xy-.502)*.16;}
  vec3 N=normalize(vec3(a.x*fl.y+a.y*fl.x,1.7,a.y*fl.y+a.x*fl.x));`
  :/*glsl*/`
  vec2 u=wuv(vP.xz);float inb=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);float co=mix(-213.,(texture(tB,u).x-.502)*425.,inb);float dp=40.;vec2 toS=vec2(0.);
  if(co>-110.){dp=max(vP.y-hAt(vP.xz),0.);vec2 e=vec2(.0012,0.);toS=vec2(texture(tB,u+e).x-texture(tB,u-e).x,texture(tB,u+e.yx).x-texture(tB,u-e.yx).x);toS/=length(toS)+.004;}
  float sh=-co,near=smoothstep(95.,30.,sh);vec4 z=texture(tNoise,vP.xz/61.);
  // прибій: вали йдуть до берега, круті спереду, за гребенем лишається мереживо
  float ph=sh*.17+uTime*.50+z.r*3.4+z.b*1.6,cr=fract(ph/6.2832),amp=near*smoothstep(-3.,9.,sh)*smoothstep(.2,.75,texture(tNoise,vP.xz/240.+uTime*.004).g+.15);
  float front=smoothstep(.80,.90,cr)*(1.-smoothstep(.93,1.,cr)),back=smoothstep(.38,.86,cr)*(1.-smoothstep(.90,.97,cr));
  vec3 N=normalize(wv(vP.xz,d)*vec3(1.,1.12,1.)+vec3(toS.x,0.,toS.y)*(front*.75-back*.22)*amp);`}
  float up=max(dot(N,V),.0);vec3 R=reflect(-V,N);R.y=abs(R.y);float F=.02+.98*pow(1.-up,5.);F=min(F,${river?'mix(.62,.86,lk)':'.85'});
  vec3 refl=skyBase(R);vec2 cq=vP.xz+R.xz/max(R.y,.12)*1500.;float cl=texture(tNoise,cq/9000.+uTime*.0006).r;refl=mix(refl,uSunC*.16+uAmbS*.9,smoothstep(.5,.75,cl)*.55*uCloud);
  ${river?'if(d<1600.){vec4 m=lk>.5?shore(vP,normalize(reflect(-V,normalize(N*vec3(.30,1.,.30)))),8.,1.36,17):shore(vP,normalize(reflect(-V,normalize(N*vec3(.45,1.,.45)))),6.,1.62,8);refl=mix(refl,m.rgb,m.a*(1.-.6*rap));}':'if(sh<95.&&sh>0.&&d<900.){vec4 m=shore(vP,normalize(reflect(-V,normalize(N*vec3(.4,1.,.4)))),12.,1.7,6);refl=mix(refl,m.rgb,m.a*.8);}'}
  ${river?'if(lk>.5&&uIm.w>.5&&distance(vP.xz,uIm.xz)<260.){vec4 m=lotusR(vP,normalize(reflect(-V,normalize(N*vec3(.8,1.,.8)))));refl=mix(refl,m.rgb,m.a*.92);}':'if(uIr.z>.1&&d<1200.&&distance(vP.xz,uIr.xy)<420.){vec4 m=toriiR(vP,normalize(reflect(-V,normalize(N*vec3(.55,1.,.55)))));refl=mix(refl,m.rgb,m.a*.9);}'}
  // колір товщі: північ сіро-зелена, південь нефритова, схід бірюзова
  vec3 deep=mix(vec3(.012,.030,.034),vec3(.010,.044,.040),nan),shal=mix(vec3(.060,.088,.066),vec3(.055,.135,.095),nan);deep=mix(deep,vec3(.008,.036,.048),hin);shal=mix(shal,vec3(.050,.135,.125),hin);
  ${river?'float dep=1.-exp(-dp*.85);':'deep*=vec3(.8,1.,1.12);shal*=vec3(.85,1.1,1.15);float dep=1.-exp(-dp*.17);dep=max(dep,smoothstep(40.,106.,sh));'}
  vec3 body=mix(shal,deep,dep);body*=(uSunC*max(uSun.y,.06)*sun*.9+uAmbS*1.5);
  ${river?'':'body+=uSunC*sun*vec3(.02,.075,.065)*back*amp*(1.-uNight);'}
  vec3 c=mix(body,refl,F);
  vec3 h=normalize(uSun+V);float gl=pow(max(dot(N,h),0.),mix(420.,140.,smoothstep(100.,3000.,d)));c+=uSunC*sun*gl*${river?'1.7':'2.4'};
  ${river?/*glsl*/`
  float f1=texture(tWave,q/vec2(8.,24.)-vec2(0.,uTime*.13)).z,f2=texture(tWave,q/vec2(3.6,9.)-vec2(.4,uTime*.26)).z,n7=texture(tNoise,vP.xz/7.).g;
  float fo=smoothstep(.62,.86,f1*.6+f2*.4+rap*.20)*smoothstep(.02,.35,rap);fo=max(fo,smoothstep(.72,.95,f1*.35+f2*.50+n7*.22+riff*.13)*riff*.62);
  fo=mix(fo,rap*.22,smoothstep(450.,1800.,d));fo=max(fo,smoothstep(.16,.02,dp)*(1.-lk)*.40*smoothstep(.35,.7,n7));
  if(fall>.01){float s1=texture(tWave,vec2(q.x/3.1,q.y/19.-uTime*.55)).z,s2=texture(tWave,vec2(q.x/1.3,q.y/9.-uTime*.8)).z;fo=max(fo,fall*(.52+.62*smoothstep(.30,.75,s1*.6+s2*.4)));}
  float al=smoothstep(.0,.10,dp)*mix(.30+.70*dep,1.,F);al=max(al,sat(fo)*.95);if(fall>.01){vec4 g4=texture(tNoise,vec2(q.x/41.+floor(vP.y*.0+vP.x*.013+vP.z*.011)*.37,q.y/310.));float gp=smoothstep(.47,.56,g4.r*.55+g4.b*.45+(texture(tNoise,vP.xz/5.).g-.5)*.10);al*=1.-gp*fall*.96;}if(lk>.5)al=smoothstep(.0,.14,dp)*max(.42+.58*dep,F);`
  :/*glsl*/`
  float n=z.g;/* піна не має повторюватися рівною сіткою: координати викривлені й повернуті, а здалеку мереживо переходить у великі плями */vec2 wq=vP.xz+(z.rb-.5)*13.;float n2=mix(texture(tNoise,wq/8.-uTime*.013).r,texture(tNoise,mat2(.82,.57,-.57,.82)*wq/23.+uTime*.006).r,mix(.42,.85,smoothstep(70.,240.,d))),n3=mix(texture(tNoise,mat2(.6,.8,-.8,.6)*wq/2.7+uTime*.02).g,z.b,smoothstep(60.,220.,d)*.7);
  /* у портах за молами хвиля стихає */float calm=mix(.10,1.,min(smoothstep(120.,260.,distance(vP.xz,vec2(-4760.,-90.))),smoothstep(130.,260.,distance(vP.xz,vec2(1240.,215.)))));float lace=smoothstep(.44,.62,n2*.55+n3*.45);float fo=(front*1.1+smoothstep(.55,.0,cr)*lace*.62*smoothstep(46.,8.,sh))*amp*(.45+.55*smoothstep(.35,.6,n2+.1))*calm;
  fo=max(fo,smoothstep(1.05,.10,dp+(n2-.5)*1.1)*(.40+.6*lace)*step(sh,75.)*mix(.5,1.,calm));fo=max(fo,smoothstep(.30,.02,dp)*.85*step(sh,75.));
  fo+=smoothstep(.70,.82,n*.5+n2*.5)*.22*(1.-smoothstep(300.,1800.,d))*smoothstep(40.,140.,sh);float al=smoothstep(.0,.35,dp)*mix(.34+.66*dep,1.,F*.8);al=max(al,sat(fo)*smoothstep(.0,.06,dp));al=max(al,smoothstep(62.,106.,sh));`}
  c=mix(c,(uSunC*max(uSun.y,.12)*sun*.75+uAmbS*1.1)*.8,sat(fo)*.88);
  o=vec4(applyFog(c,vP),sat(al));}`;
const KS=[-1,-.78,-.56,-.34,-.12,.12,.34,.56,.78,1];
export const falls=[];// [x,y,z,висота] порогів, вищих за два метри
export class Water{
 constructor(W,noise,scene){const tw=waveTex(noise),pos=[],ix=[],S=96,R=[];let r=2;while(r<70000){R.push(r);r*=r<300?1.13:1.28}
  pos.push(0,0,0);R.forEach(q=>{for(let k=0;k<S;k++){const a=k/S*6.28318;pos.push(Math.cos(a)*q,0,Math.sin(a)*q)}});for(let k=0;k<S;k++)ix.push(0,1+(k+1)%S,1+k);for(let j=0;j<R.length-1;j++)for(let k=0;k<S;k++){const a=1+j*S+k,b=1+j*S+(k+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);const lo=W.lakes.find(l=>l.id=='lotus'),tb=W.inst?.torii?.torii_b,un=this.un={tWave:{value:tw},tHeight:U.tHeight,uSh:{value:1},uIm:{value:lo?new T.Vector4(lo.x,lo.y,lo.z,1):new T.Vector4()},uIr:{value:tb?new T.Vector4(tb[0],tb[2],3.2,tb[3]):new T.Vector4()}};// uSh — частка кроків відбиття берега, ставить rocks.js за якістю

  this.sea=new T.Mesh(g,mat({transparent:true,depthWrite:true,uniforms:un,vertexShader:COMMON+`out vec3 vP;out vec4 vD;out vec2 vL;void main(){vL=vec2(0.);vec3 p=position+vec3(uCam.x,0.,uCam.z);float d=length(position.xz);float a=1.-smoothstep(60.,700.,d);p.y=a*(sin(p.x*.071+uTime*.9)*.16+sin(p.z*.093-uTime*1.1+p.x*.03)*.13);vP=p;vD=vec4(0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:FS(false)}));
  this.sea.frustumCulled=false;this.sea.renderOrder=5;scene.add(this.sea);
  // річки та озера
  const P=[],D=[],Q=[],I=[];const add=(x,y,z,a,b,c,d,u=x,v=z)=>{P.push(x,y,z);D.push(a,b,c,d);Q.push(u,v);return P.length/3-1};falls.length=0;
  for(const v of W.rivers){const n=v.p.length/3;let pr=null,len=0;// щербина не занурює воду під каміння: нижче землі не опускаємо
   const hd=U.tHeight.value?.image?.data,gr=(x,z)=>{if(!hd)return-1e9;const a=Math.min(2046,Math.max(0,(x+6400)/6.25-.5)),b=Math.min(1534,Math.max(0,(z+4800)/6.25-.5)),i=a|0,j=b|0,f=a-i,g=b-j,k=j*2048+i;return(hd[k]*(1-f)+hd[k+1]*f)*(1-g)+(hd[k+2048]*(1-f)+hd[k+2049]*f)*g};
   const ln=(x,y,z,dx,dz,w,sl,of,dr)=>{const row=[];KS.forEach((k,c)=>{const e=of?of[c]:0;const X=x-dz*w*k+dx*e,Z=z+dx*w*k+dz*e,yy=dr&&dr[c]>0?Math.min(y,Math.max(y-dr[c],gr(X,Z)+.10)):y;row.push(add(X,yy+.04,Z,dx,dz,k,sl,w*k,len+e))});if(pr)for(let k=0;k<KS.length-1;k++)I.push(pr[k],pr[k+1],row[k],pr[k+1],row[k+1],row[k]);pr=row};
   for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),j=i*3;let dx=v.p[b*3]-v.p[a*3],dz=v.p[b*3+2]-v.p[a*3+2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const t=Math.min(1,i/40),w=v.w*(.55+.45*t*t*(3-2*t))*.80+4.5,s0=i?(v.p[j-2]-v.p[j+1])/14:0,s1=i<n-1?(v.p[j+1]-v.p[j+4])/14:0,big=q=>q*14>1.3;const sl=Math.max(0,big(s0)?big(s1)?.12:s1:big(s1)?s0:(s0+s1)/2);ln(v.p[j],v.p[j+1],v.p[j+2],dx,dz,w,sl);
    // поріг: вода тримається до краю і падає стрімко, так само, як вирізано дно
    if(big(s1)){const x1=v.p[j+3],y1=v.p[j+4],z1=v.p[j+5],y0=v.p[j+1],H=y0-y1,seg=Math.hypot(x1-v.p[j],z1-v.p[j+2]);const of=KS.map((k,c)=>(Math.sin(i*7.3+k*3.1)*.6+Math.sin(i*3.1+k*7.7)*.4)*seg*.24*(1-k*k*.5));// край порога нерівний: у щербинах вода падає раніше, тож він не читається як гребля
     const sd=KS.map((_,c)=>{const q=Math.sin(i*12.9+c*78.2+v.p[0])*43758.5;return q-Math.floor(q)}),dp=sd.map((q,c)=>Math.min(.62,Math.max(0,(q*.6+(sd[c+1]??q)*.2+(sd[c-1]??q)*.2)-.40)*2.2)),ws=.88+.24*sd[3];
     let pf=0;for(const[f,k,q]of[[.27,0,.05],[.34,.10,.6],[.42,.52,1],[.50,.86,1],[.56,1,.7],[.72,1,.30]]){len+=seg*(f-pf)+(k?H*.3:0);pf=f;ln(lerp(v.p[j],x1,f),y0-H*k,lerp(v.p[j+2],z1,f),dx,dz,w*lerp(1,ws,Math.sin(f*3.14)),q,of,dp.map(d=>d*H*(1-k)*(k?1:.30)))}len+=seg*(1-pf);if(H>2)falls.push([lerp(v.p[j],x1,.58),y1,lerp(v.p[j+2],z1,.58),H,v.w*.36,dx,dz])}
    else if(i<n-1)len+=Math.hypot(v.p[j+3]-v.p[j],v.p[j+5]-v.p[j+2])}}
  for(const l of W.lakes){const c=add(l.x,l.y,l.z,.3,.2,0,-1);let f=[],m=[];for(let k=0;k<=48;k++){const a=k/48*6.28318;m.push(add(l.x+Math.cos(a)*l.r*.9,l.y,l.z+Math.sin(a)*l.rz*.9,.3,.2,.5,-1));f.push(add(l.x+Math.cos(a)*l.r*1.3,l.y,l.z+Math.sin(a)*l.rz*1.3,.3,.2,.8,-1))}for(let k=0;k<48;k++)I.push(c,m[k+1],m[k],m[k],m[k+1],f[k],m[k+1],f[k+1],f[k])}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('aD',new T.Float32BufferAttribute(D,4));G.setAttribute('aL',new T.Float32BufferAttribute(Q,2));G.setIndex(I);
  this.riv=new T.Mesh(G,mat({transparent:true,side:T.DoubleSide,uniforms:un,vertexShader:COMMON+`in vec4 aD;in vec2 aL;out vec3 vP;out vec4 vD;out vec2 vL;void main(){vP=position;vD=aD;vL=aL;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:FS(true)}));this.riv.renderOrder=4;this.riv.frustumCulled=false;scene.add(this.riv);this.tw=tw}
}
const lerp=(a,b,t)=>a+(b-a)*t;
