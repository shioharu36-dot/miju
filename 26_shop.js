/* ボタマーチャの設定SHOPは src/data/4_system/47_shop.js */
const shopPrice=b=>Math.max(1,Math.round(val(b)*(1+(rand()*2-1)*val(SHOP.spread))));
const mkShop=()=>{const out=[],used=new Set(),pools={common:()=>rewSets(false),uncommon:()=>rewSets(false).map(s=>({id:s.id,n:V(val(SHOP.uncN))})),rare:()=>rewSets(true)};   // アンコモン=コモンカードの枚数多めのセット(仮)
 for(let i=0;i<val(SHOP.slots.card);i++){const r=rand(),pr=val(SHOP.rareP),order=r<pr?['rare','uncommon','common']:r<pr+val(SHOP.uncP)?['uncommon','common','rare']:['common','uncommon','rare'];
  for(const pl of order){const a=pools[pl]().filter(s=>!used.has(s.id));if(!a.length)continue;const s=a[rand()*a.length|0],os=PARTY.filter(o=>appear(s.id,o));used.add(s.id);out.push({t:'card',id:s.id,n:val(s.n),o:os[rand()*os.length|0],pl,price:shopPrice(SHOP.price[pl])});break}}
 sh([...upIds()]).slice(0,val(SHOP.slots.up)).forEach(id=>out.push({t:'up',id,k:Math.min(val(UPG.max),CRS.deck.filter(c=>c.id==id).length),price:shopPrice(SHOP.price.up)}));
 sh(NR.filter(r=>!r.tut&&!hasNR(r.id))).slice(0,val(SHOP.slots.nr)).forEach(r=>out.push({t:'nr',id:r.id,price:shopPrice(SHOP.price.nr)}));
 {const ks=Object.keys(FR.k);out.push({t:'fr',k:ks[rand()*ks.length|0],price:shopPrice(SHOP.price.fr)})}   // 果実は1回の来店で1つ
 return out};
const rmCost=()=>val(SHOP.rm.base)+val(SHOP.rm.add)*(CRS.rm||0);
const shopUI=()=>{if(!CRS.shop)CRS.shop=mkShop();const S=CRS.shop,btn=(i,x,txt)=>'<button class="c sm" style="width:100%;margin:3px 0;padding:8px;text-align:left" '+(x.sold||CRS.coin<x.price?'disabled':'')+' onclick="buyShop('+i+')">'+txt+'<br>'+(x.sold?'売り切れ':'養貨 '+x.price)+'</button>';
 let h='<h3>ボタマーチャ</h3><div>養貨 '+CRS.coin+'</div>';
 if(S.rmv){const m={};CRS.deck.forEach(c=>m[c.id]=(m[c.id]||0)+1);return panel(h+'<div style="margin:8px 0;font-weight:700">除去するカード(養貨 '+rmCost()+')</div>'+Object.keys(m).map(id=>'<button class="p" style="width:100%;margin:2px 0" '+(CRS.coin<rmCost()?'disabled':'')+' onclick="rmCard(\''+id+'\')">'+T[id].n+' ×'+m[id]+'</button>').join('')+'<button class="end" onclick="CRS.shop.rmv=0;shopUI()">戻る</button>')}
 panel(h+S.map((x,i)=>btn(i,x,x.t=='card'?cl(mk(x.id,x.o))+' ×'+x.n:r2txt(x))).join('')+'<div style="color:#888;margin:4px 0">アイテム(準備中)</div><button class="p" style="width:100%;margin:4px 0" onclick="CRS.shop.rmv=1;shopUI()">カード除去(養貨 '+rmCost()+')</button><button class="end" onclick="CRS.shop=null;adv()">出発</button>')};
const buyShop=i=>{const x=CRS.shop[i];if(x.sold||CRS.coin<x.price)return;CRS.coin-=x.price;x.sold=1;if(x.t=='card'){for(let j=0;j<x.n;j++)deckAdd(x.id,x.o,'ショップ')}else applyOpt(x,'ショップ');shopUI()};
const rmCard=id=>{const c=rmCost(),k=CRS.deck.findIndex(d=>d.id==id);if(CRS.coin<c||k<0)return;CRS.coin-=c;CRS.deck.splice(k,1);CRS.rm=(CRS.rm||0)+1;CRS.shop.rmv=0;shopUI()};
