import{L,TS,MB,W1,DK,DK2,GOLD,WH,GR,RDK,F,flag,hang,lathe,prism,pipe,rope,steps,ivy,lamp,goods,barrel,crate,sack}from'./kit.js?v=0a229524';import{rng,lerp,clamp}from'./util.js?v=0a229524';
import{hallN,pagoda}from'./b_nan.js?v=0a229524';
// ХІНОМОРІ
const JT=[.66,.72,.8];
function ishi(b,w,d,h,k=2.6){const n=b.lod?2:4;for(let j=0;j<n;j++){const f=q=>k*Math.pow(1-q,2),a=j/n,c=(j+1)/n,e0=f(a),e1=f(c);const P=(e,y,s)=>[[-w/2-e,y,d/2+e],[w/2+e,y,d/2+e],[w/2+e,y,-d/2-e],[-w/2-e,y,-d/2-e]][s];const y0=j?a*h:-F,y1=c*h;for(let s=0;s<4;s++)b.poly([P(e0,y0,s),P(e0,y0,(s+1)%4),P(e1,y1,(s+1)%4),P(e1,y1,s)],L.RU,[.92,.92,.95])}b.poly([[-w/2,h,d/2],[w/2,h,d/2],[w/2,h,-d/2],[-w/2,h,-d/2]],L.PV)}
function tier(b,w,d,h,rh,o={}){b.box(0,0,0,w,h,d,L.PL,WH,{nt:1});b.faces(w,d,(q)=>{b.box(0,0,.04,q+.1,h*.36,.1,L.WD,[.5,.46,.44]);const n=Math.max(1,Math.round(q/3.6));for(let j=0;j<n;j++)b.q((j-(n-1)/2)*q/n,h*.45,.08,1.5,h*.34,L.SH,[.7,.7,.72])});b.asia(0,h-.1,0,w,d,rh,{ov:o.ov??2,lift:o.lift??.8,t:JT,ridge:o.ridge,top:o.top??.02,ut:WH});if(o.g&&!b.lod){for(const e of[0,Math.PI]){b.push(0,h+rh*.12,0,e);b.push(0,0,d/2-.4);b.gable(0,0,0,o.g,3,o.g*.42,.5,L.TU,JT,L.PL,WH);b.pop();b.pop()}}}
function tenshu(b){b.push(0,0,-4);ishi(b,34,30,13,4);let y=13;const D=[[31,27,7,3.4,9],[26,22,5.6,3,0],[20.5,17,5.2,2.8,7],[15.5,12.6,4.8,2.4,0]];D.forEach(([w,d,h,rh,g],k)=>{b.push(0,y,0);const nx=D[k+1]||[11.5,9.4];tier(b,w,d,h,rh,{ov:2.1,ridge:nx[0]*.96,top:nx[1]*.47,g});b.pop();y+=h+rh*.72});b.push(0,y,0);tier(b,11.5,9.4,5,5,{ov:2,lift:1.1,ridge:6.5});if(!b.lod){b.faces(11.5,9.4,q=>{b.box(0,.1,.9,q+2.4,.16,1.9,L.WD,DK);b.box(0,1.1,1.75,q+3.6,.12,.12,L.RD)});for(const e of[-1,1]){b.push(e*3.4,9.9,0,e>0?0:Math.PI);b.beam([0,0,0],[.3,1.4,0],.6,L.BM,GOLD);b.beam([.3,1.2,0],[-.5,2.3,0],.4,L.BM,GOLD);b.pop()}}b.pop();b.pop();
 const X=50,Z=44;const seg=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),r=Math.atan2(-(z1-z0),x1-x0);b.push((x0+x1)/2,0,(z0+z1)/2,r);b.box(0,-F,0,l,F+4.5,3.4,L.RU,[.92,.92,.95],{tp:.4});b.box(0,4.5,0,l,2.6,.9,L.PL,WH,{nt:1});b.gable;b.push(0,7.1,0,Math.PI/2);b.gable(0,0,0,.9,l,.8,.7,L.TU,JT);b.pop();b.pop()};seg(-X,-Z,X,-Z);seg(-X,-Z,-X,Z);seg(X,-Z,X,Z);seg(-X,Z,-8,Z);seg(8,Z,X,Z);
 for(const[x,z]of[[-X,-Z],[X,-Z],[-X,Z],[X,Z]]){b.push(x,0,z);ishi(b,10,10,6,1.6);b.push(0,6,0);tier(b,9.5,9.5,4.2,2,{ov:1.4,ridge:6,top:2.9});b.push(0,5.6,0);tier(b,6.4,6.4,3.6,3,{ov:1.4,ridge:2.6});b.pop();b.pop();b.pop()}
 b.push(0,0,Z);for(const e of[-1,1]){b.push(e*8.5,0,0);ishi(b,6,7,6,1);b.pop()}b.push(0,6,0);tier(b,22,7,4,3.4,{ov:1.5,ridge:16});b.pop();b.q(0,0,.4,8,5.6,L.DR);b.push(0,0,0,Math.PI);b.q(0,0,.4,8,5.6,L.DR);b.pop();b.pop();
 b.push(28,0,26);hj(b,16,10,1);b.pop();b.push(-28,0,24);hj(b,18,11,1);b.pop();for(const e of[-1,1])flag(b,e*12,0,Z+6,9,5,1.8,L.BJ,-1.57)}
