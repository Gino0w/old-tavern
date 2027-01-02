/* SCREENS, SKILLS: the screen of a skill, the stores and the slow pot. */

/* ---------- THINGS THAT ARE DRAWN ONCE ---------- */
const WOOD_NAMES = {firewood:'Firewood',birchLogs:'Birch',pineLogs:'Pine',oakLogs:'Oak',walnutLogs:'Walnut',chestnutLogs:'Chestnut',yewLogs:'Yew',ancientLogs:'Ancient oak',any:'Any'};
const TAB_STORES = {chopping:['wood'],foraging:['pantry'],fishing:['fish'],mining:['forge'],smithing:['forge','tools','weapons'],crafting:['hides','weapons'],brewing:['basin','cellar'],cooking:['kitchen'],combat:['hides'],magic:['essence']};
const storeCard = id=>`<div class="card store" data-store="${id}"><b>${STORES[id].name}</b><span></span><div class="bar"><i></i></div><p></p><button class="go" data-bigger="${id}"></button></div>`;
const hearthCard = '<div class="card store" id="hearth"><b>Hearth</b><span id="hearthText"></span><p>A bigger hearth makes more drinks from every brew.</p><button class="go" id="hearthBtn" data-hearth></button></div>';
// Small pictures to choose from, with the name of your choice above them
$('wood').innerHTML = '<p id="woodT"></p><div class="picks">'+Object.keys(WOOD_NAMES).map(k=>
  `<button data-wood="${k}" aria-label="${WOOD_NAMES[k]}" title="${WOOD_NAMES[k]}">${k==='any'?'<em>Any</em>':icon(k)}<small></small></button>`).join('')+'</div>';
$('potD').innerHTML = skillOf('cooking').actions.filter(a=>!a.later).map(a=>
  `<button data-pot="${a.id}">${icon(outOf(a))}<span>${a.name}<small></small></span></button>`).join('');

/* ---------- THE SMALL BUTTONS BELOW THE TITLE ---------- */
// Stores, wood, the slow pot and perks each take one small button. Tap it and the rest opens below
let openFold = '';
function foldsNow(){
  const stores = TAB_STORES[tab]||[], full = stores.filter(s=>s!=='basin'&&storeFull(s)), r = [];
  if(stores.length)r.push(['stores','Storage',full.length?'Full':stores.length>1?stores.map(s=>Math.floor(storeUsed(s)/storeMax(s)*100)+'%').join(' · '):`${short(storeUsed(stores[0]))} / ${short(storeMax(stores[0]))}`,full.length>0,stores.map(s=>`<i class="fill${s!=='basin'&&storeFull(s)?' full':''}"><i style="width:${percent(storeUsed(s),storeMax(s))}"></i></i>`).join('')]);
  if(WOOD_SKILLS.includes(tab))r.push(['wood','Wood',WOOD_NAMES[S.wood[tab]]]);
  if(tab==='cooking'&&potOpen())r.push(['pot','Slow pot',!potAction()?'Empty':potCooks()?'Cooking':'Waiting',!!potAction()&&!potCooks()]);
  if(level(tab)>=PERKS_FROM)r.push(['perks','Perks',`${PERKS[tab].filter(p=>level(tab)>=p[0]).length} of ${PERKS[tab].length}`]);
  return r;
}
function showChips(locked){
  const list = locked||!isSkill(tab)?[]:foldsNow();
  $('chips').hidden = !list.length;
  setHtml($('chips'),list.map(([id,name,text,warn,bars=''])=>`<button data-fold="${id}" aria-expanded="${openFold===id}"${warn?' class="warn"':''}><small>${name}</small><b>${text}</b>${bars&&`<span class="fills">${bars}</span>`}</button>`).join(''));
  showFull(list.length>0);
  const show = (el,id)=>$(el).hidden = openFold!==id||!list.some(x=>x[0]===id);
  show('stores','stores'); show('perks','perks'); show('wood','wood'); show('potCard','pot');
}

// A full store on the screen of a skill: say so, and take you to where you can do something about it
const canSell = s=>STORES[s].items.some(k=>S.items[k]>0&&(ITEMS[k].sellPrice||ITEMS[k].adventurerPrice));
function showFull(shown){
  const full = shown?(TAB_STORES[tab]||[]).filter(s=>s!=='basin'&&storeFull(s)):[], sell = full.some(canSell);
  $('fullNote').hidden = !full.length||!open('shop');
  if(full.length)setHtml($('fullNote'),`<p><b>Your ${andList(full.map(s=>STORES[s].name.toLowerCase()))} ${full.length===1?'is':'are'} full.</b> ${sell?'Sell something to make room.':'Your guests buy from it, or make it bigger.'}</p><button class="go" data-open="${sell?'shop':'upgrades'}"${sell?' data-sell':''}>${sell?'To the shop':'To upgrades'}</button>`);
}

