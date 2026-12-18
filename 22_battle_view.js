/* ===== 画面 ===== */
/* カードの効果表記(戦闘・報酬・パネルなど共通): 今の実数で「ダメージ・バリア・回復・状態異常」の順に並べ、最後に追加効果の文(36b_card_text.js の ef)を付ける */
const lvLine=(k,L,t,tg)=>'Lv'+L+LVN[k]+'('+t+'T'+(tg&&tg!='敵'?'・'+tg:'')+')';
const fx=c=>{if(!(c.ops&&c.ops.length))return '効果なし';staSync(c);
 const ops=lvGroup(c.ops),pw=c.pw&&c.pw[0],b=[],x=[],hi=ops.findIndex(q=>q[0]=='hit'||q[0]=='hitD');let lt='';   // b=基本効果(ダメージ・バリア・回復・状態)、x=追加効果。文の型は 36b_card_text.js。lt=直前のダメージの対象
 ops.forEach((q,qi)=>{const k=q[0];
  if((k=='hit'||k=='hitD')&&(pw||c.blm)){lt=hitTg(q,c);b.push([0,hitP(q,c)])}
  else if((k=='block'||k=='blockKeep')&&(pw||c.blm))b.push([1,balP(k,c)]);
  else if(k=='heal'&&(c.hl!=null||c.healB))b.push([2,healP(c)]);
  else if(k=='lv')b.push([3,lvP(q,lt)]);
  else{const e=ef(q,c,qi,hi);if(e&&e.p)x.push(e.p)}});
 return join2(b.sort((a,z)=>a[0]-z[0]).map(a=>a[1]).concat(x))||'効果なし'};
/* 敵の行動の表記(カードと同じ並び): 行動名 ダメージ・バリア・追加するカード・状態 */
const eDmg=(e,q,a)=>rd(eatk(e,q[3]!=null?{pw:V(q[3])}:a)*takenBox(P));   // 敵の1回の攻撃ダメージ(敵の増強・弱化に加え、パーティの被ダメ増減も反映。バリアで防ぐ前)
const eTotal=()=>alive().reduce((s,e)=>s+(e.st.idle?0:eviews(e).reduce((t,v)=>t+(v.sk||!v.act?0:(v.act.ops||[]).reduce((u,q)=>u+(q[0]=='hit'&&q[1]=='パーティ'&&(q[3]!=null||v.act.pw)?eDmg(v,q,v.act)*(typeof q[2]=='number'?q[2]:1):0),0)),0)),0);   // 今のターンの敵全員の総攻撃ダメージ(複数回攻撃・敵パーティの全メンバーを合算)
const actTxt=(e,a)=>{const p=[];(a.ops||[]).forEach(q=>{const k=q[0];
  if(k=='hit'){const n=typeof q[2]=='number'?q[2]:1;if(q[3]!=null||a.pw)p.push('ダメージ '+eDmg(e,q,a)+(n>1?'×'+n:''))}
  else if(k=='block'){if(q[2]!=null||a.pw)p.push('バリア '+pow(e.def,q[2]!=null?V(q[2]):a.pw))}
  else if(k=='eheal')p.push('回復 '+q[2]+'%');
  else if(k=='add'||k=='addDeck')p.push(T[q[1]].n+(q[2]||1)+'枚');
  else if(k=='st')p.push((q[1]=='ritual'?'毎ターン攻撃力+':q[1]+'+')+q[2]);
  else if(k=='lv')p.push(lvLine(q[1],q[2],q[3],q[4]))});
 return a.n+(p.length?' '+p.join('・'):'')};
const labShow=c=>(c.lab||[]).filter(l=>l!='コモン'&&l!='レア');   // 表示するラベル(コモン・レアは出さない。中身の判定にはそのまま使う)
const cl=c=>'<b>'+c.n+(c.o!=null?'('+CH[c.o].n+')':'')+'</b><br>'+(labShow(c).length?'<i>'+labShow(c).join('・')+'</i> ':'')+fx(c)+' /'+(c.allE?'ALL':(val(c.co)-cd(c))+'E')+((c.en||[]).length?'<br>['+c.en.map(k=>ENCH[k].n).join('・')+']':'');
const cnt=a=>{const m={};a.forEach(c=>m[c.n]=(m[c.n]||0)+1);return Object.entries(m).map(([k,v])=>k+'×'+v).join(' ')||'なし'};
const spVal=o=>{const id=SP[o],s=RUN.sp[o],c=mk(id,o),m=val(c.mul[Math.max(s.lv,1)-1])*frM('sp');c.pw=[V(rd(val(c.base)*m))];if(c.healB)c.hl=val(c.healB)*m;   // 今のLvの威力(useSpと同じ計算)。Lv0はLv1になったときの値
 return (s.lv<1?'(Lv1)':'')+(c.t=='b'?'バリア'+amt(c)+'・回復'+rd(maxHp()*c.hl/100):'ダメージ'+amt(c))};
