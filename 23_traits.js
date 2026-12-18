/* ===== 敵特性表(使い回し用) と 敵パーティ =====
   特性は敵表(ENEMY)の tr:[['特性ID',引数...]] と書くだけで付く。効果の中身はこの表と下のフックに1か所だけ書く。 */
const trOf=(e,id)=>(e.tr||[]).find(q=>q[0]==id);
/* 非アタック性ダメージ: ダメージに tag 'nonAtk' を付ける。タグが無いダメージ=アタック性(カードのhit)。毒・パッシブなどは今後これを付ける */
const ndmg=(v,pw)=>recv(P,pow(v.atk,V(pw),mulBox(v,null),v.xa||0),'nonAtk');
const MBRK=new Set(['id','n','atk','def','act','acts','last','nx','xa','sk','mh','tr','rg','bag','fired']);   // 敵パーティのメンバー個別の項目(それ以外=HP・バリア・状態は4体で共有)
const eviews=e=>e.members?e.members.map(m=>m.v||(m.v=new Proxy(e,{get:(t,k)=>MBRK.has(k)?m[k]:t[k],set:(t,k,v)=>{if(MBRK.has(k))m[k]=v;else t[k]=v;return true}}))):[e];   // 行動の単位(通常の敵=本人1つ、敵パーティ=メンバー4つ)
function onAttacked(o){if(!o||o===P||o.dead)return;eviews(o).forEach(v=>{const q=trOf(v,'autoCounter');if(q)ndmg(v,(q[1]!=null?q[1]:ETR.autoCounter.v)*(o.st.acUp?ETR.autoCounter.upMul:1))})}   // アタックを受けた: オートカウンター
OPS.eheal=(x,t,p)=>TG(x,t,'敵').forEach(o=>{const b=o.mh!=null?o.mh:o.mhp;o.hp=Math.min(o.mhp,o.hp+rd(b*nv(p)/100))});   // 敵の回復(対象,最大HPの%)。敵パーティは自分のHP基準
OPS.skip=x=>{x.e.sk=1};   // 自身を行動不能にする(次の自分の行動を1回とばす)
on('battleStart',()=>{const done={};G.es.forEach(e=>eviews(e).forEach(v=>{const q=trOf(v,'startDown');if(q&&!done[v.id]){done[v.id]=1;lvAdd(P,'down',q[1]!=null?q[1]:1,q[2]!=null?q[2]:1)}}))});
on('turnStart',()=>G.es.forEach(e=>{if(e.dead)return;eviews(e).forEach(v=>{const q=trOf(v,'regen');if(q){const b=v.mh!=null?v.mh:e.mhp;e.hp=Math.min(e.mhp,e.hp+rd(b*(q[1]!=null?q[1]:ETR.regen.v)*(v.rg||1)/100))}})}));
function rollG(o,grp){if(!trOf(o,'social')){roll1(o);return}   // 社会派: 同じ種類は最初の1体の抽選結果を全員が使う
 if(grp[o.id]==null){roll1(o);grp[o.id]=o.acts.indexOf(o.act)}else{o.act=o.acts[grp[o.id]];o.nx=null}}
function rollAll(){const grp={};G.es.forEach(e=>e.members?e.members.forEach(m=>rollG(m,grp)):rollG(e,grp))}
const eNext=e=>e.members?eviews(e).map(v=>v.n+': '+(v.sk?'行動不能':actTxt(v,v.act))).join('<br>'):(e.st.idle||e.sk?'行動不能':actTxt(e,e.act));
function mkParty(){const ms=Array.from({length:EPT.n},()=>{const id=EPT.pool[rand()*EPT.pool.length|0],E=ENEMY[id],
  k0=(EPT.l1ids.includes(id)?EPT.l1:1)*(EPT.base+Math.max(0,EPT.lowPt-val(E.pt))*EPT.low),k=1+(k0-1)*EPT.ease,hp=rd(E.hp*k),
  acts=E.acts.map(a=>({...a,pw:a.pw&&V(a.pw)})),ex=[PSP[id]].filter(Boolean);
  ex.forEach((s,i)=>acts.push({id:'pS'+i,n:s.n,times:0,p:EPT.spW,pw:s.pw,ops:s.ops}));   // 特殊行動は袋に入れず、毎ターン確率spWで出す
  return {id,n:E.n,hp,mh:hp,atk:V(rd(E.atk*k)),def:V(rd(E.def*k)),tr:E.tr||[],acts,rg:EPT.rg}}),   // rg=再生の回復量の倍率(敵パーティ内は半減)
 H=ms.reduce((s,m)=>s+m.hp,0);
 return {uid:++UID,id:'party',n:ENEMY.party.n,hp:H,mhp:H,atk:V(0),def:V(0),bl:0,st:{},die:[],elite:1,tr:[],acts:[],members:ms,ptv:ms.reduce((s,m)=>s+val(ENEMY[m.id].pt),0)}}
