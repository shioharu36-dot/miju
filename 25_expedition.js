/* ===== 遠征(試作): スレスパ風のマップ。今のコース(MAP)とは別。EXP=設定、CRS.ex=遠征の状態(L=層、M=マップ、f=階、i=位置、t=今のスポットの種類) ===== */
const spotVis=(L,f,i,t)=>{const s=EXP.show,k=[L,f+1,i+1].join(),has=a=>a.some(q=>q.join()==k);
 if(has(s.hideSpots))return false;if(has(s.showSpots))return true;if(s.hideTypes.includes(t))return false;if(s.showTypes.includes(t))return true;return s.all};
const exEnc=(r,L,h,use=()=>0)=>{const l=L||CRS.ex.L,pk=EXP.pick&&EXP.pick[l];   // use(id)=その種のこれまでの出現回数。少ない種を優先する
 if(pk)return sh([...pk.pool]).sort((a,b)=>use(a)-use(b)).slice(0,pk.n).flatMap(id=>Array((EXP.cnt||{})[id]||1).fill(id));   // 枠方式: 出現回数が少ない種からn種(同数ならランダム)
 const t=EXP.enc[l],a=t&&t[h];if(a){const sc=g=>[...new Set(g)].reduce((s,id)=>s+use(id),0),m=Math.min(...a.map(sc)),c=a.filter(g=>sc(g)==m);return [...c[rand()*c.length|0]]}   // 組み合わせ表: 含まれる種の出現回数の合計が最小のパターンからランダム
 return Array.from({length:COURSE_N},()=>r())};   // 層ごとの通常戦闘の敵。pick(枠方式)の層は、候補から違う種類をn枠ぶん(1枠の体数はEXP.cnt)。それ以外は前半f/後半bごとの組み合わせ表EXP.enc。指定がなければ敵COURSE_N体のランダム
const stT=()=>CRS.ex?CRS.ex.t:MAP[CRS.st];   // 今のスポットの種類
const adv=()=>{if(CRS.ex)mapUI();else{CRS.st++;nextStage()}};   // スポットを終えたあと: 遠征はマップへ、コースは次へ
const rnd=(a,b)=>a+Math.floor(rand()*(b-a+1));
const halfN=()=>Math.floor((EXP.floors-1)/2),exHalf=f=>f<halfN()?'f':'b';   // 前半の段数(道を引く段の半分。奇数なら後半が1段多い)と、f段目(0始まり)が前半'f'か後半'b'か
/* マップ生成(スレスパ式): 横width列×floors階の格子に、paths本の道をスタートから引く。道は真上か斜め上の隣へ進み、交差しない。道が通った所だけがスポットになる(合流・分岐するので、階ごとのスポット数はばらつく)。最後の階(ボス直前)は休憩1つに全部の道が集まる。種類は数を固定して置き、休憩・商人・強敵が「つながった同じ種類」にならないようにする */
function genMapTry(){const F=EXP.floors,W=EXP.width,R=F-1,g=Array.from({length:R},()=>Array(W).fill(null));   // R=道を引く階の数(最後の休憩の階は別)
 const starts=[];for(let p=0;p<EXP.paths;p++){let x=rnd(0,W-1);if(p==1)while(x==starts[0]&&W>1)x=rnd(0,W-1);starts.push(x)}
 starts.forEach(x0=>{let x=x0;for(let r=0;r<R;r++){g[r][x]=g[r][x]||{nx:new Set()};if(r==R-1)break;
   const cand=sh([x-1,x,x+1].filter(c=>c>=0&&c<W)).filter(c=>c==x||!(g[r][c]&&g[r][c].nx.has(x))),   // 斜めの道が、反対向きの道と交差しないものだけ
   x2=cand[0];g[r][x].nx.add(x2);x=x2}});
 const M=g.map(row=>row.map((n,x)=>n?{x,t:'b',nx:[],_n:n}:null).filter(Boolean));
 M.forEach((row,r)=>row.forEach(n=>{if(r<R-1)n.nx=[...n._n.nx].map(c=>M[r+1].findIndex(m=>m.x==c)).sort((a,b)=>a-b);delete n._n}));
 const mid=(W-1)/2;M[R-1].forEach(n=>n.nx=[0]);M.push([{x:mid,t:'rest',nx:[0]}]);M.push([{x:mid,t:'boss',nx:[]}]);   // 全部の道が休憩1つに集まり、その先がボス
 if(M[0].length<2)return null;
 const sp=['sw','rest','shop'],edges=[];M.forEach((row,r)=>row.forEach(a=>a.nx.forEach(j=>edges.push([a,M[r+1][j]]))));
 const rowsNodes=(a,b)=>M.slice(a,b+1).flat();
 for(let k=0;k<60;k++){M.forEach(row=>row.forEach(n=>{if(n.t!='rest'||row!==M[R])if(row!==M[R]&&row!==M[R+1])n.t='b'}));
  const put=(t,n,a,b)=>{const c=sh(rowsNodes(a,b).filter(x=>x.t=='b'));if(c.length<n)return false;c.slice(0,n).forEach(x=>x.t=t);return true};
  const H=halfN();if(!(put('sw',EXP.sw,Math.max(EXP.swFrom-1,H),R-1)&&put('rest',EXP.rest-1,H,R-2)&&put('shop',EXP.shop,H,R-1)))continue;   // 前半(H段)は敵だけ。休憩は、ボス直前の休憩の1つ前の階には置かない
  if(edges.every(([a,b])=>!(sp.includes(a.t)&&a.t==b.t))){const c=sh(M.slice(Math.max(EXP.evFrom-1,0),R).flat().filter(x=>x.t=='b'));c.slice(0,Math.round(EXP.evRate*M.slice(0,R).flat().length)).forEach(x=>x.t='ev');return M}}   // 同じ種類(強敵・休憩・商人)が道でつながらない配置だけ採用。最後に、戦闘スポットの一部をイベントに置き換える(数=ボス直前の休憩とボスを除く全スポット×evRate、四捨五入。evFrom階より上だけ)
 return null}
