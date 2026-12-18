/* ===== スカウト(段階1): 倒した敵が個体値つきで報酬画面に並び、ボックス(CRS.box)に入れる。コースクリアで全員入手(仮の確定成功。ガチャは次の段階)。持ち味は枠だけ(tr=[])。新しい種類は持ちカード・必殺技なし、基準ステータスは初期キャラと同じ ===== */
const scCand=()=>G.es.flatMap(e=>e.members?e.members.filter(m=>!ENEMY[m.id].noScout).map(m=>rollInd(m.id,EPT.strong)):ENEMY[e.id].noScout?[]:[rollInd(e.id)]);   // 敵パーティは4体それぞれがスカウト候補(星が出やすい)   // スカウト対象=倒した敵。敵表で noScout:1 の敵は除く
const rollInd=(id,bo=1)=>{const S=SCOUT.star,W=S.map((x,k)=>val(x.w)*(k?bo:1)),tot=W.reduce((a,x)=>a+x,0),up={},st={};   // HP・攻撃力・防御力それぞれで星(0〜3)を抽選し、その星の上振れを振る
 ['hp','atk','def'].forEach(x=>{let r=rand()*tot,k=0;while(k<S.length-1&&r>=W[k]){r-=W[k];k++}st[x]=k;up[x]=Math.round((val(S[k].c)+(rand()*2-1)*val(S[k].r))*10)/10});
 return {id,n:ENEMY[id].n,star:st.hp+st.atk+st.def,st,up,tr:[]}};
const spOf=id=>{let i=SPECIES.findIndex(x=>x.src==id);if(i<0){SPECIES.push(mkSpecies({n:ENEMY[id].n,src:id,cards:[]}));i=SPECIES.length-1}return i};
const gainInd=d=>{const u={sp:spOf(d.id),n:d.n,mul:{hp:1+d.up.hp/100,atk:1+d.up.atk/100,def:1+d.up.def/100},tr:d.tr,star:d.star};UNITS.push(u);CH.push(mkCH(u));{const c=CH[CH.length-1];ST0.push({hp:c.hp.b,atk:c.atk.b,def:c.def.b})}return CH.length-1};   // ST0=開発者画面のリセット用の元の値。スカウトした個体にも持たせる

const sg=x=>(x>=0?'+':'')+x+'%',starT=n=>n>0?' ⭐︎'+n:'',indTxt=d=>'<b>'+d.n+starT(d.star)+'</b> HP'+sg(d.up.hp)+' 攻'+sg(d.up.atk)+' 防'+sg(d.up.def);
/* スカウト画面: カード・ナチュリファクトの選択が終わったあとに出る(G.scv=画面の状態)。一覧 → 詳細(入れる/入れ替える/外す/入れない)。入れ替えは、外す個体を選ぶ画面を挟む */
const indN=d=>'<b>'+d.n+starT(d.star)+'</b>';   // 一覧では名前と⭐︎だけ(ステータスは詳細画面と入れ替え画面で見せる)
const indDet=d=>'<b>'+d.n+starT(d.star)+'</b><br>HP'+starT(d.st.hp)+' '+sg(d.up.hp)+'<br>攻撃力'+starT(d.st.atk)+' '+sg(d.up.atk)+'<br>防御力'+starT(d.st.def)+' '+sg(d.up.def)+'<br>持ち味: なし(未実装)';
const toSc=()=>{G.rew=null;G.rew2=null;G.scv={t:'list'};render()},scGo=v=>{G.scv=v;render()},scDone=()=>{G.scv=null;if(G.boss){G.boss=0;if(CRS.ex&&CRS.ex.L<EXP.layers){G.scv={t:'go'};render();return}courseFin();return}adv()};
const scAdd=i=>{CRS.box=CRS.box||[];if(CRS.box.length<val(SCOUT.box))CRS.box.push(G.sct[i]);scGo({t:'list'})},scOut=i=>{CRS.box.splice(i,1);scGo({t:'list'})},scSwap=j=>{CRS.box[j]=G.sct[G.scv.i];scGo({t:'list'})};
const scoutScr=()=>{const v=G.scv,b=CRS.box=CRS.box||[],n=val(SCOUT.box),bt=(t,f)=>'<button class="p" style="width:80%;margin:3px 0" onclick="'+f+'">'+t+'</button>',h='<div style="margin:8px 0;font-weight:700">スカウト</div>',L="scGo({t:'list'})";
 if(v.t=='go')return h+'<div class="lg">第'+CRS.ex.L+'層クリア! 進むと次の層へ。帰還するとボックスの個体を入手します(仮: 全員成功)。</div><div class="lg">ボックス '+b.length+'/'+n+' / 養貨 '+CRS.coin+' / 遠征XP '+(CRS.xp||0)+'</div>'+bt('進む(第'+(CRS.ex.L+1)+'層へ)','exNext()')+bt('帰還する','courseFin()');
 if(v.t=='det'){const d=v.src=='b'?b[v.i]:G.sct[v.i];return h+'<div class="lg">'+indDet(d)+'</div>'+(v.src=='b'?bt('ボックスから外す','scOut('+v.i+')')+bt('戻る',L):(b.length>=n?bt('入れ替える',"scGo({t:'swap',i:"+v.i+"})"):bt('ボックスに入れる','scAdd('+v.i+')'))+bt('入れない',L))}
 if(v.t=='swap')return h+'<div class="lg">外す個体を選ぶ(新しい個体: '+indTxt(G.sct[v.i])+')</div>'+b.map((d,j)=>bt(indTxt(d),'scSwap('+j+')')).join('')+bt('やめる',"scGo({t:'det',src:'c',i:"+v.i+"})");
 return h+'<div class="lg">ボックス '+b.length+'/'+n+'</div>'+b.map((d,j)=>bt(indN(d),"scGo({t:'det',src:'b',i:"+j+"})")).join('')+'<div class="lg">倒した敵</div>'+G.sct.map((d,i)=>b.includes(d)?'':bt(indN(d),"scGo({t:'det',src:'c',i:"+i+"})")).join('')+'<button class="end" onclick="scDone()">スカウトを終えて次へ</button>'};
