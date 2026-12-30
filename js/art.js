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
honey:c=>`<path fill="${c}" d="M10 17h32q5 14-2 29H12Q5 31 10 17z"/><path fill="#fff4" d="M13 22h4q-3 9 1 18h-4q-4-9-1-18z"/><path fill="#fff3df" d="M17 27h21v12H17z"/><path fill="${c}" d="M27.500 29l5 2.500v4l-5 2.500-5-2.500v-4z"/><path fill="#d3a07f" d="M9 9h34v8H9z"/>`,
flower:c=>`<path stroke="#4f7a45" stroke-width="3" fill="none" d="M26 47V26M26 42q-9-1-12-9M26 42q9-1 12-9"/><path fill="${c}" d="M26 30Q9 24 11 6q11 4 15 14Q30 10 41 6q2 18-15 24z"/><path fill="#c9a5ea" d="M26 30Q17 18 26 3q9 15 0 27z"/><path stroke="#f58a3c" stroke-width="2.500" stroke-linecap="round" d="M26 24V9M26 24l-5-11M26 24l5-11"/>`,
gem:c=>`<path fill="${c}" d="M13 10h26l9 12-22 24L4 22z"/><path fill="#fff7" d="M13 10l-9 12h13zM26 10l-9 12h18z"/><path fill="#0002" d="M39 10l9 12H35zM35 22h13L26 46z"/>`,
ring:c=>`<circle cx="26" cy="31" r="13" fill="none" stroke="${c}" stroke-width="6"/><path fill="none" stroke="#fff8" stroke-width="2" d="M14 28q3-9 12-10"/><path fill="#c5485e" d="M19 8h14l4 6-11 9-11-9z"/><path fill="#fff5" d="M19 8l-4 6h8z"/>`,
amulet:c=>`<path fill="none" stroke="#ffd27a" stroke-width="3" d="M8 4q0 22 18 24Q44 26 44 4"/><circle cx="26" cy="35" r="12" fill="#ffd27a"/><circle cx="26" cy="35" r="8" fill="${c}"/><path fill="#fff9" d="M21 33q2-5 6-4-4 2-3 6z"/>`,
fish:c=>`<path fill="${c}" d="M3 26Q15 9 33 20l15-10q-5 15 0 31L33 32Q15 43 3 26z"/><path fill="#0002" d="M3 26q14 8 30 3l15 12-15-9Q15 43 3 26z"/><path fill="${c}" d="M18 16l10-8 3 10zM20 36l7 7 3-9z"/><path fill="none" stroke="#fff6" stroke-width="2.500" d="M21 18q5 8 0 16M27 20q3 6 0 11"/><circle cx="12" cy="24" r="2.500" fill="#38202f"/>`,
eel:c=>`<path fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" d="M9 13q15-6 18 6t-9 14 20 9"/><path fill="none" stroke="#fff4" stroke-width="2" stroke-linecap="round" d="M12 11q12-3 14 7"/><path fill="${c}" d="M36 38l13 1-10 8z"/><circle cx="9" cy="12" r="2" fill="#38202f"/>`,
boot:c=>`<path fill="${c}" d="M12 5h19v21q15 3 17 11v5H10z"/><path fill="#38202f" d="M9 41h40v5H9z"/><path fill="#0003" d="M12 5h19v5H12z"/><path stroke="#f0cfa4" stroke-width="2.500" d="M24 16h8M24 22h8"/><circle cx="17" cy="33" r="3.500" fill="#38202f"/>`,
scrap:c=>`<path fill="#7d758b" d="M5 41l6-14 16 5 18-4 3 13z"/><path fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" d="M12 31q-4-19 9-20t11 12"/><path fill="${c}" d="M29 22l15-8 4 7-15 8z"/><path fill="#5f5168" d="M5 41l13-5 10 5z"/><circle cx="40" cy="20" r="2" fill="#38202f"/>`,
fishDish:c=>`<path fill="none" stroke="#fff6" stroke-width="3" d="M20 13q-4-5 0-10M31 13q-4-5 0-10"/><ellipse cx="26" cy="35" rx="23" ry="10" fill="#fff3df"/><ellipse cx="26" cy="34" rx="17" ry="6" fill="#d3bfa0"/><path fill="${c}" d="M7 29Q17 17 32 25l11-6q-3 10 0 18l-11-5Q17 40 7 29z"/><path stroke="#38202f" stroke-opacity=".45" stroke-width="2" d="M19 24l3 9M25 24l3 8"/><circle cx="13" cy="28" r="1.800" fill="#38202f"/>`,
drop:c=>`<path fill="${c}" d="M26 4q17 20 17 28a17 15 0 0 1-34 0Q9 24 26 4z"/><path fill="none" stroke="#fff8" stroke-width="4" stroke-linecap="round" d="M16 32q1 7 8 9"/>`,
mug:c=>`<path fill="none" stroke="#f0cfa4" stroke-width="5" d="M34 20h9v16h-9"/><path fill="${c}" d="M11 14h24v31H11z"/><path fill="#fff4" d="M15 20h4v20h-4z"/><path fill="#fff3df" d="M8 15q0-7 7-6 3-6 9-2 8-4 9 3 6 1 4 8H8z"/>`,
wine:c=>`<path fill="${c}" d="M20 4h10v13q8 4 8 12v17H12V29q0-8 8-12z"/><path fill="#fff3df" d="M12 29h26v10H12z"/><path fill="#d3a07f" d="M20 3h10v6H20z"/>`,
bowl:c=>`<path fill="none" stroke="#fff6" stroke-width="3" d="M19 14q-4-5 0-10M31 14q-4-5 0-10"/><path fill="#8a5240" d="M5 24h42q-2 20-21 20T5 24z"/><ellipse cx="26" cy="24" rx="21" ry="6" fill="${c}"/>`,
};