function genMap(){for(let t=0;t<400;t++){const M=genMapTry();if(M)return M}return genMapTry()||genMapTry()}
/* 敵の決まり方: 強敵・ボスはマップを作る時に決める(n.es)。通常戦闘スポットは、そこへ進めるようになった時(今いるスポットを終えてマップに戻った時。1階は層の最初)に exDraw が決める。戦闘はn.esの敵で始まる */
const spotEs=(t,L)=>(t=='sw'&&(L||CRS.ex.L)==2)?['party']:(t=='sw'||t=='boss')?[t]:null;
const genMapEs=L=>{const M=genMap();M.forEach(row=>row.forEach(n=>{n.es=spotEs(n.t,L)}));return M};
/* 出現回数(層ごとにリセット): CRS.ex.seen={b:{敵ID:回数},sw:{..},boss:{..}}。通常戦闘・強敵・ボスは別の袋。進んだスポットの敵の種類(体数でなく種類)を数える */
const exSeen=e=>e.seen||(e.seen={b:{},sw:{},boss:{}});
function exDraw(){const e=CRS.ex,nx=e.f<0?e.M[0].map((_,i)=>i):e.M[e.f][e.i].nx,row=e.M[e.f+1];if(!row)return;
 const sn=exSeen(e),tmp={},use=id=>(sn.b[id]||0)+(tmp[id]||0),r=()=>POOL[rand()*POOL.length|0];   // tmp=この抽選で先に決めたスポットの種(同時に選べるスポットが別の種になりやすくする)
 nx.forEach(i=>{const n=row[i];if(n&&n.t=='b'&&!n.es){n.es=exEnc(r,e.L,exHalf(e.f+1),use);[...new Set(n.es)].forEach(id=>tmp[id]=(tmp[id]||0)+1)}})}   // 次に選べる戦闘スポットのうち、まだ決まっていないものを決める
function exEnter(i){const e=CRS.ex;e.scr='';e.sel=null;e.f++;e.i=i;e.t=e.M[e.f][i].t;(e.path=e.path||[]).push([e.f,i]);const n=e.M[e.f][i],sn=exSeen(e);if(n.es&&sn[e.t])[...new Set(n.es)].forEach(id=>sn[e.t][id]=(sn[e.t][id]||0)+1)}   // スポットに入る: 位置を進め、その敵の種類の出現回数を数える
function expStart(){runEnd();CRS={seed0:RNG.s,st:0,hp:maxHp(),coin:0,miss:0,deck:buildDeck(),ex:{L:1,M:genMapEs(1),f:-1,i:-1,t:null}};dexRun();mapUI()}
const ICON={b:'⚔',sw:'💀',boss:'👑',shop:'🛒',rest:'🔥',ev:'❓'};
const evUI=()=>panel('<button class="p" style="width:100%;margin:4px 0" onclick="adv()">やめる</button>');   // イベントスポット(今は中身なし): 押すとマップへ戻り、そのスポットは通過済み
/* スポット詳細(マップのスポットをタップすると下に出る)。敵の追加情報は、ENEMY表の note に文字を書けば出る(常時バフなど。今は未使用) */
const spotInfo=(e,f,i)=>{const n=e.M[f][i],t=n.t,ln=[];
 if(t=='b'||t=='sw'||t=='boss'){if(!n.es)ln.push('敵: ？？？');else if(!spotVis(e.L,f,i,t))ln.push('敵: ？？？(非公開)');
  else{const c={};n.es.forEach(id=>c[id]=(c[id]||0)+1);ln.push('敵: '+Object.keys(c).map(id=>ENEMY[id].n+(c[id]>1?'×'+c[id]:'')+(ENEMY[id].note?'('+ENEMY[id].note+')':'')).join('、'))}}
 else if(t=='shop')ln.push('ボタマーチャ: 買い物ができる');else if(t=='rest')ln.push('最大HPの'+rd(REST_RATE*100)+'%回復');
 return {name:(SPT[t]||{n:t}).n,lines:ln}};
