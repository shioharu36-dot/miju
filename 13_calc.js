/* ===== コスト(1本の関数) ===== */
const cost=(k,x)=>k=='take'?(x.allE?(G?G.en:0):Math.max(0,val(x.co)-cd(x)-(P.st.disc||0))):0;   // allE=コストALL(持っているスタミナを全部払う)
/* ===== 計算(技威力式。四捨五入は技ごと) ===== */
const pow=(stat,pw,mul=1,add=0)=>rd((val(stat)+add)*val(pw)/BASE*mul);
const amt=(c,b=c.t=='b')=>{if(c.blm)return rd((P.bl+pbSum())*val(c.blm)*mulBox(P,c));return pow(V(statv(c.o,b?'def':'atk')),c.pw[0],b?val(CFG.bmul)*barBox(P)*polF(c):mulBox(P,c)*polF(c),(b||!c.rev?0:val(c.rev)*(P.st.defUsed||0))+(!b&&isLab(c,'通常攻撃')?nrv('wakizashi'):0))};   // blm=今のバリア値×倍率で攻撃するカード
/* ダメージ・バリアは味方も敵も同じ処理 */
function recv(o,d,tg,pierce){d=rd(d*takenBox(o));const a=pierce?0:Math.min(o.bl,d);o.bl-=a;d-=a;if(!pierce&&o.pb&&o.pb.length){o.pb.forEach(q=>{const b=Math.min(q.n,d);q.n-=b;d-=b});o.pb=o.pb.filter(q=>q.n>0)}   // 通常バリア→持続バリア→HPの順(pierce=バリアを無視して直接HPに)
 o.hp=Math.max(0,o.hp-d);emit('hurt',{o,d,tag:tg});emit('dealt',{o,d,tag:tg});if(o!==P&&o.hp<=0&&!o.dead){o.dead=1;emit('killed',o)}return d}
const gain=(o,n)=>{o.bl+=n;emit('gotBlock',{o,n})},pbSum=()=>(P.pb||[]).reduce((a,q)=>a+q.n,0);
