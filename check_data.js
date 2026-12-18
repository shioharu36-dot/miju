// 表の参照チェック: 表に書いたIDが、別の表に実在するかを調べる。使い方: node check_data.js index.html (build.py から自動で実行される)
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const m=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
const mk=()=>new Proxy({style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},innerHTML:'',textContent:'',appendChild(){},append(){},remove(){},querySelector(){return null},querySelectorAll(){return[]},closest(){return null},addEventListener(){},getBoundingClientRect(){return{}}},{get:(t,k)=>k in t?t[k]:undefined,set:(t,k,v)=>{t[k]=v;return true}});
const ctx={document:{getElementById:()=>mk(),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},body:mk(),createElement:()=>mk(),elementFromPoint:()=>null},localStorage:{getItem(){return null},setItem(){}},getComputedStyle:()=>({display:'none'}),setTimeout,clearTimeout,console,Date,Math,JSON,Object,Array,Set,Proxy,Promise};
ctx.window=ctx;vm.createContext(ctx);
try{vm.runInContext(m,ctx)}catch(e){console.log('表の参照チェック: 読み込み失敗',e.message);process.exit(0)}
const bad=vm.runInContext(`(()=>{
const bad=[],chk=(ok,msg)=>{if(!ok)bad.push(msg)};
const inT=id=>Object.prototype.hasOwnProperty.call(T,id),inE=id=>Object.prototype.hasOwnProperty.call(ENEMY,id);
SPECIES.forEach((s,i)=>s.cards.forEach(([id])=>chk(inT(id),'SPECIES['+i+'](種族'+s.n+')の持ちカード「'+id+'」が T に無い')));
START_PARTY.forEach(o=>chk(Number.isInteger(o)&&o>=0&&o<SPECIES.length,'START_PARTY の '+o+' に対応する種族が無い'));
Object.entries(SP).forEach(([o,id])=>{chk(+o<SPECIES.length,'SP のキャラ番号 '+o+' に対応する種族が無い');chk(inT(id),'SP['+o+'] の技「'+id+'」が T に無い')});
chk(+SLIDE_PT.o<SPECIES.length,'SLIDE_PT.o のキャラ番号が無い');
Object.entries(T).forEach(([id,t])=>{
  if(t.up)chk(inT(t.up),'T.'+id+'.up の「'+t.up+'」が T に無い');
  (t.ops||[]).forEach(op=>{if(op[0]=='add'||op[0]=='addDeck'||op[0]=='put')chk(inT(op[1]),'T.'+id+' の '+op[0]+' の「'+op[1]+'」が T に無い');if(op[0]=='summon')chk(inE(op[1]),'T.'+id+' の summon「'+op[1]+'」が ENEMY に無い')})});
RPOOL.forEach(s=>chk(inT(s.id),'RPOOL の「'+s.id+'」が T に無い'));
Object.entries(ENEMY).forEach(([id,e])=>{
  chk(typeof e.pt=='object'&&e.pt&&typeof e.pt.b=='number','ENEMY.'+id+' に強さ点 pt が無い');
  (e.tr||[]).forEach(q=>chk(ETR[q[0]],'ENEMY.'+id+' の特性「'+q[0]+'」が ETR に無い'));
  [...(e.acts||[]).flatMap(a=>a.ops||[]),...(e.die||[])].forEach(op=>{if(op[0]=='add'||op[0]=='addDeck')chk(inT(op[1]),'ENEMY.'+id+' の add「'+op[1]+'」が T に無い');if(op[0]=='summon')chk(inE(op[1]),'ENEMY.'+id+' の summon「'+op[1]+'」が ENEMY に無い')});
  if((e.acts||[]).length){chk(e.acts.some(a=>(a.times!=null?a.times:1)>0),'ENEMY.'+id+' の技の袋が空(全行動が times:0)');e.acts.forEach(a=>chk(a.w===undefined,'ENEMY.'+id+' の行動「'+a.n+'」に w が残っている(times に変わりました)'))}
  (e.acts||[]).forEach(a=>{if(a.nx)chk((e.acts||[]).some(b=>b.id==a.nx),'ENEMY.'+id+' の行動 nx「'+a.nx+'」の行動が無い')})});
Object.entries(EXP.enc).forEach(([L,hs])=>Object.entries(hs).forEach(([h,a])=>{chk(h=='f'||h=='b','EXP.enc['+L+'] のキー「'+h+'」は f(前半)か b(後半)');a.forEach(g=>g.forEach(id=>chk(inE(id),'EXP.enc['+L+'].'+h+' の「'+id+'」が ENEMY に無い')))}));
Object.entries(EXP.pick||{}).forEach(([L,p])=>{p.pool.forEach(id=>chk(inE(id),'EXP.pick['+L+'] の「'+id+'」が ENEMY に無い'));chk(p.pool.length>=p.n,'EXP.pick['+L+'] の候補が枠の数より少ない')});
Object.keys(EXP.cnt||{}).forEach(id=>chk(inE(id),'EXP.cnt の「'+id+'」が ENEMY に無い'));
for(let L=1;L<=EXP.layers;L++)['f','b'].forEach(h=>chk((EXP.pick&&EXP.pick[L])||(EXP.enc[L]&&EXP.enc[L][h]&&EXP.enc[L][h].length),'EXP.enc['+L+'].'+h+' に敵の組み合わせが無い(その層は敵ランダムになる)'));
POOL.forEach(id=>chk(inE(id),'POOL の「'+id+'」が ENEMY に無い'));
EPT.pool.concat(EPT.l1ids).forEach(id=>chk(inE(id),'EPT の「'+id+'」が ENEMY に無い'));
Object.entries(PSP).forEach(([id,s])=>chk(inE(id),'PSP の「'+id+'」が ENEMY に無い'));
MAP.forEach(t=>chk(SPT[t],'MAP の「'+t+'」が SPT に無い'));
['b','sw','boss','shop','rest','ev'].forEach(t=>chk(SPT[t],'SPT に「'+t+'」が無い'));
const dup=(a,f,nm)=>{const s=new Set();a.forEach(x=>{const k=f(x);chk(!s.has(k),nm+' の「'+k+'」が重複');s.add(k)})};
dup(NR,x=>x.id,'NR');dup(GACHA.kinds,x=>x.k,'GACHA.kinds');Object.values(GACHA.pool).forEach(a=>dup(a,x=>x.id,'GACHA.pool'));
chk(GACHA.kinds.every(k=>GACHA.pool[k.k]),'GACHA.kinds の種類に対応する pool が無い');
Object.keys(LVN).forEach(k=>chk(Array.isArray(LVT[k])&&LVT[k].length>=5,'LVT.'+k+' が短い'));
return bad})()`,ctx);
console.log(bad.length?('表の参照チェック: 要確認 '+bad.length+'件\n'+bad.map(x=>'  ・'+x).join('\n')):'表の参照チェック: OK');