const exSel=(f,i)=>{const e=CRS.ex;e.sel=f<0?null:[f,i];mapUI()};
const exSheet=()=>{const e=CRS.ex,s=e.sel;if(!s||!e.M[s[0]]||!e.M[s[0]][s[1]])return '';
 const f=s[0],i=s[1],t=e.M[f][i].t,info=spotInfo(e,f,i),ok=e.f<0?true:e.M[e.f][e.i].nx.includes(i),go=f==e.f+1&&ok,cur=f==e.f&&i==e.i;
 return '<div style="height:190px"></div><div style="position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:100%;max-width:480px;box-sizing:border-box;background:var(--bg);border-top:2px solid var(--fg);padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));z-index:6"><b>'+ICON[t]+' '+info.name+'</b> <span class="lg">第'+e.L+'層 '+(f+1)+'階</span>'+info.lines.map(l=>'<div>'+l+'</div>').join('')+'<div style="margin-top:6px">'+(go?'<button class="p" style="padding:8px 22px;font-size:16px" onclick="exGo('+i+')">進む</button>':'<span class="lg">'+(cur?'いまいる場所':f<=e.f?'通過済み':'今の位置からは進めません')+'</span>')+'<button style="margin-left:8px;padding:8px 14px" onclick="exSel(-1,-1)">閉じる</button></div></div>'};
function mapUI(){const e=CRS.ex;e.scr='map';exDraw();const M=e.M,nf=e.f+1,ok=e.f<0?M[0].map((_,i)=>i):M[e.f][e.i].nx,W=EXP.width,R=M.length,H=56,X=n=>(n.x+.5)/W*100+'%',Y=f=>(R-1-f)*H+H/2,pth=e.path||[],sel=e.sel;
 let h='<h3>遠征(試作) 第'+e.L+'/'+EXP.layers+'層</h3><div>HP '+CRS.hp+'/'+maxHp()+' / 養貨 '+CRS.coin+' / 遠征XP '+(CRS.xp||0)+' / ボックス '+(CRS.box||[]).length+'/'+val(SCOUT.box)+'</div>'+(frTxt()?'<div class="lg">果実: '+frTxt()+'</div>':'')+'<div class="lg">上がボス。枠の太いスポットを選んで進む</div>',ln='',bt='';
 M.forEach((row,f)=>row.forEach((n,i)=>{n.nx.forEach(j=>{const m=M[f+1][j],on=f==e.f&&i==e.i,past=pth.some((q,k)=>q[0]==f&&q[1]==i&&pth[k+1]&&pth[k+1][1]==j);ln+='<line x1="'+X(n)+'" y1="'+Y(f)+'" x2="'+X(m)+'" y2="'+Y(f+1)+'" stroke-width="'+(on||past?3:1.5)+'" opacity="'+(on?1:past?.8:.35)+'"/>'});
  const go=f==nf&&ok.includes(i),cur=f==e.f&&i==e.i;
  bt+='<button class="p" style="position:absolute;left:'+X(n)+';top:'+Y(f)+'px;transform:translate(-50%,-50%);width:44px;height:44px;font-size:22px;text-align:center;padding:0;'+(go?'border:3px solid var(--fg);':'opacity:.4;')+(cur?'background:#8884;':'')+(sel&&sel[0]==f&&sel[1]==i?'outline:3px solid #e60;':'')+'" onclick="exSel('+f+','+i+')">'+ICON[n.t]+'</button>'}));
 panel(h+'<div style="position:relative;height:'+R*H+'px;margin:8px 0"><svg style="position:absolute;left:0;top:0;width:100%;height:100%" stroke="currentColor" fill="none">'+ln+'</svg>'+bt+'</div><div class="lg">⚔敵 💀強敵 🛒ボタマーチャ 🔥休憩所 👑ボス</div>'+exSheet())}
const exGo=i=>{exEnter(i);nextStage()};
const exNext=()=>{G.scv=null;const e=CRS.ex;e.L++;e.sel=null;e.M=genMapEs(e.L);e.f=-1;e.i=-1;e.t=null;e.path=[];e.seen=null;mapUI()};   // 進む: HP・養貨・山札・ボックスはそのまま次の層へ
const courseFin=()=>{G.scv=null;const x=CRS.ex;const xg=CRS.xp||0;GR.xp+=xg;CRS.xpPaid=1;G.over=(x?(x.L<EXP.layers?'帰還しました':'遠征クリア!')+'<div class="lg">養貨 '+CRS.coin+'(ガチャ実装まで消費なし)</div>':'コースクリア!')+'<div class="lg">遠征XP +'+xg+' を持ち帰り(所持XP '+GR.xp+')</div>';G.got=(CRS.box||[]).map(gainInd);runEnd();render()};