Object.assign(ITEM_ART,{                   // what you wear, and what monsters leave behind
armour:c=>`<path fill="${c}" d="M15 6q11 8 22 0l10 7-5 11-4-2v22q-12 6-24 0V22l-4 2-5-11z"/><path fill="#0002" d="M26 10q6 0 11-4l10 7-5 11-4-2v22q-6 3-12 3z"/><path fill="none" stroke="#38202f" stroke-opacity=".4" stroke-width="2" d="M14 33q12 5 24 0M26 11v35"/><circle cx="26" cy="21" r="3" fill="#ffd27a"/>`,
hide:c=>`<path fill="${c}" d="M17 5l9 5 9-5 1 10 11 3-6 10 6 12-12 1-9 6-9-6-12-1 6-12-6-10 11-3z"/><path fill="#fff2" d="M20 15q6-3 12 0l4 13-4 9q-6 3-12 0l-4-9z"/>`,
silk:c=>`<path fill="#8a5240" d="M13 5h26v6H13zM13 40h26v6H13z"/><path fill="${c}" d="M17 11h18l4 14-4 15H17l-4-15z"/><path stroke="#8b849a" stroke-width="1.500" d="M15 18l22 5M13 25l25 5M15 32l21 4"/><path fill="none" stroke="${c}" stroke-width="2" d="M36 37q12-2 9 9"/>`
});
Object.assign(ITEM_ART,{                   // what a mage wears, and what a spell leaves in the air
staff:([wood,gem])=>`<path stroke="${wood}" stroke-width="5" stroke-linecap="round" d="M11 46L33 16"/><path fill="none" stroke="${wood}" stroke-width="4" stroke-linecap="round" d="M31 20q-7-9 2-15M33 17q11 1 13-8"/><circle cx="39" cy="10" r="7" fill="${gem}"/><circle cx="37" cy="8" r="2" fill="#fff9"/>`,
robe:c=>`<path fill="${c}" d="M19 5q7 5 14 0l11 11-6 9-3-3 6 24H11l6-24-3 3-6-9z"/><path fill="#0002" d="M26 8q4 0 7-3l11 11-6 9-3-3 6 24H26z"/><path stroke="#ffd27a" stroke-width="3" d="M17 28h18"/><path fill="none" stroke="#ffd27a" stroke-width="2" d="M19 5q7 12 14 0"/>`,
essence:c=>`<path fill="#bfe0e6" fill-opacity=".35" stroke="#d8f0f3" stroke-width="2.500" d="M19 9h14v9q9 5 9 15 0 13-16 13T10 33q0-10 9-15z"/><path fill="${c}" d="M13 31q7-5 13 0t13 0q1 12-13 12T13 31z"/><path fill="#b5714a" d="M18 4h16v6H18z"/><circle cx="21" cy="26" r="2" fill="${c}"/><circle cx="30" cy="23" r="1.500" fill="${c}"/>`
});
const SPELL_ART = {
spark:'<path fill="#ffd27a" d="M26 4l4 16 16 5-16 5-4 16-4-16-16-5 16-5z"/><circle cx="26" cy="25" r="5" fill="#fff3df"/><circle cx="42" cy="9" r="2.500" fill="#ffd27a"/><circle cx="10" cy="41" r="2.500" fill="#ffd27a"/>',
candlelight:'<circle cx="26" cy="15" r="14" fill="#ffd27a" opacity=".3"/><path fill="#ff8a66" d="M26 3q9 10 0 19-9-9 0-19z"/><path fill="#ffdf8c" d="M26 10q4 6 0 11-4-5 0-11z"/><path fill="#fff3df" d="M20 23h12v20H20z"/><path fill="#d3a07f" d="M12 42h28v5H12z"/>',
frost:'<path stroke="#a9d3e6" stroke-width="4" stroke-linecap="round" d="M26 4v42M8 14l36 22M44 14L8 36"/><path fill="none" stroke="#e4f3fa" stroke-width="2.500" stroke-linecap="round" d="M20 8l6 5 6-5M20 42l6-5 6 5M9 21l7-3-1-7M43 29l-7 3 1 7M43 21l-7-3 1-7M9 29l7 3-1 7"/>',
healingLight:'<circle cx="26" cy="25" r="21" fill="#7fae62" opacity=".35"/><circle cx="26" cy="25" r="15" fill="#93c265"/><path fill="#fff3df" d="M22 14h8v7h7v8h-7v7h-8v-7h-7v-8h7z"/>',
lightning:'<path fill="#5f5168" d="M8 20q0-9 9-9 4-8 13-5 6-3 10 3 8 1 7 9-1 5-7 5H14q-6 0-6-3z"/><path fill="#ffd27a" d="M28 19L15 34h8l-4 13 17-18h-9l5-10z"/>',
stoneSkin:'<path fill="#8b7d92" d="M26 3l18 7q2 24-18 37Q6 34 8 10z"/><path fill="#a99bb0" d="M26 3v44Q6 34 8 10z"/><path fill="none" stroke="#5f5168" stroke-width="2.500" d="M9 20l10-3 6 6 8-4 10 3M15 35l6-6 9 4 8-3M25 23l-3 7"/>',
storm:'<path fill="none" stroke="#8f8af0" stroke-width="4" stroke-linecap="round" d="M6 12h30q9 0 8-6M4 21h38M10 30h26q8 1 6 8M16 39h12"/><path fill="none" stroke="#d3d0ff" stroke-width="2" stroke-linecap="round" d="M12 16h20M16 25h22M18 34h12"/>',
starfall:'<path fill="none" stroke="#e8a7e0" stroke-width="3" stroke-linecap="round" d="M46 4L30 20M36 3l-9 9M48 15l-9 9"/><path fill="#ffd27a" d="M20 18l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/><circle cx="8" cy="9" r="2" fill="#fff3df"/><circle cx="44" cy="38" r="2" fill="#fff3df"/>'
};
const MONSTER_ART = {
caveRats:'<path fill="none" stroke="#c98a8a" stroke-width="3" stroke-linecap="round" d="M40 36q10 0 8-14"/><path fill="#8b7467" d="M4 34q6-14 18-14 20 0 21 14-1 8-12 8H16Q6 42 4 34z"/><circle cx="19" cy="20" r="6" fill="#8b7467"/><circle cx="19" cy="20" r="3" fill="#c98a8a"/><circle cx="13" cy="30" r="2.500" fill="#ff8a66"/><path stroke="#f3e6d3" stroke-width="1.500" d="M5 35l-4 2M6 37l-3 4"/>',
bats:'<path fill="#5b4a6e" d="M26 24Q18 8 2 12q6 6 4 18 8-4 11 4 5-3 9 6 4-9 9-6 3-8 11-4-2-12 4-18-16-4-24 12z"/><path fill="#3d3150" d="M20 14l3 5h6l3-5 2 12q-1 11-8 12-7-1-8-12z"/><circle cx="23" cy="25" r="2" fill="#ffd27a"/><circle cx="29" cy="25" r="2" fill="#ffd27a"/><path fill="#fff" d="M23 31h2l-1 4zM27 31h2l-1 4z"/>',
giantSpiders:'<path fill="none" stroke="#3a2a33" stroke-width="3" stroke-linecap="round" d="M20 24L8 14 3 24M19 29L6 27 2 37M20 33l-9 5-1 9M32 24l12-10 5 10M33 29l13-2 4 10M32 33l9 5 1 9"/><circle cx="26" cy="20" r="12" fill="#4d3a47"/><circle cx="26" cy="34" r="8" fill="#3a2a33"/><path fill="#c5485e" d="M26 12l4 6-4 6-4-6z"/><circle cx="23" cy="35" r="1.800" fill="#ff8a66"/><circle cx="29" cy="35" r="1.800" fill="#ff8a66"/>',
goblins:'<path fill="#6f9a52" d="M14 20L1 13l9 16zM38 20l13-7-9 16z"/><path fill="#7fae62" d="M12 20q2-14 14-14t14 14q1 16-14 22Q11 36 12 20z"/><circle cx="20" cy="22" r="4" fill="#ffd27a"/><circle cx="32" cy="22" r="4" fill="#ffd27a"/><circle cx="21" cy="22" r="1.500" fill="#38202f"/><circle cx="31" cy="22" r="1.500" fill="#38202f"/><path fill="#5a7f42" d="M24 24h4l2 6h-8z"/><path fill="#38202f" d="M19 33h14q-7 6-14 0z"/><path fill="#fff" d="M21 33h3l-1.500 3zM28 33h3l-1.500 3z"/>',
wolves:'<path fill="#7d7a86" d="M9 4l10 9h14L43 4l1 22-9 10-9 11-9-11-9-10z"/><path fill="#a9a6b3" d="M17 25h18l-3 11-6 9-6-9z"/><path fill="#5f5c68" d="M12 9l5 6-4 4zM40 9l-5 6 4 4z"/><path fill="#ffd27a" d="M15 21l7 3-5 2zM37 21l-7 3 5 2z"/><path fill="#38202f" d="M22 38h8l-4 5z"/>',
caveTrolls:'<path fill="#6f8a6a" d="M7 22Q8 4 26 4t19 18l3 8-6 1q-2 15-16 16Q12 46 10 31l-6-1z"/><path fill="#55704f" d="M12 17q14-6 28 0v4q-14-4-28 0z"/><circle cx="19" cy="23" r="2.500" fill="#ffd27a"/><circle cx="33" cy="23" r="2.500" fill="#ffd27a"/><path fill="#8aa583" d="M21 24h10l2 8H19z"/><path fill="#38202f" d="M16 35h20v4H16z"/><path fill="#fff3df" d="M17 39l2-9 3 9zM30 39l3-9 2 9z"/>',
wraiths:'<path fill="#6a5a8a" d="M26 3q17 3 16 26l4 18-8-4-5 5-7-5-7 5-5-5-8 4 4-18Q9 6 26 3z"/><path fill="#241b33" d="M26 11q10 2 9 14t-9 13q-9-1-9-13t9-14z"/><circle cx="22" cy="24" r="2.500" fill="#a9d3e6"/><circle cx="30" cy="24" r="2.500" fill="#a9d3e6"/>',
dragonWhelps:'<path fill="#ffd27a" d="M14 14L8 1l12 9zM38 14l6-13-12 9z"/><path fill="#c5485e" d="M11 20q2-12 15-12t15 12l-5 12-3 11q-7 5-14 0l-3-11z"/><path fill="#8e2f3f" d="M19 31h14l-1 11q-6 4-12 0z"/><path fill="#ffd27a" d="M15 20l8 3-6 3zM37 20l-8 3 6 3z"/><circle cx="23" cy="37" r="1.500" fill="#38202f"/><circle cx="29" cy="37" r="1.500" fill="#38202f"/><path fill="#ffb183" d="M24 9h4l-2 9z"/>'
};
const actionIcon = a=>MONSTER_ART[a.id]||SPELL_ART[a.id]?svg(MONSTER_ART[a.id]||SPELL_ART[a.id]):icon(outOf(a));

