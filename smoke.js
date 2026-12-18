const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('index.html','utf8');
const m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
const mk=()=>new Proxy({style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},innerHTML:'',textContent:'',appendChild(){},append(){},remove(){},querySelector(){return null},querySelectorAll(){return[]},closest(){return null},addEventListener(){},getBoundingClientRect(){return{}}},{get:(t,k)=>k in t?t[k]:undefined,set:(t,k,v)=>{t[k]=v;return true}});
const ctx={document:{getElementById:()=>mk(),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},body:mk(),createElement:()=>mk(),elementFromPoint:()=>null},localStorage:{getItem(){return null},setItem(){}},getComputedStyle:()=>({display:'none'}),setTimeout,clearTimeout,console,Date,Math,JSON,Object,Array,Set,Proxy,Promise};
ctx.window=ctx;vm.createContext(ctx);
try{vm.runInContext(m,ctx)}catch(e){console.log('LOADERR',e.stack.split('\n').slice(0,4).join('\n'));process.exit(1)}
vm.runInContext(`(async()=>{try{
FX.speed='off';
const show=()=>G.es.map(e=>e.n+' hp'+e.hp+'/'+e.mhp+(e.members?' ['+eviews(e).map(v=>v.n+':'+v.act.n+(v.sk?'(sk)':'')).join(',')+']':' '+e.act.n+(e.sk?'(sk)':''))).join(' | ');
FIGHT.t1={n:'t',es:['spider','merry','volta','volta']};init('t1');P.hp=99999;
console.log('開始',show(),'弱化',JSON.stringify(P.st.lv));
for(let i=0;i<5;i++){await endTurn();console.log('T'+G.turn,show())}
const sp=G.es[0];const h0=P.hp;onAttacked(sp);const d1=h0-P.hp;addSt(sp,'acUp');const h1=P.hp;onAttacked(sp);console.log('カウンター',d1,'強化後',h1-P.hp);
sp.hp=1;recv(sp,10);onAttacked(sp);console.log('死亡後は反撃なし dead=',sp.dead);
FIGHT.t2={n:'p',es:['party']};init('t2');P.hp=99999;
console.log('パーティ',show(),'pts',G.pts);
for(let i=0;i<4;i++){await endTurn();console.log('T'+G.turn,show(),'bl',G.es[0].bl)}
console.log('scout',scCand().map(d=>d.n+d.star).join(','));
console.log("ETR",Object.keys(ETR).join(","));FIGHT.t3={n:"v",es:["volta"]};init("t3");P.hp=99999;{const e=G.es[0];e.act=e.acts[2];await endTurn();console.log("防御後 sk=",e.sk,"bl=",e.bl);e.act=e.acts[1];await endTurn();console.log("次ターン sk=",e.sk,"(0=とばした)")}
}catch(e){console.log('ERR',e.stack.split('\\n').slice(0,6).join('\\n'))}})()`,ctx);
setTimeout(()=>{},500);
