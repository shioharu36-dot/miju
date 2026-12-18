/* ===== 操作 ===== */
function choose(msg,opts,nc){return new Promise(r=>{const p=document.getElementById('ch');p.innerHTML='';
 const m=document.createElement('div');m.textContent=msg;p.append(m);
 [...opts,...(nc?[]:[{t:'やめる',v:null}])].forEach(o=>{const b=document.createElement('button');b.textContent=o.t;b.onclick=()=>{p.innerHTML='';r(o.v)};p.append(b)})})}
/* 使用条件の表: カードの req に条件IDを書く。ok=使えるか, msg=使えない理由 */
const NEED={first:{ok:()=>G.turn>1,msg:'最初のターンは使えません'},ins1:{ok:()=>!G.insUsed,msg:'ひらめきは1ターンに1回です'}};
const canUse=c=>!!c.ops&&(!c.req||NEED[c.req].ok());   // opsが無い(効果未定義)カードは使えない
const chainFire=c=>{if(!G.pas||c.k=='big'||c.pas)return;G.pas.forEach(p=>{if(p.id=='fade')gain(P,pow(V(statv(p.o,'def')),V(p.pw),val(CFG.bmul)*barBox(P)));if(p.id=='chain')alive().forEach(e=>recv(e,pow(V(statv(p.o,'atk')),V(p.pw),mulBox(P,null))))})};   // チェーンライトニング: 通常のカードをプレイするたび、敵全体に持ち主の攻撃力で技威力10(必殺技とパッシブ自身は数えない)
/* ===== 無料プレイ・誘爆・継続ダメージ・吊り糸 ===== */
async function playFree(c,e,ov){if(c.z!='lane'||!canUse(c))return;const j=c.col,pc=G.pc;toUsed(c);refill(j);PRE=e&&!e.dead?e:null;G.pc=0;G.ovEn=c.allE?(ov||0):0;try{await useCard(c)}finally{G.ovEn=0;PRE=null;G.pc=pc}}   // フィールドのカードを、スタミナを使わずにプレイする(カチコミ・実力行使)。ov=コストALLを何スタミナとして扱うか
async function bomb(c){if(!hasE(c,'bomb'))return;const pc=G.pc;G.pc=0;try{if(await useCard(c))toUsed(c)}finally{G.pc=pc}}   // 誘爆: カードの効果(スライド以外)で捨てられたら、スタミナを使わずにプレイされ、捨てられる(消滅付きは消滅)
async function dotsTick(){const a=G.dots||[];for(const d of a){if(d.fresh){d.fresh=0;continue}if(!d.e.dead&&d.n>0){recv(d.e,d.v,'nonAtk');d.n--}}G.dots=a.filter(d=>d.n>0&&!d.e.dead)}   // 硝炎: プレイしたターンの次のターンから、敵ターン開始時に1回ずつ
async function stringsFire(){const n=(G.pas||[]).filter(p=>p.id=='strings').length;for(let i=0;i<n;i++){const a=Z.lane.map(L=>L[0]).filter(c=>c&&!hasE(c,'keep'));if(!a.length)break;const k=await tpCard('維持を1ターン付与するカードを選ぶ(1枚まで。付与しないなら取り消し)',a,true);if(k==null)continue;a[k].en.push('keepT')}}   // 吊り糸: 自ターン終了時、フィールド1段目のカード1枚までに維持(1ターン)を付与
async function useCard(c,tl=-1){const pv=PLAYING;PLAYING=c;try{const r=await run(c.ops,{c,tl});if(r){emit('used',c);chainFire(c);if(c.k!='big'){if(c.allE||val(c.co)>=3)G.p3=(G.p3||0)+1;if(!c.pas)G.polDone=1}await beat('card',c)}return r}finally{PLAYING=pv}}
async function take(l,mode){const c=Z.lane[l][0];if(!c)return;
 const co=cost('take',c),d=P.st.disc;
 if(c.allE?G.en<1:G.en<co){G.msg='コスト不足(必要'+(c.allE?'1以上':co)+')';return}
 let r=mode||'u',qi=Array.isArray(r)&&r[0]=='q'?r[1]:-1,tk=0;   // r: 'u'=使う 'h'=ストックへ ['s',i]=ストックiを使ってストックへ ['q',i]=埋まった枠に置く(2択)
 for(;;){
  if(qi>=0){const h=Z.hand[qi],okX=canUse(c),okY=!!h&&canUse(h);
   if(!okX&&!okY){G.msg=c.req&&!okX?NEED[c.req].msg:'今は取れません';return}
   const pk=await pair2(c,h,okX,okY);if(!pk){TCX=1;return}   // やめる: 元のカードを選択状態に戻す
   r=pk=='x'?['s',qi]:'u'}
  if(r=='h'&&Z.hand.length>=val(CFG.hand)){G.msg='ストックが満杯です';return}
  if(r=='u'&&!canUse(c)){G.msg=c.req?NEED[c.req].msg:'効果が未定義で使えません';return}
  if(!tk){tk=1;emit('took',c)}
  if(Array.isArray(r)){const h=Z.hand[r[1]],u=await useCard(h,l);   // ストックを使って空きを作る
   if(!u){if(d)P.st.disc=d;if(TCX&&qi>=0){TCX=0;continue}return}toUsed(h);
   if(u==2){if(d)P.st.disc=d;return}
   G.en-=co;move(c,'hand');refill(l);return}
  if(r=='h'){G.en-=co;move(c,'hand');refill(l);return}
  const sn=snap();G.en-=co;toUsed(c);refill(l);G.pc=co;const ok=await useCard(c);G.pc=0;   // G.pc=払ったコスト(staPwが払う前のスタミナを知るため)
  if(!ok){restore(sn);G.en+=co;if(d)P.st.disc=d;if(TCX&&qi>=0){TCX=0;continue}}
  return}}
