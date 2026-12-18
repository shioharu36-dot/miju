/* ===== シャッフル(開発者モードで方式を切り替え) ===== */
const SHUF={mode:'btn',cost:'free'};   // mode: btn=全シャッフル(ボタン) / old=現行
const fldN=()=>Z.lane.flat().length;   // フィールドのカード枚数(欄・ストックは数えない)

const shufOK=()=>SHUF.mode=='btn'&&!G.over&&(SHUF.cost!='en'||G.en>=1)&&(SHUF.cost!='free'||G.sh!=G.turn)&&fldN()<=val(CFG.shufN)&&Z.deck.length+Z.disc.length+Z.lane.flat().filter(c=>!hasE(c,'keep')).length>0;
const shufLabel=()=>'全シャッフル('+(SHUF.cost=='free'?'無料':SHUF.cost=='en'?'E1':'ターン終了')+') 場 '+fldN()+'枚 / '+val(CFG.shufN)+'枚以下で可';
function doShuffle(){[...Z.disc].forEach(c=>move(c,'deck'));Z.lane.forEach(L=>[...L].forEach(c=>{if(!hasE(c,'keep'))move(c,'deck')}));Z.up.forEach(L=>[...L].forEach(c=>move(c,'deck')));sh(Z.deck);emit('shuffle');
 Z.lane.forEach((L,j)=>fillLane(j));G.pend=0}   // 維持・欄・ストックは対象外
async function shufBtn(){if(!shufOK())return;if(SHUF.cost=='en')G.en-=1;if(SHUF.cost=='free')G.sh=G.turn;
 if(SHUF.cost=='end'){G.sf=1;await endTurn();return}   // ターン終了式: 次のターン開始時にシャッフル
 doShuffle();G.msg='全シャッフルした'}
function devShuf(){const seg=(t,k,o)=>'<div class="lg">'+t+'</div><div class="g3" style="grid-template-columns:repeat('+o.length+',1fr)">'+o.map(([v,n])=>'<button class="p" style="text-align:center;'+(SHUF[k]==v?'border:2px solid var(--fg);font-weight:700':'')+'" onclick="SHUF.'+k+'=\''+v+'\';home()">'+n+'</button>').join('')+'</div>';
 return seg('シャッフル方式','mode',[['btn','全シャッフル(ボタン)'],['old','現行']])+(SHUF.mode=='btn'?seg('押すコスト','cost',[['free','無料(1ターン1回)'],['en','E1'],['end','ターン終了']])+'<div class="lg">押せる条件: フィールドが <b id="spV">'+val(CFG.shufN)+'</b>枚以下</div><input type="range" min="0" max="15" step="1" value="'+val(CFG.shufN)+'" style="width:100%" oninput="CFG.shufN.b=+this.value;document.getElementById(\'spV\').textContent=this.value">':'')}