/* ---------- TOOLS AND GEAR ---------- */
const pickaxeArt = metal=>`<path stroke="#8a5240" stroke-width="5" stroke-linecap="round" d="M13 45L33 15"/><path fill="${metal}" d="M12 14Q32 0 47 26q-9-10-16-11T12 14z"/>`;
const axeArt = (blade,edge)=>`<path stroke="#8a5240" stroke-width="5" stroke-linecap="round" d="M14 45L34 9"/><path fill="${blade}" d="M27 10l12-6q11 8 9 21-9-3-17 1l-9-6z"/><path fill="${edge}" d="M39 4q11 8 9 21l-4-1Q46 13 39 4z"/>`;
const kettleArt = (pot,rim,shine)=>`<path fill="#ff8a66" d="M12 48q3-10 8-6 5-8 9 0 6-4 9 6z"/><path fill="${pot}" d="M7 16h38q5 26-10 27H17Q2 42 7 16z"/><path fill="${rim}" d="M4 11h44v7H4z"/><path fill="${shine}" d="M12 21h4q-2 9 2 16-8-4-6-16z"/>`;
const bucketArt = (side,band,scale=1)=>`<g transform="translate(26 46) scale(${scale}) translate(-26 -46)"><path fill="none" stroke="#cfc4d2" stroke-width="3" d="M10 18Q26-10 42 18"/><path fill="${side}" d="M8 18h36l-5 28H13z"/><path fill="${band}" d="M10 26h32l-1 5H11zM12 38h28l-1 4H13z"/><ellipse cx="26" cy="18" rx="18" ry="5" fill="#6fb3d9"/></g>`;
const panArt = (rim,shine)=>`<path stroke="#8a5240" stroke-width="6" stroke-linecap="round" d="M32 30L47 42"/><circle cx="21" cy="22" r="17" fill="${rim}"/><circle cx="21" cy="22" r="12.5" fill="#4a4256"/><path fill="none" stroke="${shine}" stroke-width="3" d="M12 20q2-7 9-8"/>`;
const rodArt = (pole,reel)=>`<path stroke="${pole}" stroke-width="4.500" stroke-linecap="round" d="M7 46L38 5"/><path fill="none" stroke="#f3e6d3" stroke-width="1.500" d="M38 5q7 10 6 25"/><path fill="none" stroke="#cfc4d2" stroke-width="2.500" stroke-linecap="round" d="M44 35v5q-1 6-7 3"/><circle cx="44" cy="32" r="4" fill="#c5485e"/><circle cx="19" cy="37" r="6" fill="${reel}"/><circle cx="19" cy="37" r="2" fill="#38202f"/>`;
const GEAR_ART = {
smallBucket:bucketArt('#b5714a','#7a4433',.72), bigBucket:bucketArt('#b5714a','#7a4433'), ironBucket:bucketArt('#8b849a','#d9d4e2'),
pickaxe:pickaxeArt('#a37b6b'), ironPickaxe:pickaxeArt('#d9d4e2'),
steelPickaxe:pickaxeArt('#8fa3bd'), steelAxe:axeArt('#8fa3bd','#d4e3f5'), steelKettle:kettleArt('#66788f','#a9bdd6','#fff6'), steelPan:panArt('#66788f','#d4e3f5'),
rod:rodArt('#8a5240','#a37b6b'), ironRod:rodArt('#8b849a','#d9d4e2'), steelRod:rodArt('#66788f','#a9bdd6'),
axe:axeArt('#a37b6b','#c9a08c'), ironAxe:axeArt('#d9d4e2','#fff'),
kettle:kettleArt('#4d4147','#7d6d74','#fff3'), ironKettle:kettleArt('#8b849a','#d9d4e2','#fff6'),
oldPan:panArt('#a37b6b','#fff3'), pan:panArt('#8b849a','#fff6'),
barrel:'<path fill="#b5714a" d="M13 5h26q8 20 0 40H13Q5 25 13 5z"/><path fill="none" stroke="#8a5240" stroke-width="2" d="M21 5q-4 20 0 40M31 5q4 20 0 40"/><path fill="#cfc4d2" d="M11 11h30l1 5H10zM10 34h32l-1 5H11z"/><circle cx="26" cy="25" r="3" fill="#55303a"/>',
glass:'<path fill="#bfe0e6" fill-opacity=".45" stroke="#d8f0f3" stroke-width="3" d="M13 7h26l-4 37H17z"/><path fill="#fff" fill-opacity=".7" d="M18 12h4l2 26h-4z"/>'
};
const starArt = (color,edge)=>`<path fill="${color}" stroke="${edge}" stroke-width="2" stroke-linejoin="round" d="M41 1l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/>`;
const QUALITY_ART = {Fine:starArt('#d9e4ee','#4d5b6b'),Master:starArt('#ffc23d','#7a4a10')};      // in the corner of the picture
const icon = k=>{                          // the picture of an item or a piece of gear
  if(GEAR[k])return svg(GEAR_ART[k]);
  const [shape,color] = ITEMS[k].icon;
  return svg(ITEM_ART[shape](color)+(QUALITY_ART[ITEMS[k].quality]||''));
};

