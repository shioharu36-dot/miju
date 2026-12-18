function menu(){document.getElementById('ch').innerHTML='';document.getElementById('app').innerHTML=bar('home()','敵を選ぶ')+Object.entries(FIGHT).filter(([k])=>k!='c').map(([k,f])=>'<button class="p" style="width:100%;margin:4px 0;font-size:15px" onclick="init(\''+k+'\')"><b>'+f.n+'</b></button>').join('')}
/* 編成画面: 6体から1〜4体を選ぶ */
function team(){SEL=[...PARTY];NMI=-1;NME='';teamUI()}
const tog=i=>{const k=SEL.indexOf(i);if(k>=0)SEL.splice(k,1);else if(SEL.length<4)SEL.push(i);teamUI()};
/* 個体の名前(編成画面で付ける): 半角1・全角2で数え、IND.nameMax(20)まで */
const IND={nameMax:V(20)};let NMI=-1,NMV='',NME='';
const nameLen=t=>[...t].reduce((a,c)=>a+(/[\u0020-\u007e\uff61-\uff9f]/.test(c)?1:2),0),esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nmOpen=i=>{NMI=i;NMV=CH[i].n;NME='';teamUI()},nmCancel=()=>{NMI=-1;NME='';teamUI()};
const nmSave=()=>{const v=document.getElementById('nm').value.trim(),m=val(IND.nameMax);NMV=v;
 if(!v)NME='名前を入力してください';else if(/[<>&"'`]/.test(v))NME='使えない文字: &lt; &gt; &amp; " \' `';else if(nameLen(v)>m)NME='長すぎます(半角1・全角2で数えて'+m+'まで。今は'+nameLen(v)+')';else{CH[NMI].n=v;UNITS[NMI].n=v;NMI=-1;NME=''}teamUI()};
let CHI=-1;   // キャラ詳細を開いているキャラ番号(-1なら編成一覧)
const chBtn=(t,f,dis)=>'<button class="p" style="min-height:40px;'+(dis?'opacity:.5':'')+'" onclick="'+f+'">'+t+'</button>';
const slotBox=(i,label)=>'<div style="flex:1;min-width:0;border:2px solid var(--fg);border-radius:8px;padding:6px 2px;text-align:center;font-size:12px;min-height:56px">'+label+'</div>';
let SWAP=-1;   // 入れ替えモード: 編成していないキャラの番号(-1なら通常)
const iCard=(nm,sub,o)=>'<button class="p" style="min-height:76px;padding:4px 2px;font-size:12px'+(o.dim?';opacity:.6':'')+(o.sw?';border:3px solid #2f8cff':'')+'" onclick="'+o.f+'"><div style="position:relative;height:34px;border:1px dashed var(--fg);margin-bottom:3px">'+(o.chk?'<span style="position:absolute;right:2px;top:0">✔</span>':'')+'</div>'+(nm?'<b>'+nm+'</b>':'')+(sub?'<br>'+sub:'')+'</button>';   // パーティ枠・キャラ一覧・ナチュリファクトで共通のアイコン付きカード
const g4='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:6px">';
function teamUI(){if(CHI>=0)return charaUI(CHI);
 const nat=NATU.map(n=>iCard(n!=null?NDUM[n]:'','',{f:'natuOpen()'})).join('');
 const slots=[0,1,2,3].map(k=>{const c=SEL[k]!=null?CH[SEL[k]]:null;return iCard(c?esc(c.n):'',c?starT(c.star||0):'',{f:'slotTap('+k+')',sw:SWAP>=0})}).join('');
 const grid=CH.map((c,i)=>{const s=SEL.includes(i);return iCard(esc(c.n),starT(c.star||0),{f:'charaTap('+i+')',dim:s,chk:s,sw:SWAP==i})}).join('');
 document.getElementById('app').innerHTML=bar('home()','編成')+
  '<div style="position:sticky;top:0;background:var(--pn);z-index:5;padding:6px 0;border-bottom:1px solid var(--fg)">'+g4+nat+'</div>'+g4+slots+'</div></div>'+
  g4+grid+'</div>'}
function charaTap(i){if(SEL.includes(i)){CHI=i;NMI=-1;NME='';teamUI();return}   // 編成中のキャラ: キャラページ
 SWAP=SWAP==i?-1:i;teamUI()}   // 編成していないキャラ: 入れ替えモード(もう一度で取消)
function slotTap(k){if(SWAP>=0){if(k<SEL.length)SEL[k]=SWAP;else if(SEL.length<4)SEL.push(SWAP);SWAP=-1;PARTY=[...SEL];teamUI();return}
 if(SEL[k]!=null)charaOpen(SEL[k])}
function charaOpen(i){CHI=i;NMI=-1;NME='';teamUI()}
function chBack(){CHI=-1;NMI=-1;NME='';teamUI()}
function chGrowth(i){CHI=-1;growUnit(i,'team')}
function charaUI(i){const c=CH[i],sn=SPECIES[UNITS[i].sp].n;
 const nm=NMI==i?'<div class="lg"><input id="nm" value="'+esc(NMV)+'" style="width:60%"> <button class="p" onclick="nmSave()">決定</button> <button class="p" onclick="nmCancel()">やめる</button><div style="color:#c33">'+NME+'</div></div>':'';
 document.getElementById('app').innerHTML=bar('chBack()',esc(c.n))+
  '<div style="display:flex;gap:10px;align-items:center"><div style="width:90px;height:90px;border:2px solid var(--fg);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px"></div><div><h3 style="margin:0">'+esc(c.n)+'</h3>'+starT(c.star||0)+'</div></div>'+
  
  '<div style="display:flex;gap:6px">'+chBtn('名前を付ける','nmOpen('+i+')')+chBtn('育成','chGrowth('+i+')')+'</div>'+nm}
let NATU=[null,null,null,null],NSW=-1;   // 装備中のダミー番号(4枠) / 入れ替えモード中のダミー番号
const NDUM=[1,2,3,4,5,6,7,8].map(n=>'ダミー'+n);
function natuOpen(){
 const slots=NATU.map((n,k)=>iCard(n!=null?NDUM[n]:'','',{f:'natuSlot('+k+')',sw:NSW>=0})).join('');
 const grid=NDUM.map((nm,i)=>{const e=NATU.includes(i);return iCard(nm,'',{f:'natuTap('+i+')',dim:e,chk:e,sw:NSW==i})}).join('');
 document.getElementById('app').innerHTML=bar('natuBack()','ナチュリファクト装備')+
  '<div style="position:sticky;top:0;background:var(--pn);z-index:5;padding:6px 0;border-bottom:1px solid var(--fg)">'+g4+slots+'</div></div>'+g4+grid+'</div>'}
function natuTap(i){if(NATU.includes(i)){NATU[NATU.indexOf(i)]=null;NSW=-1}else NSW=NSW==i?-1:i;natuOpen()}
function natuSlot(k){if(NSW>=0){NATU[k]=NSW;NSW=-1}else NATU[k]=null;natuOpen()}
function natuBack(){NSW=-1;teamUI()}
