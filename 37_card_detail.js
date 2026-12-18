/* ===== カード詳細: 1枚のカードの説明を1か所で作る。「基本効果(ダメージ・バリア・回復・状態異常と計算の内訳)」+「特殊効果」+使用条件+キーワード解説。
   フィールドのカード・状況パネル・デッキから全画面で開く。cdHtml(c,true)=全部 / cdHtml(c,false)=一覧用(計算とキーワード解説なし) ===== */
const ENN={vanish:'消滅',exhaust:'使い捨て',keep:'維持',keepT:'維持',bomb:'誘爆',costDown3:'コスト減少'};   // 強化(付与)の表示名
const pct=v=>rd(v*100);
const lvKw=(k,t,s)=>()=>t+'Lv1〜3で'+s+[1,2,3].map(L=>pct(LVT[k][L])).join('% / '+s)+'%。';   // バフ・デバフ6種の説明
const KWD={'威力':'ダメージ・バリアの強さ(%)。攻撃力または防御力に掛けて計算する。','バリア':'ダメージをHPより先に受け止める。','持続バリア':'通常のバリアの後に削られ、指定ターン(または破壊されるまで)残る。',
  '増強':lvKw('up','与ダメージが増える。','+'),'弱化':lvKw('down','与ダメージが減る。','-'),'被ダメージ増加':lvKw('ddown','受けるダメージが増える。','+'),'被ダメージ減少':lvKw('dred','受けるダメージが減る。','-'),'バリア強化':lvKw('bup','バリアを得る量が増える。','+'),'バリア脆化':lvKw('bdown','バリアを得る量が減る。','-'),
 '消滅':'使った時、または捨てられた時に、ゲームから取り除かれる(戦闘中は戻らない)。','使い捨て':'使った後に取り除かれる(捨てられた時は捨て札へ行く)。','維持':'ターン終了のスライドで捨てられず、全シャッフルでも山札に戻らない。','維持(1ターン)':'次のターン終了のスライドでは捨てられない。そのスライドの後に維持は外れる。','コスト減少':'このカードを取る時のコストが下がる。',
 '誘爆':'カードの効果(スライドを除く)で捨てられると、スタミナを使わずにプレイされ、捨てられる。消滅が付いていれば消滅する。','パッシブ':'使うとその戦闘中ずっと有効になる。重ねると別々に発動する。','デブリ':'効果のない妨害カード。場や山札を圧迫する。','スタミナ(E)':'カードを取る(使う)ための資源。','シャッフル':'捨て札と場のカードを山札に戻して混ぜる(維持付きは戻らない)。','盟約':'次に使う攻撃カードのダメージが増える(回数制)。',
 '試作':'試作中のカード。仕様が変わることがある。','通常攻撃':'ラベル。一部のナチュリファクトの効果対象になる。','妨害':'ラベル。プレイヤーに不利なカード。'};