/* ---------- TREASURES ---------- */
const mapHalf = right=>`<g${right?' transform="translate(52 0) scale(-1 1)"':''}><path fill="#e8cfa4" d="M6 8l28-3-4 8 5 7-6 7 5 7-5 6 3 6L6 44z"/><path fill="none" stroke="#a37b5a" stroke-width="2.500" stroke-dasharray="4 3" d="M11 37q3-13 11-12t6-9"/><path stroke="#c5485e" stroke-width="3" d="M11 13l6 6M17 13l-6 6"/></g>`;
const catArt = '<path fill="none" stroke="#3a2a33" stroke-width="5" stroke-linecap="round" d="M37 41q10-4 6-15"/><path fill="#3a2a33" d="M14 46q-2-18 8-22h8q10 5 8 22z"/><path fill="#3a2a33" d="M13 5l8 5h10l8-5v14q-3 9-13 9t-13-9z"/><circle cx="21" cy="17" r="2.500" fill="#ffd27a"/><circle cx="31" cy="17" r="2.500" fill="#ffd27a"/><path fill="#e08fa5" d="M24 21h4l-2 3z"/><path fill="#fff3df" d="M21 31q5 7 10 0l-2 15h-6z"/>';
const FIND_ART = {
  oldCoin:'<circle cx="26" cy="25" r="20" fill="#c98a4e"/><circle cx="26" cy="25" r="15" fill="none" stroke="#7a4433" stroke-width="2"/><path fill="#7a4433" d="M17 31l-1-13 6 5 4-8 4 8 6-5-1 13z"/><path fill="#fff4" d="M11 17q5-9 14-10l-9 14z"/>',
  owlFeather:'<path fill="#c9a27c" d="M10 44Q8 18 40 4q6 26-22 34z"/><path fill="#8a5f45" d="M20 20l8 10-6 5-7-6zM30 11l8 9-5 6-7-8z"/><path stroke="#fff3df" stroke-width="2.500" stroke-linecap="round" d="M7 48L34 12"/>',
  clover:'<path fill="none" stroke="#4f7a45" stroke-width="4" d="M26 26q2 13 10 20"/>'+[0,90,180,270].map(r=>`<path transform="rotate(${r} 26 22)" fill="${r%180?'#7fae62':'#93c265'}" d="M26 22Q12 14 17 5q6-4 9 2 3-6 9-2 5 9-9 17z"/>`).join(''),
  fossil:'<path fill="#8b7d92" d="M5 34L10 12 28 4l18 11 1 21-17 11z"/><path fill="none" stroke="#e8dccb" stroke-width="4" stroke-linecap="round" d="M27 26q3 0 2 3-3 4-7 0-3-7 4-10 10-2 11 8-1 11-12 11-12-1-13-13"/>',
  message:'<path fill="#7fb8a4" fill-opacity=".75" d="M20 4h12v12q9 4 9 13v17H11V29q0-9 9-13z"/><path fill="#b5714a" d="M21 1h10v8H21z"/><path fill="#f3e6d3" d="M17 25h18v15H17z"/><path stroke="#a37b5a" stroke-width="2" d="M20 30h12M20 35h8"/><path fill="#fff7" d="M14 28h2v14h-2z"/>',
  horseshoe:'<path fill="none" stroke="#9a8fa3" stroke-width="9" d="M13 45Q3 6 26 7t13 38"/><path fill="#38202f" d="M12 34h3v3h-3zM12 22h3v3h-3zM18 12h3v3h-3zM31 12h3v3h-3zM37 22h3v3h-3zM37 34h3v3h-3z"/>',
  notebook:'<path fill="#7a3b2e" d="M9 5h32v41H9z"/><path fill="#f3e6d3" d="M14 9h27v33H14z"/><path fill="#a14643" d="M9 5h6v41H9z"/><path stroke="#a37b5a" stroke-width="2" d="M19 17h17M19 23h17M19 29h11"/><circle cx="33" cy="35" r="5" fill="#d3913d" opacity=".5"/>',
  spoon:'<path stroke="#b5714a" stroke-width="5" stroke-linecap="round" d="M20 28L38 6"/><ellipse cx="15" cy="35" rx="9" ry="12" transform="rotate(38 15 35)" fill="#b5714a"/><ellipse cx="15" cy="35" rx="5.500" ry="8" transform="rotate(38 15 35)" fill="#8a5240"/>',
  lute:'<path stroke="#7a4433" stroke-width="6" d="M28 26L43 8"/><path stroke="#38202f" stroke-width="4" d="M39 5l8 7"/><ellipse cx="19" cy="33" rx="13" ry="16" transform="rotate(40 19 33)" fill="#d3913d"/><circle cx="21" cy="31" r="5" fill="#55303a"/><path stroke="#fff3df" stroke-width="1" d="M13 39L43 8M15 41L45 10"/>',
  mapLeft:mapHalf(false), mapRight:mapHalf(true), cat:catArt,
  recipe:'<path fill="#f3e6d3" d="M8 6h36v40H8z"/><path fill="#d9c3a5" d="M44 6v13L31 6z"/><path fill="none" stroke="#c5485e" stroke-width="3" d="M15 20q0-7 6-7 2-4 6 0 5 0 5 7v4H15z"/><path stroke="#a37b5a" stroke-width="2" d="M15 31h22M15 36h22M15 41h13"/>',
  crystal:'<path fill="#a9d3e6" d="M20 46L14 20 24 4l9 15-4 27z"/><path fill="#fff8" d="M20 46L14 20 24 4v42z"/><path fill="#8d8ad0" d="M30 46l3-19 7-8 6 10-6 17zM17 46L6 33l1-9 6 3z"/><path stroke="#fff3df" stroke-width="2" stroke-linecap="round" d="M39 6v6M36 9h6"/>',
  goldenHook:'<path fill="none" stroke="#ffd27a" stroke-width="5" stroke-linecap="round" d="M32 14v18q0 13-11 13T10 33"/><path fill="#ffd27a" d="M5 36l4-13 9 9z"/><circle cx="32" cy="9" r="5" fill="none" stroke="#d3913d" stroke-width="3"/><path stroke="#fff3df" stroke-width="2" stroke-linecap="round" d="M42 18v8M38 22h8"/>',
  hammer:'<path stroke="#7a3b2e" stroke-width="6" stroke-linecap="round" d="M14 46L30 20"/><path stroke="#ffd27a" stroke-width="6" d="M17 41l3-5"/><path fill="#9fb0c6" d="M18 8l26 15-6 11L12 19z"/><path fill="#ffd27a" d="M24 11l5 3-6 11-5-3z"/>',
  goldenTap:'<path fill="#ffd27a" d="M4 20h28q10 0 10 11v5H32v-5H4z"/><path fill="#d3913d" d="M4 27h28v4H4zM32 33h10v3H32z"/><path fill="#ffd27a" d="M17 10h5v11h-5zM10 5h19v6H10z"/><path fill="#c79a3c" d="M37 40q4 5 0 7-4-2 0-7z"/><path fill="#fff7" d="M7 22h20v2H7z"/>',
  pepperMill:'<path fill="#c9cfd9" d="M17 20h18l-3 9 5 17H15l5-17z"/><path fill="#fff8" d="M20 22h3l-1 7-2 14h-3l3-14z"/><path fill="#8b849a" d="M16 17h20v4H16zM15 43h22v4H15z"/><circle cx="26" cy="11" r="6" fill="#c9cfd9"/><circle cx="26" cy="4" r="2.500" fill="#ffd27a"/>',
  trollTooth:'<path fill="#f3e6d3" d="M13 7q13-6 26 0 5 21-15 40Q9 29 13 7z"/><path fill="#d3bfa0" d="M39 7q5 21-15 40 9-20 7-42z"/><path fill="#a14643" d="M13 7q13-6 26 0l1 6q-14-5-28 0z"/>',
  lantern:'<path fill="none" stroke="#8b849a" stroke-width="3" d="M17 14Q18 2 26 2t9 12"/><path fill="#8b849a" d="M15 12h22l3 6H12zM11 40h30v6H11z"/><path fill="#5b4a3a" d="M14 18h24v22H14z"/><path fill="#ffd27a" d="M18 20h16v18H18z"/><path fill="#ff8a66" d="M26 22q7 8 0 14-7-6 0-14z"/><path fill="#fff3df" d="M26 28q3 4 0 8-3-4 0-8z"/>',
  deepCrown:'<path fill="#6a5a8a" d="M5 41L3 12l11 12L26 5l12 19 11-12-2 29z"/><path fill="#8f8af0" d="M5 41L3 12l11 12L26 5v36z"/><path fill="#3d3150" d="M5 38h42v8H5z"/><circle cx="26" cy="6" r="4" fill="#a9d3e6"/><circle cx="4" cy="12" r="3" fill="#a9d3e6"/><circle cx="48" cy="12" r="3" fill="#a9d3e6"/><path fill="#c5485e" d="M26 24l5 6-5 6-5-6z"/>',
  dragonScale:'<path fill="#8e2f3f" d="M26 3q20 9 20 23-2 14-20 22Q8 40 6 26 6 12 26 3z"/><path fill="#c5485e" d="M26 3q12 12 0 45Q8 40 6 26 6 12 26 3z"/><path fill="none" stroke="#ffb183" stroke-width="2" d="M26 8v36M14 18q6 6 12 6t12-6M13 29q6 6 13 6t13-6"/>'
};
const MEDAL = ['#a8643f','#a9b8c4','#ffd27a'];         // uncommon, rare and very rare
const findIcon = f=>{
  const {monster,rare} = FINDS[f];
  return svg(monster?`<circle cx="26" cy="26" r="24" fill="${MEDAL[rare]}"/><circle cx="26" cy="26" r="20" fill="#2a1f24"/><g transform="translate(9 9) scale(.65)">${MONSTER_ART[monster]}</g>`:FIND_ART[f]);
};
const unknownIcon = svg('<path fill="#41322a" d="M8 20q18-20 36 0v24H8z"/><path fill="#5a463a" d="M6 20h40v6H6z"/><path fill="#17110f" d="M22 24h8v10h-8z"/><circle cx="26" cy="28" r="2" fill="#bda999"/>');

