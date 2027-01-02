/* DRAWINGS: every picture in the game. Most of them are painted and sit together on one sheet, img/items.webp. The rest is drawn here in code. */
const svg = art=>`<svg class="ic" viewBox="0 0 52 50" aria-hidden="true">${art}</svg>`;

/* ---------- THE SHEET WITH PAINTED PICTURES ---------- */
// 12 in a row, in this order. New picture? Put it on the sheet and add its name in the same place here
const SHEET = {wide:12,names:('firewood birchLogs pineLogs oakLogs walnutLogs chestnutLogs yewLogs ancientLogs berries mushrooms herbs grapes apples truffles honey saffron roach perch trout eel pike salmon sturgeon oldBoot scrapIron coal ironOre ironBar silverOre goldOre moonstone steelBar silverBar goldBar sword silverRing steelSword goldRing amulet ironArmour steelArmour silversteelSword silversteelArmour moonstoneBlade moonstoneArmour oakStaff silverStaff yewStaff moonstoneStaff linenRobe silverRobe warmRobe moonstoneRobe faintEssence brightEssence deepEssence starEssence smallHide spiderSilk thickHide trollHide shadowCloth dragonHide water berryBeer strongBeer herbalBeer wine cider port mead goldenAle roastedMushrooms mushroomSoup herbSoup applePie truffleDish honeyCake saffronStew grilledPerch fishSoup smokedEel bakedPike honeySalmon sturgeonFeast beefStew kettle glass smallBucket bigBucket oldPan barrel axe pickaxe rod pan ironAxe ironPickaxe ironRod ironKettle ironBucket steelPan steelAxe steelPickaxe steelRod steelKettle caveRats giantSpiders caveTrolls dragonWhelps bats goblins wolves wraiths spark candlelight frost healingLight lightning stoneSkin storm starfall might vigour luck ui-home ui-character ui-stock ui-expedition ui-shop ui-quests ui-garden ui-collection ui-coin ui-chopping ui-foraging ui-fishing ui-mining ui-brewing ui-cooking ui-smithing ui-combat ui-magic ui-upgrades hero-drifter hero-miner hero-healer hero-thief hero-knight hero-champion find-oldCoin find-owlFeather find-clover find-fossil find-message find-horseshoe find-notebook find-spoon find-lute find-mapLeft find-mapRight find-lantern find-cat find-recipe find-crystal find-goldenHook find-hammer find-goldenTap find-pepperMill find-trollTooth find-dragonScale find-deepCrown ui-plan ui-unknown').split(' ')};
SHEET.high = Math.ceil(SHEET.names.length/SHEET.wide);
const SHEET_AT = Object.fromEntries(SHEET.names.map((n,i)=>[n,`${+(i%SHEET.wide/(SHEET.wide-1)*100).toFixed(3)}% ${+(Math.floor(i/SHEET.wide)/(SHEET.high-1)*100).toFixed(3)}%`]));
const painted = (name,more='')=>`<i class="ic sp${more}" style="background-position:${SHEET_AT[name]}" aria-hidden="true"></i>`;
const icon = k=>{                          // an item or a tool. A star in the corner shows the quality
  const more = ITEMS[k]?.quality?' q-'+ITEMS[k].quality:'', [shape,color] = ITEMS[plainOf(k)]?.icon||[];
  return shape==='cloak'?`<i class="ic sp drawn${more}" aria-hidden="true">${svg(cloakArt(color))}</i>`:painted(plainOf(k),more);
};
const actionIcon = a=>SHEET_AT[a.id]&&(ACT[a.id].skill.trains||a.later)?painted(a.id):icon(outOf(a));

/* ---------- CLOAKS ---------- */
// Not painted yet, so drawn here: the cloth in the colour of the cloak, with folds, a hood and a gold clasp
const cloakArt = color=>`<g stroke="#2a1810" stroke-width="2" stroke-linejoin="round"><path fill="${color}" d="M17 11C12 20 7 32 4 43q5 5 11 1q5 5 11 1q6 4 11-1q6 4 11-1C45 32 40 20 35 11Z"/>`
  +`<path fill="${color}" d="M15 13C14 5 19 2 26 2s12 3 11 11q-4 6-11 5q-7 1-11-5Z"/></g>`
  +'<path fill="#000" opacity=".5" d="M19 11q0-6 7-6t7 6q-3 4-7 4t-7-4Z"/><path fill="#000" opacity=".38" d="M26 20L19 43q3 2 7 1q4 2 7-1Z"/>'
  +'<path fill="#000" opacity=".22" d="M34 17c5 9 9 18 11 25q-3 2-7 0c0-9-1-17-4-25Z"/><path fill="#fff3d6" opacity=".28" d="M18 17C14 25 10 34 7 42q3 2 6 0c0-9 2-17 5-25Z"/>'
  +'<circle cx="26" cy="18" r="3.5" fill="#ffcf6b" stroke="#6b4210" stroke-width="1.500"/>';

