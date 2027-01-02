/* WIKI: builds every page from the data of the game. Change a price in js/data and it changes here too. */
const byId = i=>document.getElementById(i);
const num = n=>n.toLocaleString('en-GB');
const round = n=>+n.toFixed(1);
const lower = t=>t.toLowerCase();

/* ---------- SMALL PARTS ---------- */
const nameOf = k=>(ITEMS[k]||GEAR[k]).name;
const link = k=>`<a href="#${GEAR[k]?'tool':'item'}-${k}">${nameOf(k)}</a>`;
const named = (art,text)=>`<span class="name">${art}<span>${text}</span></span>`;
// table(['Head'],[{id,cells:[..]}]): a column whose head starts with * gets the full width on a phone
function table(heads,rows){
  const clean = heads.map(h=>h.replace('*',''));
  return `<table><thead><tr>${clean.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>`
    +rows.map(r=>`<tr${r.id?` id="${r.id}"`:''}>${r.cells.map((c,i)=>`<td${heads[i][0]==='*'?' class="wide"':''} data-l="${clean[i]}">${c}</td>`).join('')}</tr>`).join('')+'</tbody></table>';
}
const needs = a=>Object.entries(a.in).map(([k,n])=>`${n} ${k==='wood'?'<a href="#stores">wood</a>':link(k)}`).join(', ');
const PLACE_NAMES = {foraging:'Foraging',shop:'The shop',brewing:'Brewing',cooking:'Cooking',fishing:'Fishing',mining:'Mining',smithing:'Smithing',expedition:'Expeditions',combat:'Combat',magic:'Magic',crafting:'Crafting'};
const allActions = ACTIONS.filter(a=>!a.later);
const makers = k=>allActions.filter(a=>a.out[k]);
const users = k=>allActions.filter(a=>a.in[k]);

/* ---------- PAGES ---------- */
const firstStep = STORE_SIZE[1], bucket = SHOP.smallBucket, group = g=>[...TOOL_GROUPS[g]].reverse();

