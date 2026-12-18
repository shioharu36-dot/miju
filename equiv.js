// 使い方: node equiv.js index.html out.json
// 表の中身(canonical JSON)と、乱数の種を固定した通しシナリオの結果を出力する。分割の前後で比べるための道具。
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8');
const m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
const mk=()=>new Proxy({style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},innerHTML:'',textContent:'',appendChild(){},append(){},remove(){},querySelector(){return null},querySelectorAll(){return[]},closest(){return null},addEventListener(){},getBoundingClientRect(){return{}}},{get:(t,k)=>k in t?t[k]:undefined,set:(t,k,v)=>{t[k]=v;return true}});
const ctx={document:{getElementById:()=>mk(),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},body:mk(),createElement:()=>mk(),elementFromPoint:()=>null},localStorage:{getItem(){return null},setItem(){}},getComputedStyle:()=>({display:'none'}),setTimeout,clearTimeout,console,Date,Math,JSON,Object,Array,Set,Proxy,Promise};
ctx.window=ctx;vm.createContext(ctx);
try{vm.runInContext(m,ctx)}catch(e){console.log('LOADERR',e.stack.split('\n').slice(0,4).join('\n'));process.exit(1)}
const out={};
ctx.__out=out;
vm.runInContext(`(async()=>{
const canon=v=>JSON.stringify(v,(k,x)=>typeof x=='function'?'FN:'+x.toString():x instanceof Set?{set:[...x]}:(x&&typeof x=='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(q=>[q,x[q]])):x));
const names=['BASE','SPECIES','UNITS','CH','PARTY','SP','NR','SCOUT','T','LAB','RPOOL','RARE','R2','ENEMY','RW','ETR','EPT','PSP','EXP','SPT','MAP','POOL','REST_RATE','CFG','ST','ENCH','LVT','LVN','NEXT','FR','GR','GEM','GACHA','SHOP','HIT','TGI'];
const tabs={};
for(const n of names){try{tabs[n]=canon(eval(n))}catch(e){tabs[n]='MISSING'}}
__out.tables=tabs;
FX.speed='off';
const log=[];const L=(...a)=>log.push(a.map(x=>typeof x=='string'?x:JSON.stringify(x)).join(' '));
const sc=async(name,fn)=>{RNG.seed(1234567);try{await fn()}catch(e){L('ERR',name,e.stack.split('\\n').slice(0,3).join('|'))}};
await sc('maps',async()=>{CRS=null;L('map1',canon(genMapEs(1)));L('map2',canon(genMapEs(2)))});
await sc('party',async()=>{for(let i=0;i<4;i++){const p=mkParty();L('party',canon({...p,uid:0}))}});
await sc('gacha',async()=>{for(let i=0;i<30;i++)L('g',gachaOnce())});
await sc('ind',async()=>{for(let i=0;i<30;i++)L('ind',rollInd(['B','cult','slime','spider'][i%4]),rollInd('B',EPT.strong))});
for(const id of Object.keys(ENEMY)){await sc('fight_'+id,async()=>{
  CRS=null;PARTY=[0,1,2,3];FIGHT.zz={n:'z',es:[id,id=='party'?'party':id]};if(id=='party')FIGHT.zz.es=['party'];init('zz');P.hp=99999;L('init',id,G.es.map(e=>e.n+':'+e.hp+'/'+e.bl+'/'+(e.acts||[]).length).join(','),'pts',G.pts,'deck',Z.deck.length,'lane',Z.lane.map(a=>a.length).join(''));
  for(let t=0;t<4;t++){
    G.en=99;
    for(let l=0;l<val(CFG.cols);l++){const c=Z.lane[l][0];if(!c)continue;if((c.ops||[]).some(o=>['mv','pick'].includes(o[0])))continue;if(alive().length==0)break;
      if(alive().length>1&&(c.ops||[]).some(o=>o[0]=='tgt')){PRE=alive()[0]}
      await take(l,'u')}
    for(const o of Object.keys(SP)){if(RUN.sp[o].lv>=1&&alive().length&&!(alive().length>1)){await useSp(+o)}}
    L('T'+G.turn,id,'P',P.hp,P.bl,JSON.stringify(P.st),'E',G.es.map(e=>e.hp+'/'+e.bl+'/'+JSON.stringify(e.st)+'/'+(e.act?e.act.n:'')).join(';'),'en',G.en,'sp',JSON.stringify(RUN.sp));
    if(G.over)break;
    await endTurn();
  }
})}
await sc('exp',async()=>{PARTY=[0,1,2,3];expStart();CRS.ex.t='b';L('crs',canon({...CRS,deck:CRS.deck.length,ex:{...CRS.ex,M:0}}));
  L('shop',canon(mkShop().map(x=>({...x}))));
  FIGHT.z2={n:'z',es:['spider','merry']};init('z2');
  L('rew',canon(mkRew(3,1).map(r=>({id:r.id,n:r.n,o:r.o,rare:r.rare}))));L('rew2',canon(mkRew2()));
  L('rwRate',rwRate(),rwBase(),'sc',canon(scCand()));
  for(let k=0;k<5;k++){L('shopPrice',shopPrice(SHOP.price.rare))}
  L('rmCost',rmCost(),'maxHp',maxHp(),'frM',frM('hp'));
  for(const nm of ['banana','shoes','cat','bottle','ring','bell','wakizashi'])L('nr',nm,nrv(nm));
});
await sc('growth',async()=>{GR.xp=100000;for(const t of ['st','card']){for(let i=0;i<22;i++){L('grc',t,grCost(0,t),grPt(0,t),grCan(0,t));if(t=='st')grUp(0,'st','hp');else grUp(0,'card','poke')}}L('grLv',grLv(),grPtAll(),canon(CH[0].hp))});
await sc('gachaRoll',async()=>{GEM.n=1000;gachaRoll(10);L('gres',canon(GRES),GEM.n)});
__out.log=log;
})()`,ctx);
setTimeout(()=>{fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));console.log('done, log lines',out.log?out.log.length:0)},1500);
