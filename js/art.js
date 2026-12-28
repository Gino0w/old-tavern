/* DRAWINGS: every icon in the game. The words between brackets, like c, are colours. */
const svg = art=>`<svg viewBox="0 0 52 50" aria-hidden="true">${art}</svg>`;

/* ---------- ITEMS ---------- */
const ITEM_ART = {
apple:c=>`<path fill="${c}" d="M26 15q-18-8-19 11 1 18 13 19 6-3 12 0 12-1 13-19-1-19-19-11z"/><path stroke="#7d4a42" stroke-width="3" fill="none" d="M26 16q0-7 4-11"/><path fill="#7fae62" d="M30 9q6-7 13-3-4 7-13 3z"/><circle cx="16" cy="25" r="3.500" fill="#fff8"/>`,
truffle:c=>`<path fill="${c}" d="M8 32q-2-14 9-18 12-7 21 2 10 8 4 19-7 10-19 8-12 0-15-11z"/><path fill="#9a7263" d="M15 22l5-3 3 4-5 3zM27 17l6 1 0 5-6-1zM22 31l6-2 3 5-6 2zM35 28l4 2-2 5-4-3z"/>`,
applePie:c=>`<path fill="${c}" d="M6 24h40l-5 19H11z"/><path fill="#b5714a" d="M4 25q22-26 44 0z"/><path stroke="#f0cfa4" stroke-width="3" fill="none" d="M14 23l8-9M23 24l8-9M33 24l6-7"/>`,
coal:c=>`<path fill="${c}" stroke="#7a5a75" stroke-width="2" d="M6 40l5-15 12-4 9 6 12 1 4 12zM16 22l8-13 13 4 2 14-8-1-8-6z"/><path fill="#6d5069" d="M22 14l8-1 3 6-7 1zM13 29l7-3 4 5-8 4z"/>`,
ore:c=>`<path fill="#8b7d92" d="M5 40l4-18 14-12 16 5 8 16-3 11z"/><path fill="#5f5168" d="M5 40l14-8 28-1-3 11z"/><path fill="${c}" d="M18 18l7-3 3 6-7 4zM32 22l7 1 1 6-7 0zM13 29l6-1 1 6-7 1z"/>`,
bar:c=>`<path fill="${c}" d="M4 36l8-16h28l8 16z"/><path fill="#e4e0ec" d="M12 20l4-6h20l4 6z"/><path fill="#7d758b" d="M4 36h44v5H4z"/>`,
sword:c=>`<path fill="${c}" d="M44 4L20 27l5 5L48 8z"/><path fill="#fff" d="M44 4L20 27l2 2z"/><path stroke="#ffd27a" stroke-width="5" stroke-linecap="round" d="M14 24l14 14"/><path stroke="#7d4a42" stroke-width="6" stroke-linecap="round" d="M19 33L9 43"/>`,
log:c=>`<path fill="${c}" d="M8 26h30v11H8zM14 14h28v11H14z"/><path fill="#7a4433" d="M8 33h30v4H8zM14 21h28v4H14z"/><ellipse cx="38" cy="31.500" rx="4" ry="5.500" fill="#f0cfa4"/><ellipse cx="42" cy="19.500" rx="4" ry="5.500" fill="#f0cfa4"/>`,
berry:c=>`<path fill="#7fae62" d="M26 16q-2-12 14-10-2 12-14 10z"/>${[[17,22],[30,21],[23,31],[36,31],[29,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7.500" fill="${c}"/><circle cx="${x-2}" cy="${y-3}" r="2" fill="#fff8"/>`).join('')}`,
mushroom:c=>`<path fill="#fff3df" d="M20 24h12l3 18H17z"/><path fill="${c}" d="M6 27Q8 8 26 8t20 19q-20 6-40 0z"/><circle cx="19" cy="18" r="3" fill="#fff6"/><circle cx="32" cy="16" r="4" fill="#fff6"/>`,
herb:c=>`<path stroke="#4f7a45" stroke-width="3" fill="none" d="M26 46V14"/><path fill="${c}" d="M26 38Q8 38 8 24q16 0 18 14zM26 38q18 0 18-14-16 0-18 14zM26 24Q14 20 16 8q12 4 10 16zM26 24q12-4 10-16-12 4-10 16z"/>`,
drop:c=>`<path fill="${c}" d="M26 4q17 20 17 28a17 15 0 0 1-34 0Q9 24 26 4z"/><path fill="none" stroke="#fff8" stroke-width="4" stroke-linecap="round" d="M16 32q1 7 8 9"/>`,
mug:c=>`<path fill="none" stroke="#f0cfa4" stroke-width="5" d="M34 20h9v16h-9"/><path fill="${c}" d="M11 14h24v31H11z"/><path fill="#fff4" d="M15 20h4v20h-4z"/><path fill="#fff3df" d="M8 15q0-7 7-6 3-6 9-2 8-4 9 3 6 1 4 8H8z"/>`,
wine:c=>`<path fill="${c}" d="M20 4h10v13q8 4 8 12v17H12V29q0-8 8-12z"/><path fill="#fff3df" d="M12 29h26v10H12z"/><path fill="#d3a07f" d="M20 3h10v6H20z"/>`,
bowl:c=>`<path fill="none" stroke="#fff6" stroke-width="3" d="M19 14q-4-5 0-10M31 14q-4-5 0-10"/><path fill="#8a5240" d="M5 24h42q-2 20-21 20T5 24z"/><ellipse cx="26" cy="24" rx="21" ry="6" fill="${c}"/>`,
};

/* ---------- TOOLS AND GEAR ---------- */
const pickaxeArt = metal=>`<path stroke="#8a5240" stroke-width="5" stroke-linecap="round" d="M13 45L33 15"/><path fill="${metal}" d="M12 14Q32 0 47 26q-9-10-16-11T12 14z"/>`;
const axeArt = (blade,edge)=>`<path stroke="#8a5240" stroke-width="5" stroke-linecap="round" d="M14 45L34 9"/><path fill="${blade}" d="M27 10l12-6q11 8 9 21-9-3-17 1l-9-6z"/><path fill="${edge}" d="M39 4q11 8 9 21l-4-1Q46 13 39 4z"/>`;
const kettleArt = (pot,rim,shine)=>`<path fill="#ff8a66" d="M12 48q3-10 8-6 5-8 9 0 6-4 9 6z"/><path fill="${pot}" d="M7 16h38q5 26-10 27H17Q2 42 7 16z"/><path fill="${rim}" d="M4 11h44v7H4z"/><path fill="${shine}" d="M12 21h4q-2 9 2 16-8-4-6-16z"/>`;
const bucketArt = (side,band,scale=1)=>`<g transform="translate(26 46) scale(${scale}) translate(-26 -46)"><path fill="none" stroke="#cfc4d2" stroke-width="3" d="M10 18Q26-10 42 18"/><path fill="${side}" d="M8 18h36l-5 28H13z"/><path fill="${band}" d="M10 26h32l-1 5H11zM12 38h28l-1 4H13z"/><ellipse cx="26" cy="18" rx="18" ry="5" fill="#6fb3d9"/></g>`;
const panArt = (rim,shine)=>`<path stroke="#8a5240" stroke-width="6" stroke-linecap="round" d="M32 30L47 42"/><circle cx="21" cy="22" r="17" fill="${rim}"/><circle cx="21" cy="22" r="12.5" fill="#4a4256"/><path fill="none" stroke="${shine}" stroke-width="3" d="M12 20q2-7 9-8"/>`;
const GEAR_ART = {
smallBucket:bucketArt('#b5714a','#7a4433',.72), bigBucket:bucketArt('#b5714a','#7a4433'), ironBucket:bucketArt('#8b849a','#d9d4e2'),
pickaxe:pickaxeArt('#a37b6b'), ironPickaxe:pickaxeArt('#d9d4e2'),
axe:axeArt('#a37b6b','#c9a08c'), ironAxe:axeArt('#d9d4e2','#fff'),
kettle:kettleArt('#4d4147','#7d6d74','#fff3'), ironKettle:kettleArt('#8b849a','#d9d4e2','#fff6'),
oldPan:panArt('#a37b6b','#fff3'), pan:panArt('#8b849a','#fff6'),
barrel:'<path fill="#b5714a" d="M13 5h26q8 20 0 40H13Q5 25 13 5z"/><path fill="none" stroke="#8a5240" stroke-width="2" d="M21 5q-4 20 0 40M31 5q4 20 0 40"/><path fill="#cfc4d2" d="M11 11h30l1 5H10zM10 34h32l-1 5H11z"/><circle cx="26" cy="25" r="3" fill="#55303a"/>',
glass:'<path fill="#bfe0e6" fill-opacity=".45" stroke="#d8f0f3" stroke-width="3" d="M13 7h26l-4 37H17z"/><path fill="#fff" fill-opacity=".7" d="M18 12h4l2 26h-4z"/>'
};
const icon = k=>{                          // the picture of an item or a piece of gear
  if(GEAR[k])return svg(GEAR_ART[k]);
  const [shape,color] = ITEMS[k].icon;
  return svg(ITEM_ART[shape](color));
};

/* ---------- ADVENTURERS ---------- */
const HERO_ART = {                         // what each one wears
  drifter:'<path fill="#7d4a42" d="M11 11h30l-6-4-2-6H19l-2 6z"/>',
  miner:'<path fill="#ffd27a" d="M15 12q0-11 11-11t11 11z"/><circle cx="26" cy="7" r="3" fill="#fff"/>',
  healer:'<path fill="#fff3df" d="M15 13q0-12 11-12t11 12l-4-3H19zM24 27h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/>',
  thief:'<path fill="#38202f" d="M14 17Q14 1 26 1t12 16l-5-6H19zM18 14h16v4H18z"/>',
  champion:'<path fill="#7a3b2e" d="M15 16q0-12 11-12t11 12l-4-4H19z"/><path fill="#ffd27a" d="M15 9l1-9 5 5 5-5 5 5 5-5 1 9z"/>',
  knight:'<path fill="#8b849a" d="M15 22V11Q17 1 26 1t11 10v11h-7v-8h-8v8z"/><path fill="#c5485e" d="M24 0h4v6h-4z"/>'
};
const heroIcon = k=>svg(`<path fill="#1c0e19" d="M18 38h7v11h-7zM28 38h7v11h-7z"/><path fill="${HEROES[k].color}" d="M13 24q13-9 26 0l3 18H10z"/><circle cx="26" cy="15" r="9" fill="#e5a37f"/>${HERO_ART[k]}`);

/* ---------- MENU ---------- */
const MENU_ICON = {
  home:()=>svg('<path fill="#f0cfa4" d="M9 23h34v23H9z"/><path fill="#a14643" d="M3 25L15 6h22l12 19z"/><path fill="#7d4a42" d="M21 46V34q5-6 10 0v12z"/><path fill="#ffdf8c" d="M12 30h6v7h-6zM34 30h6v7h-6z"/>'),
  stock:()=>svg('<path fill="#b5714a" d="M4 24h21v21H4zM27 24h21v21H27zM15 3h21v19H15z"/><path fill="#7a4433" d="M4 31h21v4H4zM27 31h21v4H27zM15 9h21v4H15z"/>'),
  quests:()=>svg('<path fill="#f0cfa4" d="M12 5h28v36H12z"/><path fill="#d3a07f" d="M8 3h36v7H8zM8 38h36v7H8z"/><path stroke="#8a5240" stroke-width="3" d="M18 17h16M18 24h16M18 31h9"/>'),
  chopping:()=>icon('birchLogs'),
  foraging:()=>icon('grapes'),
  mining:()=>icon('ironOre'),
  brewing:()=>icon('berryBeer'),
  smithing:()=>icon('ironBar'),
  cooking:()=>icon('mushroomSoup'),
  expedition:()=>heroIcon('knight'),
  shop:()=>svg('<path fill="#a8643f" d="M17 14h18q12 14 9 26-3 8-18 8T8 40q-3-12 9-26z"/><path fill="#7a3b2e" d="M15 5q11 5 22 0l-3 9H18z"/><path fill="#ffd27a" d="M16 12h20v4H16z"/><circle cx="26" cy="31" r="8" fill="#ffd27a"/>')
};

/* ---------- IN THE BIG DRAWING ---------- */
// These grow with the level (0 to 8) of the store they belong to
const repeat = (n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const pyramid = (n,perRow)=>{              // places for n things, stacked like logs: [column, row]
  const spots = [];
  for(let row=0,left=n,wide=perRow;left>0&&wide>0;row++,wide--)
    for(let i=0;i<wide&&left>0;i++,left--)spots.push([i+row/2,row]);
  return spots;
};
const STORE_ART = {
  wood:l=>pyramid(3+l*2,3+Math.ceil(l/2)).map(([x,y])=>`<g transform="translate(${x*12-24} ${-6-y*10})"><circle r="6" fill="#7a4433"/><circle r="4.500" fill="#f0cfa4"/><circle r="2" fill="none" stroke="#c98a4e"/></g>`).join(''),
  kitchen:l=>`<g transform="scale(${.6+l*.08})"><path fill="#5a3340" d="M-10-30h20v50h-20z"/><path fill="#7b4a4e" d="M-14-36h28v8h-28z"/><circle class="puff" cy="-42" r="8" fill="#f3c0ab"/><circle class="puff b" cy="-42" r="10" fill="#f3c0ab"/></g>`
};

/* ---------- THE CELLAR BELOW THE TAVERN ---------- */
// Every bay is drawn from its own floor: x 0 is the left wall, y 0 the floor, about 84 wide and 70 high
const plank = y=>`<path fill="#8a5240" d="M4 ${y}h76v3H4z"/><path fill="#5f3a34" d="M8 ${y+3}h3v5H8zM73 ${y+3}h3v5h-3z"/>`;
const FOOD = [
  '<path fill="#c9a27c" d="M3 0q-5-14 4-18l-2-4h12l-2 4q9 4 4 18z"/><path fill="#a37b5a" d="M6-18h10v2H6z"/>',
  '<path fill="#8a5240" d="M1-10h20V0H1z"/><path fill="#5f3a34" d="M1-6h20v2H1z"/><circle cx="6" cy="-12" r="4" fill="#c5485e"/><circle cx="14" cy="-12" r="4" fill="#d9566a"/>',
  '<path fill="#c5485e" d="M4-14h12V0H4z"/><path fill="#fff4" d="M6-12h2v9H6z"/><path fill="#d3a07f" d="M3-17h14v4H3z"/>',
  '<path fill="#ffd27a" d="M1 0v-8l18-6v14z"/><path fill="#d3913d" d="M1-8l18-6v3L1-5z"/><circle cx="8" cy="-3" r="1.500" fill="#d3913d"/><circle cx="14" cy="-6" r="1.500" fill="#d3913d"/>',
  '<path fill="#7fae62" d="M4-14h12V0H4z"/><path fill="#fff4" d="M6-12h2v9H6z"/><path fill="#d3a07f" d="M3-17h14v4H3z"/>',
  '<path fill="#b5714a" d="M2-8h18l-2 8H4z"/><path fill="#e8c9a6" d="M3-9q1-6 5-6t5 6zM11-9q1-5 4-5t4 5z"/>',
  '<path fill="#8d5aa8" d="M4-14h12V0H4z"/><path fill="#fff4" d="M6-12h2v9H6z"/><path fill="#d3a07f" d="M3-17h14v4H3z"/>',
  '<path fill="#f0cfa4" d="M2 0q-2-9 8-9t9 9z"/><path fill="none" stroke="#b5714a" stroke-width="1.500" d="M7-8l2 4M12-8l2 4"/>',
  '<path fill="#d3913d" d="M4-14h12V0H4z"/><path fill="#fff4" d="M6-12h2v9H6z"/><path fill="#d3a07f" d="M3-17h14v4H3z"/>'
];
const barrelArt = '<path fill="#b5714a" d="M-8-19H8q4 9.500 0 19H-8q-4-9.500 0-19z"/><path fill="#8a5240" d="M-2-19h1V0h-1zM4-19h1q2 9 0 19H4z"/><path fill="#cfc4d2" d="M-9.500-15.500h19l.5 2.500h-20zM-10-6.500h20l-.5 2.500h-19z"/><circle cy="-9.500" r="2" fill="#55303a"/>';
const barArt = '<path fill="#b9b3c4" d="M0 0l3-7h13l3 7z"/><path fill="#e4e0ec" d="M3-7l1.500-2h10l1.500 2z"/>';
const oreArt = '<path fill="#8a5240" d="M0-12h26V0H0z"/><path fill="#5f3a34" d="M0-8h26v2H0zM0-3h26v1H0z"/><path fill="#5f5168" d="M2-12l4-6 6-2 5 3 5-1 3 6z"/><path fill="#c9764f" d="M8-17l4-1 1 3-4 1zM17-15l4 0 0 2-4 0z"/>';
const BAY_ART = {
  cellar:l=>pyramid(1+l,4).map(([x,y])=>`<g transform="translate(${15+x*20} ${-y*19})">${barrelArt}</g>`).join(''),
  pantry:l=>plank(-24)+plank(-46)+repeat(Math.min(FOOD.length,1+l),i=>`<g transform="translate(${7+i%3*25} ${[0,-24,-46][Math.floor(i/3)]}) scale(${i<3?1:.92})">${FOOD[i]}</g>`),
  rack:l=>plank(-22)+plank(-44)+repeat(sizesOf('rack')[l].max,i=>{      // an empty place, or one of your glasses
    const x = 7+i%6*12, y = i<6?-22:-44, full = i<S.glasses;
    return `<path fill="#d8f0f3" fill-opacity="${full?.85:.14}" d="M${x} ${y-14}h10l-1.500 14h-7z"/>`+(full?`<path fill="#fff" d="M${x+2} ${y-12}h2l.5 9h-1.500z"/>`:'');
  })+'<path fill="#8a5240" d="M12-12h22V0H12zM46-12h22V0H46z"/><path fill="#5f3a34" d="M12-7h22v2H12zM46-7h22v2H46z"/>',
  forge:l=>`<g transform="translate(5 0)">${oreArt}</g>`+(l>3?`<g transform="translate(8 -19) scale(.85)">${oreArt}</g>`:'')
    +pyramid(l,3).map(([x,y])=>`<g transform="translate(${36+x*15} ${-y*9}) scale(.8)">${barArt}</g>`).join('')
};
const BAY_X = {cellar:246,pantry:346,rack:490,forge:584};
const lampArt = '<circle cx="42" cy="-52" r="46" fill="url(#glow)"/><path stroke="#1c0e19" stroke-width="1.500" d="M42-78v18"/><path fill="#1c0e19" d="M37-62h10v3H37zM38-51h8v2h-8z"/><path fill="#ffdf8c" d="M38.500-59h7v8h-7z"/>';
const webArt = '<path fill="none" stroke="#fff3df" stroke-opacity=".3" d="M7-60L40-72M7-60L38-54M7-60L27-37M7-60L9-28M18-64q-2 4 0 6-4 1-4 6-4 0-6 3M29-68q-3 6 0 12-6 2-8 11-7-1-12 6"/>';
// A bay is dark and full of cobwebs until you can use it
const bayHtml = (id,isOpen)=>`<g transform="translate(${BAY_X[id]} 448)">${isOpen?lampArt+BAY_ART[id](S.store[id]):webArt}</g>`;

const EXTRA_ART = {
  lanterns:repeat(2,i=>`<g transform="translate(${394+i*56} 250)"><circle r="15" fill="#ffd27a" opacity=".28"/><path fill="#38202f" d="M-5-9H5v3H-5zM-5 7H5v3H-5z"/><path fill="#ffdf8c" d="M-4-6h8V7h-8z"/></g>`),
  flowers:repeat(2,i=>`<g transform="translate(${330+i*144} 279)"><path fill="#7a4433" d="M-2 3h48v7H-2z"/>${repeat(6,n=>`<circle cx="${3+n*7.600}" cy="${n%2?0:2}" r="4" fill="${['#f58a5c','#ffd27a','#e08fa5'][n%3]}"/>`)}</g>`),
  flags:`<path fill="none" stroke="#38202f" stroke-width="1.500" d="M288 197q67 12 134 0q67 12 134 0"/>`+repeat(16,i=>{const t = i%8/8+.06; return `<path fill="${['#f58a5c','#ffd27a','#93c265','#93b4d0'][i%4]}" d="M${288+(i<8?0:134)+t*134-4.5} ${197+24*t*(1-t)}h9l-4.500 11z"/>`}),
  vane:'<path stroke="#38202f" stroke-width="3" d="M422 126V98M410 108h24"/><path fill="#ffd27a" d="M408 98q2-12 12-10 6 1 8-9 8 1 6 7l5 1-5 3q-2 11-12 11-7 0-14-3z"/>'
};
const TREE_ART = '<path fill="#38202f" d="M-6-30H6V4H-6z"/><path fill="#2f5a4a" d="M0-150l36 66H22l24 40H-46l24-40h-14z"/><path fill="#47806058" d="M0-150l36 66H22l24 40H8z"/>';
const guestArt = color=>`<path fill="#2b1a28" d="M-7-12h6V2h-6zM2-12h6V2H2z"/><path fill="${color}" d="M-12-40q12-9 24 0l3 30h-30z"/><circle cy="-50" r="10" fill="#e5a37f"/><path fill="#38202f" d="M-16-55h32l-6-4-2-9H-8l-2 9z"/>`;
const TOOL = {                             // what you hold while working
  firewood:'<path stroke="#8a5240" stroke-width="4" stroke-linecap="round" d="M4-30l26-6M4-24l27-3M5-35l24-7"/>',
  fetchWater:'<path fill="none" stroke="#cfc4d2" stroke-width="2" d="M11-24q8-14 16 0"/><path fill="#b5714a" d="M9-24h20l-3 16H12z"/><path fill="#6fb3d9" d="M9-24h20l-1 4H10z"/>',
  mining:'<path stroke="#7d4a42" stroke-width="4" d="M10-26l16-22"/><path fill="#d9d4e2" d="M12-50q18-8 26 14-10-12-26-14z"/>',
  smithing:'<path stroke="#7d4a42" stroke-width="4" d="M10-28l14-14"/><path fill="#8b849a" d="M17-50l14 12-7 7-13-12z"/>',
  chopping:'<path stroke="#7d4a42" stroke-width="4" d="M12-26l16-22"/><path fill="#cfc4d2" d="M22-54l14 8-6 8-12-9z"/>',
  foraging:'<path fill="#b5714a" d="M10-30h20l-3 14H13z"/><circle cx="16" cy="-31" r="4" fill="#c5485e"/><circle cx="23" cy="-32" r="4" fill="#c5485e"/>',
  brewing:'<path stroke="#d3a07f" stroke-width="4" d="M10-26l24-14"/>',
  cooking:'<path fill="#2b1a28" d="M12-32h20v5H12z"/><path stroke="#2b1a28" stroke-width="4" d="M30-30h12"/>'
};