function startPage(){
  return `<p>You take over an empty tavern. You gather things in the forest, the pond and the cave, turn them into drinks and food, and sell those. You do one thing at a time, and it goes on while you are away, for at most ${MAX_OFFLINE/3600} hours. <a href="#plans">Big plans</a> make that up to ${Math.max(...PLANS.map(p=>p.offline||0))} hours.</p>
  <p>Every skill helps the others, so it pays to train them all.</p>
  <h3>Your first half hour</h3><ol class="steps">
  <li>Chop firewood until foraging opens, then pick berries until the shop opens.</li>
  <li>Sell wood and berries and buy an <b>old kettle</b> for ${SHOP.kettle.price} gold.</li>
  <li>Buy a <b>small bucket</b> (${bucket.price} gold). Beer needs water.</li>
  <li>Brew berry beer and sell it in the shop, under <b>Sell</b>. It stays in your cellar until you do.</li>
  <li>Buy an <b>old pan</b> for ${SHOP.oldPan.price} gold and start cooking. Food needs no water. You sell it in the same way.</li>
  <li>Is a store full all the time? Make it bigger. The first step costs only ${firstStep.cost} gold.</li></ol>
  <h3>What opens when</h3><p>Chopping and the quests are open from the start. The rest opens one by one, in this order.</p>`
  +table(['Place','*What you need'],UNLOCK_ORDER.map(k=>({cells:[PLACE_NAMES[k],UNLOCKS[k].text]})));
}
const SKILL_TEXT = {
  chopping:()=>'Firewood needs no tool. Every real tree needs its own axe. A better axe also cuts everything before it. Better logs sell for more, and also burn longer: one log of ancient oak lasts as long as '+BURN.ancientLogs+' pieces of firewood.',
  foraging:()=>'Berries need no tool. Everything else you find needs its own, from an old basket for mushrooms to silver tweezers for saffron. A better one also finds everything before it. What you find goes into drinks and food. In your garden you need no tools.',
  fishing:()=>`Every fish needs its own rod, and a better rod also catches everything before it. The fish go into dishes. Now and then you pull up rubbish instead of a fish: driftwood that you can burn, scrap iron for the smith or an old boot to sell. You start with a ${pct(RUBBISH_CHANCE.start)} chance of rubbish, and it gets smaller with every level, down to ${pct(RUBBISH_CHANCE.min)}.`,
  mining:()=>'Coal and iron ore only need the old pickaxe from the shop. Everything else asks for a better one. The smith uses what you find.',
  brewing:()=>`You need a kettle for beer and cider, and a barrel for wine and port. Herbal beer, mead and golden ale need a better kettle, and port needs an oak barrel. A bigger hearth makes 1 more drink per brew. It costs ${HEARTH_COST.map(num).join(' gold, and then ')} gold. How much water you fetch depends on your bucket.`,
  smithing:()=>'Smelt iron bars first. With those you make swords, helmets and armour, as many as you like. Later you work with steel, silver and gold. Anything you can wear sometimes turns out better, see <a href="#character">Your character</a>. It goes to your weapon rack.',
  cooking:()=>'You need a pan. Herb soup, the truffle dish, honey salmon and the sturgeon feast need a better one. Every time you cook you get more than one dish.',
  combat:()=>`You need nothing to start, and you always win. A monster has some gold on it and leaves something behind for your hide rack. When the rack is full you leave it there, but you still learn. A better weapon makes you fight faster, ${pct(WEAPON_SPEED)} for every point of power. With a bow on, every fight also uses one arrow from your quiver, the best first, and goes ${andList(Object.entries(ARROWS).reverse().map(([k,x])=>`${pct(x)} faster with ${lower(ITEMS[k].name)}`))}. When they run out you just fight on. You need no arrows on an expedition. You also earn combat xp when you go along on an <a href="#expeditions">expedition</a> with a sword or a bow.`,
  magic:()=>`Magic opens at reputation ${UNLOCKS.magic.max}. You need nothing to practise. Every spell leaves essence, which goes into your essence jars. You can sell it. When the jars are full you leave it behind, but you still learn. A better staff makes you cast faster, ${pct(WEAPON_SPEED)} for every point of power. You also earn magic xp when you go along on an <a href="#expeditions">expedition</a> with a staff.`,
  crafting:()=>`Crafting opens at combat level ${UNLOCKS.crafting.max}. You need no tools. At the workbench you make cloaks and robes from what monsters leave behind, see <a href="#combat">Combat</a>, and bows from logs and spider silk. Some robes and bows also need bars or moonstone. What you make sometimes turns out fine or masterwork, see <a href="#character">Your character</a>. It goes to your weapon rack, and what you can spare you sell in the shop. You can wear a cloak with a sword and with a staff. It gives you more chance of something rare on expeditions you join. A bow is a weapon for a fighter: a bit weaker than a sword of the same level, but it also gives you more chance of something rare. You make arrows for it 50 at a time. They go into your quiver, and you use them in your own fights. There are no legendary cloaks or bows.`
};
function skillPage(s){
  const acts = s.actions.filter(a=>!a.later), hasNeeds = acts.some(a=>Object.keys(a.in).length), hasTools = acts.some(a=>a.tool);
  const rows = acts.map(a=>{
    const out = outOf(a), n = a.out[out], it = ITEMS[out];
    const worth = it?.price||it?.gearPrice||it?.sellPrice;
    const amount = out==='water'?`${bucket.water} to ${GEAR.ironBucket.water}`:n;
    const cells = [named(s.trains?actionIcon(a):icon(out),`<a href="#${GEAR[out]?'tool':'item'}-${out}">${a.name}</a>`),a.lvl,a.sec+'&nbsp;sec',a.xp,num(Math.round(a.xp/a.sec*60)),amount,worth?worth+'&nbsp;gold':''];
    if(hasNeeds)cells.splice(1,0,needs(a));
    if(hasTools)cells.splice(1,0,ACT[a.id].requires?link(toolFor(ACT[a.id])):'None');
    return {cells};
  });
  if(s.trains)rows.forEach((r,i)=>r.cells.splice(5,2,...(acts[i].gold?[acts[i].gold+'&nbsp;gold']:[]),(acts[i].out[outOf(acts[i])]>1?acts[i].out[outOf(acts[i])]+'× ':'')+link(outOf(acts[i]))));
  const heads = ['Action','Level','Time','Xp','Xp per minute','Makes','Worth each'];
  if(s.trains){heads[0] = acts[0].gold?'Monster':'Spell'; heads.splice(5,2,...(acts[0].gold?['Gold']:[]),'*Leaves behind')}
  if(hasNeeds)heads.splice(1,0,'*Needs');
  if(hasTools)heads.splice(1,0,'Tool');
  const loot = s.id!=='combat'?'':`<h3>Rare loot</h3><p>Every monster has three things it rarely leaves behind. You find each one once, it helps you forever, and you see them on the Collection screen. After ${FIND_SURE} times as many fights you are certain to have it. Everything that makes treasures turn up faster helps here too.</p>`
    +table(['What','Monster','Chance','*What it does'],Object.keys(FINDS).filter(f=>FINDS[f].monster).map(f=>({cells:[named(findIcon(f),FINDS[f].name),ACT[FINDS[f].monster].name,'1 in '+num(LOOT_CHANCE[FINDS[f].rare]),powerText(FINDS[f].power)]})));
  const later = s.actions.filter(a=>a.later).map(a=>`${a.name}: ${lower(a.later)}.`).join(' ');
  return `<p>${SKILL_TEXT[s.id]()}</p>${table(heads,rows)}${later?`<p>${later}</p>`:''}`
    +(DOUBLE.skills.includes(s.id)?`<p>From level ${DOUBLE.from} you sometimes get double. Every level above what an action asks adds ${DOUBLE.perLevel}% chance, up to ${DOUBLE.max}%.</p>`:'')
    +(s.id==='cooking'?`<h3>The slow pot</h3><p>From cooking level ${POT_LEVEL} you have a second pot. You find it at the top of the Cooking screen. Pick a dish and it simmers by itself, whatever you are doing, also when you are away. It takes ${POT_SLOW} times as long as cooking it yourself and gives ${pct(POT_XP)} of the xp. Everything that makes your cooking faster helps the pot too, and what it makes counts for your stars and orders.</p><p>It uses your own stock and the wood you picked for cooking. When something runs out or the shelf is full, the pot waits and goes on by itself later. It does not find treasures.</p>`:'')
    +loot+perkTable(s.id);
}
const perkTable = id=>'<h3>Perks</h3><p>What this skill gives you, also for your other skills. You get it by itself at the level.</p>'
  +table(['Level','Perk','*What it does'],PERKS[id].map(([l,name,p])=>({cells:[l,name,powerText(p)]})));
