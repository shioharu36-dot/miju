/* ===== 対象選択(1か所) ===== */
const alive=()=>G.es.filter(e=>!e.dead);
async function pickE(){const a=alive();if(a.length<2)return a[0];if(PRE&&!PRE.dead){const e=PRE;PRE=null;return e}return PLAYING?tpEnemy():choose('対象の敵を選ぶ',a.map(e=>({t:e.n+'(HP'+e.hp+')',v:e})))}
const canMix=(a,b)=>a.o!=b.o&&!a.nomix&&!b.nomix;
/* ===== 効果部品の登録表(新しい部品はここに1つ足す。0で中止) ===== */
/* ===== 部品 pick: フィールド(レーン全体の見えているカード)にある、条件の部品を持つカードのうち、n枚を方式で選び、それに出力の部品を出す =====
   ['pick', 条件, n, 方式('rnd'=ランダム / 'sel'=選択), キャンセル可(1/0。selのみ), [出力の部品名, 引数...], 場所(省略=フィールド / '捨て札')]
   条件: カードのラベル('コモン'など) / 持っている部品の名前('hit'など) / 部品のタグ('攻撃','単体攻撃','全体攻撃','敵全体'など) / '*'(全カード)。 出力の部品はOPSの普通の部品で、選ばれたカードは x.k に入る。 該当がn枚に満たなければ、ある分だけ */
const nv=a=>typeof a=='object'?val(a):a;
const condOK=(c,k)=>k=='*'||(c.lab||[]).includes(k)||(c.ops||[]).some(op=>op[0]==k||tagsOf(op).includes(k));
const fieldCards=k=>Z.lane.flatMap((L,j)=>L.map((c,d)=>({c,j,d}))).filter(o=>condOK(o.c,k));   // j=列, d=段(0が取れる一段目)
/* 対象の言葉: 'パーティ'(=プレイヤー側全体) / '敵' '敵全体' '敵ランダム'。 省略時の既定は hit='敵'、block・st='パーティ'。
   '敵' = カードなら tgt で選んだ敵、敵の行動なら行動している敵本人 */