/* ---------- TREASURES ---------- */
const findIcon = f=>{                      // rare loot of a monster is a medal: bronze, silver or gold
  const {monster,rare} = FINDS[f];
  return monster?`<span class="ic medal m${rare}">${painted(monster)}</span>`:painted('find-'+f);
};
const unknownIcon = painted('ui-unknown',' unknown'), planIcon = painted('ui-plan');

/* ---------- ADVENTURERS ---------- */
// Everybody who visits your tavern stands on img/people.webp: 6 in a row, the adventurers first and then the guests
const PEOPLE = ['drifter','miner','healer','thief','knight','champion','farmer','baker','elder','girl','fisher','smith'];
const person = (who,more='',style='')=>{const i = PEOPLE.indexOf(who); return `<i class="person${more}" style="background-position:${i%6*20}% ${i<6?0:100}%;${style}"></i>`};
const personIcon = ({art,look})=>painted(look?'ui-character':'hero-'+art);
const heroIcon = k=>painted('hero-'+k);

/* ---------- FURNITURE ---------- */
const PIECES = ['painting','antlers','shield','rockingChair','copperPans','bellows','longTable','roundTables','cardTable','herbBoxes','telescope','desk','cupboard','chest','clock'];      // img/furniture.webp, 5 in a row
const pieceIcon = (f,style='')=>{const i = PIECES.indexOf(f); return `<i class="ic piece" style="background-position:${i%5*25}% ${Math.floor(i/5)*50}%;${style}"></i>`};
// The taproom: where each spot is in img/room.webp, as [middle, from the floor, width], all in % of the room. Some pieces hang somewhere else
const SPOT_AT = {wall:[35.5,57,17],fire:[30,22,19],window:[65,23,19],corner:[88,15,22],middle:[49,1,29]};
const PIECE_AT = {copperPans:[16.5,64,15],herbBoxes:[65.3,46,13],longTable:[49,-3,32],clock:[88,17,25]};
const roomHtml = room=>'<div role="img" aria-label="Your taproom with the furniture you chose">'+['wall','fire','window','corner','middle'].map(k=>{
  const [x,y,w] = PIECE_AT[room[k]]||SPOT_AT[k], at = `left:${x-w/2}%;bottom:${y}%;width:${w}%`;
  return room[k]?pieceIcon(room[k],at):`<span style="${at}"></span>`;
}).join('')+'</div>';

/* ---------- WHAT YOU WEAR, AND THE PLACES ---------- */
const WEAR_LOOKS = ['ironArmour','steelArmour','silversteelArmour','moonstoneArmour','linenRobe','silverRobe','warmRobe','moonstoneRobe'];       // img/wear.webp, 4 in a row
const meFigure = ()=>{                     // you, in the armour or robe you are wearing
  const i = WEAR_LOOKS.indexOf(S.wear.armour&&plainOf(S.wear.armour));
  return i<0?'<img class="man" src="img/man.webp" alt="">':`<i class="man worn-look" style="background-position:${i%4*33.333}% ${i<4?0:100}%"></i>`;
};
const placePicture = (name,shade)=>`background-image:${shade},url(img/${name}.webp)`;

/* ---------- MENU ---------- */
const slowPotArt = steam=>(steam?'<path fill="none" stroke="#f3e6d3" stroke-width="2.500" stroke-linecap="round" d="M18 14q-4-4 0-7t0-6M27 14q-4-4 0-7t0-6M36 14q-4-4 0-7t0-6"/>':'')
  +'<path fill="none" stroke="#5b4257" stroke-width="4" d="M10 27q-8 0-6 8M42 27q8 0 6 8"/><path fill="#a14643" d="M8 22h36v14q0 11-12 11H20Q8 47 8 36z"/><path fill="#c5605a" d="M12 27h5v10q0 4 3 6-8-1-8-8z"/><path fill="#7a3034" d="M5 18h42v6H5z"/>';
const MENU_ICON = {
  table:()=>painted('beefStew'),
  crafting:()=>icon('hideCloak'),
  room:()=>pieceIcon('rockingChair')
};
for(const id of 'home character stock upgrades expedition shop quests garden collection chopping foraging fishing mining brewing cooking smithing combat magic'.split(' '))MENU_ICON[id] = ()=>painted('ui-'+id);