/* ---------- SKILL SCREEN ---------- */
// What you are doing comes first, then the best you can make right now. Recipes for later come last. Only sorted when you open the screen, so nothing moves while you tap
const inOrder = list=>{
  const place = a=>S.active===a.id?0:a.later||level(a.skill.id)<a.lvl?4:canMake(a)?1:2;
  return [...list].sort((a,b)=>place(a)-place(b)||(place(a)===4?a.lvl-b.lvl:b.lvl-a.lvl));
};
// The smith makes so much that it is split into parts
const SMITH_TABS = {bars:'Bars',tools:'Tools',gear:'Gear',jewels:'Jewels'};
let smithTab = 'bars';
const smithPart = a=>{const k = outOf(a); return GEAR[k]?'tools':!WEAR[k]?'bars':WEAR[k].slot==='jewel'?'jewels':'gear'};
const smithSeg = ()=>`<div class="seg wide" role="group" aria-label="Parts of the smithy">${Object.entries(SMITH_TABS).map(([id,name])=>`<button data-smithtab="${id}">${name}</button>`).join('')}</div>`;
const PERKS_FROM = 10, LOCKED_SHOWN = 2;      // perks from this level, and how many recipes you see ahead
const openRows = new Set();                // the recipes you tapped to read more about
const actionRow = a=>`<div class="card act rec" data-a="${a.id}"><button class="more" data-more="${a.id}" aria-label="More about ${a.name.toLowerCase()}"></button>${pic(actionIcon(a))}`
  +`<div><h3>${a.name}</h3> <span class="lvBox"></span><p></p></div><button class="go" data-go="${a.id}"></button><div class="bar"><i></i></div></div>`;