function hj(b,w,d,s){b.box(0,-F,0,w,F+.5,d,L.RU,DK2);b.box(0,.5,0,w-.8,2.9,d-.8,L.WD,[.66,.58,.52],{nt:1});b.push(0,.5,0);b.faces(w-.8,d-.8,(q,k)=>{const n=Math.max(1,Math.round(q/2.1));if(k%2==0)for(let j=0;j<n;j++)b.q((j-(n-1)/2)*q/n,.1,.05,q/n*.92,2.3,L.SH);else{b.box(0,1.3,.02,q,1.5,.06,L.PL,WH)}if(!b.lod&&k==0)b.box(0,-.1,.8,q,.16,1.6,L.WD,DK2)});b.pop();let y=3.4;if(s>1){b.asia(0,y-.1,0,w-.4,d-.4,.9,{ov:.9,lift:.12,ridge:w*.8,top:d*.4,t:JT});b.box(0,y+.4,0,w*.92,2.5,d*.86,L.PL,[1.05,1.02,.95],{nt:1});b.push(0,y+.4,0);b.faces(w*.92,d*.86,(q,k)=>{const n=Math.max(1,Math.round(q/2.1));if(k%2==0)for(let j=0;j<n;j++)b.q((j-(n-1)/2)*q/n,.5,.05,q/n*.85,1.5,L.SH);if(!b.lod)b.box(0,0,.03,q,.3,.12,L.BM)});b.pop();y+=2.9}b.asia(0,y,0,w,d,Math.min(3.4,d*.36),{ov:1,lift:.25,t:JT})}
function torii(b,s,t=[1.5,.72,.5]){const w=5.2*s,h=6*s;for(const e of[-1,1]){b.cyl(e*w/2,-6,0,.36*s,.28*s,h+6,b.lod?5:10,L.RD,t,{nt:1});b.cyl(e*w/2,-.2,0,.5*s,.5*s,.6*s,8,L.BM,[.4,.4,.4]);if(s>2){for(const q of[-1,1]){b.cyl(e*w/2,-6,q*2*s*.7,.2*s,.17*s,h*.52+6,7,L.RD,t);}b.box(e*w/2,h*.38,0,.22*s,.3*s,3.4*s,L.RD,t)}}b.box(0,h*.74,0,w+1.8*s,.42*s,.3*s,L.RD,t);b.box(0,h*.80,0,.5*s,h*.18,.25*s,L.RD,t);const n=6;for(let k=0;k<n;k++){const f=u=>[lerp(-w/2-1.5*s,w/2+1.5*s,u),h+.55*s*Math.pow(Math.abs(u*2-1),2.4),0];const a=f(k/n),c=f((k+1)/n);b.beam(a,c,.55*s,L.RD,t);b.beam([a[0],a[1]+.36*s,0],[c[0],c[1]+.36*s,0],.5*s,L.BM,[.4,.4,.44])}}
export const T_HIN={
 j1:b=>hj(b,8.4,7.2,1),
 j2:b=>hj(b,7,9.2,2),
 j3:b=>{b.box(0,-F,0,11,F+.5,7.6,L.RU);b.box(0,.5,0,10,2.5,6.6,L.WD,[.6,.52,.46],{nt:1});b.push(0,.5,0);b.faces(10,6.6,(q,k)=>{if(k%2==0)for(let j=0;j<4;j++)b.q((j-1.5)*2.3,.1,.05,2.1,2,L.SH)});b.pop();b.push(0,0,0,Math.PI/2);b.gable(0,2.9,0,7.4,11,6.4,.7,L.TH,[.86,.8,.72],L.WD,DK2);b.pop()},
 castle_j:tenshu,
 pagj:b=>pagoda(b,5,6.6,3.9,{t:JT,jp:1}),
 shrine:b=>{b.box(0,-F,0,12,F+1.2,10,L.RU);b.push(0,1.2,0);hallN(b,10.5,8,3.2,5,{base:.2,ov:1.8,lift:.7,rt:[.62,.72,.66]});b.pop();b.beam([-2,8.8,0],[-3.4,10.6,0],.3,L.RD);b.beam([2,8.8,0],[3.4,10.6,0],.3,L.RD);for(let j=0;j<4;j++)b.box(0,-.3,6+j*.5,4,1.3-j*.3,.6,L.PV)},
 ware_j:b=>{b.box(0,-F,0,8,F+4.4,15,L.PL,WH,{nt:1});b.box(0,.1,0,8.1,1.6,15.1,L.WD,[.4,.38,.38],{nt:1});b.push(0,0,0,Math.PI/2);b.asia(0,4.4,0,15,8,3.4,{ov:.9,lift:.2,t:JT});b.pop();b.q(0,0,7.6,2.6,3,L.DR)},
 torii:b=>torii(b,1),
 torii_b:b=>torii(b,3.2),
 lant:b=>{b.box(0,-1,0,.7,1.3,.7,L.RU);b.cyl(0,.3,0,.2,.2,1.1,6,L.RU);b.box(0,1.4,0,.7,.55,.7,L.LM,[.9,.85,.7]);b.cyl(0,1.95,0,.75,.05,.55,4,L.RU,DK2,{nt:1})}
};
// світіння вночі (пляма світла на землі): тип → сила 0..2.5
export const LUM_HIN={j1:.42,j2:.42,j3:.42,castle_j:2.2,pagj:.6,shrine:.5,ware_j:.3,lant:.55};
// дим із комина: тип → [x,y,z у координатах моделі, частка будинків із димом, розмір=1]
export const SMOKE_HIN={j1:[2,6.6,-1.8,.2],j2:[2,9.2,-1.8,.2]};
// живий вогонь (смолоскипи, багаття, горни): тип → [[x,y,z,розмір],…]
export const FIRE_HIN={};
