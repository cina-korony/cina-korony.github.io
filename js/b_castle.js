import{L,TS,MB,W1,DK,DK2,GOLD,WH,GR,RDK,F,flag,hang,lathe,prism,pipe,rope,steps,ivy,lamp,goods,barrel,crate,sack}from'./kit.js?v=0a229524';import{rng,lerp,clamp}from'./util.js?v=0a229524';
import{tower,gothBlock,church}from'./b_est.js?v=0a229524';
// СТОЛИЦЯ: замок Кідреїв і Нижнє місто
function castle(b){const R=rng(8);// локально +x — до міста (брама)
 const V=[];for(let k=0;k<12;k++){const a=(k+.5)/12*6.28318;V.push([Math.cos(a)*(99+(k%3)*3),Math.sin(a)*(99+((k+1)%3)*3)])}
 for(let k=0;k<12;k++){const a=V[k],c=V[(k+1)%12],r=Math.atan2(-(c[1]-a[1]),c[0]-a[0]),d=Math.hypot(c[0]-a[0],c[1]-a[1]);b.push((a[0]+c[0])/2,0,(a[1]+c[1])/2,r);if(k==11){for(const e of[-1,1]){b.box(e*(d/4+4),-14,0,d/2-8,26,3.4,L.ST)}}else{b.box(0,-14,0,d,26,3.4,L.ST,W1,{top:L.PV});b.box(0,9.5,1.2,d,.5,2.4,L.WD,DK)}b.cren([-d/2,-1.5],[d/2,-1.5],12,1.3,1.5,.7);b.cren([-d/2,1.5],[d/2,1.5],12,1.3,1.5,.7);if(!b.lod)for(let j=0;j<4;j++)b.box(-d/2+(j+.5)*d/4,-14,-2.2,1.6,22,1.6,L.ST,W1,{tp:.3});b.pop();
  if(k!=0&&k!=11){b.push(a[0],-6,a[1]);tower(b,k%3==0?7.4:5.8,k%3==0?33:27,{cone:k%2?13:k%3==0?17:0,s:16});b.pop()}}
 // брама та міст
 b.push(101,0,0);for(const e of[-1,1]){b.push(0,-8,e*11);tower(b,7,38,{cone:18,s:18});b.pop()}b.box(-1,0,0,12,20,13,L.ST);b.cren([5,-6],[5,6],20,1.2,1.4,.7);b.cren([-7,-6],[-7,6],20,1.2,1.4,.7);b.push(5.05,0,0,Math.PI/2);b.arch(0,-.4,.05,6.2,8.6,L.BM,[.22,.2,.2]);if(!b.lod){for(let j=-3;j<=3;j++)b.box(j*.85,4,.12,.12,4.2,.12,L.BM,[.4,.4,.42]);for(let j=0;j<4;j++)b.box(0,4.3+j,.14,5.6,.12,.12,L.BM,[.4,.4,.42])}hang(b,0,18.6,.1,5.2,7.2,L.BK);hang(b,-10.5,24,7,3.4,9,L.BK);hang(b,10.5,24,7,3.4,9,L.BK);b.pop();b.push(-7.05,0,0,-Math.PI/2);b.arch(0,0,.05,6,8,L.BM,[.22,.2,.2]);b.pop();
 b.box(13,-.9,0,16,.5,6.4,L.WD,DK2);for(const e of[-1,1]){b.beam([5,13,e*3],[20,-.3,e*3],.22,L.BM,[.5,.5,.55]);b.box(13,-.4,e*3.1,16,1,.2,L.BM)}
 const arn=4,al=13.5;b.push(21,0,0);for(let k=0;k<arn;k++){const x0=k*al,x1=x0+al,n=b.lod?4:8;b.box(x0,-46,0,4,46,7.6,L.ST,W1,{tp:0});for(const e of[1,-1])for(let j=0;j<n;j++){const u0=j/n,u1=(j+1)/n,X0=lerp(x0+2,x1-2,u0),X1=lerp(x0+2,x1-2,u1),y0=-7.5+5.6*Math.sin(u0*3.1416),y1=-7.5+5.6*Math.sin(u1*3.1416),z=e*3.7;const P=[[X0,y0,z],[X1,y1,z],[X1,-.3,z],[X0,-.3,z]];b.poly(e>0?P:P.reverse(),L.ST);if(e>0)b.poly([[X0,y0,-3.7],[X1,y1,-3.7],[X1,y1,3.7],[X0,y0,3.7]],L.ST,DK)}}b.box(al*arn/2+3,-.9,0,al*arn+12,.7,7.6,L.PV);for(const e of[-1,1]){b.box(al*arn/2+3,-.3,e*3.9,al*arn+12,1.2,.5,L.ST);if(!b.lod)for(let k=0;k<=arn;k++){b.box(k*al,-.3,e*3.9,1,2.6,1,L.ST);b.box(k*al,2.3,e*3.9,.5,.7,.5,L.LM)}}b.box(al*arn,-46,0,5,46,7.6,L.ST);b.pop();b.pop();
 // донжон
 b.push(-34,0,-8);gothBlock(b,36,40,30,19,{win:6});for(const[x,z,h]of[[18,15,54],[18,-15,50],[-18,15,50],[-18,-15,58]]){b.push(x,0,z);tower(b,4.6,h,{cone:17,s:12});b.pop()}b.box(0,46,0,9,16,9,L.ST);b.push(0,54,0);b.faces(9,9,()=>b.q(0,.5,.05,3.4,6,L.GO));b.pop();b.cren([-4.5,4.2],[4.5,4.2],62);b.cren([-4.5,-4.2],[4.5,-4.2],62);b.cyl(0,62,0,5,.05,22,8,L.SL,W1,{nt:1});flag(b,0,83,0,8,3.2,5,L.BK,.4);hang(b,18.2,34,0,8,14,L.BK,Math.PI/2);b.push(18.1,0,0,Math.PI/2);b.arch(0,0,.1,4.4,6.6);for(let j=0;j<5;j++)b.box(0,-.2-.01*j,1+j*.9,9-j*.4,1.3-j*.26,.95,L.PV);b.pop();b.pop();
 // парадний зал
 b.push(16,0,-40);gothBlock(b,50,17,19,14,{win:5.4});for(const e of[-1,1]){b.push(e*25,0,9.5);tower(b,3,24,{cone:11,s:10,win:1});b.pop()}b.push(0,0,9.6);b.arch(0,0,.1,3.6,5.4);b.pop();b.box(-29,0,6,8,14,8,L.ST);b.pop();
 // собор: неф уздовж x, фасад до брами
 b.push(2,0,48,Math.PI/2);{const w=15,d=60,h=25;b.box(0,-F,0,w,F+h,d,L.ST,W1,{nt:1});b.gable(0,h,0,w,d,13,.6,L.SL,W1,L.ST);for(const e of[-1,1]){b.box(e*(w/2+4),-F,-2,8,F+11,d-6,L.ST,W1,{nt:1});b.poly(e>0?[[w/2+8.5,10.6,d/2-5],[w/2+8.5,10.6,-d/2+1],[w/2,15.5,-d/2+1],[w/2,15.5,d/2-5]]:[[-w/2-8.5,10.6,-d/2+1],[-w/2-8.5,10.6,d/2-5],[-w/2,15.5,d/2-5],[-w/2,15.5,-d/2+1]],L.SL);for(let j=0;j<8;j++){const z=-d/2+5+j*6.6;b.push(e*(w/2+8),0,z,e*Math.PI/2);b.q(0,2.6,.06,3,6.6,L.GO);b.pop();b.push(e*w/2,0,z,e*Math.PI/2);b.q(0,16.4,.06,3,7.4,L.GO);b.pop();if(!b.lod){b.box(e*(w/2+9.2),-F,z+3.3,2.6,F+17,1.1,L.ST,W1,{tp:.2});b.cyl(e*(w/2+9.2),17,z+3.3,.8,.02,4,4,L.ST,W1,{nt:1});b.beam([e*(w/2+8.6),14.5,z+3.3],[e*w/2,22.5,z+3.3],1,L.ST)}}}
  for(const e of[-1,1]){b.push(e*9.5,0,d/2);b.box(0,-F,0,9.4,F+46,9.4,L.ST);b.faces(9.4,9.4,(q,k)=>{b.q(0,16,.05,3.6,8,L.GO);b.arch(0,33,.06,3.4,10,L.BM,[.2,.2,.22]);if(!b.lod){for(const g of[-1,1])b.box(g*4.4,-F,.3,1.2,F+44,1.2,L.ST,W1,{tp:.2});b.box(0,30.6,.2,10,.7,.6,L.ST,WH);b.box(0,14,.2,10,.7,.6,L.ST,WH)}});b.box(0,46,0,10.4,.9,10.4,L.ST);for(const g of[-1,1])for(const q of[-1,1])b.cyl(g*4.6,46.9,q*4.6,1,.02,7,4,L.ST,W1,{nt:1});b.cyl(0,46.9,0,5.2,.05,30,8,L.SL,W1,{nt:1});b.box(0,76,0,.2,3.4,.2,L.BM);b.box(0,77.8,0,1.6,.2,.2,L.BM);b.pop()}
  b.push(0,0,d/2+4.6);b.box(0,-F,-3,10,F+27,5,L.ST);b.push(0,0,-.45);b.arch(0,0,.05,5.4,8.6,L.DR);b.cyl;{const n=b.lod?8:20,P=[],U=[];for(let k=0;k<n;k++){const a=k/n*6.28318;P.push([Math.cos(a)*4.1,18+Math.sin(a)*4.1,.08]);U.push([.5+Math.cos(a)*.24,.42+Math.sin(a)*.3])}b.poly(P,L.GO,W1,U,[0,0,1])}if(!b.lod){for(const e of[1,1.35])for(let k=0;k<20;k++){const a=k/20*6.283,c=(k+1)/20*6.283;b.beam([Math.cos(a)*4.1*e*.86+0,18+Math.sin(a)*4.1*e*.86,.14],[Math.cos(c)*4.1*e*.86,18+Math.sin(c)*4.1*e*.86,.14],.34,L.ST,WH)}for(let k=0;k<12;k++){const a=k/12*6.283;b.beam([Math.cos(a)*.6,18+Math.sin(a)*.6,.14],[Math.cos(a)*4,18+Math.sin(a)*4,.14],.2,L.ST,WH)}}b.pop();b.gable(0,27,-3,10,5,6,.2,L.ST,W1,L.ST);for(let j=0;j<4;j++)b.box(0,-.2,1+j*.9,14-j*.2,.95-j*.2,.95,L.PV);b.pop();
  b.cyl(0,-F,-d/2,7.4,7.4,F+20,10,L.ST);b.cone(0,20,-d/2,8,9,10,L.SL);for(let k=0;k<5;k++){const a=-1.5708+(k-2)*.6;b.push(Math.cos(a)*7.4,0,-d/2+Math.sin(a)*7.4,Math.PI/2-a);b.q(0,6,.02,3,8,L.GO);b.pop()}b.cyl(0,34,-6,1.6,1.4,7,8,L.ST);b.cyl(0,41,-6,1.9,.04,17,8,L.SL,W1,{nt:1})}b.pop();
 // східне крило і Східна башта
 b.push(-72,0,8,Math.PI/2);gothBlock(b,44,18,13,11,{win:5});b.pop();b.push(-88,-6,-20);tower(b,8.6,78,{cone:26,s:20,win:7,ov:1.24});b.pop();flag(b,-88,97,-20,11,4.6,8,L.BK,2.2);b.push(-88,0,-20);hang(b,8.9,60,0,6,16,L.BK,Math.PI/2);b.pop();
 // стара Північна башта: квадратна, надбита
 b.push(-34,-4,86,.2);b.box(0,-10,0,14,46,14,L.RU,[.82,.84,.78],{tp:.7});b.cren([-6,6],[3,6],36,1.4,1.6,.9,L.RU);b.cren([-6,-6],[-6,5],36,1.4,1.2,.9,L.RU);b.box(4.6,36,-4,3,3.4,4.6,L.RU,DK2);b.faces(14,14,(q,k)=>{b.arch(0,18,-.35,1.1,3,L.WI);b.arch(2.6,28,-.5,1,2.4,L.WI)});b.push(0,0,7);b.arch(0,-.2+4,.05,2.2,3.4,L.DR);b.pop();b.pop();
 // сискна башта
 b.push(56,-6,-74);tower(b,7.6,32,{cone:0,l:L.RU,t:[.7,.7,.74],s:16});b.pop();
 // південна аркада
 b.push(-22,0,-72);{const n=9,s=5.4;b.box(0,-2,-4.4,n*s,11.5,.9,L.ST);for(let k=0;k<=n;k++){b.cyl(-n*s/2+k*s,0,1.6,.42,.38,4.4,8,L.PV,WH,{nt:1})}for(let k=0;k<n;k++){const m=b.lod?3:6;for(let j=0;j<m;j++){const u=j/m,v=(j+1)/m,x0=-n*s/2+k*s+.3,x1=x0+s-.6,X0=lerp(x0,x1,u),X1=lerp(x0,x1,v),y0=4.4+2.1*Math.sin(u*3.1416),y1=4.4+2.1*Math.sin(v*3.1416);b.poly([[X0,y0,2],[X1,y1,2],[X1,7.6,2],[X0,7.6,2]],L.PL,[1,.95,.86])}}b.poly([[-n*s/2-.4,7.3,2.7],[n*s/2+.4,7.3,2.7],[n*s/2+.4,10,-4.8],[-n*s/2-.4,10,-4.8]],L.CL)}b.pop();
 // господарські будівлі
 for(const[x,z,r,w]of[[62,34,2.7,18],[70,-40,.6,16],[34,-78,.2,20],[-62,58,1.1,16],[58,62,2.4,14]]){b.push(x,0,z,r);b.box(0,-2,0,w,6.6,8,L.RU,W1,{nt:1});b.push(0,0,0,1.5708);b.gable(0,4.6,0,8,w,4.6,.5,L.SL,W1,L.WD);b.pop();b.push(0,0,4);b.q(-w*.2,0,.06,2.2,3,L.DR);b.win(w*.2,1.3,0,1.3,1.3);b.pop();b.box(w*.3,6,0,1.2,5,1.2,L.RU,DK2);b.pop()}
 b.push(46,0,0);b.cyl(0,-1,0,2.4,2.4,2,12,L.ST,W1);b.cyl(0,1.05,0,2,2,.05,12,L.BM,[.2,.25,.3]);b.cyl(0,0,0,.4,.3,4,8,L.ST);b.pop()}