async function useHand(i){const c=Z.hand[i];if(!c)return;
 if(!canUse(c)){G.msg=c.req?NEED[c.req].msg:'効果が未定義で使えません';return}
 if(await useCard(c))toUsed(c)}
/* 必殺技を使う(コスト0・Lv1以上)。使うとLvとptが0に戻る */
async function useSp(o){const id=SP[o],s=RUN.sp[o];if(!id||!s||s.lv<1)return;
 const c=mk(id,o),m=val(c.mul[s.lv-1])*frM('sp');c.pw=[V(rd(val(c.base)*m))];if(c.healB)c.hl=val(c.healB)*m;   // 今のLvの威力・回復だけ使う(必殺技強化の果実の倍率つき)(基準×倍率)
 if(await useCard(c)){s.lv=0;s.pt=0;emit('spUsed',o);
   for(const k of PARTY){const i=SP[k];if(i&&T[i].auto&&RUN.sp[k].lv>=1&&alive().length){G.msg=T[i].n+'が自動発動';await useSp(k)}}}}   // 自動の必殺技は、処理が終わった直後に発動
async function endTurn(){await stringsFire();emit('turnEnd');
 let sl=0;Z.lane.forEach(L=>{if(L[0]&&!hasE(L[0],'keep')){sl++;emit('slide',L[0]);toDisc(L[0])}});if(sl)spAdd(SLIDE_PT.o,val(SLIDE_PT.n));Z.lane.forEach(L=>L.forEach(c=>{c.en=c.en.filter(k=>k!='keepT')}));   // スライドで1枚以上退場したら2pt(枚数は問わない)
 Z.lane.forEach((L,j)=>fillLane(j));
 if(G.pend==0&&Z.lane.some(L=>L.length<val(CFG.rows)))G.pend=2;
 await dotsTick();for(const e of alive()){if(e.st.idle)continue;emit('enemyBefore',e);e.bl=0;
  for(const v of eviews(e)){if(v.sk){v.sk=0;continue}const a=v.act;
   await run(a.ops,{c:a,e:v,en:1});if(a.nx)v.nx=a.nx;   // 敵の行動も、カードと同じ部品(ops)で動かす(敵パーティはメンバーごとに行動)
   emit('enemyAfter',v);if(P.hp<=0)break}
  await beat('enemy',e,e.n+': '+eviews(e).map(v=>v.act.n).join(' / '));if(P.hp<=0)return}
 G.es.forEach(lvTick);
 if(SHUF.mode=='btn'&&!Z.lane.flat().length&&!Z.deck.length&&Z.disc.length)G.sf=1;   // 保険: フィールドも山札も空なら、次のターン開始時に自動で全シャッフル
 roll();start()}
const A=(t,i,m,back)=>{if(busy||G.over)return;busy=true;(async()=>{try{G.msg='';
 t=='t'?await take(i,m):t=='h'?await useHand(i):t=='p'?await useSp(i):t=='x'?await shufBtn():await endTurn()}
 finally{PRE=null;if(TCX&&back)SEL2=back;TCX=0;while(G.q.length){const d=G.q.shift();OPS[d[0]]({},...d.slice(1))}if(P.hp<=0)G.over='敗北…';else if(!alive().length)G.over='勝利!';
  if(G.over&&!G.endShown){G.endShown=1;G.hold=1;await beat('end',null,G.over)}   // 戦闘終了の演出: この間は報酬画面を出さず、操作もできない
  G.hold=0;busy=false;if(CRS)courseEnd();else if(G.over)runEnd();render()}})()};