/* ---------- ADVENTURERS ---------- */
const HERO_ART = {                         // what each one wears
  drifter:'<path fill="#7d4a42" d="M11 11h30l-6-4-2-6H19l-2 6z"/>',
  miner:'<path fill="#ffd27a" d="M15 12q0-11 11-11t11 11z"/><circle cx="26" cy="7" r="3" fill="#fff"/>',
  healer:'<path fill="#fff3df" d="M15 13q0-12 11-12t11 12l-4-3H19zM24 27h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/>',
  thief:'<path fill="#38202f" d="M14 17Q14 1 26 1t12 16l-5-6H19zM18 14h16v4H18z"/>',
  champion:'<path fill="#7a3b2e" d="M15 16q0-12 11-12t11 12l-4-4H19z"/><path fill="#ffd27a" d="M15 9l1-9 5 5 5-5 5 5 5-5 1 9z"/>',
  knight:'<path fill="#8b849a" d="M15 22V11Q17 1 26 1t11 10v11h-7v-8h-8v8z"/><path fill="#c5485e" d="M24 0h4v6h-4z"/>'
};
const personIcon = ({art,color,look})=>look?meIcon(look):svg(`<path fill="#1c0e19" d="M18 38h7v11h-7zM28 38h7v11h-7z"/><path fill="${color}" d="M13 24q13-9 26 0l3 18H10z"/><circle cx="26" cy="15" r="9" fill="#e5a37f"/>${HERO_ART[art]}`);
const heroIcon = k=>personIcon({art:k,color:HEROES[k].color});

