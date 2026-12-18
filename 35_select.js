/* ===== タップ選択版: カードを選ぶ(黄枠) → 置き場所をタップ。対象の敵は「押したまま動かして、離した敵」で決定 ===== */
let SEL2=null;   // 選択中 {t:'f'(場の下段)|'h'(ストック)|'p'(必殺技), i}
let TP=null;     // 使用中の追加選択 {mode:'enemy'|'card', res, cards, cancel}
let OV=null;     // 拡大表示 {kind:'pair'|'big'}
let PR=null,PRE=null,PLAYING=null,TCX=0;   // PR=押下中 PRE=先に決めた敵 PLAYING=使用中のカード TCX=やめて戻す印
const LPMS=500,XC={};
const $i=id=>document.getElementById(id);
const selC=()=>{const s=SEL2;if(!s)return null;return s.t=='f'?(Z.lane[s.i]||[])[0]:s.t=='h'?Z.hand[s.i]:(SP[s.i]?mk(SP[s.i],s.i):null)};
const needsTgt=c=>!!(c&&c.ops&&c.ops.some(q=>q[0]=='tgt'))&&alive().length>1;   // 敵1体なら対象選びは不要
const byUid=u=>{u=String(u);return[...Z.lane.flat(),...Z.hand,PLAYING,...Object.values(XC)].find(c=>c&&String(c.uid)==u)};
const cdOn=()=>['cdPanel','stPanel'].some(id=>getComputedStyle($i(id)).display!='none');
const msgNow=s=>{G.msg=s;const o=$i('gmsg');if(o)o.textContent=s};
const enemyMode=()=>!OV&&((TP&&TP.mode=='enemy')||(G&&!busy&&!G.over&&SEL2&&needsTgt(selC())));
const enAt=(x,y)=>{const o=document.elementFromPoint(x,y),t=o&&o.closest('[data-en]');return t&&!t.classList.contains('dead')?t:null};
function setHover(t){document.querySelectorAll('[data-en].tg').forEach(o=>o!==t&&o.classList.remove('tg'));if(t)t.classList.add('tg')}
function applySel(){document.querySelectorAll('.sel').forEach(o=>o.classList.remove('sel'));
 document.body.classList.toggle('tgm',!!enemyMode());
 if(SEL2){const o=document.querySelector('[data-sel="'+SEL2.t+':'+SEL2.i+'"]');if(o)o.classList.add('sel')}}
function tpMark(){document.querySelectorAll('.cand').forEach(o=>o.classList.remove('cand'));
 if(TP&&TP.mode=='card')TP.cards.forEach(c=>{const o=document.querySelector('#app [data-uid="'+c.uid+'"]');if(o)o.classList.add('cand')})}
function afterRender(){applySel();tpMark();const sb=document.getElementById('stBtn');if(sb)sb.style.display=G?'':'none'}
/* --- 使う・ストックする --- */
function playSel(en){const s=SEL2,c=selC();if(!s)return;
 if(needsTgt(c)&&!en){msgNow('対象の敵を押したまま、離すと決定します');return}
 if(en&&needsTgt(c))PRE=en;
 SEL2=null;A(s.t=='f'?'t':s.t,s.i,s.t=='f'?'u':0,s)}
function doStock(i){const s=SEL2;SEL2=null;A('t',s.i,Z.hand[i]?['q',i]:'h',s)}
/* --- 使用中の追加選択(敵 / 場のカード) --- */
function tpShow(msg){tpHide();const b=document.createElement('div');b.id='tpBar';b.textContent=msg;document.body.append(b);
 if(PLAYING){XC[PLAYING.uid]=PLAYING;const p=document.createElement('div');p.id='tpPeek';p.dataset.lp=PLAYING.uid;p.innerHTML='<b>'+PLAYING.n+'</b><br>'+fx(PLAYING);document.body.append(p)}
 applySel();tpMark()}
function tpHide(){['tpBar','tpPeek'].forEach(id=>{const o=$i(id);if(o)o.remove()});setHover(null)}
function tpEnemy(){return new Promise(res=>{TP={mode:'enemy',res};tpShow('対象の敵を押したまま動かして、離した敵に決定')})}
function tpCard(msg,cards,cancel){return new Promise(res=>{TP={mode:'card',res,cards,cancel};tpShow(msg+'(場のカードをタップ)')})}
function tpEnd(v){const r=TP.res;TP=null;tpHide();tpMark();applySel();r(v)}
function tpCancel(){TCX=1;tpEnd(null)}
function tpTap(t){
 if(t.closest('#tpPeek')&&PLAYING){bigShow(PLAYING,TP.mode=='enemy'||TP.cancel);return}
 if(TP.mode=='card'){const o=t.closest('[data-uid]');const k=o?TP.cards.findIndex(c=>String(c.uid)==o.dataset.uid):-1;if(k>=0)tpEnd(k)}}