function starsPage(){
  return `<p>Every recipe and everything you gather earns stars when you make it often. A star only counts for that one recipe, so it pays to keep making your favourites.</p>`
  +table(['Stars','Made','*What you get'],STARS.map((n,i)=>({cells:['★'.repeat(i+1),num(n)+' times',[`${pct((i+1)*STAR_SPEED)} faster`,
    i+1>=STAR_SAVE.from&&`${pct(STAR_SAVE.chance)} chance to keep your ingredients, or of double when you gather`,i+1>=STAR_DOUBLE.from&&`${pct(STAR_DOUBLE.chance)} ${i+1>=STAR_SAVE.from?'extra ':''}chance of double`].filter(Boolean).join(', ')]})))
  +'<h3>How bonuses add up</h3><p>Speed from your tool, stars, perks, treasures, quests, plans, furniture and your own drink is added together first. With 25% from your tool and 10% from a drink you are 35% faster, so something of 10 seconds takes 7.4 seconds.</p>';
}
function treasuresPage(){
  return `<p>Treasures turn up by themselves while you work, also when you are away. You find each one only once, it helps you forever, and you see them all on the Collection screen. Looking longer always pays: after ${FIND_SURE} times the usual time you are certain to have it. Monsters leave rare things behind too, see <a href="#combat">Combat</a>.</p>`
  +table(['Treasure','*Where','Usually takes','*What it does'],TREASURES.map(f=>{
    const x = FINDS[f], set = SETS.find(s=>s.needs.includes(f)), w = x.where;
    return {cells:[named(findIcon(f),x.name),whereText(w),w.floor?`${x.after} floors`:w.guest?`${num(x.after)} sold`:x.after<3600?`${x.after/60} minutes`:`${round(x.after/3600)} hours`,powerText(x.power)||`With the other half: ${lower(powerText(set.power))}`]};
  }));
}
function tablePage(){
  return `<p>Under Your table you pick one drink and one dish for yourself. One of them lasts ${TREAT_SEC/60} minutes, and then you take the next one from your stock by yourself. So do not sell your whole stock. Are you out of it? Then it works again as soon as you make more.</p>`
  +table(['Drink or dish','Kind','*What it does'],Object.entries(TREATS).map(([k,t])=>({cells:[named(icon(k),link(k)),t.kind==='drink'?'Drink':'Dish',powerText(t.power)]})));
}
const wearWhere = k=>{                     // who makes it, and for a robe also what the grocer asks
  const a = makerOf(k), cost = WEAR[k].cost;
  return [a&&`${a.skill.name} level ${a.lvl}`,cost&&`Shop, ${num(cost)} gold`].filter(Boolean).join('<br>');
};
const characterPage = ()=>`<p>The innkeeper is you. The first time you play you choose a name of at most ${NAME_MAX} characters. You can change it as often as you like on the Character screen. It is free, and how you look makes no difference to the game.</p>
  <p>Your level is your <a href="#guests">reputation</a>: all the xp from all your skills together.</p>
  <h3>What you wear</h3><p>When you can fight, you wear one weapon, one helmet, one piece of armour or one robe, one cloak and one jewel. The smith makes weapons, helmets, armour and jewels. You make cloaks, robes and bows yourself with <a href="#crafting">Crafting</a>, and the grocer also sells robes. You put them on under Character. Your weapon decides who you are: with a sword or a bow you are a fighter, with a staff a mage. Armour goes with a sword or a bow and a robe with a staff, and you may switch as often as you like. A cloak and a jewel go with everything. Without a weapon you are what you are best at. What you wear is out of your stock, so nobody can buy it. Of every kind, nobody buys your best one, or the best one you can already wear.</p>`
  +table(['What','Kind','Level','*Where','*What it does'],WEAR_ORDER.filter(k=>!ITEMS[k].of).map(k=>({cells:[named(icon(k),link(k)),SLOTS[WEAR[k].slot],WEAR[k].skill?`<a href="#${WEAR[k].skill}">${skillOf(WEAR[k].skill).name}</a> ${WEAR[k].lvl}`:'None',wearWhere(k),wearText(k)]})))
  +`<h3>Your adventurer level</h3><p>When you go along on an expedition you earn adventurer xp, and nowhere else. Every level gives one point for ${andList(Object.values(TRAITS).map(t=>`${lower(t.name)} (${t.text(1)})`))}. You can spend your points again for ${RESET_COST} gold for every level you have. A higher level also opens new places in the cave.</p>
  <h3>Rarities</h3><p>Everything you wear has a rarity. What the smith makes for you, and what you make at the workbench, is basic, sometimes rare (fine), and now and then super rare (a masterwork). The chance grows with every level above the recipe, in Smithing or in Crafting. In the cave you find weapons, helmets, armour, robes and jewels in all of these, and that is the only place with legends. A legend has its own name and gives something extra while you wear it. Nobody ever buys one. You never find a cloak or a bow in the cave, and there are no legendary ones.</p>`
  +table(['Quality','Chance at the level of the recipe','More for every level','Weapon','Armour or robe','Cloak','Jewel','Sells for'],[{cells:['Normal','The rest','','','','','','The normal price']},...Object.keys(QUALITY).map(q=>{const x = QUALITY[q], c = n=>x.cave?'Only in the cave':+(n*100).toFixed(2)+'%'; return {cells:[named(icon('sword'+q),`${x.name} (${RARITY[x.rarity].name.toLowerCase()})`),c(x.chance),c(x.perLevel),`+${x.power} power`,`+${pct(x.health)} health`,x.luck?`+${pct(x.luck)} luck`:'No cloaks',`+${pct(x.gold)} gold`,x.price+' times']}})])
  +`<h3>The legends</h3>`+table(['Legend','What it is','*What it does'],Object.keys(LEGENDS).map(k=>({cells:[named(icon(k+'Legend'),ITEMS[k+'Legend'].name),ITEMS[k].name,wearText(k+'Legend')]})));