const spBar=()=>'<div class="g5" style="grid-template-columns:repeat(4,1fr)">'+PARTY.map(o=>{const id=SP[o],s=RUN.sp[o],n=CH[o].n;
 if(!id)return '<button class="c" disabled>'+n+'<br>準備中</button>';
 const t=T[id],mx=s.lv>=t.need.length;
 return '<button class="c big" '+(s.lv<1||t.auto?'disabled':'data-sel="p:'+o+'"')+'><b>'+t.n+'('+n+')</b><br>Lv'+s.lv+(t.auto?'・自動':'')+(mx?' MAX':'')+'<br>'+(mx?'':s.pt+'/'+t.need[s.lv]+'pt')+'<br>'+spVal(o)+'</button>'}).join('')+'</div>';
function render(){
 let h='<div class="hd"><span>総HP '+P.hp+'/'+maxHp()+'</span><span>バリア '+P.bl+(pbSum()?'+持続'+pbSum():'')+'</span><b>E '+G.en+'/'+val(CFG.en)+'</b><span>T'+G.turn+'</span><span>敵の総攻撃 '+eTotal()+'</span>'+(G.es[0]&&(G.es[0].lab||[]).length?'<span>'+G.es[0].lab.join('・')+'</span>':'')+lvUI(P)+(P.st.disc?'<span>取得コスト-'+P.st.disc+'中</span>':'')+Object.keys(P.st.nx||{}).map(id=>'<span>'+NEXT[id].n+'中(残'+P.st.nx[id]+')</span>').join('')+'</div>';
 h+='<div class="g2">'+G.es.map(e=>'<div data-uid="'+e.uid+'" data-en="'+e.uid+'" class="p'+(e.dead?' dead':'')+'">'+e.n+' HP '+e.hp+'/'+e.mhp+(e.dead?'':(stTxts(e,true).length?'<br>'+stTxts(e,true).join('・'):''))+'<br>'+(e.dead?'撃破':'次: '+eNext(e))+'</div>').join('')+'</div>';
 h+='<div id="fld" class="g5" style="grid-template-columns:repeat('+val(CFG.cols)+',1fr)">';
 for(let r=val(CFG.rows)-1;r>=0;r--)for(let l=0;l<val(CFG.cols);l++){const c=Z.lane[l][r];
  h+=c?'<button data-uid="'+c.uid+'" data-lp="'+c.uid+'" class="c '+c.k+(r?' dis':' bt')+'" '+(r?'':'data-sel="f:'+l+'"')+'>'+cl(c)+'</button>':'<div class="c e"></div>'}
 h+='</div><div class="lg" id="gmsg">'+G.msg+'</div>';
 if(!TUT)h+=spBar();   // チュートリアルでは必殺技を出さない
 h+='<div class="g3">'+Array.from({length:val(CFG.hand)},(_,i)=>{const c=Z.hand[i];return c?'<button data-uid="'+c.uid+'" data-lp="'+c.uid+'" data-sel="h:'+i+'" data-slot="'+i+'" class="c '+c.k+'" style="min-height:44px">'+c.n+'<br>'+fx(c)+'</button>':'<div data-slot="'+i+'" class="c e" style="min-height:44px">ストック(空)</div>'}).join('')+'</div>';
  h+='<button class="end" onclick="A(\'e\')">ターン終了(スライド)</button>';
 if(SHUF.mode=='btn')h+='<button class="end" '+(shufOK()?'onclick="A(\'x\')"':'disabled')+'>'+shufLabel()+'</button>';
 h+='<details><summary>山札 '+Z.deck.length+' / 捨て札 '+Z.disc.length+(G.pend?' (補充待ち)':'')+(Z.up.some(a=>a.length)?' / 隠れ '+Z.up.map(a=>a.length).join('・')+'枚':'')+'</summary>山札: '+cnt(Z.deck)+'<br>捨て札: '+cnt(Z.disc)+'</details>';
 if(G.fx)h+='<div style="position:fixed;top:30%;left:50%;transform:translateX(-50%);background:#000c;color:#fff;padding:8px 18px;border-radius:8px;font-weight:bold;z-index:5">'+G.fx+'</div>';
 if(G.over&&!G.hold)h+='<div class="ov">'+G.over+(G.got&&G.got.length?'<div class="lg">スカウト成功: '+G.got.map(o=>CH[o].n+starT(CH[o].star)).join('、')+'</div>':'')+(G.tr?tutRewUI():G.rew?rewUI():G.rew2?rewUI2():G.scv?scoutScr():'')+'<button onclick="home()" style="font-size:18px;padding:10px 20px">ホームへ</button></div>';
 document.getElementById('app').innerHTML=h;afterRender()}