const TG=(x,t,d)=>{t=t||d;return t=='敵全体'?alive():t=='敵ランダム'?(a=>a.length?[a[rand()*a.length|0]]:[])(alive()):t=='パーティ'?[P]:[x.e]};
const OPS={
 staMul:(x,k)=>{x.c.pw=[V(rd(k*staN()))]},   // 技威力%=k×n(n=払う前のスタミナ。実力行使の中のコストALLは8)
  hitD:(x,t)=>TG(x,t,'敵').filter(o=>!o.dead).forEach(o=>recv(o,amt(x.c,false),'nonAtk',1)),   // 非アタック性・バリア無視の攻撃(星座の鉤)
  later:x=>{(G.later=G.later||[]).push({v:amt(x.c,true)})},   // 次の自ターン開始時に同じバリアを得る
  blockPlayed:(x,k)=>gain(P,blkPlayed(x.c,k)),   // このターンにプレイしたコスト3以上のカード数×k のバリア出力
  dot:(x,n)=>{const d={e:x.e,n:nv(n)-1,v:amt(x.c,false),fresh:1};(G.dots=G.dots||[]).push(d);recv(x.e,d.v,'nonAtk')},   // プレイ時に1回、以降の敵ターン開始時に1回ずつ(非アタック性。重ねると別々に数える)
  purge:(x,k)=>{Z.lane.forEach((L,j)=>{const a=L.filter(c=>isLab(c,k));a.forEach(c=>move(c,'gone'));a.forEach(()=>refill(j))})},   // フィールド全体の、ラベルkのカードを全部消滅させる
  discOne:x=>{const c=x.k,j=c.col;toDisc(c);emit('effDisc',c);refill(j);return bomb(c)},   // pickの出力: 選ばれたカードを捨てる(誘爆付きなら誘爆)
  playAll:async(x,k)=>{const a=[];Z.lane.forEach(L=>L.forEach(c=>{if(isLab(c,k))a.push(c)}));for(const c of a){if(!alive().length)break;await playFree(c,x.e&&!x.e.dead?x.e:alive()[0])}},   // フィールドのラベルkのカードを、1番レーンの1段目から順に無料でプレイ(対象は最初に選んだ1体。倒れたら生きている敵)
  playRow1:async()=>{for(const c of Z.lane.map(L=>L[0]).filter(Boolean)){if(!alive().length)break;await playFree(c,null,8)}},   // フィールド1段目を左から無料でプレイ(カードごとに対象を選ぶ。コストALLはスタミナ8として)
  tgt:async x=>{if(centiOn(x.c))return;x.e=await pickE();if(!x.e)return 0},
 hit:(x,t,n=1,p)=>{for(let i=0;i<nv(n);i++){const a=TG(x,effTg(x,t),'敵').filter(o=>o===P||!o.dead);if(!a.length){if(t=='敵ランダム'&&!i)return 0;continue}a.forEach(o=>{recv(o,x.en?eatk(x.e,p!=null?{pw:V(p)}:x.c):amt(x.c,false));if(!x.en)onAttacked(o)})}},   // 攻撃(対象,回数): カードは持ち主の攻撃力、敵の行動はその敵の攻撃力で計算。複数回攻撃は毎回対象を選び直す(ランダムなら毎回ランダム)
 heal:x=>{const m=maxHp();P.hp=Math.min(m,P.hp+rd(m*x.c.hl/100))},   // HP回復(最大HPの%、最大HPまで)
 spPt:(x,o,n)=>spAdd(o,n),
 lv:(x,k,L,t,tg)=>TG(x,tg,'パーティ').forEach(o=>lvAdd(o,k,L,t)),   // 増強(up)・弱化(down): ['lv','up',Lv,ターン数,対象]
 ench:(x,id,n)=>{const a=Z.lane.flat().filter(c=>!c.en.includes(id));(n=='全'?a:sh([...a]).slice(0,n)).forEach(c=>c.en.push(id))},   // フィールドのカードに付与(付与ID,'全'またはランダムな枚数)
 halve:x=>{P.bl=rd(P.bl/2)},
 blockKeep:(x,n)=>{const v=amt(x.c,true);(P.pb=P.pb||[]).push({n:v,t:nv(n)||Infinity});emit('gotBlock',{o:P,n:v})},   // 持続バリア: 通常バリアの後に削られ、nターン(破壊されるまで)残る。出力は通常のバリアと同じ計算
 enNext:(x,n)=>{P.st.enNx=(P.st.enNx||0)+nv(n)},   // 次のターンのスタミナをn減らす(重ねると加算、0未満にはならない)
 shuf:()=>{doShuffle()},   // 押せる条件を無視して全シャッフル
 pass:(x,id,n)=>{(G.pas=G.pas||[]).push({id,o:x.c.o,pw:nv(n)})},   // パッシブ: その戦闘中ずっと有効(重ねると別々に発動)
 hpCost:(x,n)=>{P.hp-=rd(maxHp()*nv(n)/100)},   // 最大HPのn%を失う
 gainEn:(x,n)=>{G.en+=nv(n)},
 put:(x,id,n,tier,tg)=>{const m=Math.min(nv(n),Z.lane.length),r=Math.max(0,nv(tier)-1);for(let j=0;j<m;j++){const L=Z.lane[j],c=mk(id,x.c.o);c.en.push('exhaust');c.z='lane';c.col=j;L.splice(Math.min(r,L.length),0,c);if(L.length>val(CFG.rows)){const t=L.pop();t.z='up';t.col=j;Z.up[j].unshift(t)}emit('moved',{c,to:'lane'})}},   // 配置(カードID,枚数,段): 各列の指定段へ使い捨て付きで割り込ませ、上のカードを1段押し上げる。はみ出したカードは隠れ列へ
 add:(x,id,n=1)=>{for(let i=0;i<n;i++)move(mk(id,null),'disc')},   // 捨て札にカードを加える(カードID,枚数)
 addDeck:(x,id,n=1)=>{for(let i=0;i<n;i++){const c=mk(id,null);move(c,'deck');const d=Z.deck;d.splice(d.indexOf(c),1);d.splice(rand()*(d.length+1)|0,0,c)}},   // 山札のランダムな位置にカードを加える(カードID,枚数)。場に出るのは普通の補充のとき
 repeat:x=>{if(!x.e.last){G.msg='直前の行動がありません';return 0}x.e.act=x.e.last},   // 対象の敵の次の行動を、直前の行動と同じにする   // 必殺技のptを増やす(キャラ番号,pt)
 block:(x,t,p)=>TG(x,t,'パーティ').forEach(o=>gain(o,x.en?pow(x.e.def,p!=null?V(p):x.c.pw,barBox(x.e)):amt(x.c,true))),   // バリア: 敵の行動は、その敵の防御力×pwで計算する
 st:(x,id,n,t)=>TG(x,t,'パーティ').forEach(o=>addSt(o,id,n)),   // 状態を付ける(ID,量,対象)
 nx:(x,id,n)=>{(P.st.nx=P.st.nx||{})[id]=n},   // 次のn回のプレイに効果(NEXT表の効果ID,回数)
 summon:(x,id,n,st)=>{for(let k=0;k<n;k++){const e=mkE(id);if(st)addSt(e,st);G.es.push(e);roll1(e);emit('summoned',e)}},   // 召喚(出した敵に状態を付けられる)
 mv:async x=>{const o=Z.lane.map((L,j)=>L[0]?{t:(j+1)+'列: '+L[0].n,v:j}:0).filter(Boolean);const j=await tpCard('捨て札へ移すカードを選ぶ',o.map(q=>Z.lane[q.v][0]),true).then(k=>k==null?null:o[k].v);if(j==null)return 0;const dc=Z.lane[j][0];toDisc(dc);emit('effDisc',dc);refill(j);await bomb(dc);if(j==x.tl)x.r=2},
 pick:async(x,k,n,mode,cancel,out,zone)=>{const a=zone=='捨て札'?Z.disc.filter(c=>condOK(c,k)).map(c=>({c})):fieldCards(k),got=[],m=Math.min(Math.floor(nv(n)),a.length);
  for(let i=0;i<m;i++){if(mode=='rnd')got.push(a.splice(rand()*a.length|0,1)[0]);else{const j=zone!='捨て札'?await tpCard('カードを選ぶ('+(i+1)+'/'+m+')',a.map(o=>o.c),!!cancel):await choose('カードを選ぶ('+(i+1)+'/'+m+')',a.map((o,q)=>({t:(o.j==null?'':(o.j+1)+'列'+(o.d+1)+'段: ')+o.c.n,v:q})),!cancel);if(j==null)return 0;got.push(a.splice(j,1)[0])}}
  for(const o of got){x.k=o.c;await OPS[out[0]](x,...out.slice(1).map(nv))}},   // selは全部選んでから出力する(キャンセルすると何も起きずカード不発)
 toDeck:x=>{const c=x.k;move(c,'deck');const d=Z.deck;d.splice(d.indexOf(c),1);d.splice(rand()*(d.length+1)|0,0,c);fillVac()},   // x.k(選ばれたカード)を山札のランダムな位置に加え、場に空きがあれば補充する
 ifTurn:async(x,n,out)=>{if(G.turn>=nv(n)){x.k=x.c;await OPS[out[0]](x,...out.slice(1).map(nv))}},   // ターンがn以上なら、このカード自身に出力の部品を出す
 endSt:(x,tag,t)=>TG(x,t,'パーティ').forEach(o=>{Object.keys(o.st).forEach(id=>{if(ST[id]&&(ST[id].tag||[]).includes(tag))delete o.st[id]});Object.keys(o.st.nx||{}).forEach(id=>{if((NEXT[id].tag||[]).includes(tag))delete o.st.nx[id]})}),   // タグ(例:'バフ')が付いた状態を終了させる
 pw:(x,n)=>{const v=x.k.pw[0];if(v)v.m.push(n)},   // x.k(選ばれたカード)の威力を+n%(マイナスで下げる)。その戦闘中ずっと
 pw1:(x,n)=>{const c=x.k,v=c.pw[0];if(!v)return;v.m.push(n);(c.once=c.once||[]).push({v,m:n})},   // 同じく威力+n%。そのカードを次にプレイするまで(使うと元に戻る)
 pwRate:(x,n)=>{const v=x.k.pw[0];if(v)v.m.push(v.b*n/100)},   // 威力を、元の基準値×n%だけ足す。重複しても基準値から足し算(100に+20%が2つ→140)
 pwRate1:(x,n)=>{const c=x.k,v=c.pw[0];if(!v)return;const m=v.b*n/100;v.m.push(m);(c.once=c.once||[]).push({v,m})},   // 同じく一回限り(次にプレイするまで)
 staPw:(x,k)=>{const n=Math.max(1,G.en+(G.pc||0));x.c.pw=[V(rd(k/n))]},   // 技威力%=k÷n。n=カードのコストを払う前のスタミナ(G.pc=今回払ったコスト。take()が入れる。ストックから使う時は0)。最低1
};
async function run(ops,x){x.r=1;for(const [n,...a] of ops)if(await OPS[n](x,...a)===0)return 0;return x.r}   // 戻り値 0=中止, 1=成功, 2=身構えで取得札自身を捨てた
