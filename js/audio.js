import{U}from'./shader.js?v=130ff6ce';import{clamp,ss,lerp,grab}from'./util.js?v=130ff6ce';
// Звук світу: записані петлі (вітер, прибій, дощ, люд…), окремі голоси (птахи, дзвони, кузня…) і чотири музичні теми.
// Усе розкодовується один раз; грає лише те, що справді чути в цьому місці.
const D='data/',rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const again=async(u,n=3)=>{for(;;)try{return await grab(D+u)}catch(e){if(--n<0)throw e;await new Promise(r=>setTimeout(r,1500))}};
export class Audio{
 constructor(G){this.G=G;this.on=true;this.mus=true;this.lv={};this.vo={};this.tm={};this.q=[];this.t0=0;this.theme=null;this.want='';this.wt=0;this.rest=0;this.load=this.fetch()}
 async fetch(){try{const[j,a,b]=await Promise.all([again('snd.json').then(b=>b.text()).then(JSON.parse),again('loop.mp3').then(b=>b.arrayBuffer()),again('one.mp3').then(b=>b.arrayBuffer())]);this.J=j;this.lo=await this.dec(a,1);this.one=await this.dec(b,1);this.oL=this.shift(this.lo);this.oO=this.shift(this.one);this.ready=true;if(this.pend){const p=this.pend;this.pend=0;if(performance.now()-p<4000)this.caw()}}catch(e){console.warn('звук не завантажився',e)}}
 // розкодовуємо в 32 кГц (22 на слабких): менше памʼяті; якщо браузер не вміє, беремо звичайний контекст
 async dec(ab,ch){const O=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext,sr=this.G.q.n=='low'?22050:32000;const run=c=>new Promise((y,n)=>{const p=c.decodeAudioData(ab.slice(0),y,n);p?.then?.(y,n)});try{return await run(new O(ch,1,sr))}catch{if(!this.c)await new Promise(r=>this.wake=r);return run(this.c)}}
 shift(b){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.3|0);let m=0,k=0;for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>m){m=v;k=i}}return m>.2?k/b.sampleRate-this.J.mark:0}
 start(){if(this.c){this.c.resume?.();return}const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return;let c;try{c=new A({latencyHint:'playback'})}catch{c=new A()}this.c=c;const g=v=>{const n=c.createGain();n.gain.value=v;return n};this.m=g(0);const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=3.5;cp.attack.value=.008;cp.release.value=.3;this.m.connect(cp).connect(c.destination);this.am=g(.9);this.am.connect(this.m);this.mu=g(this.mus?.62:0);this.mu.connect(this.m);this.m.gain.linearRampToValueAtTime(this.on?.95:0,c.currentTime+2.5);c.resume?.();this.wake?.()}
 toggle(v){this.on=v;if(this.c){this.c.resume?.();this.m.gain.cancelScheduledValues(0);this.m.gain.setTargetAtTime(v?.95:0,this.c.currentTime,.25)}}
 music(v){this.mus=v;if(this.c)this.mu.gain.setTargetAtTime(v?.62:0,this.c.currentTime,.4);if(!v)this.fade(1.5)}
 pan(v){const c=this.c;if(!c.createStereoPanner)return c.createGain();const p=c.createStereoPanner();p.pan.value=clamp(v,-1,1);return p}
 // петля: дві копії з різним зсувом ліворуч і праворуч, щоб звук оточував
 loop(k,g,rate=1){const c=this.c,J=this.J.loop[k];if(!J)return;let v=this.vo[k];g*=J[2];if(g<.003){if(v){if(!v.off){v.off=c.currentTime;v.g.gain.setTargetAtTime(0,c.currentTime,.5)}else if(c.currentTime-v.off>4){v.s.forEach(s=>{s.stop();s.disconnect()});v.g.disconnect();delete this.vo[k]}}return}
  if(!v){v=this.vo[k]={s:[],g:c.createGain()};v.g.gain.value=0;v.g.connect(this.am);const a=J[0]+this.oL,L=J[1],o=Math.random()*L;for(const[p,q]of[[-.75,0],[.75,.43]]){const s=c.createBufferSource();s.buffer=this.lo;s.loop=true;s.loopStart=a;s.loopEnd=a+L;s.connect(this.pan(p)).connect(v.g);s.start(0,a+(o+q*L)%L);v.s.push(s)}}
  v.off=0;v.g.gain.setTargetAtTime(g*.72,c.currentTime,.45);for(const s of v.s)s.playbackRate.setTargetAtTime(rate,c.currentTime,.5)}
 // окремий звук: у точці світу {x,z,y} або просто збоку {pan,d}
 play(k,{v=1,x,y,z,pan=0,d=0,rate=1,at=0,ref=45}={}){if(!this.ready||!this.on||this.c?.state!='running')return;const J=this.J.one[k];if(!J)return;const c=this.c;if(x!=null){const p=this.G.cam.position,yw=this.G.fly.yaw,dx=x-p.x,dz=z-p.z,h=Math.hypot(dx,dz)||1;d=Math.hypot(h,(y??p.y)-p.y);pan=(dx*Math.cos(yw)-dz*Math.sin(yw))/h*clamp(d/12)*.85}
  const s=c.createBufferSource();s.buffer=this.one;s.playbackRate.value=rate;const g=c.createGain();g.gain.value=v*Math.min(1,Math.pow(ref/Math.max(d,1),.85));let n=s;if(d>60){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=700+13000*Math.exp(-d/520);n=n.connect(f)}n.connect(g).connect(this.pan(pan)).connect(this.am);s.start(c.currentTime+at,J[0]+this.oO,J[1]);s.onended=()=>g.disconnect()}
 caw(){if(!this.c||!this.on)return;if(!this.ready){this.pend=performance.now();return}this.play('caw'+(Math.random()*4|0),{v:.55,pan:rnd(-.15,.15),rate:rnd(.96,1.04)})}
 paper(){this.play('paper',{v:.7})}
 door(){this.play(pick(['creak0','creak1']),{v:.5,rate:rnd(.72,.86)})}
 room(I,wx,nt){const R=I.R,L=(k,g,r)=>this.loop(k,g,r),deep=/crypt|hideout|detective/.test(I.id)?.25:1,p=I.pos;for(const k of['rush','sea','surf','river','leaves','cricket','frog','cicada','peak'])L(k,0);L('wind',(.05+wx.wind*.16)*deep,.62);L('rain',wx.rain*.30*deep,.72);L('town',I.id=='rose_in'?.34*lerp(1,.6,ss(.9,1,nt)):I.id=='kitchen'?.05:0,.95);
  let f=0;for(const l of I.b?.lights||[]){const d=Math.hypot(l[0]-p.x,l[1]-p.y,l[2]-p.z);f=Math.max(f,(1-ss(1.2,9,d))*Math.min(1,l[3]/9))}L('fire',f*.5);
  const E=this.every.bind(this);if(R.wet&&E('drip',1.6,5))this.play('chime',{v:.10,rate:rnd(1.7,2.3),pan:rnd(-.7,.7)});if(/^mira|vincent|etower|chambers|study|private/.test(I.id)&&E('beam',12,34))this.play(pick(['creak0','creak1']),{v:.10+wx.wind*.14,rate:rnd(.7,.95),pan:rnd(-.8,.8)});if(/cathedral|gallery|hall/.test(I.id)&&E('fbell',50,120))this.play('bell',{v:.12,rate:.8});if(/study|chambers/.test(I.id)&&E('rav',35,90))this.play('caw'+(Math.random()*4|0),{v:.10,rate:.9,pan:rnd(-.6,.6)})}
 thunder(d){this.play(d<900?'thun0':pick(['thun1','thun2']),{v:clamp(1.25-d/4200,.35,1.1),pan:rnd(-.5,.5),at:Math.min(7,d/340),rate:rnd(.88,1.06)})}
 // ---- музика: одна тема в памʼяті, плавна зміна, коли земля лишається тією самою кілька секунд
 fade(s=5){const T=this.theme;if(!T)return;this.theme=null;const t=this.c.currentTime;T.g.gain.cancelScheduledValues(t);T.g.gain.setValueAtTime(T.g.gain.value,t);T.g.gain.linearRampToValueAtTime(0,t+s);T.s.onended=null;T.s.stop(t+s+.1);setTimeout(()=>T.g.disconnect(),s*1e3+400)}
 async tune(k){if(this.busy)return;this.busy=true;try{if(this.buf?.k!=k){this.buf=null;const b=await this.dec(await(await again(k+'.mp3')).arrayBuffer(),2);this.buf={k,b}}if(this.want==k&&this.mus&&!this.theme){const c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=this.buf.b;g.gain.value=0;g.gain.linearRampToValueAtTime(1,c.currentTime+2.5);s.connect(g).connect(this.mu);s.start();const T=this.theme={k,s,g};s.onended=()=>{if(this.theme==T){this.theme=null;this.rest=c.currentTime+rnd(12,25);g.disconnect()}}}}catch(e){this.rest=(this.c?.currentTime||0)+20}this.busy=false}
 every(k,a,b){const t=this.c.currentTime,n=this.tm[k];if(n==null){this.tm[k]=t+rnd(.3,1)*a;return false}if(t<n)return false;this.tm[k]=t+rnd(a,b);return true}
 update(){const c=this.c;if(!c||!this.on||c.state!='running')return;const G=this.G,t=c.currentTime,F=G.fly;
  // змахи крил у такт
  if(F.bird?.visible&&F.fl>.32&&this.ready){const p=Math.floor((F.ph+1.2)/(Math.PI*2));if(p!=this.fp){this.fp=p;this.play('flap'+(p&3),{v:clamp(.10+F.fl*.24,.1,.34),pan:rnd(-.1,.1),rate:rnd(.93,1.07)})}}
  if(t-this.t0<.12)return;this.t0=t;const p=G.cam.position,ter=G.ter,W=G.W,wx=G.wx?.s||{rain:0,wind:.35,storm:0},gh=ter.h(p.x,p.z),h=Math.max(0,gh),al=p.y-h,sp=F.speed,co=ter.coast(p.x,p.z),nt=U.uNight.value,R=ter.region(p.x,p.z),land=co>-60,T=G.TOD.t,near=1-ss(40,420,al),low=1-ss(15,150,al);
  // --- музика
  const IN=G.inn?.on?G.inn.id:null,rs=W.sites.find(s=>s.id=='rose');const w=IN?/crypt|hideout|detective|cellar/.test(IN)?'':/^(mira|ekhart)/.test(IN)?'estravel':IN=='rose_in'?'rose':'castle':rs&&Math.hypot(rs.x-p.x,rs.z-p.z)<70&&al<60?'rose':co<-420&&this.want?this.want:G.past&&R==0&&Math.hypot(G.site('castle').x-p.x,G.site('castle').z-p.z)<900?'castle':nt>.62&&R!=1?'night':['estravel','nango','hinomori'][R];if(w!=this.want){if(this.cand!=w){this.cand=w;this.wt=t}else if(t-this.wt>(IN||this.wi?.5:this.want?4:.2)){this.wi=IN;this.want=w;this.fade(IN?2.2:5);this.rest=t+(IN?1:this.first?3:1.2);this.first=true}}else this.cand=w;if(this.mus&&this.want&&!this.theme&&t>this.rest)this.tune(this.want);
  if(!this.ready)return;
  // --- місце
  let S=null,sd=9;for(const s of W.sites){const d=Math.hypot(s.x-p.x,s.z-p.z)/Math.max(70,s.r);if(d<sd){sd=d;S=s}}const inT=1-ss(.75,1.5,sd),big=/^(city|port|castle)/.test(S?.k||''),vil=/^vil|port|inn|manor|mill/.test(S?.k||'');
  if((this.rk=(this.rk|0)+1)%3==1){let b=1e9;for(const r of W.rivers)for(let i=0;i<r.p.length;i+=6){const d=(r.p[i]-p.x)**2+(r.p[i+2]-p.z)**2;if(d<b){b=d;this.ry=r.p[i+1]}}this.rd=Math.sqrt(b);let l=1e9;for(const k of W.lakes)l=Math.min(l,Math.max(0,Math.hypot(k.x-p.x,k.z-p.z)-k.r));this.ld=l}
  const rd=Math.hypot(this.rd,Math.max(0,p.y-this.ry)),forest=land?ter.c(p.x,p.z,0):0,dayB=1-nt,wd=wx.wind,vol=S&&/peak/.test(S.k)?1:0,rain=wx.rain;
  const I=G.inn;if(I?.on||I?.ft!=null&&I.id)return this.room(I,wx,nt);
  const L=(k,g,r)=>this.loop(k,g,r);
  L('wind',(.05+clamp(al/800)*.22+wd*.24+clamp(sp/170)*.10)*(1-.35*inT*low),.92+wd*.16);
  L('peak',ss(430,820,p.y)*(.22+wd*.35)+wx.storm*.10,.95+wd*.1);
  L('rush',clamp((sp-22)/200)*.42,.85+clamp(sp/260)*.4);
  L('sea',(1-ss(30,520,Math.abs(co+60)))*(1-ss(40,420,p.y))*(.34+wd*.2)+(co<-300?(1-ss(30,300,p.y))*.26:0));
  L('surf',(1-ss(12,150,Math.abs(co)))*(1-ss(8,90,p.y))*.62);
  L('river',Math.pow(1-ss(6,130,rd-12),1.6)*.55);
  L('leaves',(forest*(1-ss(20,120,al))*(.16+wd*.5)+(land?.03:0)*low)*(1-rain*.4));
  const summer=R==1?1:R==2?.7:.35;
  L('cricket',land&&h<430?ss(.45,.9,nt)*(1-ss(10,110,al))*(1-rain*.9)*(.07+.12*summer)*(1-inT*(big?.6:.2)):0);
  L('frog',land?ss(.4,.85,nt)*(1-ss(8,130,al))*Math.max(1-ss(10,190,this.ld),(1-ss(10,80,rd))*.4,S?.id=='rice'||S?.id=='lotus'?inT:0)*.24:0);
  L('cicada',land&&R?dayB*(1-ss(10,130,al))*(1-rain)*(.05+forest*.10)*ss(8,11,T)*(1-ss(17.5,19.5,T)):0);
  L('town',big?inT*near*lerp(.40,.10,nt)*(1-rain*.5)*(S.k[0]=='c'&&S.id=='castle'?.25:1):S?.id=='rose'?inT*.4:/^vil/.test(S?.k||'')?inT*low*.10*dayB:0);
  L('rain',rain*(.62+.25*wx.storm)*(1-ss(900,1700,p.y)),.96+wx.storm*.1);
  L('fire',G.fx?.near?(1-ss(3,38,G.fx.near))*.5:0);
  // --- голоси
  const far=(a,b)=>{const an=rnd(0,6.28),d=rnd(a,b);return{x:p.x+Math.cos(an)*d,z:p.z+Math.sin(an)*d,y:h+6}},E=this.every.bind(this),dawn=ss(4.2,5.2,T)*(1-ss(8,9.5,T)),quiet=1-rain*.85;
  if(land&&al<170&&Math.random()<quiet){const v=low*.5+.12;
   if(dayB>.45&&h<520&&E('b',dawn>.4?1.1:2.6,dawn>.4?3.2:7)){const o=far(8,70);let k;if(R==0)k=forest>.3?pick(['black0','black1','chaf0','chaf1','tit','tit',...(Math.random()<.25?['cuckoo']:[])]):pick(['tit','chaf0','chaf1','black0',...(inT<.2&&Math.random()<.5?['lark']:[])]);else if(R==1)k=pick(['orio0','orio1','bulb0','bulb1','black1','tit']);else k=pick(['ugu0','ugu1','meji0','meji1','meji0','tit']);this.play(k,{...o,v:v*rnd(.45,.95),rate:rnd(.95,1.05)})}
   if(nt>.6&&h<560&&E('n',9,26)){const o=far(30,160);this.play(forest>.25||R!=1?pick(R==0?['owl','night0','night1','night2','owl']:['scops','scops','owl','night1']):'scops',{...o,v:v*.8})}
  }
  if(R==0&&nt>.7&&land&&inT<.1&&al<350&&(forest>.2||h>220)&&E('wolf',55,130))this.play('wolf',{...far(300,900),v:.8,ref:160});
  if(h>330&&land&&dayB>.5&&al<500&&E('eag',22,60))this.play(R==2?'kite':'eagle',{...far(60,260),v:.5});
  if(Math.abs(co)<260&&p.y<260&&dayB>.35&&E('gull',3.5,11)){this.play(R==2&&Math.random()<.4?'kite':pick(['gull0','gull1','gull2']),{...far(20,170),v:.42,rate:rnd(.94,1.06)})}
  if(S&&sd<1.7&&al<320){const at=(r=1)=>{const a=rnd(0,6.28),d=Math.sqrt(Math.random())*S.r*.8*r;return{x:S.x+Math.cos(a)*d,z:S.z+Math.sin(a)*d,y:S.y+4}};
   if((vil||big)&&R<2&&T>4.3&&T<8.3&&E('cock',7,22))this.play('cock',{...at(),v:.55,rate:rnd(.92,1.08)});
   if((vil||big)&&E('dog',nt>.5?18:14,nt>.5?55:46))this.play(pick(['dog0','dog1']),{...at(),v:.5,rate:rnd(.8,1.15)});
   if(vil&&!/port/.test(S.k)&&dayB>.5&&R<2&&E('stock',9,28))this.play(R==0?pick(['sheep0','sheep1','cow','sheep0']):'cow',{...at(1.2),v:.42,rate:rnd(.9,1.12)});
   if((big||vil)&&dayB>.55&&rain<.6&&E('work',5,17)){const o=at(),k=big&&Math.random()<.6?'anvil':'ham',n=2+Math.random()*4|0,g=k=='anvil'?.62:.42;for(let i=0;i<n;i++)this.play(k+(i&1),{...o,v:.4*rnd(.7,1),at:i*g*rnd(.94,1.06),rate:rnd(.97,1.03)})}
   if(/port|ferry|mill|dock/.test(S.k+S.id)&&E('creak',6,16))this.play(pick(['creak0','creak1']),{...at(.7),v:.4,rate:rnd(.8,1.1)});
   if(/^port/.test(S.k)&&E('ship',30,80))this.play('shipb',{...at(),v:.4});
   if(R==0&&S.id=='castle'&&nt>.4&&E('crow',14,45))this.play('caw'+(Math.random()*4|0),{...at(),v:.22,rate:rnd(.85,.95)});
   // звуки з книжки: ріг, ланцюги мосту, клинки, віконниця Східної вежі, копита, віз
   if(S.id=='castle'){const w=(x,z,y=6)=>{const c=Math.cos(-(S.dir||0)),k=Math.sin(-(S.dir||0));return{x:S.x+x*c+z*k,z:S.z-x*k+z*c,y:(S.top??S.y)+y}},M=G.sndAt||{};
    if((T>5&&T<7.4||T>18&&T<20.2)&&E('horn',50,150))this.play('horn',{...w(0,0,40),v:.42,ref:170});
    if(!G.past&&E('chain',45,130))this.play('chain',{...w(...(M.gate||[113,0,3])),v:.5,ref:50});
    if(dayB>.5&&E('clash',9,30))this.play('clash'+(Math.random()*2|0),{...w(...(M.drill||[58,35,2])),v:.38,rate:rnd(.93,1.07)});
    if(!G.past&&wd>.36&&E('shut',9,34))this.play('shut',{...w(...(M.etower||[-85,45,30])),v:.45,rate:rnd(.9,1.08)});
    if(E('neigh',30,100))this.play('neigh',{...w(...(M.stable||[72,-46,2])),v:.32,rate:rnd(.9,1.08)})}
   if((big||vil)&&R<2&&T>5.5&&T<22&&E('hoof',14,44)){const o=at(.8);this.play('hoof',{...o,v:.34,rate:rnd(.94,1.1)});if(Math.random()<.45)this.play('cart',{...o,v:.36,at:.5,rate:rnd(.92,1.06)})}
   if(S.id=='manor'&&E('crow',6,20))this.play('caw'+(Math.random()*4|0),{...at(),v:.3,rate:rnd(.85,1)});
   if(R==0&&(big||/^vil|clinic|abbey/.test(S.k+S.id))&&E('bell',38,95)){const n=big?3+Math.random()*3|0:2;for(let i=0;i<n;i++)this.play(big?'bell':'bell2',{x:S.x,z:S.z,y:S.y+25,v:.5,ref:90,at:i*(big?2.9:1.9)})}
   if(R>0&&(big||/shrine|lotus|pagoda|orchid|temple/.test(S.k+S.id))){if(E('gong',40,100))this.play('gong',{x:S.x,z:S.z,y:S.y+12,v:.55,ref:90});if(E('chime',8,24))this.play('chime',{...at(.5),v:.3,rate:rnd(.94,1.06)})}}
 }
}
