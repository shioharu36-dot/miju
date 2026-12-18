/* ===== 本格版の画面構成: タイトル → ホーム → 出撃/チーム/ガチャ/アイテム/ミッション。画面切替は put() を通す(演出・SEの差し込み口は NAV) ===== */
const NAV={before(name){},after(name){}};   // 画面を出す前後に演出・SEを入れる場所(今は空)
const put=(name,html)=>{NAV.before(name);document.getElementById('app').innerHTML=html;const sb=document.getElementById('stBtn');if(sb)sb.style.display='none';NAV.after(name)};
const hbtn=(t,f)=>'<button class="p" style="width:100%;margin:4px 0;font-size:15px" onclick="'+f+'"><b>'+t+'</b></button>';
function titleStart(){G=null;CRS=null;document.getElementById('ch').innerHTML='';
 put('title','<div style="text-align:center;padding-top:30vh" onclick="home()"><p>Tap to Start</p></div>')}
function home(){tutOff();G=null;CRS=null;document.getElementById('ch').innerHTML='';
 put('home',hbtn('出撃','sortie()')+hbtn('チーム','teamHub()')+hbtn('ガチャ','gachaStart()')+hbtn('アイテム','itemsUI()')+hbtn('ミッション','missionUI()')+hbtn('チュートリアル','tutStart()')+'<div style="margin-top:24px;text-align:right"><button class="p" style="font-size:12px" onclick="dev()">開発専用</button></div>')}
function sortie(){put('sortie',bar('home()','出撃')+hbtn('遠征','expeditionList()')+hbtn('ステージ','menu()')+hbtn('アヴェンジ','avenge()'))}
function expeditionList(){put('expList',bar('sortie()','遠征ステージ')+hbtn('コース','courseStart()')+hbtn('遠征(試作)','expStart()'))}
function avenge(){put('avenge',bar('sortie()','アヴェンジ'))}
function teamHub(){put('teamHub',bar('home()','チーム')+hbtn('編成','team()')+hbtn('育成','growHome()'))}
function itemsUI(){const ks=Object.keys(OWN).filter(k=>OWN[k]>0);put('items',bar('home()','アイテム')+ks.map(k=>'<div class="lg">'+k+' × '+OWN[k]+'</div>').join(''))}
function missionUI(){put('mission',bar('home()','ミッション'))}