/* --- 拡大表示 --- */
function bigShow(c,canc){bigHide();XC[c.uid]=c;const o=document.createElement('div');o.id='ovBig';o.className='ovbk';o.dataset.close=1;
 o.innerHTML='<div class="ocard" data-lp="'+c.uid+'"><b>'+c.n+'</b><br>'+fx(c)+'</div><div class="orow"><button onclick="cdOpen(byUid(\''+c.uid+'\'))">詳細</button>'+(canc?'<button onclick="bigHide();tpCancel()">使用をやめる</button>':'')+'</div>';
 document.body.append(o);OV={kind:'big'}}
function bigHide(){const o=$i('ovBig');if(o)o.remove();if(OV&&OV.kind=='big')OV=null}
function pair2(c,h,okX,okY){return new Promise(res=>{
 const done=v=>{const o=$i('ovPair');if(o)o.remove();OV=null;res(v)};XC[c.uid]=c;XC[h.uid]=h;
 const o=document.createElement('div');o.id='ovPair';o.className='ovbk';
 const cd=(k,x,off,lab)=>'<div class="ocard'+(off?' off':'')+'" data-ovp="'+k+'" data-lp="'+x.uid+'"><i>'+lab+'</i><br><b>'+x.n+'</b><br>'+fx(x)+(off?'<br><small>(もう片方が使えません)</small>':'')+'</div>';
 o.innerHTML='<div class="otx">ストックに入れるカードを選んでください<br>もう片方はすぐに使います</div><div class="orow">'+cd('x',c,!okY,'場から取るカード')+cd('y',h,!okX,'ストックのカード')+'</div>';
 const b=document.createElement('button');b.textContent='やめる';b.onclick=()=>done(null);o.append(b);document.body.append(o);OV={kind:'pair',res:done}})}
function ovTap(t){if(OV.kind=='pair'){const o=t.closest('[data-ovp]');if(o&&!o.classList.contains('off'))OV.res(o.dataset.ovp)}
 else if(t.dataset&&t.dataset.close)bigHide()}
/* --- タップの判定 --- */
function tap(t){
 if(OV){ovTap(t);return}
 if(TP){tpTap(t);return}
 if(!G||busy||G.over)return;
 const cE=t.closest('[data-sel]'),sl=t.closest('[data-slot]');
 if(SEL2&&SEL2.t=='f'&&sl){doStock(+sl.dataset.slot);return}   // 場のカード → ストック欄
 if(cE){if(SEL2)SEL2=null;else{const[k,i]=cE.dataset.sel.split(':');SEL2={t:k,i:+i}}applySel();return}   // 選択 / 解除(別のカードでも解除)
 if(!SEL2)return;
 if(t.closest('button,summary,details,#ch,#stBtn,#fld,[data-slot]')){SEL2=null;applySel();return}   // ほかのボタン・場・ストックで解除
 playSel(null)}   // ストックと場以外の場所 → 使う
function onDown(e){if(cdOn()||(e.pointerType=='mouse'&&e.button))return;
 const lp=e.target.closest&&e.target.closest('[data-lp]');PR={x:e.clientX,y:e.clientY,lp:0,mv:0,hv:0,tm:0};
 if(lp)PR.tm=setTimeout(()=>{if(!PR)return;PR.lp=1;setHover(null);const c=byUid(lp.dataset.lp);if(c)cdOpen(c)},LPMS);   // 長押し0.5秒で詳細
 if(!lp&&enemyMode()){const en=enAt(e.clientX,e.clientY);if(en){PR.hv=1;setHover(en)}}}
function onMove(e){if(!PR)return;
 if(Math.hypot(e.clientX-PR.x,e.clientY-PR.y)>12){PR.mv=1;clearTimeout(PR.tm)}
 if(PR.hv)setHover(enAt(e.clientX,e.clientY))}
function onUp(e){const p=PR;PR=null;if(!p)return;clearTimeout(p.tm);if(p.lp||cdOn())return;
 if(p.hv){const en=enAt(e.clientX,e.clientY);setHover(null);   // 離した位置の敵で決定(敵の外で離したら何も起きない)
  if(en){const t=G.es.find(x=>String(x.uid)==en.dataset.en);if(TP&&TP.mode=='enemy')tpEnd(t);else playSel(t)}return}
 if(p.mv)return;tap(e.target)}
document.addEventListener('pointerdown',onDown,true);document.addEventListener('pointermove',onMove,true);document.addEventListener('pointerup',onUp,true);
document.addEventListener('pointercancel',()=>{if(PR){clearTimeout(PR.tm);setHover(null);PR=null}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-lp],[data-en]'))e.preventDefault()});
on('used',c=>{if(c.id=='inspire')G.insUsed=1});   // ひらめき: 使ったら、このターンは使えない
on('turnStart',()=>{G.insUsed=0});
