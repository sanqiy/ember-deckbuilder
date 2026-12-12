// Emberfall data: the 24 cards, the creatures of the Ashen Stair, relics and
// the strange rooms between fights. Pure data — rules live in game.js.

export const CARDS = [
  { id: "cinder-slash", name: "Cinder Slash", type: "attack", rarity: "common", cost: 1, art: "slash", hue: 24, target: "enemy",
    fx: { dmg: 7 }, text: "Deal <b>7</b> damage.",
    up: { fx: { dmg: 10 } }, upText: "Deal <b>10</b> damage." },
  { id: "ashen-guard", name: "Ashen Guard", type: "skill", rarity: "common", cost: 1, art: "shield", hue: 210, target: "self",
    fx: { block: 6 }, text: "Gain <b>6</b> Block.",
    up: { fx: { block: 9 } }, upText: "Gain <b>9</b> Block." },
  { id: "kindle", name: "Kindle", type: "skill", rarity: "common", cost: 1, art: "flame", hue: 32, target: "enemy",
    fx: { burn: 4 }, text: "Apply <b>4 Burn</b>.",
    up: { fx: { burn: 6 } }, upText: "Apply <b>6 Burn</b>." },
  { id: "twin-fangs", name: "Twin Fangs", type: "attack", rarity: "common", cost: 1, art: "fangs", hue: 280, target: "enemy",
    fx: { dmg: 4, hits: 2 }, text: "Deal <b>4</b> damage <b>twice</b>.",
    up: { fx: { dmg: 5, hits: 2 } }, upText: "Deal <b>5</b> damage <b>twice</b>." },
  { id: "flame-arc", name: "Flame Arc", type: "attack", rarity: "common", cost: 1, art: "arc", hue: 18, target: "all",
    fx: { dmg: 4 }, text: "Deal <b>4</b> damage to <b>ALL</b> enemies.",
    up: { fx: { dmg: 6 } }, upText: "Deal <b>6</b> damage to <b>ALL</b> enemies." },
  { id: "stoke", name: "Stoke", type: "skill", rarity: "common", cost: 0, art: "bellows", hue: 45, target: "self",
    fx: { energy: 1 }, text: "Gain <b>1 Energy</b>.",
    up: { fx: { energy: 1, draw: 1 } }, upText: "Gain <b>1 Energy</b>. Draw <b>1</b> card." },
  { id: "iron-stance", name: "Iron Stance", type: "skill", rarity: "common", cost: 1, art: "wall", hue: 200, target: "self",
    fx: { block: 7 }, text: "Gain <b>7</b> Block.",
    up: { fx: { block: 10 } }, upText: "Gain <b>10</b> Block." },
  { id: "rekindle", name: "Rekindle", type: "skill", rarity: "common", cost: 1, art: "cards", hue: 38, target: "self",
    fx: { draw: 2 }, text: "Draw <b>2</b> cards.",
    up: { fx: { draw: 3 } }, upText: "Draw <b>3</b> cards." },
  { id: "searing-blow", name: "Searing Blow", type: "attack", rarity: "uncommon", cost: 2, art: "hammer", hue: 12, target: "enemy",
    fx: { dmg: 14 }, text: "Deal <b>14</b> damage.",
    up: { fx: { dmg: 19 } }, upText: "Deal <b>19</b> damage." },
  { id: "backdraft", name: "Backdraft", type: "attack", rarity: "uncommon", cost: 1, art: "wind", hue: 160, target: "enemy",
    fx: { dmg: 8, draw: 1 }, text: "Deal <b>8</b> damage. Draw <b>1</b> card.",
    up: { fx: { dmg: 11, draw: 1 } }, upText: "Deal <b>11</b> damage. Draw <b>1</b> card." },
  { id: "smoke-veil", name: "Smoke Veil", type: "skill", rarity: "uncommon", cost: 1, art: "smoke", hue: 260, target: "self",
    fx: { block: 6, weakAll: 1 }, text: "Gain <b>6</b> Block. ALL enemies gain <b>1 Weak</b>.",
    up: { fx: { block: 9, weakAll: 2 } }, upText: "Gain <b>9</b> Block. ALL enemies gain <b>2 Weak</b>." },
  { id: "ember-shield", name: "Ember Shield", type: "skill", rarity: "uncommon", cost: 1, art: "embershield", hue: 28, target: "self",
    fx: { block: 7, burnAll: 2 }, text: "Gain <b>7</b> Block. Apply <b>2 Burn</b> to ALL enemies.",
    up: { fx: { block: 10, burnAll: 3 } }, upText: "Gain <b>10</b> Block. Apply <b>3 Burn</b> to ALL enemies." },
  { id: "pyroclast", name: "Pyroclast", type: "attack", rarity: "uncommon", cost: 2, art: "meteor", hue: 8, target: "all",
    fx: { dmg: 9, burn: 2 }, text: "Deal <b>9</b> damage and apply <b>2 Burn</b> to ALL enemies.",
    up: { fx: { dmg: 12, burn: 3 } }, upText: "Deal <b>12</b> damage and apply <b>3 Burn</b> to ALL enemies." },
  { id: "weakpoint", name: "Weakpoint", type: "skill", rarity: "uncommon", cost: 1, art: "target", hue: 340, target: "enemy",
    fx: { vuln: 2, draw: 1 }, text: "Apply <b>2 Vulnerable</b>. Draw <b>1</b> card.",
    up: { fx: { vuln: 3, draw: 1 } }, upText: "Apply <b>3 Vulnerable</b>. Draw <b>1</b> card." },
  { id: "rally", name: "Rally the Coals", type: "power", rarity: "uncommon", cost: 1, art: "banner", hue: 48, target: "self",
    fx: { str: 2 }, text: "Gain <b>2 Strength</b>.",
    up: { fx: { str: 3 } }, upText: "Gain <b>3 Strength</b>." },
  { id: "second-wind", name: "Second Wind", type: "skill", rarity: "uncommon", cost: 1, art: "heart", hue: 130, target: "self",
    fx: { heal: 6, exhaust: true }, text: "Heal <b>6</b> HP. <b>Exhaust</b>.",
    up: { fx: { heal: 10, exhaust: true } }, upText: "Heal <b>10</b> HP. <b>Exhaust</b>." },
  { id: "flurry", name: "Ashen Flurry", type: "attack", rarity: "uncommon", cost: 1, art: "flurry", hue: 300, target: "enemy",
    fx: { dmg: 3, hits: 3 }, text: "Deal <b>3</b> damage <b>3 times</b>.",
    up: { fx: { dmg: 4, hits: 3 } }, upText: "Deal <b>4</b> damage <b>3 times</b>." },
  { id: "molten-armor", name: "Molten Armor", type: "power", rarity: "uncommon", cost: 2, art: "armor", hue: 22, target: "self",
    fx: { armor: 4 }, text: "At the start of your turn, gain <b>4 Block</b>.",
    up: { fx: { armor: 6 } }, upText: "At the start of your turn, gain <b>6 Block</b>." },
  { id: "inferno-heart", name: "Inferno Heart", type: "power", rarity: "rare", cost: 2, art: "inferno", hue: 4, target: "self",
    fx: { pyre: 3 }, text: "At the start of your turn, apply <b>3 Burn</b> to ALL enemies.",
    up: { fx: { pyre: 4 } }, upText: "At the start of your turn, apply <b>4 Burn</b> to ALL enemies." },
  { id: "phoenix-feather", name: "Phoenix Feather", type: "skill", rarity: "rare", cost: 2, art: "feather", hue: 36, target: "self",
    fx: { heal: 12, draw: 2, exhaust: true }, text: "Heal <b>12</b> HP. Draw <b>2</b> cards. <b>Exhaust</b>.",
    up: { cost: 1, fx: { heal: 12, draw: 2, exhaust: true } }, upText: "Heal <b>12</b> HP. Draw <b>2</b> cards. <b>Exhaust</b>." },
  { id: "cataclysm", name: "Cataclysm", type: "attack", rarity: "rare", cost: 3, art: "cataclysm", hue: 0, target: "all",
    fx: { dmg: 18, burn: 3 }, text: "Deal <b>18</b> damage and apply <b>3 Burn</b> to ALL enemies.",
    up: { fx: { dmg: 24, burn: 4 } }, upText: "Deal <b>24</b> damage and apply <b>4 Burn</b> to ALL enemies." },
  { id: "executioner", name: "Executioner", type: "attack", rarity: "rare", cost: 2, art: "axe", hue: 350, target: "enemy",
    fx: { dmg: 10, bonusVuln: 12 }, text: "Deal <b>10</b> damage. If the enemy is <b>Vulnerable</b>, deal <b>12</b> more.",
    up: { fx: { dmg: 14, bonusVuln: 16 } }, upText: "Deal <b>14</b> damage. If the enemy is <b>Vulnerable</b>, deal <b>16</b> more." },
  { id: "ember-dance", name: "Ember Dance", type: "attack", rarity: "rare", cost: 1, art: "dance", hue: 42, target: "enemy",
    fx: { dmg: 7, draw: 1, energy: 1, exhaust: true }, text: "Deal <b>7</b> damage. Draw <b>1</b>. Gain <b>1 Energy</b>. <b>Exhaust</b>.",
    up: { fx: { dmg: 10, draw: 1, energy: 1, exhaust: true } }, upText: "Deal <b>10</b> damage. Draw <b>1</b>. Gain <b>1 Energy</b>. <b>Exhaust</b>." },
  { id: "cinderstorm", name: "Cinderstorm", type: "attack", rarity: "rare", cost: 2, art: "storm", hue: 265, target: "enemy",
    fx: { dmg: 2, hits: 5 }, text: "Deal <b>2</b> damage <b>5 times</b>.",
    up: { fx: { dmg: 3, hits: 5 } }, upText: "Deal <b>3</b> damage <b>5 times</b>." },
];

