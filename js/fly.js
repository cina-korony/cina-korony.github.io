import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U}from'./shader.js?v=2d2ab963';import{raven}from'./raven.js?v=2d2ab963';import{clamp,lerp,ss}from'./util.js?v=2d2ab963';import{PLACES}from'./places.js?v=2d2ab963';
const SP=[16,52,165],TAU=Math.PI*2;
const fwdOf=(y,p,o)=>o.set(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p));
const dA=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export class Fly{
 constructor(G){this.G=G;this.pos=new T.Vector3(-1990,158,-1020);this.vel=new T.Vector3();this.yaw=-.97;this.pitch=-.09;this.ty=this.yaw;this.tp=this.pitch;this.mode='raven';this.sp=1;this.mx=this.my=this.up=0;this.boost=0;this.keys=new Set();this.head=this.yaw;this.bank=0;this.climb=0;this.ph=0;this.fl=1;this.f=new T.Vector3();this.t1=new T.Vector3();this.t2=new T.Vector3();this.q=new T.Vector3();this.dist=4;this.fade=1;this.fadeT=1;this.speed=0;
  this.rv=raven();const b=this.bird=this.rv.mesh;b.scale.setScalar(1.25);G.sc.add(b);G.shadow.sc.add(this.rv.shade)}
 free(x,y,z,yaw,p){this.mode='free';this.stop();this.pos.set(x,y,z);this.yaw=this.ty=yaw;this.pitch=this.tp=p;this.vel.set(0,0,0);this.cut=true;this.apply(0)}
 look(dx,dy){this.ty-=dx;this.tp=clamp(this.tp-dy,-1.45,1.35)}
 /* найнижче, куди можна спуститися: земля, море, річки, озера */gnd(x,z){let h=Math.max(0,this.G.ter.h(x,z),this.G.water?.level(x,z)??0);for(const l of this.G.W.lakes)if(h<l.y&&((x-l.x)/l.r/1.15)**2+((z-l.z)/l.rz/1.15)**2<1)h=l.y;return h}
 // показати місце: точка огляду з чистою лінією зору
 view(p,o={}){const G=this.G;let{x,z}=p,y=p.y??this.gnd(x,z);const d=o.d??320,a=(o.a??35)/57.3,h=o.h??d*.36,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;const tg=new T.Vector3(x,y+(o.t??12),z),P=new T.Vector3(X,Math.max(y+h,this.gnd(X,Z)+Math.min(14,h*.8)),Z);for(let k=0;k<30;k++){let ok=true;for(let i=1;i<20;i++){const u=i/20,q=this.t1.lerpVectors(P,tg,u);if(u<.9&&q.y<this.gnd(q.x,q.z)+Math.min(5,h*.35*(1-u)+.4)){ok=false;break}}if(ok)break;P.y+=Math.min(12,h*.5+.5)}
  const dx=tg.x-P.x,dy=tg.y-P.y,dz=tg.z-P.z;return{P,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))}}
 go(p,o){const v=this.view(p,o);this.stop();this.tod0=null;this.jump=()=>{this.pos.copy(v.P);this.yaw=this.ty=this.head=v.yaw;this.pitch=this.tp=v.pitch;this.vel.set(0,0,0);this.snap=this.cut=true;o.at?.()};this.fadeT=0}
 stop(){if(this.tour){const c=this.tour.cut;if(c&&c.k>=0)this.tod0=c.tod;/* час до вставного кадру: повернемо, коли обліт увімкнуть знову */this.tour=null;this.ty=this.yaw;this.tp=this.pitch;this.ontour?.(false)}}
 startTour(prev){if(this.tod0!=null){this.hour?.(this.tod0,true);this.tod0=null}const G=this.G,C=PLACES.filter(p=>p.tour).sort((a,b)=>a.tour-b.tour).map(p=>{const s=G.site(p.id);return{id:p.id,x:s.x,y:s.y,z:s.z,R:Math.max(38,p.v.r??p.v.d*.85),H:p.v.r?p.v.h*.8:p.v.h??p.v.d*.34,t:p.v.t??14,...p.tv}});for(const c of C){c.w=clamp(c.R*.30,12.5,34);c.cuts=[]}
  // малі місця не обкружляємо, а показуємо вставними кадрами одразу після найближчого великого в тій самій землі
  for(const p of PLACES){if(p.tour)continue;const s=G.site(p.id);if(!s)continue;const g=G.ter.region(s.x,s.z);let b=null,bd=1e9;for(const c of C){const d=Math.hypot(c.x-s.x,c.z-s.z)+(G.ter.region(c.x,c.z)==g?0:1e5);if(d<bd){bd=d;b=c}}b.cuts.push(p)}
  const pts=[],mk=[],R=G.W.tour||{},nr=(q,c)=>{for(let i=0;i<q.length;i+=2)if(Math.hypot(q[i]-c.x,q[i+1]-c.z)>c.R*1.15)return[q[i],q[i+1]];return null},rev=q=>{const r=[];for(let i=q.length-2;i>=0;i-=2)r.push(q[i],q[i+1]);return r},add=(x,y,z,m)=>{pts.push(new T.Vector3(x,y,z));mk.push(m)};
  // починаємо з найближчого місця, далі за маршрутом world.json (tools/tour.py)
  let k0=0,bd=1e9;C.forEach((c,i)=>{const d=Math.hypot(c.x-this.pos.x,c.z-this.pos.z);if(d<bd){bd=d;k0=i}});if(prev){k0=(C.findIndex(c=>c.id==prev)+1)%C.length;bd=Math.hypot(C[k0].x-this.pos.x,C[k0].z-this.pos.z)}const S=C.slice(k0).concat(C.slice(0,k0));add(this.pos.x,this.pos.y,this.pos.z,-1);let from=[this.pos.x,this.pos.z];
  S.forEach((c,i)=>{const n=S[(i+1)%S.length],go=R[c.id+'>'+n.id]||[c.x,c.z,n.x,n.z],to=nr(go,c)||[n.x,n.z];const a0=Math.atan2(from[0]-c.x,from[1]-c.z),ao=Math.atan2(to[0]-c.x,to[1]-c.z);let sw=dA(a0,ao);if(Math.abs(sw)<1.2)sw=(sw<0?-1:1)*(TAU-Math.abs(sw))*.62;
   const back=!i&&prev&&R[prev+'>'+c.id];const pc=back&&C.find(q=>q.id==prev);if(back)for(let j=0;j<back.length;j+=2){const x=back[j],z=back[j+1];if(Math.hypot(x-from[0],z-from[1])>200&&Math.hypot(x-pc.x,z-pc.z)>pc.R*1.35&&Math.hypot(x-c.x,z-c.z)>c.R*1.35)add(x,60,z,-1)}else if(!i){const L=bd-c.R,m=Math.floor(L/330);for(let j=1;j<=m;j++){const u=j/(m+1);add(lerp(from[0],c.x+Math.sin(a0)*c.R,u),60,lerp(from[1],c.z+Math.cos(a0)*c.R,u),-1)}}
   const q=Math.max(3,Math.round(Math.abs(sw)/.5));for(let j=0;j<=q;j++){const a=a0+sw*j/q;add(c.x+Math.sin(a)*c.R,c.y+c.H,c.z+Math.cos(a)*c.R,i)}
   if(i<S.length-1){for(let j=0;j<go.length;j+=2){const x=go[j],z=go[j+1];if(Math.hypot(x-c.x,z-c.z)>c.R*1.35&&Math.hypot(x-n.x,z-n.z)>n.R*1.35)add(x,60,z,-1)}from=nr(rev(go),n)||[c.x,c.z]}});
  const cu=new T.CatmullRomCurve3(pts,false,'centripetal');cu.arcLengthDivisions=pts.length*12;const L=cu.getLength(),n=Math.ceil(L/25);
  // профіль висоти: запас над землею, пологі підйоми і спуски
  let Y=new Float32Array(n+1);const F=new Float32Array(n+1),q=this.t1;for(let i=0;i<=n;i++){const k=cu.getUtoTmapping(i/n);cu.getPoint(k,q);const o=mk[Math.min(mk.length-1,Math.round(k*(mk.length-1)))]>=0;let g=this.gnd(q.x,q.z);for(let a=0;a<8;a++)g=Math.max(g,this.gnd(q.x+Math.cos(a*.785)*42,q.z+Math.sin(a*.785)*42));F[i]=g+(o?18:26);Y[i]=Math.max(q.y,g+(o?22:58))}
  const cap=(k,u=k)=>{for(let i=1;i<=n;i++)Y[i]=Math.max(Y[i],Y[i-1]-k);for(let i=n-1;i>=0;i--)Y[i]=Math.max(Y[i],Y[i+1]-u)},blur=w=>{const Z=new Float32Array(n+1);for(let i=0;i<=n;i++){let s=0,c=0;for(let j=Math.max(0,i-w);j<=Math.min(n,i+w);j++){s+=Y[j];c++}Z[i]=s/c}Y=Z};
  /* пологий спуск: доки погляд відвертається від місця, камера не пірнає під кручу */cap(5,10);blur(4);blur(4);for(let i=0;i<=n;i++)Y[i]=Math.max(Y[i],F[i]);cap(11);blur(2);
  this.tour={cu,L,Y,n:pts.length,u:0,S,mk,v:0,in:0,ix:-1,pi:-1,fin:0,cut:null};this.ontour?.(true)}
 tourPos(t,p){const cu=t.cu;cu.getPoint(cu.getUtoTmapping(clamp(t.u/t.L,0,1)),p);const w=clamp(t.u/t.L,0,1)*(t.Y.length-1),j=Math.min(w|0,t.Y.length-2);p.y=lerp(t.Y[j],t.Y[j+1],w-j);return p}
 // вставний кадр: затемнення, повільний проїзд повз місце найкращим ракурсом і в його годину доби
 cutStart(t,L){t.cut={L,k:-1,T:0,tod:this.G.TOD.t};this.jump=()=>this.cutNext(t);this.fadeT=0}
 cutNext(t){if(this.tour!==t)return;const c=t.cut,p=c.L[++c.k];this.snap=this.cut=true;
  if(!p){t.cut=null;this.oncut?.(null);this.hour?.(c.tod);this.tourPos(t,this.pos);const q=t.cu.getPoint(t.cu.getUtoTmapping(clamp((t.u+80)/t.L,0,1)),this.t2);if(!t.fin)this.yaw=Math.atan2(this.pos.x-q.x,this.pos.z-q.z);this.pitch=-.16;return}
  const v=this.shot(p),f=fwdOf(v.yaw,v.pitch,new T.Vector3()),D=Math.hypot(p.v.d,p.v.h||0),e=(c.k&1?-1:1)*Math.min(D*.10,14),rx=Math.cos(v.yaw)*e,rz=-Math.sin(v.yaw)*e;
  c.tg=v.P.clone().addScaledVector(f,D);c.a=v.P.clone().addScaledVector(f,-D*.03);c.b=v.P.clone().addScaledVector(f,D*.08);c.a.x+=rx;c.a.z+=rz;c.b.x-=rx;c.b.z-=rz;for(const q of[c.a,c.b])q.y=Math.max(q.y,this.gnd(q.x,q.z)+1.4);
  c.T=0;c.D=clamp(5.6+D*.02,6,9);this.hour?.(p.v.tm);this.oncut?.(p);this.cutPose(c)}
 shot(p){const s=this.G.site(p.id);return this.view({x:s.x+(p.v.dx||0),z:s.z+(p.v.dz||0),y:s.y},p.v)}
 cutPose(c){this.pos.lerpVectors(c.a,c.b,Math.min(1,c.T/c.D));const d=this.q.copy(c.tg).sub(this.pos);this.yaw=Math.atan2(-d.x,-d.z);this.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));this.speed=0;this.bank=0}
 tourStep(dt){const t=this.tour,cu=t.cu;if(t.cut&&t.cut.k>=0){const c=t.cut;c.T+=dt;this.cutPose(c);if(c.T>c.D-.32&&!this.jump){this.jump=()=>this.cutNext(t);this.fadeT=0}return}
  const k=cu.getUtoTmapping(clamp(t.u/t.L,0,1));const i=t.mk[Math.min(t.n-1,Math.round(k*(t.n-1)))],c=i>=0?t.S[i]:null;if(c)t.ix=i;const nx=c||t.S[t.ix+1],dn=nx?Math.max(0,Math.hypot(nx.x-this.pos.x,nx.z-this.pos.z)-nx.R):1e4;/* гальмуємо завчасно, щоб малі місця обходити неквапом */const tv=c?c.w:Math.min(92,(nx?.w??34)+dn*.32);t.v=lerp(t.v,tv,1-Math.exp(-dt*(tv<t.v?1.5:.5)));t.u=Math.min(t.L,t.u+t.v*dt);
  if(!t.cut&&t.pi>=0&&i!==t.pi&&t.S[t.pi].cuts.length)this.cutStart(t,t.S[t.pi].cuts);t.pi=i;
  if(t.u>=t.L-2&&!t.cut){const z=t.S[t.S.length-1];if(!t.fin&&z.cuts.length){t.fin=1;this.cutStart(t,z.cuts)}else{const id=z.id;this.stop();this.startTour(id);return}}
  const p=this.tourPos(t,this.t1);t.in=Math.min(1,t.in+dt/2);this.pos.lerp(p,t.in>=1?1-Math.exp(-dt*3):1-Math.exp(-dt*1.6));
  let T2;if(c)T2=this.t2.set(c.x,c.y+c.t,c.z);else{T2=cu.getPoint(cu.getUtoTmapping(Math.min(1,(t.u+260)/t.L)),this.t2);T2.y-=34;if(nx){const D=nx.R*1.6+120,d=Math.hypot(nx.x-this.pos.x,nx.z-this.pos.z);if(d<D)T2.lerp(this.q.set(nx.x,nx.y+nx.t,nx.z),ss(D,nx.R*1.1,d))}}
  const d=this.q.copy(T2).sub(this.pos),y=Math.atan2(-d.x,-d.z),pi=clamp(Math.atan2(d.y,Math.hypot(d.x,d.z)),-1.1,.5),e=1-Math.exp(-dt*1.1),my=dt*.62*ss(4,40,Math.hypot(d.x,d.z));
  /* великий поворот робимо в той бік, де погляд не впирається в кручу */let a=dA(this.yaw,y);if(Math.abs(a)<1.7)t.sd=0;else if(!t.sd){const w=s=>{const A=a*s>0?a:a+s*TAU;let w=Math.abs(A);for(let j=1;j<6;j++){const q=this.yaw+A*j/6;let k=40;while(k<440&&this.gnd(this.pos.x-Math.sin(q)*k,this.pos.z-Math.cos(q)*k)<this.pos.y-k*.12)k+=40;w+=(1-k/440)*1.2}return w};t.sd=w(1)<w(-1)?1:-1}if(t.sd&&a*t.sd<0)a+=t.sd*TAU;
  this.yaw+=clamp(a*(1-Math.exp(-dt*1.7)),-my,my);this.pitch+=(pi-this.pitch)*e;this.speed=t.v;this.bank=0}
 update(dt){const G=this.G,K=this.keys;
  if(this.fade!=this.fadeT||this.jump&&this.fadeT==0){this.fade=clamp(this.fade+Math.sign(this.fadeT-this.fade)*dt*3.2,0,1);if(this.fade<=0&&this.jump){this.jump();this.jump=null;this.fadeT=1}}G.post.out.uniforms.fade.value=this.fade*(G.inn?.fa??1);
  let mx=this.mx,my=this.my,up=this.up;if(K.has('KeyW')||K.has('ArrowUp'))my=1;if(K.has('KeyS')||K.has('ArrowDown'))my=-1;if(K.has('KeyA')||K.has('ArrowLeft'))mx=-1;if(K.has('KeyD')||K.has('ArrowRight'))mx=1;if(K.has('Space')||K.has('KeyE'))up=1;if(K.has('KeyC')||K.has('KeyQ'))up=-1;
  if(this.tour&&(mx||my||up))this.stop();
  if(this.tour){this.tourStep(dt);this.apply(dt);return}
  const e=1-Math.exp(-dt*14);this.yaw+=(this.ty-this.yaw)*e;this.pitch+=(this.tp-this.pitch)*e;
  const g=this.gnd(this.pos.x,this.pos.z),agl=this.pos.y-g;const S=SP[this.sp]*(1+clamp(agl,0,900)/420)*(this.boost||K.has('ShiftLeft')||K.has('ShiftRight')?2.6:1);const f=fwdOf(this.yaw,this.pitch,this.f);
  const w=this.t1.set(f.x*my+Math.cos(this.yaw)*mx*.8,f.y*my+up*.62,f.z*my-Math.sin(this.yaw)*mx*.8).multiplyScalar(S);this.vel.lerp(w,1-Math.exp(-dt*(w.lengthSq()>1?2.4:3.2)));const v=this.speed=this.vel.length();
  // підкроки, щоб не проскочити стіну
  const st=Math.min(12,Math.max(1,Math.ceil(v*dt/2.2)));const r=this.mode=='raven'?1.1:1.6;for(let i=0;i<st;i++){this.pos.addScaledVector(this.vel,dt/st);G.town.push(this.pos,r)}
  /* біля водоспаду рівень річки стрибає на кілька метрів: піднімаємось плавно, а не ривком */const mg=this.mode=='raven'?1.25:1.7,m1=this.gnd(this.pos.x,this.pos.z)+mg,m0=this.fl0??m1;this.fl0=m1<=m0?m1:Math.min(m1,m0+dt*(14+8*(m1-m0)));const m=Math.max(this.fl0,Math.max(0,G.ter.h(this.pos.x,this.pos.z))+mg);if(this.pos.y<m){this.pos.y=m;if(this.vel.y<0)this.vel.y*=.5}
  this.pos.x=clamp(this.pos.x,-8200,8200);this.pos.z=clamp(this.pos.z,-6600,6600);this.pos.y=Math.min(this.pos.y,2600);this.apply(dt)}
 apply(dt){const G=this.G,cam=G.cam,b=this.bird,rv=this.mode=='raven'&&!this.tour;b.visible=this.rv.shade.visible=rv;const f=fwdOf(this.yaw,this.pitch,this.f);const sf=clamp(this.speed/170);
  cam.fov=G.fov+sf*9;cam.rotation.set(this.pitch,this.yaw,this.bank*(rv?.10:0),'YXZ');
  if(!rv){cam.position.copy(this.pos);cam.updateProjectionMatrix();return}
  const v=this.vel,hs=Math.hypot(v.x,v.z);let hd=this.head;if(hs>1.5)hd=Math.atan2(-v.x,-v.z);else hd=this.yaw;const dh=dA(this.head,hd);const k=1-Math.exp(-dt*4);this.head+=dh*k;const tb=clamp(dh*1.1+dA(this.yaw,this.ty)*2.4,-1,1);this.bank+=(tb-this.bank)*(1-Math.exp(-dt*3.2));const cl=hs>1?clamp(Math.atan2(v.y,hs),-.9,.8):0;this.climb+=(cl-this.climb)*k;
  // махи: на місці та вгору — часті, у швидкому польоті — ширяння
  const want=clamp(1.1-this.speed/40+Math.max(0,v.y)/14,.0,1);const gust=Math.max(0,Math.sin(U.uTime.value*.42)-.55)*1.6;this.fl+=((this.speed<3?.85:Math.max(want,gust))-this.fl)*(1-Math.exp(-dt*2));this.ph+=dt*lerp(5,15,this.fl);const F=this.rv.F,s=Math.sin(this.ph);F.set(lerp(.16,s*.78+.12,ss(.05,.45,this.fl)),lerp(-.10,Math.sin(this.ph-1.0)*.55-.10,ss(.05,.45,this.fl)),clamp(this.speed/90,0,1));this.rv.G.set(-this.bank*.55,-clamp(dA(this.head,this.yaw),-.8,.8)*.7,0);
  b.position.copy(this.pos);b.position.y+=ss(.05,.45,this.fl)*-s*.05;b.rotation.set(this.climb+ (this.speed<3?.22:0),this.head,this.bank*.75);
  const hk=1+clamp((this.pos.y-this.gnd(this.pos.x,this.pos.z)-50)/150)*1.4;b.scale.setScalar(1.25*hk);b.updateMatrix();this.rv.shade.matrix.copy(b.matrix);this.rv.shade.matrixWorldNeedsUpdate=true;const D=(3.5+sf*3.2)*hk;const tg=this.t1.copy(this.pos);tg.y+=.72*hk;let d=D;const c=this.q;for(let i=0;i<7;i++){c.copy(tg).addScaledVector(f,-d);const y0=c.y;let bad=c.y<this.gnd(c.x,c.z)+.45;if(!bad){this.t2.copy(c);bad=G.town.push(this.t2,.35)}if(!bad)break;d*=.72}
  this.dist=this.snap?d:lerp(this.dist,d,1-Math.exp(-dt*(d<this.dist?16:3)));this.snap=false;c.copy(tg).addScaledVector(f,-this.dist);c.y=Math.max(c.y,this.gnd(c.x,c.z)+.4);cam.position.copy(c);if(this.dist<1.55*hk)b.visible=false;/* у тісному кутку ворон не затуляє весь екран */cam.updateProjectionMatrix()}
}