function plansPage(){
  return `<p>Big plans are for your gold. You find them under Upgrades, and the next ${PLANS_OPEN} are always on sale. They are permanent.</p>`
  +table(['Plan','Costs','*What it does'],PLANS.map(p=>({cells:[p.name,num(p.cost)+' gold',planText(p)]})))
  +`<h3>${FESTIVAL.name}</h3><p>When you have every plan, you can hold a festival as often as you like. The first one costs ${num(FESTIVAL.cost)} gold, and each one after that ${pct(FESTIVAL.grow-1)} more. Every festival gives ${lower(powerText(FESTIVAL.power))}, forever.</p>`;
}
function furniturePage(){
  return `<p>When the smith knows you, you can furnish your taproom under Furniture. There are ${Object.keys(SPOTS).length} spots, and each one has room for one piece. Only the piece that stands there helps you. What you buy stays yours, so you can swap for free as often as you like.</p>`
  +table(['Piece','Spot','Costs','*What it does'],Object.entries(FURNITURE).map(([f,x])=>({cells:[named(pieceIcon(f),x.name),SPOTS[x.spot],num(x.cost)+' gold',powerText(x.power)]})));
}
function gardenPage(){
  return `<p>The garden opens at foraging level ${GARDEN_LEVEL}. It grows by itself while you do other things, also when you are away. You start with 3 plots and can dig ${PLOT_COST.length-3} more, for ${andList(PLOT_COST.slice(3).map(num))} gold. The harvest goes to your pantry, and what does not fit waits on the plot. You get ${pct(GARDEN_XP)} of the normal foraging xp for it.</p>`
  +table(['Crop','Foraging level','Grows for','One plot gives','Seeds cost'],Object.entries(CROPS).map(([k,c])=>({cells:[named(icon(k),link(k)),cropLevel(k),c.sec<3600?c.sec/60+' minutes':round(c.sec/3600)+' hours',c.n,num(c.cost)+' gold']})));
}
function ordersPage(){
  return `<p>When you can brew and cook, villagers place orders on the Quests screen, up to ${ORDERS} at a time. They ask for drinks, dishes, weapons, helmets, armour, robes, cloaks or jewels that you can make.</p>
  <ul class="steps"><li>What you make goes to an order first. You can also add what you have in stock.</li><li>An order pays ${ORDER_PAYS} times the normal price and gives extra xp.</li><li>After you hand it over, the next one comes in ${ORDER_WAIT/3600} hours. If you send somebody away, it takes ${ORDER_SKIP/60} minutes, and you get back what you set aside.</li></ul>`;
}
function itemsPage(){
  const rows = Object.keys(ITEMS).filter(k=>!ITEMS[k].of&&!GEAR[k]).map(k=>{
    const it = ITEMS[k], from = makers(k).map(a=>`${a.skill.name} level ${a.lvl}`), use = users(k).map(a=>a.name);
    if(WOODS.includes(k))use.push('every recipe that needs wood (burns '+BURN[k]+'×)');
    const heroes = Object.values(HEROES).filter(h=>h.drink===k).map(h=>`attracting the ${lower(h.name)}`);
    if(WEAR[k]?.cost)from.push(`the shop, for ${num(WEAR[k].cost)} gold`);
    if(CAVE_LOOT[k])from.push(`expeditions, from ${floorText(CAVE_LOOT[k])}`);
    if(RUBBISH.some(r=>r.out[k]))from.push('rubbish while fishing');
    const price = it.price?`${it.price} gold, in the shop`:it.gearPrice?`${it.gearPrice} gold, in the shop`:it.sellPrice?`${it.sellPrice} gold, in the shop`:'Cannot be sold';
    if(TREATS[k])use.push('your own table');
    if(PACK[k])use.push('taking along on an expedition');
    if(WEAR[k])use.push('wearing it yourself');
    if(ARROWS[k])use.push(`fights with a bow (${pct(ARROWS[k])} faster)`);
    return {id:'item-'+k,cells:[named(icon(k),it.name),from.join(', '),STORES[storeOf(k)].name,price,andList([...use,...heroes])]};
  });
  return '<p>Everything you can have in stock.</p>'+table(['Item','*Comes from','Store','Sells for','*Used for'],rows);
}
function toolsPage(){
  const rows = ['kettle','bucket','pan','axe','basket','pickaxe','rod','barrel'].flatMap(group).map(k=>{
    return {id:'tool-'+k,cells:[named(icon(k),nameOf(k)),`${num(SHOP[k].price)} gold`,SHOP[k].lvl?`${skillOf(SHOP[k].skill).name} level ${SHOP[k].lvl}`:'',GEAR[k].text+(TOOL_EXTRAS[k]?`. <b>${TOOL_EXTRAS[k].name}:</b> ${lower(TOOL_EXTRAS[k].text[0])+TOOL_EXTRAS[k].text.slice(1)}`:'')]};
  });
  return '<p>Tools never break and you need only one of each. You buy them in the shop, under Skill upgrades: every one only once, one after the other. For a better one you need enough gold and the right level. You always use the best one you have.</p><p>From steel on, an axe, pickaxe or fishing rod also does something extra. You keep that when you buy a better one. It also works while you are away, but not when your store is full.</p>'+table(['Tool','Price','You need','*What it does'],rows);
}
function storesPage(){
  return `<p>Every kind of item has its own store. The size counts for all items in it together. When a store is full, you stop making things. Gathering goes on, but you keep nothing and only get ${pct(PRACTICE_XP)} of the xp, without stars or treasures. With the <a href="#plans">grocer's boy</a> that is ${pct(FULL_XP)}, and he buys what does not fit. Loot from an expedition always fits.</p>`
  +table(['Store','*Holds'],Object.keys(STORES).map(k=>({cells:[STORES[k].name,andList(STORES[k].items.filter(i=>!ITEMS[i].of).map(link))]})))
  +'<h3>Making a store bigger</h3><p>The steps are the same for every store except the basin and the quiver, and you upgrade each store on its own.</p>'
  +table(['Room for','Costs'],STORE_SIZE.map(x=>({cells:[num(x.max)+' items',x.cost?num(x.cost)+' gold':'You start with this']})))
  +`<p>The quiver holds ${andList(STORES.quiver.sizes.map(x=>num(x.max)+(x.cost?` (${num(x.cost)} gold)`:'')))} arrows.</p>`
  +'<h3>Your tavern grows along</h3><p>Your tavern gets something new when you have done a number of upgrades in total. You read about it on the Tavern screen.</p>'
  +table(['Upgrades in total','*What you get'],TAVERN_EXTRAS.map(x=>({cells:[x.from,x.text]})));
}
function guestsPage(){
  const reps = [1,10,20,30,45,60];
  return `<p>Drinks and dishes stay in your stock until you sell them yourself. You do that in the shop, under <b>Sell</b>, for the full price: 1, 5, 10, 50 or 100 at once, or everything you have. They also wait for you while you are away, so make your cellar and kitchen shelf bigger when you leave for a long time. Keep some for your <a href="#table">own table</a> and for your party. What you sell also brings <a href="#expedition">adventurers</a> to the bar.</p>
  <h3>Weapons and what you wear</h3><p>You also sell these yourself in the shop, for the full price: weapons, helmets, armour, robes, cloaks and jewels. Everything that gives you a better price for drinks and dishes also counts here. Only a robe the grocer has for sale never brings more than ${pct(RESALE)} of what he asks. Of every kind your best one is never for sale, and neither is the best one you can already wear. You can not sell what you are wearing, and a legend stays with you forever. A full weapon rack stops the smith and your workbench, also while you are away.</p>
  <h3>Reputation</h3><p>All your xp from all skills together is your reputation. The higher it is, the more kinds of <a href="#expedition">adventurers</a> come to your bar, and the stronger they are.</p>`
  +table(['Reputation','Xp in total'],reps.map(r=>({cells:[r,num(xpFor(r)*CHARACTER_FACTOR)]})))
  +'<h3>Xp per level</h3><p>This is the same for every skill.</p>'
  +table(['Level','Xp in total'],[2,3,5,8,10,15,20,25,35,50,75,99].map(l=>({cells:[l,num(xpFor(l))]})));
}
const questsPage = ()=>`<p>There are always ${QUESTS_OPEN} quests open, in this order. What you did before counts too. A power-up is permanent, but you have to collect it yourself on the Quests screen.</p>`
  +table(['Quest','*What to do','*Power-up'],QUESTS.map(q=>({cells:[q.name,q.text,rewardText(q)]})));