/* ---------- FURNITURE ---------- */
const ROOM_ART = {                         // every piece stands on the floor at y 47
  painting:'<path fill="#d3913d" d="M2 7h48v36H2z"/><path fill="#93b4d0" d="M6 11h40v28H6z"/><path fill="#7fae62" d="M6 30q12-8 22-2t18-3v14H6z"/><path fill="#f0cfa4" d="M15 24h9v8h-9zM31 17h5v13h-5z"/><path fill="#a14643" d="M13 24l6.500-6 6.500 6zM30 17l4.500-6 1.500 6z"/>',
  antlers:'<path fill="none" stroke="#e8dccb" stroke-width="4" stroke-linecap="round" d="M22 34Q6 30 6 8M9 21L2 15M13 28l3-14M30 34q16-4 16-26M43 21l7-6M39 28l-3-14"/><path fill="#8a5240" d="M15 30h22l-3 14q-8 5-16 0z"/><path fill="#7fae62" d="M4 22q4-3 6 2l-3 3zM41 28q4-1 4 3l-5 1zM18 32q4-3 7 0l-3 4z"/>',
  shield:'<path stroke="#b9b3c4" stroke-width="4" stroke-linecap="round" d="M5 5l42 40M47 5L5 45"/><path fill="#8b849a" d="M10 8q16-6 32 0 2 26-16 38Q8 34 10 8z"/><path fill="#a14643" d="M14 11q6-2 12-2v32Q13 31 14 11z"/><path fill="#d3a07f" d="M26 9q6 0 12 2 1 20-12 30z"/><path stroke="#38202f" stroke-width="1.500" d="M18 18l5 4M32 28l4-3M30 15l3 3"/>',
  rockingChair:'<path fill="none" stroke="#7a4433" stroke-width="4" stroke-linecap="round" d="M5 41q20 11 42 0"/><path stroke="#8a5240" stroke-width="4" stroke-linecap="round" d="M16 44l2-15M37 44l-2-15M17 30L11 4M36 21v9M20 21h17"/><path fill="#b5714a" d="M14 27h25v5H14z"/><path fill="#c5485e" d="M12 5l7-1 5 22h-7z"/>',
  copperPans:'<path stroke="#7a4433" stroke-width="4" d="M7 4v43M45 4v43"/><path fill="#8a5240" d="M3 6h46v5H3z"/><path stroke="#38202f" stroke-width="2.500" d="M16 11v10M27 11v8M37 11v11"/><circle cx="16" cy="25" r="6" fill="#d9834a"/><circle cx="27" cy="24" r="7" fill="#e89a5c"/><circle cx="37" cy="26" r="5.500" fill="#d9834a"/><path fill="none" stroke="#fff6" stroke-width="2" d="M23 23q1-3 4-3M13 24q1-2 3-2"/><path fill="#8a5240" d="M5 38h42v4H5z"/>',
  bellows:'<path stroke="#7a4433" stroke-width="4" d="M18 36v11M36 38v9"/><path fill="#c5485e" d="M12 28l28-13 4 23-31-6z"/><path stroke="#8a2f45" stroke-width="2" d="M20 25l1 8M28 21l2 14M35 18l3 18"/><path fill="#b5714a" d="M9 28L36 9l12-6 3 5-10 8-28 15z"/><path fill="#8a5240" d="M9 30l31 6h11v5l-12 2Q22 43 9 33z"/><path fill="#b9b3c4" d="M0 27h12v6H0z"/>',
  longTable:'<path fill="#7a4433" d="M8 27h5v20H8zM39 27h5v20h-5zM13 38h26v3H13z"/><path fill="#b5714a" d="M1 22h50v6H1z"/><path fill="#f0aa3e" d="M9 13h6v9H9zM32 13h6v9h-6z"/><path fill="#fff3df" d="M8 11h8v3H8zM31 11h8v3h-8z"/><path fill="#c5485e" d="M18 18h11q-1 4-5.500 4T18 18z"/><path fill="#8a5240" d="M0 36h7v3H0zM45 36h7v3h-7z"/>',
  roundTables:'<path fill="#7a4433" d="M13 30h4v14h-4zM8 44h14v3H8zM36 34h4v10h-4zM31 44h14v3H31z"/><path fill="#fff3df" d="M2 23h26l-3 10-4-3-6 3-6-3-4 3z"/><path fill="#e8c9a6" d="M26 28h24l-3 9-4-3-5 3-5-3-4 3z"/><path fill="#fff" d="M13 13h4v10h-4zM36 19h4v9h-4z"/><path fill="#ffd27a" d="M15 6q4 4 0 7-4-3 0-7zM38 12q4 4 0 7-4-3 0-7z"/>',
  cardTable:'<path fill="#7a4433" d="M23 30h6v14h-6zM14 44h24v3H14z"/><path fill="#8a5240" d="M2 23h48v7H2z"/><path fill="#478060" d="M5 20h42l3 4H2z"/><path fill="#fff3df" d="M10 8h8v12h-8zM19 10h8v10h-8z"/><path fill="#c5485e" d="M14 11l2 3-2 3-2-3z"/><path fill="#38202f" d="M23 12l2 3-2 3-2-3z"/><path fill="#ffd27a" d="M32 17h9v3h-9zM33 14h9v3h-9zM32 11h9v3h-9z"/>',
  herbBoxes:'<path fill="#8a5240" d="M3 30h46v17H3z"/><path fill="#b5714a" d="M3 30h46v5H3z"/><path fill="none" stroke="#4f7a45" stroke-width="3" d="M12 30V16M26 30V9M40 30V16"/><path fill="#7fae62" d="M12 20q-9 0-9-9 9 0 9 9zM12 20q8 0 8-8-8 0-8 8zM26 14q-9 0-9-10 9 0 9 10zM26 14q9 0 9-10-9 0-9 10zM40 20q-8 0-8-8 8 0 8 8zM40 20q9 0 9-9-9 0-9 9z"/><circle cx="26" cy="24" r="3" fill="#b79ad6"/><circle cx="12" cy="26" r="2.500" fill="#e08fa5"/><circle cx="40" cy="26" r="2.500" fill="#e08fa5"/>',
  telescope:'<path stroke="#7a4433" stroke-width="4" stroke-linecap="round" d="M26 25l-12 21M26 25l12 21M26 25v20"/><path fill="#d3913d" d="M6 27L36 8l5 8-31 17z"/><path fill="#ffd27a" d="M34 6l8-4 7 11-8 5zM3 28l5-3 5 8-5 3z"/><circle cx="26" cy="24" r="4" fill="#38202f"/>',
  desk:'<path fill="#7a4433" d="M5 27h5v20H5zM42 27h5v20h-5z"/><path fill="#8a5240" d="M28 27h16v12H28z"/><circle cx="36" cy="33" r="1.800" fill="#ffd27a"/><path fill="#b5714a" d="M1 22h50v6H1z"/><path fill="#fff3df" d="M8 18l18-1 3 5H6z"/><path fill="#4f7a8a" d="M34 16h8v6h-8z"/><path stroke="#f3e6d3" stroke-width="3" stroke-linecap="round" d="M38 16L46 3"/><path fill="#c5485e" d="M7 13h13v3H7z"/><path fill="#7fae62" d="M9 10h12v3H9z"/>',
  cupboard:'<path fill="#7a4433" d="M6 2h40v45H6z"/><path fill="#5f3a34" d="M10 6h32v24H10z"/><path fill="#b5714a" d="M10 33h15v11H10zM27 33h15v11H27z"/><circle cx="22" cy="38" r="1.500" fill="#ffd27a"/><circle cx="30" cy="38" r="1.500" fill="#ffd27a"/><path stroke="#d3a07f" stroke-width="2.500" d="M17 11v16M27 11v16M36 11v16"/><path fill="#cfc4d2" d="M12 9h10v5H12zM27 9q8 0 7 8l-7-2zM31 9h10l-2 4h-6z"/>',
  chest:'<path fill="#5f5168" d="M3 26q0-15 23-15t23 15v21H3z"/><path fill="#8b849a" d="M3 26h46v6H3zM10 14h5v33h-5zM37 14h5v33h-5z"/><path fill="#ffd27a" d="M21 24h10v12H21z"/><circle cx="26" cy="29" r="2" fill="#38202f"/><path fill="#38202f" d="M25 29h2v5h-2z"/>',
  clock:'<path fill="#7a4433" d="M13 6q13-9 26 0v41H13z"/><path fill="#8a5240" d="M10 42h32v5H10zM11 5h30v3H11z"/><circle cx="26" cy="16" r="8" fill="#fff3df"/><path fill="none" stroke="#38202f" stroke-width="2" d="M26 11v5l4 2"/><path fill="#38202f" d="M19 27h14v13H19z"/><path stroke="#ffd27a" stroke-width="2" d="M26 27v7"/><circle cx="26" cy="35" r="3" fill="#ffd27a"/>'
};
// The taproom: where each spot is, as [x, y, size]
const SPOT_AT = {wall:[176,12,1.250],fire:[98,102,1.250],window:[266,104,1.150],corner:[346,80,1.700],middle:[164,86,1.850]};
const roomHtml = room=>'<svg viewBox="0 0 440 200" role="img" aria-label="Your taproom with the furniture you chose"><path fill="#d9ae84" d="M0 0h440v152H0z"/><path fill="#a8704a" d="M0 152h440v48H0z"/><path fill="none" stroke="#8a5240" stroke-width="2" d="M0 167h440M0 183h440M60 152v15M190 152v15M330 152v15M120 167v16M270 167v16M400 167v16M40 183v17M210 183v17M350 183v17"/>'
  +'<path fill="#6b4338" d="M0 0h440v9H0zM0 146h440v6H0zM154 9h7v137h-7zM254 9h7v137h-7z"/>'
  +'<path fill="#7a5a75" d="M20 60h66v98H20zM30 9h46v51H30z"/><path fill="#5b4257" d="M14 56h78v9H14z"/><path fill="#1c0e19" d="M32 158v-44q21-24 42 0v44z"/><path fill="#ff8a66" d="M36 156q2-22 10-14 4-20 10-3 8-10 14 17z"/><path fill="#ffd27a" d="M44 156q3-13 7-8 5-6 9 8z"/>'
  +'<path fill="#55303a" d="M270 28h52v62h-52z"/><path fill="#f58a62" d="M275 33h42v52h-42z"/><path fill="#ffd9a0" d="M296 62a11 11 0 0 1 21-4v14h-17z"/><path fill="#8a3f55" d="M275 72q20-12 42 0v13h-42z"/><path stroke="#55303a" stroke-width="4" d="M296 33v52M275 58h42"/>'
  +Object.entries(SPOT_AT).map(([k,[x,y,s]])=>`<g transform="translate(${x} ${y}) scale(${s})">${room[k]?ROOM_ART[room[k]]:'<path fill="#38202f" fill-opacity=".12" stroke="#38202f" stroke-opacity=".55" stroke-width="1.500" stroke-dasharray="5 4" d="M6 14h40v33H6z"/>'}</g>`).join('')+'</svg>';