export const STARTER_DECK = [
  "cinder-slash", "cinder-slash", "cinder-slash", "cinder-slash", "cinder-slash",
  "ashen-guard", "ashen-guard", "ashen-guard", "ashen-guard", "kindle",
];

// Moves: {kind:"attack", dmg, hits} {kind:"defend", block} {kind:"buff", str}
// {kind:"debuff", weak|vuln|burn} applied to the player. Patterns cycle.
export const ENEMIES = {
  "cinder-rat": { name: "Cinder Rat", art: "rat", hp: [20, 26], moves: [
    { kind: "attack", dmg: 5 }, { kind: "attack", dmg: 3, hits: 2 }, { kind: "defend", block: 6 } ] },
  "ember-imp": { name: "Ember Imp", art: "imp", hp: [26, 33], moves: [
    { kind: "attack", dmg: 6 }, { kind: "debuff", burn: 2 }, { kind: "attack", dmg: 8 } ] },
  "magma-hound": { name: "Magma Hound", art: "hound", hp: [34, 42], moves: [
    { kind: "attack", dmg: 9 }, { kind: "attack", dmg: 4, hits: 2 }, { kind: "buff", str: 2 } ] },
  "pyre-acolyte": { name: "Pyre Acolyte", art: "acolyte", hp: [30, 38], moves: [
    { kind: "debuff", weak: 1 }, { kind: "attack", dmg: 7 }, { kind: "defend", block: 9 }, { kind: "buff", str: 2 } ] },
  "ash-wraith": { name: "Ash Wraith", art: "wraith", hp: [29, 36], moves: [
    { kind: "attack", dmg: 7 }, { kind: "debuff", vuln: 1 }, { kind: "attack", dmg: 5, hits: 2 } ] },
  "slag-golem": { name: "Slag Golem", art: "golem", hp: [48, 60], moves: [
    { kind: "defend", block: 12 }, { kind: "attack", dmg: 11 }, { kind: "attack", dmg: 8 }, { kind: "buff", str: 3 } ] },
  "obsidian-sentinel": { name: "Obsidian Sentinel", art: "sentinel", hp: [84, 96], elite: true, moves: [
    { kind: "attack", dmg: 13 }, { kind: "defend", block: 16 }, { kind: "attack", dmg: 6, hits: 3 }, { kind: "buff", str: 3 } ] },
  "ashen-revenant": { name: "Ashen Revenant", art: "revenant", hp: [76, 88], elite: true, moves: [
    { kind: "debuff", vuln: 2 }, { kind: "attack", dmg: 14 }, { kind: "debuff", burn: 3 }, { kind: "attack", dmg: 8, hits: 2 } ] },
  "pyre-matriarch": { name: "Pyre Matriarch", art: "matriarch", hp: [160, 160], boss: true, moves: [
    { kind: "attack", dmg: 14 }, { kind: "debuff", burn: 3 }, { kind: "attack", dmg: 7, hits: 3 },
    { kind: "defend", block: 20 }, { kind: "buff", str: 3 }, { kind: "attack", dmg: 20 } ] },
};