function expeditionPage(){
  const extra = h=>h.ore?`${h.ore*100}% more coal and ore`:h.gold?`${h.gold*100}% more gold`:h.heal?`Heals ${h.heal} after every floor`:'';
  return `<p>Every adventurer has a favourite drink. You only have to sell it: an adventurer stays at the bar after every ${HERO_EVERY} you sell. The first one of each kind stays right away. You do not have to keep any drinks for them. At most ${MAX_WAITING} of each kind wait for you, and your reputation has to be high enough.</p>
  <p>You can go along yourself, for free, and take ${PARTY_SIZE-1} adventurers with you. Your power is 2 plus a fifth of your level. A fighter has 20 health plus the combat level. A mage has 20 plus half the magic level, but heals the party after every floor: 1 health, and 1 more for every 12 levels. What you <a href="#character">wear</a> comes on top. You earn combat or magic xp for every floor, and <a href="#character">adventurer xp</a> that you get nowhere else, and you can do other work in the meantime. You may also stay home and send ${PARTY_SIZE} adventurers.</p>
  <p>Pay the adventurers their wage and send the party to one of the places below. They go on until the last floor, or until you told them to turn back. Does their health run out before that? Then they lose, and everything they found is gone. When you were there yourself, you recover for a quarter of the time of the whole trip, and at least ${WOUND_MIN/60} minutes. You always keep what you wear and the xp you earned. On every floor there is a chance of ${pct(AMBUSH)} of an ambush. Then your power does not help you, only your health does. You can also call them back at any moment.</p>
  <ul class="steps"><li>The deeper you go, the harder the floors get. More power means less damage.</li><li>Every fifth floor has a boss with a chest of gold.</li><li>Adventurers get ${HERO_GROWTH*100}% stronger for every reputation above what they ask, up to ${Math.round((HERO_MAX-1)*100)}%.</li></ul>`
  +table(['Adventurer','Reputation','Wage','*Favourite drink','Power','Health','*Extra'],Object.entries(HEROES).map(([k,h])=>({cells:[named(heroIcon(k),h.name),h.reputation,h.wage+' gold',link(h.drink),h.power,h.health,extra(h)]})))
  +`<h3>Where you can go</h3><p>Every monster can leave something to wear behind. The chest after the last floor always has something. You only find this when you go along yourself, and your luck makes everything above basic more likely.</p>`
  +table(['Place','Floors','Takes','Monsters','Adventurer level',...Object.values(RARITY).map(r=>r.name)],Object.values(DUNGEONS).map(d=>({cells:[d.name,d.to-d.from+1,`${round((d.to-d.from+1)*d.sec/60)} min`,num((d.to-d.from+1)*d.kills),d.hero,...Object.keys(RARITY).map(r=>'1 in '+num(d.odds[r]))]})))
  +`<h3>The legend trail</h3><p>Nobody has to be unlucky forever. Every monster you fight yourself in the cave, and every chest, fills your legend trail a little. It keeps filling when you lose. At 100% the next chest after a last floor holds a legend, for certain. The trail is full after ${TRAIL_SURE} times as many monsters and chests as a legend takes on average, so most legends come sooner than that. In the rat tunnels it fills ${pct(DUNGEONS.tunnels.trail-1)} faster, because the trips are short. It is the same trail in every place. Bring a legend home and it starts again. As long as there are legends from a place that you never brought home, you find those first.</p>`
  +table(['Place','A whole trip adds','Trips for a full trail','Legends here'],Object.entries(DUNGEONS).map(([id,d])=>({cells:[d.name,+(tripTrail(id)*100).toFixed(2)+'%',num(Math.ceil(1/tripTrail(id))),legendsIn(id).length]})))
  +`<h3>What lies in the cave</h3><p>Every floor gives gold and one kind of ore, and one more for every 8 floors, counted from the first floor of the rat tunnels. The deeper you come, the more there is. Rare ore starts with small amounts.</p>`
  +table(['Ore','*From'],Object.entries(CAVE_LOOT).map(([k,f])=>({cells:[named(icon(k),link(k)),floorText(f)]})))
  +`<h3>On the way</h3><p>After every ${MEET_EVERY} floors the party comes across something that asks for a skill. You need a level of 2 for every floor, counted from the first floor of the rat tunnels, up to ${meetLevel(99)}, and you have to go along yourself. You also earn some xp in that skill. A miner can always do the ore. Is there nobody who can do it? Then you walk past it, and nothing bad happens.</p>`
  +table(['On the way','Skill','*What it gives'],Object.entries(MEETINGS).map(([id,m])=>({cells:[m.name,`<a href="#${m.skill}">${skillOf(m.skill).name}</a>`,{ore:'A lot of the best ore of that floor',runes:'A chest with as much gold as the floor itself',tree:'Logs, better ones when you are deeper',camp:`The party gets ${pct(MEETINGS.camp.heal)} of its health back`}[id]]})))
  +`<h3>Food and drink for the party</h3><p>You can give the party one kind of drink and one kind of dish. It takes one for everybody, and they work until they are home again. You can also choose while a party is in the cave. Then it is for the next one. Your choice stays for every party after that, so keep enough in stock. Is there not enough for everybody? Then they go without.</p>`
  +table(['Drink or dish','*What it does'],Object.keys(PACK).map(k=>({cells:[named(icon(k),link(k)),packText(k)]})));
}
const helpPage = ()=>`<h3>Is my game saved?</h3><p>Yes, by itself, in the browser you play in. Your phone and your computer each have their own game. If you clear the data of your browser, your game is gone.</p>
  <h3>How do I move my game to another device?</h3><p>On the Tavern screen, open <b>Save your progress</b> and tap <b>Create save code</b>. Paste that code on the other device and tap <b>Load save code</b>. This replaces the game that is there. The name of your character is in the code too.</p>
  <h3>Can I play in two tabs?</h3><p>No, they would save over each other. The tab you opened last plays, and the other one stops. Tap <b>Play here instead</b> to go on in that one.</p>
  <h3>Why did my action stop?</h3><p>You ran out of something, or there is no room for what you make. Gathering never stops: with a full store you go on for a little xp. The bar with what you are doing tells you which one. Red numbers in a recipe show what you are short of.</p>
  <h3>Why does nobody buy my beer?</h3><p>You sell it yourself. Go to the shop and tap <b>Sell</b>. The same goes for what you cook.</p>
  <h3>My store is full and I hardly learn anything</h3><p>Sell something in the shop, use it in a recipe or make the store bigger. The grocer's boy, one of the first big plans in the shop, also buys what does not fit.</p>
  <h3>Do I need beer in stock for an expedition?</h3><p>No. Adventurers come for the beer you sell, and then wait at the bar. On the Expedition screen you see how many you still have to sell, and you only pay their wage. Keep only what you want to give the party to eat and drink.</p>
  <h3>Can I try things without risk?</h3><p>Yes. You find <b>Open the test version</b> on the Tavern screen, under Save your progress. It has everything unlocked and its own save.</p>`;
