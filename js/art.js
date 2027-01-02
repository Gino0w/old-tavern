/* DRAWINGS: every picture in the game. Most of them are painted and sit together on one sheet, img/items.webp. The rest is drawn here in code. */
const svg = art=>`<svg class="ic" viewBox="0 0 52 50" aria-hidden="true">${art}</svg>`;

/* ---------- THE SHEET WITH PAINTED PICTURES ---------- */
// 12 in a row, in this order. New picture? Put it on the sheet and add its name in the same place here
const SHEET = {wide:12,names:('firewood birchLogs pineLogs oakLogs walnutLogs chestnutLogs yewLogs ancientLogs berries mushrooms herbs grapes apples truffles honey saffron roach perch trout eel pike salmon sturgeon oldBoot scrapIron coal ironOre ironBar silverOre goldOre moonstone steelBar silverBar goldBar sword silverRing steelSword goldRing amulet ironArmour steelArmour silversteelSword silversteelArmour moonstoneBlade moonstoneArmour oakStaff silverStaff yewStaff moonstoneStaff linenRobe silverRobe warmRobe moonstoneRobe faintEssence brightEssence deepEssence starEssence smallHide spiderSilk thickHide trollHide shadowCloth dragonHide water berryBeer strongBeer herbalBeer wine cider port mead goldenAle roastedMushrooms mushroomSoup herbSoup applePie truffleDish honeyCake saffronStew grilledPerch fishSoup smokedEel bakedPike honeySalmon sturgeonFeast beefStew kettle glass smallBucket bigBucket oldPan barrel axe pickaxe rod pan ironAxe ironPickaxe ironRod ironKettle ironBucket steelPan steelAxe steelPickaxe steelRod steelKettle caveRats giantSpiders caveTrolls dragonWhelps bats goblins wolves wraiths spark candlelight frost healingLight lightning stoneSkin storm starfall might vigour luck ui-home ui-character ui-stock ui-expedition ui-shop ui-quests ui-garden ui-collection ui-coin ui-chopping ui-foraging ui-fishing ui-mining ui-brewing ui-cooking ui-smithing ui-combat ui-magic ui-upgrades hero-drifter hero-miner hero-healer hero-thief hero-knight hero-champion find-oldCoin find-owlFeather find-clover find-fossil find-message find-horseshoe find-notebook find-spoon find-lute find-mapLeft find-mapRight find-lantern find-cat find-recipe find-crystal find-goldenHook find-hammer find-goldenTap find-pepperMill find-trollTooth find-dragonScale find-deepCrown ui-plan ui-unknown').split(' ')};
SHEET.high = Math.ceil(SHEET.names.length/SHEET.wide);
const SHEET_AT = Object.fromEntries(SHEET.names.map((n,i)=>[n,`${+(i%SHEET.wide/(SHEET.wide-1)*100).toFixed(3)}% ${+(Math.floor(i/SHEET.wide)/(SHEET.high-1)*100).toFixed(3)}%`]));
// Smaller sheets, for what came later: name of the file, how many in a row, and what is on it
const CRAFTED = ['patchworkCloak','silkCloak','hideCloak','trollCloak','shadowCloak','dragonCloak','ui-crafting'];
const TOOLS = ['reinforcedAxe','silversteelAxe','gildedAxe','moonstoneAxe','silversteelPickaxe','gildedPickaxe','reinforcedRod','silversteelRod','gildedRod','moonstoneRod'];
const FORAGING = ['basket','sickle','grapeShears','fruitPicker','truffleHound','beeSmoker','silverTweezers'];
const KITCHEN = ['silverKettle','goldenKettle','oakBarrel','silverPan','goldenPan'];
const BOWS = ['oakBow','chestnutBow','yewBow','ancientBow'];
const ARROW_ART = ['ironArrow','steelArrow','silversteelArrow','moonstoneArrow'];
const HELMETS = ['ironHelmet','steelHelmet','silversteelHelmet','moonstoneHelmet'];
const SMALL_SHEETS = [['crafted',4,CRAFTED],['tools',5,TOOLS],['helmets',2,HELMETS],['foraging',4,FORAGING],['kitchen',3,KITCHEN],['bows',2,BOWS],['arrows',2,ARROW_ART]];            // css/style.css knows which picture belongs to it. All have 2 rows
const painted = (name,more='')=>{
  const [file,wide,names] = SMALL_SHEETS.find(s=>s[2].includes(name))||[], i = names?.indexOf(name);
  return `<i class="ic sp${file?' '+file:''}${more}" style="background-position:${file?`${+(i%wide/(wide-1)*100).toFixed(3)}% ${i<wide?0:100}%`:SHEET_AT[name]}" aria-hidden="true"></i>`;
};
const icon = k=>painted(plainOf(k),ITEMS[k]?.quality?' q-'+ITEMS[k].quality:'');       // an item or a tool. A star in the corner shows the quality
const actionIcon = a=>SHEET_AT[a.id]&&(ACT[a.id].skill.trains||a.later)?painted(a.id):icon(outOf(a));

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
const HEAD_AT = [52.9,52.9,54.1,52.9,54.1,52.4,52.9,54.1];      // the middle of the head in every one of those pictures, in % from the left
const meFigure = ()=>{                     // you, in the armour or robe you are wearing, with your helmet on and your bow on your back
  const i = WEAR_LOOKS.indexOf(S.wear.armour&&plainOf(S.wear.armour)), helmet = S.wear.helmet&&plainOf(S.wear.helmet), bow = WEAR[S.wear.weapon]?.kind==='bow'&&painted(plainOf(S.wear.weapon),' back');
  const look = name=>i<0?`<img class="${name}" src="img/man.webp" alt="">`:`<i class="${name} worn-look" style="background-position:${i%4*33.333}% ${i<4?0:100}%"></i>`;
  return helmet||bow?`<span class="man dressed${helmet?' helmed':''}${i<0?' plain-man':''}"${i<0?'':` style="--head:${HEAD_AT[i]}%"`}>${bow||''}${look('under')}${helmet?painted(helmet):''}</span>`:look('man');
};
const placePicture = (name,shade)=>`background-image:${shade},url(img/${name}.webp)`;

/* ---------- MENU ---------- */
const slowPotArt = steam=>(steam?'<path fill="none" stroke="#f3e6d3" stroke-width="2.500" stroke-linecap="round" d="M18 14q-4-4 0-7t0-6M27 14q-4-4 0-7t0-6M36 14q-4-4 0-7t0-6"/>':'')
  +'<path fill="none" stroke="#5b4257" stroke-width="4" d="M10 27q-8 0-6 8M42 27q8 0 6 8"/><path fill="#a14643" d="M8 22h36v14q0 11-12 11H20Q8 47 8 36z"/><path fill="#c5605a" d="M12 27h5v10q0 4 3 6-8-1-8-8z"/><path fill="#7a3034" d="M5 18h42v6H5z"/>';
const MENU_ICON = {
  table:()=>painted('beefStew'),
  room:()=>pieceIcon('rockingChair')
};
for(const id of 'home character stock upgrades expedition shop quests garden collection chopping foraging fishing mining brewing cooking smithing crafting combat magic'.split(' '))MENU_ICON[id] = ()=>painted('ui-'+id);
