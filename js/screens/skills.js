/* SCREENS, SKILLS: the screen of a skill, the stores and the slow pot. */

/* ---------- THINGS THAT ARE DRAWN ONCE ---------- */
const WOOD_NAMES = {firewood:'Firewood',birchLogs:'Birch',pineLogs:'Pine',oakLogs:'Oak',walnutLogs:'Walnut',chestnutLogs:'Chestnut',yewLogs:'Yew',ancientLogs:'Ancient oak',any:'Any'};
const TAB_STORES = {chopping:['wood'],foraging:['pantry'],fishing:['fish'],mining:['forge'],smithing:['forge','weapons'],brewing:['basin','cellar'],cooking:['kitchen'],combat:['hides'],magic:['essence']};
const storeCard = id=>`<div class="store" data-store="${id}"><b>${STORES[id].name}</b><span></span><div class="bar"><i></i></div><p></p><button class="go" data-bigger="${id}"></button></div>`;
$('wood').innerHTML = '<b>Wood to use</b>'+Object.entries(WOOD_NAMES).map(([k,n])=>
  `<button data-wood="${k}">${icon(k==='any'?'firewood':k)}<span>${n}<small></small></span></button>`).join('');
$('potD').innerHTML = skillOf('cooking').actions.filter(a=>!a.later).map(a=>
  `<button data-pot="${a.id}">${icon(outOf(a))}<span>${a.name}<small></small></span></button>`).join('');

/* ---------- SKILL SCREEN ---------- */
const PERKS_FROM = 10, LOCKED_SHOWN = 2;      // perks from this level, and how many recipes you see ahead
const actionRow = a=>`<div class="rec" data-a="${a.id}">${a.later?svg(ITEM_ART.bowl('#8a4a35')):actionIcon(a)}`
  +`<div><b>${a.name}</b> <span class="lvBox"></span><p></p></div><button class="go" data-go="${a.id}"></button></div>`;

