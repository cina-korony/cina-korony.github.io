// збирає дрібні деталі будинків у фоні: сюди приходить назва типу, назад ідуть масиви геометрії
let B;const load=e=>{globalThis.CK_ERA=e;return import('./build.js?v=f95058a7')};
onmessage=async({data:{e,t}})=>{try{B??=load(e);const m=await B,b=new m.MB(0,1);m.TYPES[t](b);const a=b.arr();postMessage({t,a},Object.values(a).map(x=>x.buffer))}catch(x){postMessage({t,x:String(x)})}};