/* ---------- YOUR CHARACTER ---------- */
const HAIR_ART = {                         // back is behind the head, front on top of it. They take the colour of your hair
  short:{front:'<path d="M-13-57q0-15 13-15t13 15q-8-7-26 0z"/>'},
  long: {back:'<path d="M-14-57q0-16 14-16t14 16l2 20q-5 4-9 1H-7q-4 3-9-1z"/>',front:'<path d="M-13-56q0-16 13-16t13 16q-4-8-14-9-8 1-12 9z"/>'},
  tail: {back:'<path d="M8-67q15-3 14 12 0 10-8 17 2-10-1-16-3-5-8-7z"/>',front:'<path d="M-13-57q0-15 13-15t13 15q-8-7-26 0z"/>'},
  bun:  {back:'<circle cy="-73" r="6.500"/>',front:'<path d="M-13-57q0-15 13-15t13 15q-8-7-26 0z"/>'},
  curls:{back:'<circle cx="-12" cy="-54" r="5"/><circle cx="12" cy="-54" r="5"/>',front:'<circle cx="-11" cy="-61" r="5.500"/><circle cx="-6" cy="-68" r="6"/><circle cx="2" cy="-70" r="6"/><circle cx="8" cy="-66" r="6"/><circle cx="12" cy="-60" r="5"/>'},
  bald: {}
};
const BEARD_ART = {
  full:'<path d="M-9-50q9 14 18 0l-2 9q-7 6-14 0z"/>',
  moustache:'<path d="M-8-49q4-5 8-2 4-3 8 2-4 3-8 0-4 3-8 0z"/>',
  none:''
};
const lookColor = (me,part)=>LOOKS[part].options[me[part]][1];
function meArt(me){                        // stands with the feet at 0,0, just like the guests
  const hair = HAIR_ART[me.hair], tint = art=>art?`<g fill="${lookColor(me,'hairColor')}">${art}</g>`:'';
  return '<path fill="#2b1a28" d="M-9-14h7V2h-7zM2-14h7V2H2z"/><path fill="#fff3df" d="M-13-44q13-10 26 0l3 32h-32z"/>'
    +`<path fill="${lookColor(me,'clothes')}" d="M-8-34H8l3 22h-22z"/>${tint(hair.back)}<circle cy="-56" r="12" fill="${lookColor(me,'skin')}"/>${tint((hair.front||'')+BEARD_ART[me.beard])}`;
}
const meIcon = me=>`<svg viewBox="-34 -82 68 86" aria-hidden="true">${meArt(me)}</svg>`;
const meHead = me=>`<svg viewBox="-23 -82 46 46" aria-hidden="true">${meArt(me)}</svg>`;

/* ---------- MENU ---------- */
const slowPotArt = steam=>(steam?'<path fill="none" stroke="#f3e6d3" stroke-width="2.500" stroke-linecap="round" d="M18 14q-4-4 0-7t0-6M27 14q-4-4 0-7t0-6M36 14q-4-4 0-7t0-6"/>':'')
  +'<path fill="none" stroke="#5b4257" stroke-width="4" d="M10 27q-8 0-6 8M42 27q8 0 6 8"/><path fill="#a14643" d="M8 22h36v14q0 11-12 11H20Q8 47 8 36z"/><path fill="#c5605a" d="M12 27h5v10q0 4 3 6-8-1-8-8z"/><path fill="#7a3034" d="M5 18h42v6H5z"/>';