function ingredientsText(a){               // 14/2 = you have 14 and need 2
  const skill = a.skill.id, need = (art,name,have,n,missing)=>`<span class="need${missing?' missing':''}" title="${name}">${art}<span>${name}</span> <b>${short(have)}/${n}</b></span>`;
  return Object.entries(ingredients(a)).map(([k,n])=>{
    if(k!=='wood')return need(icon(k),ITEMS[k].name,stockOf(k),n,stockOf(k)<n);
    const w = S.wood[skill], logs = woodsFor(skill).reduce((sum,h)=>sum+(S.items[h]||0),0);        // better logs burn longer, so you need fewer
    return need(icon(w==='any'?'firewood':w),w==='any'?'Any wood':ITEMS[w].name,logs,+(n/(BURN[w]||1)).toFixed(1),stockOf(k,skill)<n);
  }).join('');
}
const starText = a=>{const n = stars(a); return `<span class="stars" role="img" aria-label="${n} of ${STARS.length} stars">${'★'.repeat(n)}<i>${'★'.repeat(STARS.length-n)}</i></span>`};
const starGoal = a=>{                      // how far you are to the next star
  const goal = STARS[stars(a)], n = S.done[a.id]||0;
  return goal?` <span class="toStar" title="Made ${fmt(n)} of ${fmt(goal)} times for the next star"><i class="fill"><i style="width:${percent(n,goal)}"></i></i>${short(n)}/${short(goal)}</span>`:'';
};
function actionText(a,locked){             // the most important things first. The rest comes when you tap the card
  if(a.later)return a.later;
  const out = outOf(a), n = amountOf(a,out), needs = ingredientsText(a), price = ITEMS[out]&&paidFor(out);
  const facts = [`${fmt(+duration(a).toFixed(1))} sec`,noRoom(a)?`<b class="low">${xpNow(a)} xp, store full</b>`:`${xpOf(a)} xp`], chance = !locked&&doubleChance(a);
  if(a.gold)facts.push(`<span class="dbl">${a.gold} gold</span>`);
  else if(n>1)facts.unshift(n+'×');
  if(price)facts.push(`<span class="dbl">${price} gold</span>`);
  const rows = [facts.join(' · ')], keep = !locked&&getsStars(a)&&saveChance(a);
  if(missingTool(a))rows.push(`<b class="low">Needs ${aTool(toolFor(a))}</b>`);
  const extras = [keep&&`${pct(keep)} keep ingredients`,chance&&`${chance}% double`].filter(Boolean);
  if(extras.length)rows.push(`<span class="dbl">${extras.join(' · ')}</span>`);
  if(TOOL_EXTRAS[out])rows.push(`<b>${TOOL_EXTRAS[out].name}:</b> ${lowerFirst(TOOL_EXTRAS[out].text)}`);
  if(needs)rows.push(`<span class="needs">${needs}</span>`);
  if(a.skill.trains)rows.push(`<span class="leaves">Leaves ${icon(out)} ${a.out[out]>1?a.out[out]+'× ':''}${ITEMS[out].name.toLowerCase()}</span>`);
  if(MONSTER_LOOT[a.id]&&!locked)rows.push(lootLine(a.id));
  if(openRows.has(a.id))rows.push(...moreText(a,locked));
  return rows.map(r=>`<span>${r}</span>`).join('');
}
function moreText(a,locked){
  const out = outOf(a), extra = power('yield',a.skill.id), rows = [`Level ${a.lvl}${getsStars(a)&&!locked&&!STARS[stars(a)]?' · all stars earned':''}`];
  if(GEAR[out])rows.push(GEAR[out].text,forYourself(a)?'The first one is for you.':'You have this one or a better one, so the next one is for sale.');
  if(!locked){
    if(a.requires)rows.push(...extrasOf(a.requires).map(k=>`${TOOL_EXTRAS[k].name}: ${lowerFirst(TOOL_EXTRAS[k].text)}`));
    if(a.skill.id==='fishing')rows.push(`${pct(rubbishChance())} chance of rubbish instead`);
    if(extra&&gathers(a)&&!a.out.water)rows.push(`${pct(extra)} more every time`);
    if(WEAR[out])rows.push(`${chanceText(qualityChance(a,'Fine'))} chance of a fine one, ${chanceText(qualityChance(a,'Master'))} of a masterwork`);
  }
  if(ITEMS[out])rows.push(...aboutItem(out).split('\n').filter(t=>/^Good for/.test(t)));
  return rows;
}
const chanceText = x=>+(x*100).toFixed(1)+'%';
function lootLine(id){                     // the rare loot of a monster you do not have yet
  const left = LOOT_CHANCE.filter((n,i)=>!S.finds[id+(i+1)]);
  return `Rare loot ${LOOT_CHANCE.length-left.length} of ${LOOT_CHANCE.length}`+(left.length?': '+left.map(n=>'1 in '+fmt(n)).join(', '):'');
}
function actionButton(a){
  if(a.later)return 'Later';
  if(level(a.skill.id)<a.lvl)return 'Level '+a.lvl;
  if(missingTool(a))return 'Get '+a.requires;
  if(isFull(a))return 'Full';
  return S.active===a.id?'Active':'Start';
}
function showActions(){
  let ahead = 0;
  const parts = tab==='smithing';
  if(parts)all('[data-smithtab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.smithtab===smithTab));
  all('#list [data-a]').forEach(row=>{
    const a = ACT[row.dataset.a], b = row.querySelector('.go'), locked = !!a.later||level(a.skill.id)<a.lvl, on = S.active===a.id;
    row.hidden = parts&&smithPart(a)!==smithTab||locked&&++ahead>LOCKED_SHOWN;
    row.classList.toggle('lock',locked);
    row.classList.toggle('on',on);
    row.querySelector('.more').setAttribute('aria-expanded',openRows.has(a.id));
    setHtml(row.querySelector('.lvBox'),getsStars(a)&&!locked?starText(a)+starGoal(a):'');
    setHtml(row.querySelector('p'),actionText(a,locked));
    setText(b,actionButton(a));
    b.classList.toggle('on',on);
    const tool = !locked&&missingTool(a);                      // then the button takes you to the shop or the smith
    if(tool)b.dataset.open = SHOP[toolFor(a)]?'shop':'smithing';else delete b.dataset.open;
    b.toggleAttribute('data-tools',!!tool);
    b.classList.toggle('off',!!tool);
    b.disabled = !tool&&(locked||on||!canMake(a));
  });
  $('moreLocked').hidden = ahead<=LOCKED_SHOWN;
  setText($('moreLocked'),`And ${ahead-LOCKED_SHOWN} more at higher levels.`);
}
function showSkillLevel(){
  const l = level(tab), x = S.xp[tab]||0;
  const a = ACT[S.active], next = a&&a.skill.id===tab?forecast(a).next:null, time = next===null?'':` · ${next<86400*9?aboutTime(next):'more than a week'}`;
  setText($('xpL'),'Level '+l+' ');
  setText($('xpR'),l<MAX_LEVEL?`${fmt(Math.max(0,xpFor(l+1)-x))} xp to level ${l+1}${time}`:'Highest level');
  $('xpB').style.width = levelWidth(x,l);
}
function showPerks(){                      // what this skill gives to the others
  const l = level(tab), next = PERKS[tab].find(p=>l<p[0]), got = PERKS[tab].filter(p=>l>=p[0]).length;
  setHtml($('perkS'),`<b>Perks ${got} of ${PERKS[tab].length}</b>`+(next?` · level ${next[0]}: ${powerText(next[2])}`:' · you have them all'));
  setHtml($('perkL'),PERKS[tab].map(([at,name,p])=>`<li class="${l>=at?'got':''}"><span class="lv">${l>=at?'✓ ':''}Level ${at}</span><span><b>${name}</b>${powerText(p)}</span></li>`).join('')
    +`<li><span>Stars</span><span>Make a recipe ${andList(STARS.map(fmt))} times to earn its stars. Each star makes it ${pct(STAR_SPEED)} faster. ${STAR_SAVE.from} stars give ${pct(STAR_SAVE.chance)} chance ${gathers(skillOf(tab).actions[0])&&tab!=='brewing'?'of double':'to keep the ingredients'}, ${STAR_DOUBLE.from} stars ${pct(STAR_DOUBLE.chance)} chance of double.</span></li>`);
}
function storeNote(s,used){                // the small line in the card of a store
  if(s==='rack')return '';
  if(s==='hides'&&tab==='crafting')return used<storeMax(s)?'':'Full. Make something, or sell hides in the shop.';
  if(s==='hides'||s==='essence')return used<storeMax(s)?'':`Full. You leave ${s} behind, but you still learn.`;
  if(s==='weapons'||s==='tools')return used<storeMax(s)?'':'Full. Adventurers buy from it, or sell the spare ones in the shop.';
  if(s==='cellar'||s==='kitchen')return used>=storeMax(s)?STORES[s].items.some(k=>S.keep[k]&&S.items[k])?'Full. Guests do not buy what you keep, so make it bigger or stop keeping something.':'Full. Use or sell something, or make it bigger.':'';
  if(s!=='basin')return used<storeMax(s)?'':planOf('extra')&&['wood','pantry','fish','forge'].includes(s)?`Full. The grocer's boy buys what you gather extra, but you only get ${pct(FULL_XP)} of the xp. Use or sell something, or make it bigger.`:`Full. You only get ${pct(PRACTICE_XP)} of the xp. Use or sell something, or make it bigger.`;
  if(S.dirty&&!used)return `${S.dirty===1?'1 glass is':fmt(S.dirty)+' glasses are'} dirty. Fetch water, or nobody can drink.`;
  return '';
}
function showStores(){                     // on the screen of a skill, and in the stock
  all('[data-store]').forEach(card=>{
    const s = card.dataset.store, used = storeUsed(s), max = storeMax(s), next = nextSize(s), b = card.querySelector('button'), p = card.querySelector('p');
    setText(card.querySelector('span'),`${fmt(used)} of ${fmt(max)}${next?'':' · fully upgraded'}`);
    card.querySelector('i').style.width = percent(used,max);
    card.classList.toggle('full',used>=max);
    setText(p,storeNote(s,used));
    p.hidden = !p.textContent;
    b.hidden = !open('shop')||!next;
    if(next)setHtml(b,`Room for ${fmt(next.max)}<small>${fmt(next.cost)} gold</small>`);
    card.classList.toggle('max',!next);
    b.disabled = !next||S.gold<next.cost;
  });
}
function showHearth(){                     // on the brewing screen and under Upgrades
  if(!$('hearth'))return;
  const cost = HEARTH_COST[S.hearth-1];
  $('hearth').hidden = !open('brewing');
  setText($('hearthText'),`${S.hearth} ${S.hearth>1?'drinks':'drink'} per brew${cost?'':' · fully upgraded'}`);
  $('hearthBtn').hidden = !cost;
  setHtml($('hearthBtn'),`${S.hearth+1} per brew<small>${fmt(cost||0)} gold</small>`);
  $('hearthBtn').disabled = !cost||S.gold<cost;
}
function showWood(){
  if(!open(tab)||!WOOD_SKILLS.includes(tab))return;
  const mine = S.wood[tab], count = k=>(k==='any'?WOODS:[k]).reduce((sum,h)=>sum+(S.items[h]||0),0);
  setHtml($('woodT'),`<b>Wood to use:</b> ${mine==='any'?'any, the cheapest first':ITEMS[mine].name.toLowerCase()+(BURN[mine]>1?`, burns ${BURN[mine]}× as long`:'')}`);
  all('[data-wood]').forEach(b=>{
    const k = b.dataset.wood, on = mine===k, n = count(k), source = makerOf(k);
    b.setAttribute('aria-pressed',on);
    setText(b.querySelector('small'),short(n));
    b.hidden = !on&&!n&&!!source&&level('chopping')<source.lvl;              // hide logs you cannot chop yet
  });
}
const secondsText = s=>{const n = Math.ceil(s); return n<60?`${n} sec`:`${Math.floor(n/60)} min${n%60?` ${n%60} sec`:''}`};
function showPot(){                        // the slow pot, on the cooking screen
  if(tab!=='cooking'||!potOpen())return;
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