function ingredientsText(a){               // 14/2 = you have 14 and need 2
  const skill = a.skill.id;
  return Object.entries(ingredients(a)).map(([k,n])=>{
    if(k!=='wood')return `<span class="need${stockOf(k)<n?' missing':''}">${ITEMS[k].name} <b>${fmt(stockOf(k))}/${n}</b></span>`;
    const w = S.wood[skill], logs = woodsFor(skill).reduce((sum,h)=>sum+(S.items[h]||0),0);        // better logs burn longer, so you need fewer
    return `<span class="need${stockOf(k,skill)<n?' missing':''}">${w==='any'?'Any wood':ITEMS[w].name} <b>${fmt(logs)}/${+(n/(BURN[w]||1)).toFixed(1)}</b></span>`;
  }).join(' · ');
}
function starText(a){                      // how many stars a recipe has, and how far the next one is
  const n = stars(a), next = STARS[n];
  return `<span class="stars" role="img" aria-label="${n} of ${STARS.length} stars">${'★'.repeat(n)}<i>${'★'.repeat(STARS.length-n)}</i></span> `
    +(next?`${fmt(S.done[a.id]||0)} / ${fmt(next)}`:'mastered');
}
function actionText(a,locked){             // the small lines below the name of an action
  if(a.later)return a.later;
  const out = outOf(a), n = amountOf(a,out), needs = ingredientsText(a);
  const price = ITEMS[out]&&paidFor(out), chance = doubleChance(a), extra = power('yield',a.skill.id);
  const facts = [`${fmt(+duration(a).toFixed(1))} sec`,`${xpOf(a)} xp`];
  if(a.gold)facts.push(a.gold+' gold');
  else if(n>1||!needs&&!a.skill.trains)facts.unshift(n+'×');
  if(price)facts.push(price+' gold');
  const rows = [facts.join(' · ')];
  if(needs)rows.unshift(needs);
  if(a.skill.trains)rows.push('Leaves behind: '+ITEMS[out].name.toLowerCase());
  if(GEAR[out])rows.push(GEAR[out].text);
  if(chance&&!locked)rows.push(`<span class="dbl">${chance}% chance of double</span>`);
  if(a.skill.id==='fishing'&&!locked)rows.push(`${pct(rubbishChance())} chance of rubbish instead`);
  if(extra&&!locked&&gathers(a)&&!a.out.water)rows.push(`<span class="dbl">${pct(extra)} more every time</span>`);
  if(saveChance(a)&&getsStars(a)&&!locked)rows.push(`<span class="dbl">${pct(saveChance(a))} chance to keep your ingredients</span>`);
  if(WEAR[out]&&!locked)rows.push(`<span class="dbl">${chanceText(qualityChance(a,'Fine'))} chance of a fine one, ${chanceText(qualityChance(a,'Master'))} of a masterwork</span>`);
  if(MONSTER_LOOT[a.id]&&!locked)rows.push(lootLine(a.id));
  if(getsStars(a)&&!locked)rows.push(starText(a));
  return rows.join('<br>');
}
const chanceText = x=>+(x*100).toFixed(1)+'%';
function lootLine(id){                     // the rare loot of a monster you do not have yet
  const left = LOOT_CHANCE.filter((n,i)=>!S.finds[id+(i+1)]);
  return `Rare loot ${LOOT_CHANCE.length-left.length} of ${LOOT_CHANCE.length}`+(left.length?': '+left.map(n=>'1 in '+fmt(n)).join(', '):'');
}
function actionButton(a){
  if(a.later)return 'Later';
  if(level(a.skill.id)<a.lvl)return 'Locked';
  if(missingTool(a))return 'Need '+a.requires;
  if(alreadyHave(a))return 'Owned';
  if(isFull(a))return 'Full';
  return S.active===a.id?'Active':'Start';
}
function showActions(){
  let ahead = 0;
  all('#list [data-a]').forEach(row=>{
    const a = ACT[row.dataset.a], b = row.querySelector('button'), locked = !!a.later||level(a.skill.id)<a.lvl;
    row.hidden = locked&&++ahead>LOCKED_SHOWN;
    row.classList.toggle('lock',locked);
    row.classList.toggle('on',S.active===a.id);
    row.classList.toggle('last',alreadyHave(a));               // tools you have go to the bottom
    setHtml(row.querySelector('.lvBox'),a.later?'':levelLabel(a.skill.id,a.lvl));
    setHtml(row.querySelector('p'),actionText(a,locked));
    setText(b,actionButton(a));
    b.disabled = locked||S.active===a.id||!canMake(a);
  });
  $('moreLocked').hidden = ahead<=LOCKED_SHOWN;
  setText($('moreLocked'),`And ${ahead-LOCKED_SHOWN} more at higher levels.`);
}
function showSkillLevel(){
  const l = level(tab), x = S.xp[tab]||0;
  const a = ACT[S.active], next = a&&a.skill.id===tab?forecast(a).next:null, time = next===null?'':` · ${next<86400*9?aboutTime(next):'more than a week'}`;
  setText($('xpL'),'Level '+l);
  setText($('xpR'),l<MAX_LEVEL?`${fmt(Math.max(0,xpFor(l+1)-x))} xp to level ${l+1}${time}`:'Highest level');
  $('xpB').style.width = levelWidth(x,l);
  $('xpB').style.setProperty('--c',TAB_COLORS[tab]);
}
function showPerks(){                      // what this skill gives to the others
  const l = level(tab), next = PERKS[tab].find(p=>l<p[0]), got = PERKS[tab].filter(p=>l>=p[0]).length;
  setHtml($('perkS'),`<b>Perks ${got} of ${PERKS[tab].length}</b>`+(next?` · level ${next[0]}: ${powerText(next[2])}`:' · you have them all'));
  setHtml($('perkL'),PERKS[tab].map(([at,name,p])=>`<li class="${l>=at?'got':''}"><span class="lv">${l>=at?'✓ ':''}Level ${at}</span><span><b>${name}</b>${powerText(p)}</span></li>`).join('')
    +`<li><span>Stars</span><span>Make a recipe ${andList(STARS.map(fmt))} times to earn its stars. Each star makes it ${pct(STAR_SPEED)} faster. ${STAR_SAVE.from} stars give ${pct(STAR_SAVE.chance)} chance ${gathers(skillOf(tab).actions[0])&&tab!=='brewing'?'of double':'to keep the ingredients'}, ${STAR_DOUBLE.from} stars ${pct(STAR_DOUBLE.chance)} chance of double.</span></li>`);
}
function storeNote(s,used){                // the small line in the card of a store
  if(s==='rack')return '';
  if(s==='hides'||s==='essence')return used<storeMax(s)||planOf('extra')?'':`Full. You leave ${s} behind, but you still learn.`;
  if(s==='weapons')return used<storeMax(s)?'':'Full. Adventurers buy from it, or sell the spare ones in the shop.';
  if(s==='cellar'||s==='kitchen')return used>=storeMax(s)?STORES[s].items.some(k=>S.keep[k]&&S.items[k])?'Full. Guests do not buy what you keep, so make it bigger or stop keeping something.':'Full. Use or sell something, or make it bigger.':tab==='stock'?'Tap Keep and guests no longer buy it. You and your party can still use it.':'';
  if(s!=='basin')return used<storeMax(s)?'':planOf('extra')&&['wood','pantry','fish','forge'].includes(s)?"Full. The grocer's boy buys what you gather extra.":'Full. You keep practising for a little xp. Use or sell something, or make it bigger.';
  if(S.dirty&&!used)return `${S.dirty===1?'1 glass is':fmt(S.dirty)+' glasses are'} dirty. Fetch water, or nobody can drink.`;
  return '';
}
function showStores(){                     // on the screen of a skill, and in the stock
  all('[data-store]').forEach(card=>{
    const s = card.dataset.store, used = storeUsed(s), max = storeMax(s), next = nextSize(s), b = card.querySelector('button'), p = card.querySelector('p');
    setText(card.querySelector('span'),`${fmt(used)} of ${fmt(max)}`);
    card.querySelector('i').style.width = percent(used,max);
    card.classList.toggle('full',used>=max);
    setText(p,storeNote(s,used));
    p.hidden = !p.textContent;
    b.hidden = !open('shop');
    setHtml(b,next?`Room for ${fmt(next.max)}<small>${fmt(next.cost)} gold</small>`:'Biggest size');
    b.disabled = !next||S.gold<next.cost;
  });
}
function showWood(){
  $('wood').hidden = !open(tab)||!WOOD_SKILLS.includes(tab);
  if($('wood').hidden)return;
  all('[data-wood]').forEach(b=>{
    const k = b.dataset.wood, on = S.wood[tab]===k;
    const n = (k==='any'?WOODS:[k]).reduce((sum,h)=>sum+(S.items[h]||0),0);
    const source = makerOf(k);
    b.setAttribute('aria-pressed',on);
    setText(b.querySelector('small'),(source?`Level ${source.lvl} · `:'')+(BURN[k]>1?`burns ${BURN[k]}× · `:'')+`${fmt(n)}×`);
    b.hidden = !on&&!n&&!!source&&level('chopping')<source.lvl;              // hide logs you cannot chop yet
  });
}
const secondsText = s=>{const n = Math.ceil(s); return n<60?`${n} sec`:`${Math.floor(n/60)} min${n%60?` ${n%60} sec`:''}`};
function showPot(){                        // the slow pot, on the cooking screen
  $('potCard').hidden = tab!=='cooking'||!potOpen();
  if($('potCard').hidden)return;
  const a = potAction(), cooks = potCooks(), out = a&&outOf(a);
  setHtml($('potS'),'<b>Slow pot</b> · '+(!a?'choose a dish that cooks by itself':cooks?`${lowerFirst(a.name)}, ${secondsText(S.pot.rest)} to go`:`waiting, ${stopReason(a)}`));
  $('potCard').classList.toggle('waiting',!!a&&!cooks);
  $('potB').style.width = a?Math.max(0,1-S.pot.rest/potTime(a))*100+'%':'0';
  setHtml($('potP'),(a?`${ingredientsText(a)}<br>${amountOf(a,out)}× every ${secondsText(potTime(a))} · ${Math.round(xpOf(a)*POT_XP)} xp<br>${cooks?'':'It goes on by itself when it can. '}Tap the dish again to stop.`
    :`It simmers whatever you are doing, also when you are away. It takes ${POT_SLOW} times as long as cooking it yourself, gives ${pct(POT_XP)} of the xp and uses your own stock.`));
  all('[data-pot]').forEach(b=>{
    const x = ACT[b.dataset.pot];
    b.hidden = level('cooking')<x.lvl;
    b.setAttribute('aria-pressed',S.pot.dish===x.id);
    setText(b.querySelector('small'),`Level ${x.lvl} · ${secondsText(potTime(x))}`);
  });
}
function showLocked(){                     // a place that is not open yet
  const e = UNLOCKS[tab], first = nextUnlock(), n = Math.min(e.progress(),e.max);
  const firstName = {shop:'the shop',expedition:'the expedition'}[first]||skillName(first);
  setText($('slotT'),e.title);
  setText($('slotP'),first===tab?e.text:`Unlock ${firstName} first. Then: ${lowerFirst(e.text)}`);
  setText($('slotN'),e.unit==='level'?`Level ${n} of ${e.max}`:`${n} of ${e.max} ${e.unit}`);
  $('slotB').style.width = percent(n,e.max);
}