const MENU_ICON = {
  home:()=>svg('<path fill="#f0cfa4" d="M9 23h34v23H9z"/><path fill="#a14643" d="M3 25L15 6h22l12 19z"/><path fill="#7d4a42" d="M21 46V34q5-6 10 0v12z"/><path fill="#ffdf8c" d="M12 30h6v7h-6zM34 30h6v7h-6z"/>'),
  character:()=>meHead(FIRST_LOOK),          // the menu shows your own look, see showMenu
  stock:()=>svg('<path fill="#b5714a" d="M4 24h21v21H4zM27 24h21v21H27zM15 3h21v19H15z"/><path fill="#7a4433" d="M4 31h21v4H4zM27 31h21v4H27zM15 9h21v4H15z"/>'),
  quests:()=>svg('<path fill="#f0cfa4" d="M12 5h28v36H12z"/><path fill="#d3a07f" d="M8 3h36v7H8zM8 38h36v7H8z"/><path stroke="#8a5240" stroke-width="3" d="M18 17h16M18 24h16M18 31h9"/>'),
  table:()=>svg('<path fill="#8a5240" d="M3 34h46v6H3zM8 40h5v9H8zM39 40h5v9h-5z"/><path fill="#f0aa3e" d="M9 14h13v20H9z"/><path fill="none" stroke="#f0cfa4" stroke-width="3" d="M22 18h5v10h-5"/><path fill="#fff3df" d="M7 14q1-6 7-5 7-1 9 5z"/><path fill="#c5485e" d="M31 25h16q-1 9-8 9t-8-9z"/><path fill="#f0cfa4" d="M29 23h20v3H29z"/>'),
  room:()=>svg(ROOM_ART.rockingChair),
  garden:()=>svg('<path fill="#5f3a34" d="M3 34h46v12H3z"/><path fill="#8a5240" d="M3 34h46v4H3z"/><path stroke="#4f7a45" stroke-width="3" fill="none" d="M12 34V22M26 34V14M40 34V22"/><path fill="#7fae62" d="M12 24Q3 24 3 15q9 0 9 9zM12 24q9 0 9-9-9 0-9 9zM26 17q-11 0-11-12 11 0 11 12zM26 17q11 0 11-12-11 0-11 12zM40 24q-9 0-9-9 9 0 9 9zM40 24q9 0 9-9-9 0-9 9z"/>'),
  collection:()=>svg('<path fill="#a8643f" d="M5 18q21-18 42 0v27H5z"/><path fill="#7a4433" d="M5 24h42v5H5z"/><path fill="#ffd27a" d="M21 20h10v13H21zM5 18h4v27H5zM43 18h4v27h-4z"/><circle cx="26" cy="26" r="2.500" fill="#38202f"/>'),
  chopping:()=>icon('birchLogs'),
  foraging:()=>icon('grapes'),
  fishing:()=>icon('trout'),
  mining:()=>icon('ironOre'),
  brewing:()=>icon('berryBeer'),
  smithing:()=>icon('ironBar'),
  cooking:()=>icon('mushroomSoup'),
  combat:()=>icon('sword'),
  magic:()=>icon('silverStaff'),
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
  fish:l=>`<g transform="scale(${.7+l*.05})"><path fill="${ITEMS.trout.icon[1]}" d="M-8-12q-1-9 4-10 4 3 3 10zM2-12q2-8 6-8 2 4 0 8z"/><path fill="#a9b8c4" d="M-3-12q0-11 4-13 4 4 2 13z"/><path fill="#b5714a" d="M-14-13h28L12 0h-24z"/><path fill="#7a4433" d="M-13.500-8h27l-.5 3h-26z"/></g>`,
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
// The garden in front of the tavern: one bed per plot, that grows along
const plotArt = (p,i)=>{
  const grown = p.crop?Math.max(1,Math.ceil((1-p.left/CROPS[p.crop].sec)*4)):0, ready = plotReady(p), color = p.crop&&ITEMS[p.crop].icon[1];
  return `<g transform="translate(${560+i*27} 344)"><path fill="#1c0e19" opacity=".4" d="M-13-1h26v4h-26z"/><path fill="#a8704a" d="M-12.500-8h25v8h-25z"/><path fill="#3b211e" d="M-11-7h22v4h-22z"/>`
    +(grown?[-8,0,8].map(x=>`<path fill="#7fae62" transform="translate(${x} -5) scale(${grown*.25})" d="M0 0q-6-4-5-13 5 3 5 10 0-9 5-12 1 11-5 15z"/>${ready?`<circle cx="${x}" cy="-13" r="3.500" fill="${color}"/>`:''}`).join(''):'')+'</g>';
};
// What some big plans and treasures add to the drawing
const PLAN_ART = {
  board:'<g transform="translate(-27 -2)"><path fill="#55303a" d="M284 262h4v38h-4zM306 262h4v38h-4z"/><path fill="#b5714a" d="M280 254h34v24h-34z"/><path fill="#fff3df" d="M284 258h9v10h-9zM296 257h7v8h-7zM305 260h6v9h-6zM295 268h8v7h-8z"/></g>',
  bed:'<path fill="#f0cfa4" d="M466 164v-20l15-13 15 13v20z"/><path fill="none" stroke="#55303a" stroke-width="5" stroke-linejoin="round" d="M460 148l21-19 21 19"/><path fill="#ffdf8c" d="M473 146h16v15h-16z"/><path stroke="#55303a" stroke-width="2.500" d="M481 146v15M473 153h16"/>',
  stage:'<g fill="#ffd27a" stroke="#38202f" stroke-width="1"><path class="puff" d="M528 236v-16l10-3v15a4 3 0 1 1-2-3v-7l-6 2v13a4 3 0 1 1-2-1z"/><path class="puff b" d="M470 236v-16l10-3v15a4 3 0 1 1-2-3v-7l-6 2v13a4 3 0 1 1-2-1z"/></g>',
  crown:'<circle cx="353" cy="222" r="30" fill="url(#glow)"/><path fill="#ffd27a" stroke="#d3913d" stroke-width="2" d="M333 207h40v33h-40z"/><path fill="#7a3b2e" d="M343 233l-3-15 7 5 6-10 6 10 7-5-3 15z"/>',
  cat:`<g transform="translate(442 84) scale(.52)">${catArt}</g>`
};
const TREE_ART = '<path fill="#38202f" d="M-6-30H6V4H-6z"/><path fill="#2f5a4a" d="M0-150l36 66H22l24 40H-46l24-40h-14z"/><path fill="#47806058" d="M0-150l36 66H22l24 40H8z"/>';
const guestArt = color=>`<path fill="#2b1a28" d="M-7-12h6V2h-6zM2-12h6V2H2z"/><path fill="${color}" d="M-12-40q12-9 24 0l3 30h-30z"/><circle cy="-50" r="10" fill="#e5a37f"/><path fill="#38202f" d="M-16-55h32l-6-4-2-9H-8l-2 9z"/>`;
const TOOL = {                             // what you hold while working
  magic:'<path stroke="#8f5a3c" stroke-width="4" stroke-linecap="round" d="M12-6l12-44"/><circle cx="25" cy="-54" r="10" fill="#d9a7e8" opacity=".35"/><circle cx="25" cy="-54" r="5" fill="#d9a7e8"/>',
  combat:'<path fill="#d9d4e2" d="M13-31l17-24 5-2-1 5-17 24z"/><path stroke="#ffd27a" stroke-width="4" stroke-linecap="round" d="M10-35l10 8"/><path stroke="#7d4a42" stroke-width="4" stroke-linecap="round" d="M14-30l-4 6"/>',
  firewood:'<path stroke="#8a5240" stroke-width="4" stroke-linecap="round" d="M4-30l26-6M4-24l27-3M5-35l24-7"/>',
  fetchWater:'<path fill="none" stroke="#cfc4d2" stroke-width="2" d="M11-24q8-14 16 0"/><path fill="#b5714a" d="M9-24h20l-3 16H12z"/><path fill="#6fb3d9" d="M9-24h20l-1 4H10z"/>',
  mining:'<path stroke="#7d4a42" stroke-width="4" d="M10-26l16-22"/><path fill="#d9d4e2" d="M12-50q18-8 26 14-10-12-26-14z"/>',
  fishing:'<path stroke="#38202f" stroke-width="6" stroke-linecap="round" d="M8-24L38-60"/><path stroke="#ffd27a" stroke-width="3" stroke-linecap="round" d="M8-24L38-60"/><path fill="none" stroke="#f3e6d3" stroke-width="1.500" d="M38-60q3 26 0 52"/><circle cx="38" cy="-7" r="3.500" fill="#c5485e"/>',
  smithing:'<path stroke="#7d4a42" stroke-width="4" d="M10-28l14-14"/><path fill="#8b849a" d="M17-50l14 12-7 7-13-12z"/>',
  chopping:'<path stroke="#7d4a42" stroke-width="4" d="M12-26l16-22"/><path fill="#cfc4d2" d="M22-54l14 8-6 8-12-9z"/>',
  foraging:'<path fill="#b5714a" d="M10-30h20l-3 14H13z"/><circle cx="16" cy="-31" r="4" fill="#c5485e"/><circle cx="23" cy="-32" r="4" fill="#c5485e"/>',
  brewing:'<path stroke="#d3a07f" stroke-width="4" d="M10-26l24-14"/>',
  cooking:'<path fill="#2b1a28" d="M12-32h20v5H12z"/><path stroke="#2b1a28" stroke-width="4" d="M30-30h12"/>'
};