const privacyPage = ()=>`<p>Ember &amp; Ale Idle is a free hobby game. There are no accounts, no ads, no purchases and no trackers, and the game never asks for your real name or email address. Your character has a name, but you can make one up.</p>
  <h3>What is saved</h3><p>Only your game, with the name of your character, in the browser you play in. It is not sent to us, and nobody else can see it. The game uses no cookies.</p>
  <h3>Who sees that you visit</h3><p>Every website you open gets your IP address. For this game that is only GitHub, which hosts the pages and keeps it in its logs for security. We do not get to see those addresses.</p>
  <h3>Deleting your data</h3><p>Clear the data of this website in the settings of your browser, and your game is gone for good. <b>Start over</b> on the Tavern screen replaces your game with a new one.</p>
  <h3>Questions</h3><p>Ask them on <a href="https://github.com/Gino0w/old-tavern/issues" target="_blank" rel="noopener">GitHub</a>. Everybody can read what you write there, so leave out personal details.</p>`;

const PAGES = [
  ['start','Getting started',startPage],['character','Your character',characterPage],
  ...['chopping','foraging','fishing','brewing','cooking','mining','smithing','crafting','combat','magic'].map(id=>{const s = skillOf(id); return [id,s.name,()=>skillPage(s)]}),
  ['stars','Stars',starsPage],['treasures','Treasures',treasuresPage],['table','Your table',tablePage],['plans','Big plans',plansPage],['furniture','Furniture',furniturePage],
  ['garden','Garden',gardenPage],['orders','Orders',ordersPage],['items','Items',itemsPage],['tools','Tools',toolsPage],['stores','Stores',storesPage],['guests','Selling',guestsPage],
  ['quests','Quests',questsPage],['expeditions','Expeditions',expeditionPage],['help','Questions',helpPage],['privacy','Privacy',privacyPage]
];
byId('nav').innerHTML = PAGES.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('');
byId('pages').innerHTML = PAGES.map(([id,name,page])=>`<section id="${id}"><h2>${name}</h2>${page()}</section>`).join('');

