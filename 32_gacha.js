/* ジェム・ガチャの表GEM/GACHAは src/data/4_system/49_gacha.js */
const OWN={};let GRES=null;   // GRES=直近の結果
const gItems=()=>Object.entries(GACHA.pool).flatMap(([k,a])=>a.map(x=>({...x,k})));
const pickW=a=>{let r=rand()*a.reduce((s,x)=>s+val(x.w),0);return a.find(x=>(r-=val(x.w))<0)||a[a.length-1]};
const gachaOnce=()=>{const kd=pickW(GACHA.kinds),it=pickW(GACHA.pool[kd.k]),neu=!OWN[it.id];OWN[it.id]=(OWN[it.id]||0)+1;return {id:it.id,n:it.n,k:kd.k,neu}};
function gachaRoll(n){const c=n==10?val(GEM.ten):val(GEM.one);if(GEM.n<c)return;GEM.n-=c;GRES=Array.from({length:n},gachaOnce);gachaUI()}
const gachaStart=()=>{GRES=null;gachaUI()};
function gachaUI(){const c1=val(GEM.one),c10=val(GEM.ten),bt=(on,f,t)=>'<button class="p" style="width:100%;margin:4px 0" '+(on?'':'disabled')+' onclick="'+f+'">'+t+'</button>',kn=k=>k=='arch'?'[アーキ] ':'[通常] ';
 let h=bar('home()','ナチュリファクトガチャ')+'<div class="lg">ジェム <b>'+GEM.n+'</b></div>'+bt(GEM.n>=c1,'gachaRoll(1)','1回(ジェム'+c1+')')+bt(GEM.n>=c10,'gachaRoll(10)','10連(ジェム'+c10+')')+(GEM.n<c1?'<div class="lg">ジェムが足りません</div>':'');
 if(GRES)h+='<div class="lg" style="margin-top:8px"><b>結果</b></div>'+GRES.map(r=>'<div>'+kn(r.k)+r.n+(r.neu?' <b style="color:#c60">NEW</b>':'')+'</div>').join('');
 const own=gItems().filter(x=>OWN[x.id]);
 document.getElementById('app').innerHTML=h+'<div class="lg" style="margin-top:8px"><b>所持一覧</b></div>'+(own.length?own.map(x=>'<div>'+kn(x.k)+x.n+' ×'+OWN[x.id]+'</div>').join(''):'<div class="lg">まだありません</div>')}
const gemSet=(v,el)=>{const n=Number(v);if(String(v).trim()!==''&&Number.isInteger(n)&&n>=0)GEM.n=n;if(el)el.value=GEM.n;const e=document.getElementById('gemx');if(e)e.textContent=GEM.n},gemAdd=n=>{GEM.n=Math.max(0,GEM.n+n);devGem()},gemSetV=(k,v,el)=>{const n=Number(v);if(String(v).trim()!==''&&Number.isInteger(n)&&n>=0)GEM[k].b=n;if(el)el.value=val(GEM[k])};
function devGem(){document.getElementById('app').innerHTML=bar('dev()','ジェム')+'<div class="lg">所持ジェム: <b id="gemx">'+GEM.n+'</b></div><div style="display:flex">'+dLb('所持ジェムを直接入力',dIn(GEM.n,0,'gemSet(this.value,this)',1))+'</div><div class="g3">'+[100,1000,10000].map(n=>'<button class="p" style="text-align:center" onclick="gemAdd('+n+')">+'+n+'</button>').join('')+'</div>'+dB('ジェムを0にする','gemAdd(-GEM.n)')+'<div class="lg" style="margin-top:8px">ガチャの値段(確率の表は、コード内の GACHA)</div><div style="display:flex;gap:6px">'+dLb('1回',dIn(val(GEM.one),0,'gemSetV(\'one\',this.value,this)',1))+dLb('10連',dIn(val(GEM.ten),0,'gemSetV(\'ten\',this.value,this)',1))+'</div>'}
