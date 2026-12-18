/* ===== ステータスパネル: 右上の「状況」ボタンで、どの画面でも開く。ui〜は表示の部品(HTML文字列を返す)で、他の画面にも埋め込める ===== */
const withP=f=>{const sv=P;if(!G)P={hp:0,bl:0,st:{},pb:[]};try{return f()}catch(e){return '(表示できません)'}finally{P=sv}};   // 戦闘外でもカードの数値を出すため、戦闘外は仮のPで計算する
const inBt=()=>!!(G&&!G.over&&P);   // 戦闘中か(報酬・スカウト画面は含まない)
const BOXS='border:1px solid var(--bd);border-radius:6px;padding:6px;margin:4px 0';
const uiHp=()=>'<div>パーティHP '+(inBt()?P.hp:CRS?CRS.hp:maxHp())+'/'+maxHp()+(inBt()?'　バリア '+P.bl+(pbSum()?'+持続'+pbSum():''):'')+'</div>';
const uiParty=()=>PARTY.map(o=>{const c=CH[o],g=grOf(o),sv=k=>{const b=rd(val(c[k])),n=statv(o,k);return n+(n!=b?'(出撃時'+b+' '+(n>b?'+':'')+(n-b)+')':'')};
 return '<div style="'+BOXS+'"><b>'+c.n+starT(c.star)+'</b> <span class="lg">育成Lv HP'+g.lv.hp+' 攻撃'+g.lv.atk+' 防御'+g.lv.def+'</span><div>HP '+sv('hp')+'<br>攻撃力 '+sv('atk')+'<br>防御力 '+sv('def')+'</div></div>'}).join('');
const uiBuff=()=>{if(!inBt())return '<div class="lg">戦闘中に表示されます</div>';
 const a=[...lvTxts(P),...(P.st.disc?['取得コスト-'+P.st.disc+'中']:[]),...Object.keys(P.st.nx||{}).map(id=>NEXT[id].n+'中(残'+P.st.nx[id]+')')];return '<div>'+(a.join('・')||'なし')+'</div>'};
const RES=[{n:'養貨',v:()=>CRS?CRS.coin:null},{n:'遠征XP',v:()=>CRS?CRS.xp||0:null},{n:'ボックス',v:()=>CRS?(CRS.box||[]).length+'/'+val(SCOUT.box):null},{n:'育成XP',v:()=>GR.xp},{n:'ジェム',v:()=>GEM.n}];   // 持ち物の表。素材や新しい報酬アイテムは、ここに1行足せば表示される(v=今の値を返す。nullなら表示しない)
const uiRes=()=>'<div style="'+BOXS+'">'+RES.map(r=>({n:r.n,v:r.v()})).filter(r=>r.v!=null).map(r=>r.n+' '+r.v).join('　')+'</div><div class="lg">素材: なし(準備中)</div>';
const uiFr=()=>'<div>'+(CRS&&frTxt()?frTxt():'なし')+'</div>';
const uiNR=()=>CRS&&(CRS.nr||[]).length?CRS.nr.map(id=>{const r=NR.find(x=>x.id==id);return '<div style="'+BOXS+'"><b>'+r.n+'</b><br>'+r.d+'</div>'}).join(''):'<div class="lg">なし</div>';
const deckCards=()=>CRS&&CRS.deck?CRS.deck:buildDeck();