/* ---------- SEARCH ---------- */
// Shows the rows that match. A page without rows that match stays when its text matches.
byId('search').oninput = e=>{
  const q = lower(e.target.value.trim());
  let found = 0;
  document.querySelectorAll('section').forEach(s=>{
    const rows = [...s.querySelectorAll('tbody tr')], hits = rows.filter(r=>lower(r.textContent).includes(q));
    const rest = [...s.querySelectorAll('h2,h3,p,li')].some(x=>lower(x.textContent).includes(q));
    rows.forEach(r=>r.hidden = !!q&&!rest&&!hits.includes(r)||!!q&&hits.length>0&&!hits.includes(r));
    s.querySelectorAll('table').forEach(t=>t.hidden = !!q&&![...t.querySelectorAll('tbody tr')].some(r=>!r.hidden));
    s.hidden = !!q&&!hits.length&&!rest;
    if(!s.hidden)found++;
  });
  byId('none').hidden = found>0;
  byId('none').textContent = `Nothing found for “${e.target.value.trim()}”. Try another word.`;
};
document.addEventListener('click',e=>{      // a link has to work while you are searching
  if(!e.target.closest('a[href^="#"]')||!byId('search').value)return;
  byId('search').value = '';
  byId('search').oninput({target:byId('search')});
});
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
