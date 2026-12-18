/* 育成の数値表GRは src/data/4_system/46_growth.js(個体ごとの状態は UNITS[i].gr) */
const grOf=i=>UNITS[i].gr=UNITS[i].gr||{lv:{hp:0,atk:0,def:0},cl:{},cc:{},pt:0};
const grStTot=i=>{const l=grOf(i).lv;return l.hp+l.atk+l.def},grCdTot=i=>Object.values(grOf(i).cl).reduce((a,x)=>a+x,0),grN=(i,t)=>t=='st'?grStTot(i):grCdTot(i);
const grCost=(i,t)=>{const a=GR.cost[t],n=grN(i,t);return n<a.length?a[n]:null};   // null=表の終わり
const grPt=(i,t)=>{const a=GR.pt[t];return a[Math.min(grN(i,t),a.length-1)]};
const grCan=(i,t)=>{const c=grCost(i,t);return c!=null&&GR.xp>=c&&grOf(i).pt+grPt(i,t)<=val(GR.cap)};
const grApply=i=>{const s=SPECIES[UNITS[i].sp],g=grOf(i);['hp','atk','def'].forEach(k=>CH[i][k].m=[Math.round(val(s[k])*val(GR.step)*g.lv[k]/100)])};
const grBase=(o,id)=>{const f=CH[o].cards.find(([x])=>x==id);return f?val(f[1]):0};
const grRange=(o,id)=>{const n=grOf(o).cl[id]||0,b=grBase(o,id);return [Math.max(0,b-n),b+n]};   // 育成n回 → 基準±n枚の範囲(下限0)
const grCnt=(o,id)=>{const [a,b]=grRange(o,id),c=grOf(o).cc[id];return c==null?grBase(o,id):Math.min(b,Math.max(a,c))};
const grPtAll=()=>UNITS.reduce((a,u)=>a+(u.gr?u.gr.pt:0),0),grLv=()=>GR.pl.filter(x=>x<=grPtAll()).length-1;
function grUp(i,t,k){if(!grCan(i,t))return;const g=grOf(i),c=grCost(i,t),p=grPt(i,t);GR.xp-=c;g.pt+=p;if(t=='st'){g.lv[k]++;grApply(i)}else g.cl[k]=(g.cl[k]||0)+1;growUnit(i)}
function grSet(o,id,d){const [a,b]=grRange(o,id);grOf(o).cc[id]=Math.min(b,Math.max(a,grCnt(o,id)+d));growUnit(o)}
function growHome(){GR.from='home';document.getElementById('app').innerHTML=bar('home()','育成')+'<div class="lg">所持XP <b>'+GR.xp+'</b> / 育成力Lv <b>'+grLv()+'</b>(育成pt合計 '+grPtAll()+')</div>'+CH.map((c,i)=>'<button class="p" style="width:100%;margin:3px 0;text-align:left" onclick="growUnit('+i+',\'home\')"><b>'+c.n+starT(c.star||0)+'</b> HP'+val(c.hp)+' 攻'+val(c.atk)+' 防'+val(c.def)+'<br>育成pt '+grOf(i).pt+'/'+val(GR.cap)+'</button>').join('')}
function growUnit(i,from){if(from)GR.from=from;const c=CH[i],g=grOf(i),sc=grCost(i,'st'),cc=grCost(i,'card'),bt=(on,f,t)=>'<button class="p" style="width:auto" '+(on?'':'disabled')+' onclick="'+f+'">'+t+'</button>';
 let h=bar(GR.from=='team'?'teamUI()':'growHome()',c.n+starT(c.star||0))+'<div class="lg">所持XP <b>'+GR.xp+'</b> / この個体の育成pt <b>'+g.pt+'/'+val(GR.cap)+'</b> / 育成力Lv '+grLv()+'</div>';
 h+='<div class="lg" style="margin-top:8px"><b>ステータス</b>(合計Lv '+grStTot(i)+' / 次の必要XP '+(sc==null?'上限':sc)+' / 入るpt '+grPt(i,'st')+')</div>';
 h+=['hp','atk','def'].map(k=>'<div style="display:flex;gap:4px;margin:3px 0;align-items:center"><div style="flex:1">'+SN[k]+' <b>'+val(c[k])+'</b><br><small>育成Lv'+g.lv[k]+'(+'+val(GR.step)*g.lv[k]+'%)</small></div>'+bt(grCan(i,'st'),'grUp('+i+',\'st\',\''+k+'\')','育成')+'</div>').join('');
 h+='<div class="lg" style="margin-top:8px"><b>カード枚数</b>(合計Lv '+grCdTot(i)+' / 次の必要XP '+(cc==null?'上限':cc)+' / 入るpt '+grPt(i,'card')+')</div>';
 h+=c.cards.map(([id])=>{const n=g.cl[id]||0,[a,b]=grRange(i,id),m=grCnt(i,id);return '<div style="display:flex;gap:4px;margin:3px 0;align-items:center"><div style="flex:1"><b>'+T[id].n+'</b> '+m+'枚<br><small>基準'+grBase(i,id)+' / 育成'+n+'回 / 範囲'+a+'〜'+b+'枚</small></div>'+bt(m>a,'grSet('+i+',\''+id+'\',-1)','−')+bt(m<b,'grSet('+i+',\''+id+'\',1)','＋')+bt(grCan(i,'card'),'grUp('+i+',\'card\',\''+id+'\')','育成')+'</div>'}).join('')||'<div class="lg">持ちカードなし</div>';
 document.getElementById('app').innerHTML=h}
const grSetXp=(v,el)=>{const n=Number(v);if(String(v).trim()!==''&&Number.isInteger(n)&&n>=0)GR.xp=n;if(el)el.value=GR.xp;const e=document.getElementById('grx');if(e)e.textContent=GR.xp},grAddXp=n=>{GR.xp=Math.max(0,GR.xp+n);devGr()},grSetV=(k,v,el)=>{const n=Number(v);if(String(v).trim()!==''&&n>=0)GR[k].b=n;if(el)el.value=val(GR[k])};
function devGr(){document.getElementById('app').innerHTML=bar('dev()','育成(XP・設定)')+'<div class="lg">所持XP: <b id="grx">'+GR.xp+'</b></div><div style="display:flex">'+dLb('所持XPを直接入力',dIn(GR.xp,0,'grSetXp(this.value,this)',1))+'</div><div class="g3">'+[100,1000,10000].map(n=>'<button class="p" style="text-align:center" onclick="grAddXp('+n+')">+'+n+'</button>').join('')+'</div>'+dB('XPを0にする','grAddXp(-GR.xp)')+'<div class="lg" style="margin-top:8px">数値の設定(必要XPや育成ptの表は、コード内の GR の表)</div><div style="display:flex;gap:6px">'+dLb('1Lvの伸び(%)',dIn(val(GR.step),0,'grSetV(\'step\',this.value,this)','any'))+dLb('育成pt上限(1個体)',dIn(val(GR.cap),0,'grSetV(\'cap\',this.value,this)',1))+'</div>'}