export const RELICS = [
  { id: "ember-heart", name: "Ember Heart", icon: "♥", text: "+10 Max HP and heal 10." },
  { id: "brass-bell", name: "Brass Bell", icon: "♪", text: "Draw 2 extra cards on turn 1 of each fight." },
  { id: "iron-rosary", name: "Iron Rosary", icon: "✚", text: "Start each fight with 6 Block." },
  { id: "greedy-idol", name: "Greedy Idol", icon: "◉", text: "Gain 25% more gold." },
  { id: "phoenix-plume", name: "Phoenix Plume", icon: "🪶", text: "The first time you would die, revive at 30% HP." },
  { id: "war-drum", name: "War Drum", icon: "◎", text: "Start each fight with 1 Strength." },
  { id: "lucky-coin", name: "Lucky Coin", icon: "⬢", text: "Shop prices are 20% lower." },
  { id: "cinder-vial", name: "Vial of Cinders", icon: "⚗", text: "Enemies start each fight with 2 Burn." },
  { id: "energy-crystal", name: "Energy Crystal", icon: "◆", text: "Gain 1 extra Energy each turn." },
  { id: "thorn-crown", name: "Thorn Crown", icon: "♛", text: "Attackers take 3 damage when they hit you." },
];

export const EVENTS = [
  { id: "shrine", icon: "⛩", title: "Shrine of the First Flame",
    text: "A brazier older than the stair itself still burns here. Its keeper is long ash, but the offering bowl is warm, and something in the coals is watching you decide.",
    choices: [
      { label: "Offer 30 gold", detail: "Heal 18 HP", fx: { gold: -30, heal: 18 } },
      { label: "Reach into the coals", detail: "Lose 8 HP, gain a relic", fx: { hp: -8, relic: true } },
      { label: "Walk on", detail: "Nothing happens", fx: {} },
    ] },
  { id: "gambler", icon: "⚄", title: "The Ash Gambler",
    text: "A figure deals cards face-down onto a slab of cooling slag. \"One draw, climber. The stair loves a wager almost as much as it loves a funeral.\"",
    choices: [
      { label: "Wager 40 gold", detail: "50%: win 110 gold. 50%: lose it", fx: { gamble: 40 } },
      { label: "Ask about the Matriarch", detail: "Upgrade a random card", fx: { upgradeRandom: true } },
      { label: "Decline", detail: "Keep your gold", fx: {} },
    ] },
  { id: "forge", icon: "⚒", title: "Abandoned Forge",
    text: "Bellows sigh on their own. The anvil is still hot enough to rework a card — or to melt one down entirely and forget it ever weighed you down.",
    choices: [
      { label: "Reforge a card", detail: "Upgrade a random card", fx: { upgradeRandom: true } },
      { label: "Melt a card down", detail: "Remove a random card, gain 45 gold", fx: { removeRandom: true, gold: 45 } },
      { label: "Rest by the warmth", detail: "Heal 10 HP", fx: { heal: 10 } },
    ] },
  { id: "well", icon: "☾", title: "Whispering Well",
    text: "The water is black and perfectly still, and it repeats your name a half-second before you think it. Coins glint at the bottom. So do bones.",
    choices: [
      { label: "Drink deep", detail: "Heal 14 HP, gain 1 Weak next fight", fx: { heal: 14, weakNext: true } },
      { label: "Fish for coins", detail: "Gain 65 gold, lose 6 HP", fx: { gold: 65, hp: -6 } },
      { label: "Cover your ears", detail: "Nothing happens", fx: {} },
    ] },
  { id: "chest", icon: "⚿", title: "The Chained Coffer",
    text: "Chains, a padlock shaped like a screaming face, and a faint ticking. Whatever is inside either wants out very badly, or wants you in.",
    choices: [
      { label: "Break the chains", detail: "Gain a relic, lose 10 HP", fx: { relic: true, hp: -10 } },
      { label: "Pick the lock", detail: "Gain 80 gold", fx: { gold: 80 } },
      { label: "Leave it ticking", detail: "Nothing happens", fx: {} },
    ] },
];

export const NODE_TYPES = {
  battle:   { icon: "⚔", label: "Battle" },
  elite:    { icon: "☠", label: "Elite" },
  shop:     { icon: "⚖", label: "Shop" },
  rest:     { icon: "♨", label: "Rest" },
  event:    { icon: "?", label: "Event" },
  treasure: { icon: "✦", label: "Treasure" },
  boss:     { icon: "♛", label: "Pyre Matriarch" },
};