export const T_CASTLE={
 castle,
 hall_e:b=>{gothBlock(b,18,11,13,8,{win:4.6});b.box(0,-F,6,6.4,F+27,6.4,L.ST);b.push(0,20,6);b.faces(6.4,6.4,()=>{b.cyl;b.arch(0,1,.06,2.4,4.6,L.BM,[.22,.22,.24])});b.pop();b.box(0,27,6,7.2,.7,7.2,L.ST);b.cyl(0,27.7,6,4.8,.05,12,4,L.SL,W1,{nt:1});b.push(0,0,9.3);b.arch(0,0,.05,2.8,4.4);b.q(0,12,.06,3,3,L.LM,[.8,.85,.8]);b.pop();hang(b,-6,10,6.7,2,5,L.BK);hang(b,6,10,6.7,2,5,L.BK)},
 church,
 wall_e:b=>{b.box(0,-F,0,10,F+8,2.4,L.ST,W1,{top:L.PV});b.cren([-5,1],[5,1],8,1.1,1.3,.45);b.cren([-5,-1],[5,-1],8,1.1,1.3,.45)},
 tow_e:b=>tower(b,4.4,13.5,{cone:8.5,s:12}),
 gate_e:b=>{for(const e of[-1,1]){b.push(e*6.4,0,0);tower(b,3.8,16,{cone:9,s:12});b.pop()}b.box(0,6.4,0,9.4,6,5,L.ST);b.box(-3.9,-F,0,1.8,F+6.4,5,L.ST);b.box(3.9,-F,0,1.8,F+6.4,5,L.ST);b.cren([-4,2.2],[4,2.2],12.4,1.1,1.3,.5);b.cren([-4,-2.2],[4,-2.2],12.4,1.1,1.3,.5);for(const r of[0,Math.PI]){b.push(0,0,0,r);hang(b,0,11.6,2.5,2.8,4.4,L.BK);if(!b.lod)for(let j=-2;j<=2;j++)b.box(j*1.1,4.6,2.1,.14,1.8,.14,L.BM,[.4,.4,.44]);b.pop()}},
 stall:b=>{for(const x of[-1.5,1.5])for(const z of[-1,1])b.box(x,-1,z,.12,3.2,.12,L.BM);b.box(0,-.2,.5,3,1.1,.9,L.WD);b.gable(0,2.2,0,3.2,2.4,.7,.2,L.CT,[1.3,.55,.42]);if(!b.lod)for(let k=0;k<5;k++)b.box(-1.2+k*.6,.9,.5,.42,.24,.5,L.WI,[[1.6,.6,.4],[.7,1.3,.5],[1.6,1.3,.5],[1.1,.8,.6],[1.4,.9,.4]][k])},
 well:b=>{b.cyl(0,-2,0,1.1,1.1,3,10,L.RU,W1,{top:L.BM});for(const e of[-1,1])b.box(e*1,0,0,.18,3,.18,L.BM);b.beam([-1,2.4,0],[1,2.4,0],.2);b.push(0,0,0,Math.PI/2);b.gable(0,2.8,0,1.8,2.4,.9,.2,L.WD,DK2);b.pop()}
};
// світіння вночі (пляма світла на землі): тип → сила 0..2.5
export const LUM_CASTLE={castle:0,hall_e:.9,church:1,wall_e:0,tow_e:.3,gate_e:.9,stall:.25,well:0};
// дим із комина: тип → [x,y,z у координатах моделі, частка будинків із димом, розмір=1]
export const SMOKE_CASTLE={};
// живий вогонь (смолоскипи, багаття, горни): тип → [[x,y,z,розмір],…]
export const FIRE_CASTLE={};
// частини замку: [тип, x, y, z, поворот, масштаб=1] у координатах замку (+x — брама, до міста; y=0 — двір)
export const CASTLE=[['castle',0,0,0,0]];
