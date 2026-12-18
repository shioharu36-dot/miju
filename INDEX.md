# INDEX: 名前 → ファイル(各JSの最上位にある名前の全一覧)

grep で名前を探す用です。読み物ではありません。新しい名前をつける前に、ここを grep して重複しないか確かめること(PARTY・OWN などは既に使われている)。

## 表のファイル(src/data/。調整・追加はここだけ。DATA.md参照)

### data/1_chara/11_species.js
SPECIES_DEF, mkSpecies, SPECIES

### data/1_chara/12_party.js
START_PARTY

### data/1_chara/13_special.js
SP, SLIDE_PT

### data/1_chara/14_naturifact.js
NR

### data/1_chara/15_scout.js
SCOUT

### data/2_card/21_cards.js
T

### data/2_card/22_labels.js
LAB

### data/2_card/23_reward_pool.js
RPOOL, RARE

### data/3_enemy/31_enemy.js
HIT, ENEMY

### data/3_enemy/32_reward_rate.js
RW

### data/3_enemy/33_traits.js
ETR

### data/3_enemy/34_enemy_party.js
EPT, PSP

### data/3_enemy/35_expedition.js
EXP

### data/3_enemy/36_course.js
SPT, MAP, POOL, COURSE_N

### data/4_system/41_battle.js
CFG

### data/4_system/42_status.js
ST, ENCH

### data/4_system/43_level.js
LVT, LVN

### data/4_system/44_reward_extra.js
R2, UPG

### data/4_system/45_fruit.js
FR

### data/4_system/46_growth.js
GR

### data/4_system/47_shop.js
SHOP

### data/4_system/48_rest.js
REST_RATE

### data/4_system/49_gacha.js
GEM, GACHA

### data/4_system/50_tutorial.js
TUTD

## コード(src/js/)

## 01_values.js
BASE, rd, V, val, RNG, rand

## 02_species.js
UNITS, mkCH, CH, PARTY, SEL

## 03_labels.js
appear

## 04_naturifact.js
hasNR, nrv, statv, maxHp

## 05_enemies.js
rwBase, rwRate

## 06_cards.js
ADJ

## 07_special.js
isSp, newRun, RUN, runEnd, spAdd

## 08_status.js
addSt, TGI, tagsOf, NEXT, nxAdd, nxUse

## 09_damage.js
lvTop, lvSum, TM, techSum, mulBox, takenBox, lvAdd, lvTick, lvTxts, lvUI, stTxts

## 10_events.js
H, on, emit

## 11_state_fx.js
G, P, Z, busy, UID, FX, FXN, sleep, beat, fxSpeed

## 12_field.js
loc, move, hasE, cd, fillLane, isLab, toDisc, toUsed, snap, restore, refill, fillVac

## 13_calc.js
cost, pow, amt, recv, gain, pbSum

## 14_ops.js
alive, pickE, canMix, nv, condOK, fieldCards, TG, OPS, run

## 15_deck.js
mk, dcnt, cids, devIds, ST0, STMIN, setSt, resetSt, ctot, buildDeck

## 16_dev.js
bar, dB, dIn, dLb, statStr, dev, lbl, fxT, devCards, devCard, SP0, spOK, setSpv, resetSp, devSp, devSpOne, resetAdjAll, resetAdjO, resetStO, devChars, devTile, devEdit, devCnt, devChar

## 17_enemy_gen.js
sh, mkE, FIGHT

## 18_home_team.js
menu, team, tog, IND, NMV, NME, nameLen, esc, nmOpen, nmCancel, nmSave, CHI, chBtn, slotBox, SWAP, iCard, g4, teamUI, charaTap, slotTap, charaOpen, chBack, chGrowth, charaUI, NATU, NSW, NDUM, natuOpen, natuTap, natuSlot, natuBack

## 19_shuffle.js
SHUF, fldN, shufOK, shufLabel, doShuffle, shufBtn, devShuf

## 20_battle_init.js
init, roll1, roll, start

## 21_actions.js
choose, NEED, canUse, chainFire, useCard, take, useHand, useSp, endTurn, A

## 22_battle_view.js
showT, lvLine, fx, eDmg, eTotal, actTxt, labShow, cl, cnt, spVal, spBar, render

## 23_enemy_hooks.js
eatk

## 23_traits.js
trOf, ndmg, MBRK, eviews, onAttacked, rollG, rollAll, eNext, mkParty

## 24_course.js
CRS, panel, courseStart, fight, nextStage, restUI, doRest

## 24b_tutorial.js
TUT, tutSet, tutOff, tutStart, tutBattle, tutEnd, tutNext, tutRewUI

## 25_expedition.js
spotVis, exEnc, stT, adv, rnd, genMapTry, genMap, spotEs, genMapEs, exSeen, exDraw, exEnter, expStart, ICON, spotInfo, exSel, exSheet, mapUI, exGo, exNext, courseFin, halfN, exHalf, evUI

## 26_shop.js
shopPrice, mkShop, rmCost, shopUI, buyShop, rmCard

## 27_reward_card.js
rewSets, rareP, mkRew

## 28_fruit_xp.js
frN, frM, frD, frTxt, xpGain, xpLose, upIds

## 29_reward_extra.js
mkRew2, SN, r2txt, rewUI2, applyOpt, pickRew2, courseEnd, rewUI, pickRew

## 30_scout.js
scCand, rollInd, spOf, gainInd, sg, starT, indTxt, indN, indDet, toSc, scGo, scDone, scAdd, scOut, scSwap, scoutScr

## 31_growth.js
grOf, grStTot, grCdTot, grN, grCost, grPt, grCan, grApply, grBase, grRange, grCnt, grPtAll, grLv, grUp, grSet, growHome, growUnit, grSetXp, grAddXp, grSetV, devGr

## 32_gacha.js
OWN, gItems, pickW, gachaOnce, gachaRoll, gachaStart, gachaUI, gemSet, gemAdd, gemSetV, devGem

## 33_dex.js
newDex, DEX, dexAdd, dexRun, deckAdd

## 34_save.js
SAVE_V, SP_N0, saveAll, loadAll, saveText, loadText

## 35_select.js
SEL2, TP, OV, PR, PRE, PLAYING, TCX, LPMS, XC, $i, selC, needsTgt, byUid, cdOn, msgNow, enemyMode, enAt, setHover, applySel, tpMark, afterRender, playSel, doStock, tpShow, tpHide, tpEnemy, tpCard, tpEnd, tpCancel, tpTap, bigShow, bigHide, pair2, ovTap, tap, onDown, onMove, onUp

## 36_status_panel.js
withP, inBt, BOXS, uiHp, uiParty, uiBuff, RES, uiRes, uiFr, uiNR, deckCards

## 36b_card_text.js
LVE, VC, conj, ph, join2, lvGroup, staN, staSync, polF, centiOn, effTg, blkPlayed, hitTg, tgPre, hitP, balP, healP, lvP, hitTx, balTx, healTx, lvTx, ef

## 37_card_detail.js
ENN, pct, KWD, kwTxt, tgTxt, cdSpd, cdBuild, cdHtml, CDC, cdReg, cdRender, cdOpen, cdClose

## 38_screens.js
NAV, put, hbtn, titleStart, home, sortie, expeditionList, avenge, teamHub, itemsUI, missionUI

## 38_status_tabs.js
uiDeck, uiSkills, STAB, stHtml, stRender, stOpen, stGo, stClose

## 39_boot.js