const kwTxt=k=>{const v=KWD[k];return typeof v=='function'?v():v};
const tgTxt=t=>t=='敵全体'?'敵全体':t=='敵ランダム'?'ランダムな敵':'敵1体';
/* 基本効果に入らない部品の説明は、36b_card_text.js の ef(面と詳細で同じ型を使う) */
/* カード1枚の詳細データ(戦闘中は本物のP、戦闘外は仮のPで計算する=withPの中で呼ぶ) */
const cdBuild=c=>{staSync(c);const ops=lvGroup(c.ops||[]),basic=[],sp=[],kw=[],add=k=>{if(!kw.includes(k))kw.push(k)},pw=c.pw&&c.pw[0],mb=Math.round(mulBox(P,c)*100)/100,hi=ops.findIndex(q=>q[0]=='hit'||q[0]=='hitD');let lt='';
 add('スタミナ(E)');if(pw)add('威力');
 ops.forEach((q,qi)=>{const k=q[0];if(k=='tgt'||k=='staPw')return;   // staPw(炎の刃角)は追加の文を出さない
  if((k=='hit'||k=='hitD')&&(pw||c.blm)){lt=hitTg(q,c);const n=typeof q[2]=='number'?q[2]:1,ad=(c.rev?val(c.rev)*(P.st.defUsed||0):0)+(isLab(c,'通常攻撃')?nrv('wakizashi'):0);
   basic.push({m:hitTx(q,c),
    c:c.blm?'(現在のバリア '+(P.bl+pbSum())+') × 倍率 '+val(c.blm)+' × バフ補正 '+mb:'(攻撃力 '+statv(c.o,'atk')+(ad?' + 加算 '+ad:'')+') × 威力 '+val(pw)+'% × バフ補正 '+mb,
    t:'対象: '+tgTxt(q[1])+(!q[1]||q[1]=='敵'?'(使う時に選ぶ)':'')});if(k=='hitD')sp.push('非アタック性ダメージ。相手のバリアを無視して直接HPに与える')}
  else if((k=='block'||k=='blockKeep')&&pw){add('バリア');if(k=='blockKeep')add('持続バリア');
   basic.push({m:balTx(k,c),c:'(防御力 '+statv(c.o,'def')+') × 威力 '+val(pw)+'% × バリア倍率 '+val(CFG.bmul),t:k=='blockKeep'?(!q[1]||q[1]>=99?'破壊されるまで残る':q[1]+'ターン残る'):'対象: パーティ'})}
  else if(k=='heal'&&c.hl!=null)basic.push({m:healTx(c),c:'最大HP '+maxHp()+' × '+(Math.round(c.hl*10)/10)+'%',t:'対象: パーティ'});
  else if(k=='lv'){const Ls=[].concat(q[2]);add(LVN[q[1]]);basic.push({m:ph(lvP(q,lt)),c:Ls.map(L=>'Lv'+L+': '+LVE[q[1]][0]+' '+LVE[q[1]][1]+pct(LVT[q[1]][L])+'%').join(' / '),t:'対象: '+(q[4]||'パーティ')})}
  else{const e=ef(q,c,qi,hi,add);if(e){const d=e.d||(e.p?ph(e.p):'');if(d)sp.push(d);if(e.s)sp.push(e.s)}}});
 if(c.rev)sp.push('逆罰: そのターンに使った防御カード1枚ごとに、攻撃力に+'+val(c.rev));
 (c.en||[]).forEach(k=>add(ENN[k]||ENCH[k].n));labShow(c).forEach(l=>{if(KWD[l])add(l)});if(c.id=='junk')add('デブリ');
 return {basic,sp,req:c.req&&NEED[c.req]?NEED[c.req].msg:'',kw:kw.filter(k=>KWD[k])}};
const cdHtml=(c,full)=>withP(()=>{const d=cdBuild(c),co=cost('take',c),lab=labShow(c),sub=x=>x?'<div class="lg">'+x+'</div>':'',h4=t=>'<h4 style="margin:10px 0 2px">'+t+'</h4>';
 const head='<div><b style="font-size:17px">'+c.n+'</b>'+(c.o!=null?'('+CH[c.o].n+')':'')+'</div><div class="lg">コスト '+(c.allE?'ALL':co+'E'+(co!=val(c.co)?'(基準 '+val(c.co)+')':''))+(lab.length?' ／ '+lab.join('・'):'')+((c.en||[]).length?' ／ '+c.en.map(k=>ENN[k]||ENCH[k].n).join('・'):'')+(c.up&&T[c.up]?' ／ 強化後: '+T[c.up].n:'')+'</div>';
 const bas=d.basic.map(b=>'<div style="margin:3px 0"><b>'+b.m+'</b>'+(full?sub(b.c)+sub(b.t):'')+'</div>').join('')||'<div class="lg">なし</div>';
 const spl=d.sp.map(t=>'<div style="margin:3px 0">・'+t+'</div>').join('')||'<div class="lg">なし</div>';
 const req=d.req?'<div style="margin:3px 0">使用条件: '+d.req+'</div>':'';
 return head+h4('基本効果')+bas+h4('特殊効果')+spl+(full?(d.req?h4('使用条件')+'<div style="margin:3px 0">'+d.req+'</div>':'')+h4('キーワード')+d.kw.map(k=>'<div style="margin:3px 0"><b>'+k+'</b>: '+kwTxt(k)+'</div>').join(''):req)});
let CDC=null;const CDL=[];   // CDC=いま開いているカード / CDL=一覧からタップで開くための登録(一覧を作り直すたびに空にする)
const cdReg=c=>CDL.push(c)-1;
const cdRender=()=>{document.getElementById('cdPanel').innerHTML='<div style="max-width:480px;margin:0 auto;padding:calc(10px + env(safe-area-inset-top,0px)) 10px calc(24px + env(safe-area-inset-bottom,0px))"><button style="float:right;padding:6px 14px" onclick="cdClose()">✕ 閉じる</button><h3 style="margin:4px 0">カード詳細</h3>'+cdHtml(CDC,true)+'</div>'};
const cdOpen=c=>{CDC=typeof c=='number'?CDL[c]:c;if(!CDC)return;document.getElementById('cdPanel').style.display='block';cdRender()};
const cdClose=()=>{document.getElementById('cdPanel').style.display='none'};
