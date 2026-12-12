// Emberfall — a roguelike deckbuilder. Climb nine floors of the Ashen Stair,
// draft a deck of fire and ash, read every enemy intent, and dethrone the
// Pyre Matriarch. This file holds run state, map generation, combat rules,
// screen rendering and input; data.js, art.js and audio.js feed it.

import { CARDS, STARTER_DECK, ENEMIES, RELICS, EVENTS, NODE_TYPES } from "./data.js";
import { backdropArt, heroArt, creatureArt, cardArt } from "./art.js";
import { sfx, toggleMute, isMuted, startAmbience } from "./audio.js";

const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
const params = new URLSearchParams(location.search);

// ---------- seeded randomness ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(Number(params.get("seed")) || (Math.random() * 1e9) | 0);
const rand = (n) => Math.floor(rng() * n);
const randRange = (lo, hi) => lo + rand(hi - lo + 1);
const pick = (arr) => arr[rand(arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// ---------- run state ----------
let uid = 0;
const makeCard = (id, up = false) => ({ uid: ++uid, id, up });
const G = {
  screen: "title",
  hp: 80, maxHp: 80, gold: 99,
  deck: [], relics: [],
  map: [], pos: null, visited: new Set(),
  combat: null, reward: null, shop: null, event: null, outcome: null,
  mapCursor: 0, weakNextFight: false, phoenixUsed: false,
  stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, startedAt: 0 },
};

function newRun() {
  G.hp = G.maxHp = 80;
  G.gold = 99;
  G.deck = STARTER_DECK.map((id) => makeCard(id));
  G.relics = [];
  G.pos = null;
  G.visited = new Set();
  G.combat = null;
  G.weakNextFight = false;
  G.phoenixUsed = false;
  G.stats = { kills: 0, cardsPlayed: 0, goldEarned: 0, startedAt: Date.now() };
  G.map = generateMap();
  G.screen = "map";
}

const hasRelic = (id) => G.relics.includes(id);
function gainGold(n) {
  if (n > 0 && hasRelic("greedy-idol")) n = Math.round(n * 1.25);
  G.gold = Math.max(0, G.gold + n);
  if (n > 0) G.stats.goldEarned += n;
  return n;
}
function heal(n) { G.hp = Math.min(G.maxHp, G.hp + n); }
function gainRelic(id) {
  if (!id || hasRelic(id)) return null;
  G.relics.push(id);
  if (id === "ember-heart") { G.maxHp += 10; heal(10); }
  return RELIC_BY_ID[id];
}
function randomRelic() {
  const pool = RELICS.filter((r) => !hasRelic(r.id));
  return pool.length ? pick(pool).id : null;
}

// ---------- the Ashen Stair: a branching 9-floor map ----------
function nodeTypeFor(floor) {
  if (floor === 0) return "battle";
  if (floor === 7) return pick(["rest", "battle", "elite"]);
  const table = [
    ["battle", 46], ["event", 17], ["rest", 12], ["shop", 11],
    ["elite", floor >= 3 ? 13 : 0], ["treasure", floor >= 3 && floor <= 6 ? 7 : 0],
  ];
  let roll = rand(table.reduce((s, [, w]) => s + w, 0));
  for (const [type, w] of table) { if ((roll -= w) < 0) return type; }
  return "battle";
}

function generateMap() {
  const floors = [];
  for (let f = 0; f < 8; f++) {
    const count = f === 0 ? 3 : randRange(2, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({ floor: f, index: i, type: nodeTypeFor(f), jitter: randRange(-26, 26), edges: [] });
    }
    floors.push(nodes);
  }
  floors.push([{ floor: 8, index: 0, type: "boss", jitter: 0, edges: [] }]);
  // Guarantee a shop and a rest somewhere in the middle floors.
  const mid = floors.slice(2, 7).flat();
  if (!mid.some((n) => n.type === "shop")) pick(mid).type = "shop";
  if (!mid.some((n) => n.type === "rest")) pick(mid.filter((n) => n.type !== "shop")).type = "rest";
  // Wire each node to the nearest one or two nodes on the floor above,
  // then make sure every node above can actually be reached.
  for (let f = 0; f < 8; f++) {
    const here = floors[f], above = floors[f + 1];
    const xOf = (n, total) => (total === 1 ? 0.5 : n.index / (total - 1));
    for (const node of here) {
      const sorted = [...above].sort((a, b) =>
        Math.abs(xOf(a, above.length) - xOf(node, here.length)) -
        Math.abs(xOf(b, above.length) - xOf(node, here.length)));
      node.edges = sorted.slice(0, rng() < 0.55 ? 2 : 1).map((n) => n.index);
    }
    for (const target of above) {
      if (!here.some((n) => n.edges.includes(target.index))) {
        const nearest = [...here].sort((a, b) =>
          Math.abs(xOf(a, here.length) - xOf(target, above.length)) -
          Math.abs(xOf(b, here.length) - xOf(target, above.length)))[0];
        nearest.edges.push(target.index);
      }
    }
  }
  return floors;
}

function reachableNodes() {
  if (!G.pos) return G.map[0];
  const cur = G.map[G.pos.floor][G.pos.index];
  if (G.pos.floor >= 8) return [];
  return cur.edges.map((i) => G.map[G.pos.floor + 1][i]);
}

// ---------- cards ----------
const cardDef = (inst) => CARD_BY_ID[inst.id];
const cardCost = (inst) => (inst.up && cardDef(inst).up.cost !== undefined ? cardDef(inst).up.cost : cardDef(inst).cost);
const cardFx = (inst) => (inst.up ? cardDef(inst).up.fx : cardDef(inst).fx);
const cardName = (inst) => cardDef(inst).name + (inst.up ? "+" : "");
const cardText = (inst) => (inst.up ? cardDef(inst).upText : cardDef(inst).text);

function draftChoices(count, quality = 0) {
  const pool = CARDS.filter((c) => !STARTER_DECK.includes(c.id));
  const weights = { common: 58 - quality * 14, uncommon: 32 + quality * 6, rare: 10 + quality * 8 };
  const chosen = [];
  while (chosen.length < count && chosen.length < pool.length) {
    let roll = rand(weights.common + weights.uncommon + weights.rare);
    const rarity = roll < weights.common ? "common" : roll < weights.common + weights.uncommon ? "uncommon" : "rare";
    const options = pool.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (options.length) chosen.push(pick(options).id);
  }
  return chosen.map((id) => makeCard(id));
}

// ---------- combat ----------
function encounterFor(node) {
  const f = node.floor;
  if (node.type === "boss") return ["pyre-matriarch"];
  if (node.type === "elite") return [pick(["obsidian-sentinel", "ashen-revenant"])];
  const early = ["cinder-rat", "ember-imp", "cinder-rat", "pyre-acolyte"];
  const mid = ["magma-hound", "ash-wraith", "pyre-acolyte", "ember-imp", "slag-golem"];
  const late = ["slag-golem", "magma-hound", "ash-wraith", "pyre-acolyte"];
  const pool = f <= 2 ? early : f <= 5 ? mid : late;
  const count = f === 0 ? (rng() < 0.6 ? 1 : 2) : f <= 2 ? 2 : randRange(2, 3);
  return Array.from({ length: count }, () => pick(pool));
}

function spawnEnemy(key) {
  const def = ENEMIES[key];
  const hp = randRange(def.hp[0], def.hp[1]);
  return {
    key, name: def.name, art: def.art, boss: !!def.boss, elite: !!def.elite,
    hp, maxHp: hp, block: 0, str: 0, burn: 0, weak: 0, vuln: 0,
    moveIdx: rand(def.moves.length), moves: def.moves, flash: false,
  };
}
const enemyIntent = (e) => e.moves[e.moveIdx % e.moves.length];

function startCombat(node) {
  const enemies = encounterFor(node).map(spawnEnemy);
  if (hasRelic("cinder-vial")) enemies.forEach((e) => (e.burn += 2));
  G.combat = {
    kind: node.type, node, enemies,
    draw: shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 0, maxEnergy: 3 + (hasRelic("energy-crystal") ? 1 : 0),
    playerBlock: hasRelic("iron-rosary") ? 6 : 0,
    pStr: hasRelic("war-drum") ? 1 : 0,
    pBurn: 0, pWeak: G.weakNextFight ? 1 : 0, pVuln: 0,
    armor: 0, pyre: 0, turn: 0, selected: -1, busy: false,
    banner: node.type === "boss" ? "The Pyre Matriarch" : node.type === "elite" ? "Elite — " + enemies[0].name : "",
  };
  G.weakNextFight = false;
  G.screen = "combat";
  beginPlayerTurn(true);
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.draw.length) {
      if (!c.discard.length) return;
      c.draw = shuffle(c.discard);
      c.discard = [];
    }
    c.hand.push(c.draw.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++;
  c.energy = c.maxEnergy;
  c.selected = -1;
  if (!first) c.playerBlock = 0;
  if (c.armor) c.playerBlock += c.armor;
  if (c.pyre) c.enemies.forEach((e) => { if (e.hp > 0) e.burn += c.pyre; });
  if (c.pBurn > 0) {
    damagePlayer(c.pBurn, true);
    c.pBurn = Math.max(0, c.pBurn - 1);
    if (checkDefeat()) return;
  }
  drawCards(5 + (first && hasRelic("brass-bell") ? 2 : 0));
  sfx.turn();
  render();
}

// Damage maths: Strength adds per hit, Weak cuts attack damage by a quarter,
// Vulnerable makes the target take half again as much. Block soaks first.
function strikeDamage(base, str, attackerWeak, targetVuln) {
  let dmg = base + str;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function damageEnemy(e, amount) {
  const soaked = Math.min(e.block, amount);
  e.block -= soaked;
  const dealt = amount - soaked;
  e.hp -= dealt;
  e.flash = true;
  const pos = fighterPos(e);
  floater(pos.x, pos.y, dealt > 0 ? `-${dealt}` : "Blocked", dealt > 0 ? "#ffd23c" : "#a8d8ff", dealt >= 14 ? 44 : 32);
  if (e.hp <= 0 && !e.counted) { e.counted = true; G.stats.kills++; }
  return dealt;
}

function damagePlayer(amount, piercing = false) {
  const c = G.combat;
  let dealt = amount;
  if (!piercing && c) {
    const soaked = Math.min(c.playerBlock, amount);
    c.playerBlock -= soaked;
    dealt = amount - soaked;
  }
  G.hp -= dealt;
  if (dealt > 0) {
    floater(212, 300, `-${dealt}`, "#ff6a6a", dealt >= 14 ? 42 : 31);
    sfx.hurt();
  } else if (amount > 0) {
    floater(212, 300, "Blocked", "#a8d8ff", 26);
    sfx.block();
  }
  return dealt;
}

function checkDefeat() {
  if (G.hp > 0) return false;
  if (hasRelic("phoenix-plume") && !G.phoenixUsed) {
    G.phoenixUsed = true;
    G.hp = Math.ceil(G.maxHp * 0.3);
    toast("The Phoenix Plume flares — you rise from your own ash!");
    sfx.heal();
    return false;
  }
  G.hp = 0;
  G.screen = "defeat";
  sfx.defeat();
  render();
  return true;
}

async function playCard(handIdx, targetIdx) {
  const c = G.combat;
  if (!c || c.busy) return;
  const inst = c.hand[handIdx];
  if (!inst) return;
  const def = cardDef(inst);
  const fx = cardFx(inst);
  const cost = cardCost(inst);
  if (cost > c.energy) { toast("Not enough Energy"); return; }
  if (def.target === "enemy" && (targetIdx === undefined || !c.enemies[targetIdx] || c.enemies[targetIdx].hp <= 0)) {
    c.selected = handIdx;
    render();
    return;
  }
  c.busy = true;
  c.selected = -1;
  c.energy -= cost;
  c.hand.splice(handIdx, 1);
  G.stats.cardsPlayed++;
  sfx.card();
  const targets = def.target === "all"
    ? c.enemies.filter((e) => e.hp > 0)
    : def.target === "enemy" ? [c.enemies[targetIdx]] : [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const e of targets) {
        if (e.hp <= 0) continue;
        let base = fx.dmg + (fx.bonusVuln && e.vuln > 0 ? fx.bonusVuln : 0);
        const dealt = damageEnemy(e, strikeDamage(base, c.pStr, c.pWeak, e.vuln));
        if (dealt >= 14) sfx.bigHit(); else sfx.hit();
      }
      render();
      await wait(hits > 1 ? 210 : 300);
    }
  }
  for (const e of targets) {
    if (e.hp <= 0) continue;
    if (fx.burn) { e.burn += fx.burn; floater(fighterPos(e).x, fighterPos(e).y - 40, `Burn ${e.burn}`, "#ffb347", 24); }
    if (fx.weak) e.weak += fx.weak;
    if (fx.vuln) e.vuln += fx.vuln;
  }
  if (fx.burnAll) c.enemies.forEach((e) => { if (e.hp > 0) e.burn += fx.burnAll; });
  if (fx.weakAll) c.enemies.forEach((e) => { if (e.hp > 0) e.weak += fx.weakAll; });
  if (fx.block) { c.playerBlock += fx.block; sfx.block(); floater(212, 262, `+${fx.block} Block`, "#a8d8ff", 27); }
  if (fx.str) { c.pStr += fx.str; sfx.power(); floater(212, 262, `+${fx.str} Strength`, "#ffd98a", 27); }
  if (fx.armor) { c.armor += fx.armor; sfx.power(); }
  if (fx.pyre) { c.pyre += fx.pyre; sfx.power(); }
  if (fx.heal) { heal(fx.heal); sfx.heal(); floater(212, 262, `+${fx.heal} HP`, "#8fe388", 29); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.draw) drawCards(fx.draw);
  if (def.type === "power" || fx.exhaust) c.exhausted.push(inst);
  else c.discard.push(inst);
  c.busy = false;
  if (await checkVictory()) return;
  render();
}

async function checkVictory() {
  const c = G.combat;
  if (!c || c.enemies.some((e) => e.hp > 0)) return false;
  await wait(450);
  const kind = c.kind;
  G.combat = null;
  if (kind === "boss") {
    G.screen = "victory";
    sfx.victory();
    render();
    return true;
  }
  heal(3); // catch your breath in the settling ash
  const gold = gainGold(kind === "elite" ? randRange(45, 65) : randRange(18, 32));
  G.reward = {
    kind, gold,
    cards: draftChoices(3, kind === "elite" ? 2 : 0),
    relic: kind === "elite" ? gainRelic(randomRelic()) : null,
  };
  G.screen = "reward";
  sfx.coin();
  render();
  return true;
}

async function endTurn() {
  const c = G.combat;
  if (!c || c.busy) return;
  c.busy = true;
  c.selected = -1;
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.pWeak > 0) c.pWeak--;
  c.banner = "Enemy turn";
  render();
  await wait(420);
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    e.block = 0;
    if (e.burn > 0) {
      damageEnemy(e, e.burn);
      sfx.burn();
      e.burn = Math.max(0, e.burn - 1);
      render();
      await wait(430);
      if (e.hp <= 0) continue;
    }
    const move = enemyIntent(e);
    e.moveIdx++;
    await enemyActs(e, move);
    if (checkDefeat()) return;
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
  }
  if (c.pVuln > 0) c.pVuln--;
  c.busy = false;
  if (await checkVictory()) return;
  c.banner = `Turn ${c.turn + 1}`;
  beginPlayerTurn();
  setTimeout(() => { if (G.combat) { G.combat.banner = ""; render(); } }, 1100);
}

async function enemyActs(e, move) {
  const c = G.combat;
  const pos = fighterPos(e);
  if (move.kind === "attack") {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      const dealt = damagePlayer(strikeDamage(move.dmg, e.str, e.weak, c.pVuln));
      if (dealt > 0 && hasRelic("thorn-crown")) damageEnemy(e, 3);
      render();
      await wait(360);
      if (G.hp <= 0) return;
    }
  } else if (move.kind === "defend") {
    e.block += move.block;
    floater(pos.x, pos.y - 30, `+${move.block} Block`, "#a8d8ff", 26);
    sfx.block();
    render();
    await wait(400);
  } else if (move.kind === "buff") {
    e.str += move.str;
    floater(pos.x, pos.y - 30, `+${move.str} Strength`, "#ffd98a", 26);
    sfx.power();
    render();
    await wait(400);
  } else if (move.kind === "debuff") {
    if (move.weak) { c.pWeak += move.weak; floater(212, 262, `Weak ${c.pWeak}`, "#b8e986", 26); }
    if (move.vuln) { c.pVuln += move.vuln; floater(212, 262, `Vulnerable ${c.pVuln}`, "#ff9db1", 26); }
    if (move.burn) { c.pBurn += move.burn; floater(212, 262, `Burn ${c.pBurn}`, "#ffb347", 26); sfx.burn(); }
    render();
    await wait(420);
  }
}

// ---------- small UI helpers ----------
const $screen = () => document.getElementById("screen");
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function floater(x, y, text, color, size = 30, frozen = false) {
  const el = document.createElement("div");
  el.className = "floater" + (frozen ? " frozen" : "");
  el.textContent = text;
  el.style.left = x + "px";
  el.style.top = y + "px";
  el.style.color = color;
  el.style.fontSize = size + "px";
  document.getElementById("floaters").appendChild(el);
  if (!frozen) setTimeout(() => el.remove(), 1200);
}

function enemyCenters(count) {
  return { 1: [905], 2: [745, 1045], 3: [665, 885, 1105] }[count] || [885];
}
function fighterPos(e) {
  const c = G.combat;
  if (!c) return { x: 885, y: 250 };
  const i = c.enemies.indexOf(e);
  return { x: enemyCenters(c.enemies.length)[i], y: e.boss ? 215 : 258 };
}

function statusChips(list) {
  const chips = list.filter(([, v]) => v > 0)
    .map(([k, v]) => `<span class="status-chip st-${k}">${{ burn: "🔥 Burn", weak: "Weak", vuln: "Vulnerable", str: "Strength", armor: "Armor", pyre: "Pyre" }[k]} ${v}</span>`)
    .join("");
  return `<div class="status-row">${chips}</div>`;
}

function cardHtml(inst, { size = "", action = "", index = -1, extraClass = "", style = "" } = {}) {
  const def = cardDef(inst);
  const cost = cardCost(inst);
  const afford = !G.combat || G.screen !== "combat" || cost <= G.combat.energy;
  return `<div class="card rarity-${def.rarity} ${size} ${afford ? "" : "unaffordable"} ${extraClass}"
      ${action ? `data-action="${action}" data-index="${index}"` : ""} style="${style}"
      title="${esc(def.name)} — ${def.rarity} ${def.type}">
    <div class="cost">${cost}</div>
    <div class="card-name">${esc(cardName(inst))}</div>
    <div class="card-art">${cardArt(def)}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text"><div>${cardText(inst)}</div></div>
    ${index >= 0 && G.screen === "combat" ? `<div class="card-key">${index + 1}</div>` : ""}
  </div>`;
}

function renderHud() {
  const floor = G.pos ? G.pos.floor + 1 : 0;
  const relics = G.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;
  }).join("");
  document.getElementById("hud").innerHTML = `
    <div class="brand">🔥 EMBERFALL</div>
    <div class="stat">♥ <span>${G.hp}/${G.maxHp}</span>
      <div class="hpbar"><div style="width:${Math.max(0, (G.hp / G.maxHp) * 100)}%"></div></div></div>
    <div class="stat">⬢ <span>${G.gold}</span><small>gold</small></div>
    <div class="stat"><small>Floor</small><span>${floor} / 9</span></div>
    <div class="relic-row">${relics}</div>
    <div class="spacer"></div>
    <button class="hud-btn" data-action="deck">🂠 Deck ${G.deck.length}</button>
    <button class="hud-btn" data-action="help">? Help</button>
    <button class="hud-btn" data-action="mute">${isMuted() ? "🔇 Muted" : "🔊 Sound"}</button>`;
}

// ---------- screens ----------
function titleHtml() {
  const showcase = ["cataclysm", "ember-dance", "inferno-heart"].map((id, i) =>
    cardHtml(makeCard(id, i === 1), { extraClass: "", style: `transform:rotate(${(i - 1) * 7}deg) translateY(${Math.abs(i - 1) * 12}px)` })).join("");
  return `<div class="title-wrap">
    <div class="game-logo display">EMBERFALL</div>
    <p class="title-tag">A roguelike deckbuilder up the <b>Ashen Stair</b>. Draft a deck of fire and ash,
      read every enemy's <b>intent</b> before it lands, and dethrone the <b>Pyre Matriarch</b> on floor nine.</p>
    <div class="title-cards">${showcase}</div>
    <button class="btn" data-action="start">▶ &nbsp;Begin the Climb</button>
    <p class="title-keys"><b>Enter</b> start &nbsp;·&nbsp; <b>1–5</b> play cards &nbsp;·&nbsp; <b>Space</b> end turn
      &nbsp;·&nbsp; <b>D</b> deck &nbsp;·&nbsp; <b>?</b> help &nbsp;·&nbsp; <b>M</b> mute</p>
  </div>`;
}

function nodeXY(node) {
  const count = G.map[node.floor].length;
  const x = count === 1 ? 620 : 262 + (node.index / (count - 1)) * 700 + node.jitter;
  const y = 674 - node.floor * 74;
  return { x, y };
}

function mapHtml() {
  const reachable = new Set(reachableNodes().map((n) => `${n.floor}:${n.index}`));
  let lines = "";
  for (const floor of G.map) for (const node of floor) {
    const a = nodeXY(node);
    for (const ei of node.edges) {
      const b = nodeXY(G.map[node.floor + 1][ei]);
      const taken = G.visited.has(`${node.floor}:${node.index}`) && G.visited.has(`${node.floor + 1}:${ei}`);
      const live = reachable.has(`${node.floor + 1}:${ei}`) && G.pos && node.floor === G.pos.floor && node.index === G.pos.index;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${taken ? "#ffb347" : live ? "#ffd98a" : "#8a6a4a"}" stroke-width="${taken || live ? 4 : 2.5}"
        stroke-dasharray="${taken ? "0" : "7 7"}" opacity="${taken || live ? 0.95 : 0.55}"/>`;
    }
  }
  if (!G.pos) {
    for (const node of G.map[0]) {
      const b = nodeXY(node);
      lines += `<line x1="620" y1="724" x2="${b.x}" y2="${b.y}" stroke="#ffd98a" stroke-width="3" stroke-dasharray="7 7" opacity="0.8"/>`;
    }
  }
  const nodes = G.map.flat().map((node) => {
    const { x, y } = nodeXY(node);
    const key = `${node.floor}:${node.index}`;
    const isCurrent = G.pos && G.pos.floor === node.floor && G.pos.index === node.index;
    const isReachable = reachable.has(key);
    const cls = ["map-node", node.type === "boss" ? "boss-node" : "",
      G.visited.has(key) ? "visited" : "", isCurrent ? "current" : "",
      isReachable ? "reachable" : "", !isReachable && !G.visited.has(key) && node.floor <= (G.pos ? G.pos.floor : -1) ? "dim" : ""].join(" ");
    const meta = NODE_TYPES[node.type];
    return `<div class="${cls}" style="left:${x}px;top:${y}px" ${isReachable ? `data-action="node" data-floor="${node.floor}" data-index="${node.index}"` : ""}
      title="${meta.label} — floor ${node.floor + 1}">${meta.icon}<div class="node-label">${meta.label}</div></div>`;
  }).join("");
  const legend = Object.values(NODE_TYPES).map((m) => `<div>${m.icon}&nbsp; ${m.label}</div>`).join("");
  const floorNow = G.pos ? G.pos.floor + 2 : 1;
  return `<div class="map-wrap">
    <svg class="map-svg" viewBox="0 0 1280 744">${lines}</svg>
    <div class="map-heading"><h2>The Ashen Stair</h2>
      <p>Choose your next room on floor ${Math.min(floorNow, 9)} — every road ends at the Matriarch.</p></div>
    <div class="map-legend panel"><h3>Rooms</h3>${legend}</div>
    ${nodes}
  </div>`;
}

function intentHtml(e) {
  const c = G.combat;
  const move = enemyIntent(e);
  if (move.kind === "attack") {
    const dmg = strikeDamage(move.dmg, e.str, e.weak, c.pVuln);
    return `<div class="intent"><span class="intent-icon">⚔</span> Attack ${dmg}${move.hits > 1 ? ` ×${move.hits}` : ""} <small>next</small></div>`;
  }
  if (move.kind === "defend") return `<div class="intent"><span class="intent-icon">◆</span> Defend <small>gain ${move.block} Block</small></div>`;
  if (move.kind === "buff") return `<div class="intent"><span class="intent-icon">▲</span> Buff <small>+${move.str} Strength</small></div>`;
  const what = move.weak ? `Weak ${move.weak}` : move.vuln ? `Vulnerable ${move.vuln}` : `Burn ${move.burn}`;
  return `<div class="intent"><span class="intent-icon">▼</span> Curse <small>you gain ${what}</small></div>`;
}

function combatHtml() {
  const c = G.combat;
  const centers = enemyCenters(c.enemies.length);
  const hero = `<div class="fighter" style="left:92px">
      <div class="sprite">${heroArt()}</div>
      <div class="fname">You, the Ember Knight</div>
      <div class="hpwrap">
        ${c.playerBlock > 0 ? `<div class="block-badge">${c.playerBlock}</div>` : ""}
        <div class="hpbar"><div style="width:${Math.max(0, (G.hp / G.maxHp) * 100)}%"></div></div>
        <div class="hpnum">♥ ${G.hp} / ${G.maxHp}</div>
      </div>
      ${statusChips([["str", c.pStr], ["armor", c.armor], ["pyre", c.pyre], ["burn", c.pBurn], ["weak", c.pWeak], ["vuln", c.pVuln]])}
    </div>`;
  const foes = c.enemies.map((e, i) => {
    if (e.hp <= 0) return "";
    const targetable = c.selected >= 0;
    return `<div class="fighter ${e.boss ? "boss" : ""} ${e.flash ? "hit" : ""} ${targetable ? "targetable" : ""}"
        style="left:${centers[i] - (e.boss ? 165 : 110)}px" data-action="enemy" data-index="${i}">
      ${intentHtml(e)}
      <div class="sprite">${creatureArt(e.art)}</div>
      <div class="fname">${e.elite ? "☠ " : ""}${esc(e.name)}</div>
      <div class="hpwrap">
        ${e.block > 0 ? `<div class="block-badge">${e.block}</div>` : ""}
        <div class="hpbar"><div style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></div></div>
        <div class="hpnum">♥ ${e.hp} / ${e.maxHp}</div>
      </div>
      ${statusChips([["burn", e.burn], ["weak", e.weak], ["vuln", e.vuln], ["str", e.str]])}
    </div>`;
  }).join("");
  const hand = c.hand.map((inst, i) => {
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4.5;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(inst, {
      action: "card", index: i,
      extraClass: c.selected === i ? "selected" : "",
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${10 + i}`,
    });
  }).join("");
  return `
    ${c.banner ? `<div class="turn-banner">${esc(c.banner)}</div>` : ""}
    <div class="battlefield"><div class="ground"></div>${hero}${foes}</div>
    ${c.selected >= 0 ? `<div class="target-hint">Choose a target for ${esc(cardName(c.hand[c.selected]))} — Esc to cancel</div>` : ""}
    <div class="combat-bar">
      <div class="pile draw"><div><div class="pile-icon">🂠</div><div class="pile-count">${c.draw.length}</div><div class="pile-label">Draw</div></div></div>
      <div class="energy-orb"><div><div class="energy-num">${c.energy}/${c.maxEnergy}</div><div class="energy-label">ENERGY</div></div></div>
      <div class="hand">${hand}</div>
      <button class="btn end-turn" data-action="end-turn" ${c.busy ? "disabled" : ""}>End Turn ⏎</button>
      <div class="pile discard"><div><div class="pile-icon">♻</div><div class="pile-count">${c.discard.length}</div><div class="pile-label">Discard</div></div></div>
    </div>`;
}

function rewardHtml() {
  const r = G.reward;
  const cards = r.cards.map((inst, i) => cardHtml(inst, { size: "big", action: "reward-card", index: i })).join("");
  return `<div class="center-stage">
    <div><h2 class="screen-title">${r.kind === "elite" ? "Elite Slain!" : "Victory!"}</h2>
    <p class="screen-sub">The ash settles. Draft one card into your deck — or walk on leaner.</p></div>
    <div class="loot-row">
      <span class="loot-chip">⬢ +${r.gold} gold</span>
      <span class="loot-chip">♥ +3 HP recovered</span>
      ${r.relic ? `<span class="loot-chip">${r.relic.icon} ${esc(r.relic.name)} — ${esc(r.relic.text)}</span>` : ""}
      <span class="loot-chip">🂠 Deck ${G.deck.length} cards</span>
    </div>
    <div class="reward-cards">${cards}</div>
    <button class="btn ghost" data-action="reward-skip">Skip — take no card</button>
  </div>`;
}

function shopHtml() {
  const s = G.shop;
  const price = (n) => Math.round(n * (hasRelic("lucky-coin") ? 0.8 : 1));
  const cards = s.cards.map((item, i) => item.sold
    ? `<div style="width:196px;text-align:center;color:var(--ink-dim);font-size:19px;padding-top:110px">SOLD</div>`
    : `<div>${cardHtml(item.card, { size: "big", action: "shop-card", index: i })}
       <div class="price-tag ${G.gold < price(item.price) ? "cant" : ""}">⬢ ${price(item.price)} gold</div></div>`).join("");
  return `<div class="center-stage">
    <div><h2 class="screen-title">⚖ The Cinder Market</h2>
    <p class="screen-sub">"Everything must burn," says the merchant. You carry <b>⬢ ${G.gold}</b> gold.</p></div>
    <div class="shop-cards">${cards}</div>
    <div class="loot-row">
      ${s.relic && !s.relicSold ? `<button class="btn ghost" data-action="shop-relic" ${G.gold < price(150) ? "disabled" : ""}>${RELIC_BY_ID[s.relic].icon} ${esc(RELIC_BY_ID[s.relic].name)} — ⬢ ${price(150)}</button>` : ""}
      <button class="btn ghost" data-action="shop-heal" ${G.gold < price(50) || G.hp >= G.maxHp ? "disabled" : ""}>♥ Heal 25 — ⬢ ${price(50)}</button>
      <button class="btn ghost" data-action="shop-remove" ${G.gold < price(75) ? "disabled" : ""}>✂ Remove a card — ⬢ ${price(75)}</button>
      <button class="btn" data-action="leave">Leave shop</button>
    </div>
  </div>`;
}

function restHtml() {
  const healAmt = Math.round(G.maxHp * 0.35);
  return `<div class="center-stage">
    <div class="event-art">♨</div>
    <div><h2 class="screen-title">A Quiet Landing</h2>
    <p class="screen-sub">The stair pauses here. Warm stone, low fire, a moment that is almost safe.</p></div>
    <div class="choice-row">
      <div class="choice-box panel" data-action="rest-heal"><div class="choice-icon">♥</div>
        <h3>Rest</h3><p>Heal <b>${healAmt} HP</b> (35% of max).<br>Currently ${G.hp}/${G.maxHp}.</p></div>
      <div class="choice-box panel" data-action="rest-upgrade"><div class="choice-icon">⚒</div>
        <h3>Smith</h3><p>Upgrade a card in your deck<br>to its stronger form.</p></div>
    </div>
  </div>`;
}

function eventHtml() {
  const ev = G.event;
  if (G.outcome) {
    return `<div class="center-stage">
      <div class="event-art">${ev.icon}</div>
      <h2 class="screen-title">${esc(ev.title)}</h2>
      <p class="event-text">${esc(G.outcome)}</p>
      <button class="btn" data-action="leave">Climb on</button>
    </div>`;
  }
  const choices = ev.choices.map((ch, i) => `
    <div class="choice-box panel" data-action="event-choice" data-index="${i}">
      <h3>${esc(ch.label)}</h3><p>${esc(ch.detail)}</p></div>`).join("");
  return `<div class="center-stage">
    <div class="event-art">${ev.icon}</div>
    <h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    <div class="choice-row">${choices}</div>
  </div>`;
}

function treasureHtml() {
  const t = G.reward;
  return `<div class="center-stage">
    <div class="event-art">✦</div>
    <h2 class="screen-title">A Cache in the Ash</h2>
    <p class="event-text">Someone climbed this far and left their luck behind for you.</p>
    <div class="loot-row">
      <span class="loot-chip">⬢ +${t.gold} gold</span>
      ${t.relic ? `<span class="loot-chip">${t.relic.icon} ${esc(t.relic.name)} — ${esc(t.relic.text)}</span>` : ""}
    </div>
    <button class="btn" data-action="leave">Take it and climb</button>
  </div>`;
}

function endHtml(won) {
  const mins = Math.max(1, Math.round((Date.now() - G.stats.startedAt) / 60000));
  const stat = (num, lab) => `<div class="end-stat panel"><div class="num">${num}</div><div class="lab">${lab}</div></div>`;
  return `<div class="center-stage">
    <div class="event-art">${won ? "♛" : "☠"}</div>
    <h2 class="screen-title" style="font-size:58px">${won ? "The Pyre Falls Silent" : "Ashes to Ashes"}</h2>
    <p class="event-text">${won
      ? "The Matriarch's crown cracks, and for the first time in a century the stair is only warm. You climb down a legend — or start again and climb higher."
      : `The stair keeps what it catches. You fell on floor ${(G.pos ? G.pos.floor + 1 : 1)} of 9 — but every run deals a new deck, and the fire remembers you.`}</p>
    <div class="end-stats">
      ${stat(G.pos ? G.pos.floor + 1 : 1, "Floor reached")}
      ${stat(G.deck.length, "Cards in deck")}
      ${stat(G.relics.length, "Relics")}
      ${stat(G.stats.kills, "Foes slain")}
      ${stat(G.stats.cardsPlayed, "Cards played")}
      ${stat(mins + "m", "Climb time")}
    </div>
    <button class="btn" data-action="start">↻ &nbsp;New Run</button>
  </div>`;
}

function render() {
  renderHud();
  const html = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml, treasure: treasureHtml,
    victory: () => endHtml(true), defeat: () => endHtml(false),
  }[G.screen]();
  $screen().innerHTML = html;
  if (G.combat) G.combat.enemies.forEach((e) => (e.flash = false));
}

// ---------- rooms ----------
function enterNode(node) {
  G.pos = { floor: node.floor, index: node.index };
  G.visited.add(`${node.floor}:${node.index}`);
  G.mapCursor = 0;
  sfx.click();
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    startCombat(node);
  } else if (node.type === "shop") {
    const priceOf = { common: randRange(45, 60), uncommon: randRange(70, 95), rare: randRange(130, 165) };
    G.shop = {
      cards: draftChoices(3, 1).map((card) => ({ card, price: priceOf[cardDef(card).rarity], sold: false })),
      relic: randomRelic(), relicSold: false,
    };
    G.screen = "shop";
    render();
  } else if (node.type === "rest") {
    G.screen = "rest";
    render();
  } else if (node.type === "event") {
    G.event = pick(EVENTS);
    G.outcome = null;
    G.screen = "event";
    render();
  } else if (node.type === "treasure") {
    G.reward = { gold: gainGold(randRange(35, 60)), relic: gainRelic(randomRelic()) };
    G.screen = "treasure";
    sfx.coin();
    render();
  }
}

function leaveRoom() {
  G.screen = "map";
  G.mapCursor = 0;
  sfx.click();
  render();
}

function applyEventChoice(choice) {
  const fx = choice.fx;
  const notes = [];
  if (fx.gold) { const g = gainGold(fx.gold); notes.push(g >= 0 ? `You gain ${g} gold.` : `You pay ${-fx.gold} gold.`); if (fx.gold > 0) sfx.coin(); }
  if (fx.heal) { heal(fx.heal); notes.push(`Warmth knits you back together: +${fx.heal} HP.`); sfx.heal(); }
  if (fx.hp) { G.hp += fx.hp; notes.push(`It costs you ${-fx.hp} HP.`); sfx.hurt(); }
  if (fx.relic) {
    const r = gainRelic(randomRelic());
    notes.push(r ? `You claim the ${r.name}: ${r.text}` : "The prize crumbles to dust — you already carry its kin.");
  }
  if (fx.upgradeRandom) {
    const options = G.deck.filter((c) => !c.up);
    if (options.length) { const c = pick(options); c.up = true; notes.push(`Your ${cardDef(c).name} is reforged into ${cardName(c)}.`); }
  }
  if (fx.removeRandom && G.deck.length > 5) {
    const i = rand(G.deck.length);
    notes.push(`Your ${cardName(G.deck[i])} melts away. The deck feels lighter.`);
    G.deck.splice(i, 1);
  }
  if (fx.weakNext) { G.weakNextFight = true; notes.push("The whisper follows you: Weak in your next fight."); }
  if (fx.gamble) {
    if (G.gold < fx.gamble) { toast("You cannot cover the wager"); return; }
    if (rng() < 0.5) { gainGold(110); notes.push("The card turns up a phoenix. The gambler pays 110 gold, grinning like a skull."); sfx.coin(); }
    else { G.gold -= fx.gamble; notes.push("The card turns up ash. The gambler sweeps your gold into the slag."); }
  }
  if (!notes.length) notes.push("You walk on. The stair, for once, lets you.");
  G.outcome = notes.join(" ");
  if (checkDefeat()) return;
  render();
}

// ---------- overlays: deck viewer, help, card chooser ----------
let chooseCallback = null;
function openOverlay(html) {
  const el = document.getElementById("overlay");
  el.innerHTML = `<div class="overlay-panel panel">${html}</div>`;
  el.classList.add("open");
}
function closeOverlay() {
  const el = document.getElementById("overlay");
  el.classList.remove("open");
  el.innerHTML = "";
  chooseCallback = null;
}
function openDeck() {
  const sorted = [...G.deck].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  openOverlay(`<h2>Your Deck — ${G.deck.length} cards</h2>
    <div class="deck-grid">${sorted.map((c) => cardHtml(c, { size: "mini" })).join("")}</div>
    <p style="text-align:center;margin-top:20px"><button class="btn ghost" data-action="close-overlay">Close (Esc)</button></p>`);
}
function openHelp() {
  openOverlay(`<h2>How to climb</h2>
    <table class="help-table">
      <tr><td>Goal</td><td>Climb 9 floors and defeat the Pyre Matriarch. Death ends the run.</td></tr>
      <tr><td>Map</td><td>Click a glowing room, or ← → + Enter. Elites guard relics; rests heal or upgrade.</td></tr>
      <tr><td>Combat</td><td>3 Energy, 5 cards a turn. Click a card, then its target. Keys 1–9 select, Space ends turn.</td></tr>
      <tr><td>Intents</td><td>The bubble over each enemy is its next move — plan Block and kills around it.</td></tr>
      <tr><td>Burn</td><td>Burning creatures take damage equal to their Burn each turn, then it fades by 1.</td></tr>
      <tr><td>Weak / Vuln.</td><td>Weak cuts attack damage by a quarter. Vulnerable makes hits land half again as hard.</td></tr>
      <tr><td>Drafting</td><td>After fights, add 1 of 3 cards. A lean deck beats a fat one — shops can remove cards.</td></tr>
      <tr><td>Keys</td><td>D deck · ? help · M mute · Esc cancel / close</td></tr>
    </table>
    <p style="text-align:center;margin-top:20px"><button class="btn ghost" data-action="close-overlay">Close (Esc)</button></p>`);
}
function openChooser(title, cards, onPick) {
  chooseCallback = onPick;
  openOverlay(`<h2>${esc(title)}</h2>
    <div class="deck-grid">${cards.map((c) => cardHtml(c, { size: "mini", action: "choose-card", index: c.uid })).join("")}</div>
    <p style="text-align:center;margin-top:20px"><button class="btn ghost" data-action="close-overlay">Cancel (Esc)</button></p>`);
}

// ---------- input ----------
document.addEventListener("click", (ev) => {
  startAmbience();
  const el = ev.target.closest("[data-action]");
  if (!el) {
    if (ev.target.id === "overlay") closeOverlay();
    return;
  }
  const action = el.dataset.action;
  const index = Number(el.dataset.index);
  if (action === "start") { sfx.click(); newRun(); render(); }
  else if (action === "node") enterNode(G.map[Number(el.dataset.floor)][index]);
  else if (action === "card") playCard(index);
  else if (action === "enemy") { if (G.combat && G.combat.selected >= 0) playCard(G.combat.selected, index); }
  else if (action === "end-turn") endTurn();
  else if (action === "reward-card") {
    G.deck.push(G.reward.cards[index]);
    toast(`${cardName(G.reward.cards[index])} added to your deck`);
    sfx.card();
    leaveRoom();
  }
  else if (action === "reward-skip") leaveRoom();
  else if (action === "leave") leaveRoom();
  else if (action === "shop-card") {
    const item = G.shop.cards[index];
    const price = Math.round(item.price * (hasRelic("lucky-coin") ? 0.8 : 1));
    if (G.gold < price) { toast("Not enough gold"); return; }
    G.gold -= price;
    item.sold = true;
    G.deck.push(item.card);
    sfx.coin();
    toast(`${cardName(item.card)} added to your deck`);
    render();
  }
  else if (action === "shop-relic") {
    const price = Math.round(150 * (hasRelic("lucky-coin") ? 0.8 : 1));
    if (G.gold < price) { toast("Not enough gold"); return; }
    G.gold -= price;
    const r = gainRelic(G.shop.relic);
    G.shop.relicSold = true;
    sfx.coin();
    toast(r ? `${r.name}: ${r.text}` : "Already yours");
    render();
  }
  else if (action === "shop-heal") {
    const price = Math.round(50 * (hasRelic("lucky-coin") ? 0.8 : 1));
    if (G.gold < price) { toast("Not enough gold"); return; }
    G.gold -= price;
    heal(25);
    sfx.heal();
    render();
  }
  else if (action === "shop-remove") {
    const price = Math.round(75 * (hasRelic("lucky-coin") ? 0.8 : 1));
    if (G.gold < price) { toast("Not enough gold"); return; }
    openChooser("Remove which card?", G.deck, (inst) => {
      G.gold -= price;
      G.deck = G.deck.filter((c) => c.uid !== inst.uid);
      toast(`${cardName(inst)} removed from your deck`);
      render();
    });
  }
  else if (action === "rest-heal") { heal(Math.round(G.maxHp * 0.35)); sfx.heal(); leaveRoom(); }
  else if (action === "rest-upgrade") {
    const options = G.deck.filter((c) => !c.up);
    if (!options.length) { toast("Every card is already upgraded"); return; }
    openChooser("Upgrade which card?", options, (inst) => {
      inst.up = true;
      toast(`${cardName(inst)} — reforged!`);
      sfx.power();
      leaveRoom();
    });
  }
  else if (action === "event-choice") applyEventChoice(G.event.choices[index]);
  else if (action === "deck") openDeck();
  else if (action === "help") openHelp();
  else if (action === "mute") { toast(toggleMute() ? "Sound muted" : "Sound on"); renderHud(); }
  else if (action === "close-overlay") closeOverlay();
  else if (action === "choose-card") {
    const inst = G.deck.find((c) => c.uid === index);
    const cb = chooseCallback;
    closeOverlay();
    if (inst && cb) cb(inst);
  }
});

function refreshMapCursor() {
  const nodes = document.querySelectorAll(".map-node.reachable");
  nodes.forEach((n, i) => {
    n.style.outline = i === G.mapCursor ? "3px solid #ffd98a" : "";
    n.style.outlineOffset = "4px";
  });
}

document.addEventListener("keydown", (ev) => {
  const key = ev.key.toLowerCase();
  if (key === "m") { toast(toggleMute() ? "Sound muted" : "Sound on"); renderHud(); return; }
  if (key === "escape") {
    if (document.getElementById("overlay").classList.contains("open")) closeOverlay();
    else if (G.combat && G.combat.selected >= 0) { G.combat.selected = -1; render(); }
    return;
  }
  if (key === "d" && G.screen !== "title") { openDeck(); return; }
  if (key === "?") { openHelp(); return; }
  if (G.screen === "title" && (key === "enter" || key === " ")) { newRun(); render(); return; }
  if ((G.screen === "victory" || G.screen === "defeat") && key === "enter") { newRun(); render(); return; }
  if (G.screen === "map") {
    const options = reachableNodes();
    if (key === "arrowright" || key === "arrowdown") { G.mapCursor = (G.mapCursor + 1) % options.length; refreshMapCursor(); }
    else if (key === "arrowleft" || key === "arrowup") { G.mapCursor = (G.mapCursor - 1 + options.length) % options.length; refreshMapCursor(); }
    else if (key === "enter" && options[G.mapCursor]) enterNode(options[G.mapCursor]);
    return;
  }
  if (G.screen === "combat" && G.combat && !G.combat.busy) {
    if (key === " " || key === "e") { ev.preventDefault(); endTurn(); }
    else if (/^[1-9]$/.test(key)) {
      const i = Number(key) - 1;
      if (G.combat.hand[i]) playCard(i);
    }
    return;
  }
  if (G.screen === "reward") {
    if (/^[1-3]$/.test(key)) {
      const inst = G.reward.cards[Number(key) - 1];
      if (inst) { G.deck.push(inst); leaveRoom(); }
    } else if (key === "s") leaveRoom();
  }
});

// ---------- ambience: rising embers + stage scaling ----------
function startEmbers() {
  const canvas = document.getElementById("embers");
  const ctx = canvas.getContext("2d");
  const motes = Array.from({ length: 80 }, () => ({
    x: Math.random() * 1280, y: Math.random() * 800,
    r: 0.8 + Math.random() * 2.4, vy: 0.25 + Math.random() * 0.8,
    sway: Math.random() * Math.PI * 2, hue: 18 + Math.random() * 26,
  }));
  (function frame(t) {
    ctx.clearRect(0, 0, 1280, 800);
    for (const m of motes) {
      m.y -= m.vy;
      m.x += Math.sin(t / 900 + m.sway) * 0.35;
      if (m.y < -6) { m.y = 806; m.x = Math.random() * 1280; }
      const flicker = 0.45 + 0.4 * Math.sin(t / 240 + m.sway * 3);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${m.hue} 95% 62% / ${flicker})`;
      ctx.shadowColor = "rgba(255,130,40,0.9)";
      ctx.shadowBlur = 9;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  })(0);
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById("stage").style.transform = `scale(${scale})`;
}
addEventListener("resize", fitStage);

// ---------- screenshot scenes (?shot=battle|map|reward|boss) ----------
// Deterministic mid-run tableaus so the entry screenshots show real gameplay:
// a drafted deck, relics, statuses and intents, exactly as a run produces.
function setupShot(mode) {
  rng = mulberry32(20261213);
  newRun();
  G.maxHp = 90;
  G.hp = 71;
  G.gold = 147;
  G.relics = ["ember-heart", "war-drum", "cinder-vial", "thorn-crown"];
  G.deck.push(
    makeCard("searing-blow", true), makeCard("pyroclast"), makeCard("ember-shield"),
    makeCard("weakpoint"), makeCard("rally"), makeCard("cataclysm"), makeCard("twin-fangs", true),
  );
  G.deck[0].up = true;
  G.deck[5].up = true;
  // Walk a real path up the first five floors.
  for (let f = 0; f < 5; f++) {
    const options = reachableNodes();
    const node = options[f % options.length];
    G.pos = { floor: node.floor, index: node.index };
    G.visited.add(`${node.floor}:${node.index}`);
  }
  if (mode === "map") { G.screen = "map"; render(); return; }
  if (mode === "reward") {
    G.reward = {
      kind: "elite", gold: 47,
      cards: [makeCard("inferno-heart"), makeCard("executioner"), makeCard("ember-dance")],
      relic: RELIC_BY_ID["energy-crystal"],
    };
    G.screen = "reward";
    render();
    return;
  }
  if (mode === "boss") {
    G.pos = { floor: 8, index: 0 };
    G.visited.add("8:0");
    startCombat(G.map[8][0]);
    const c = G.combat;
    const boss = c.enemies[0];
    boss.hp = 132; boss.burn = 4; boss.str = 3; boss.vuln = 2; boss.moveIdx = 5;
    c.hand = [makeCard("executioner", true), makeCard("ember-dance"), makeCard("ashen-guard", true),
      makeCard("cinderstorm"), makeCard("phoenix-feather")];
    c.draw = c.draw.slice(0, 6);
    c.discard = [makeCard("cinder-slash"), makeCard("kindle"), makeCard("rally"), makeCard("twin-fangs")];
    c.energy = c.maxEnergy = 3;
    c.playerBlock = 11;
    c.pStr = 3;
    c.armor = 4;
    c.banner = "Phase II — The Pyre Awakens";
    render();
    floater(812, 268, "-18", "#ffd23c", 46, true);
    return;
  }
  // battle
  startCombat({ floor: 4, index: 0, type: "battle" });
  const c = G.combat;
  c.enemies = [spawnEnemy("magma-hound"), spawnEnemy("pyre-acolyte"), spawnEnemy("ember-imp")];
  c.enemies[0].hp = 31; c.enemies[0].burn = 3; c.enemies[0].moveIdx = 0;
  c.enemies[1].hp = 38; c.enemies[1].vuln = 2; c.enemies[1].block = 9; c.enemies[1].moveIdx = 2;
  c.enemies[2].hp = 24; c.enemies[2].str = 2; c.enemies[2].moveIdx = 2;
  c.hand = [makeCard("cataclysm"), makeCard("cinder-slash", true), makeCard("ember-shield"),
    makeCard("twin-fangs", true), makeCard("kindle", true)];
  c.draw = c.draw.slice(0, 7);
  c.discard = [makeCard("ashen-guard"), makeCard("cinder-slash"), makeCard("rekindle"), makeCard("ashen-guard", true)];
  c.energy = c.maxEnergy = 3;
  c.playerBlock = 8;
  c.pStr = 2;
  c.banner = "Turn 3 — Floor 5";
  render();
  floater(665, 232, "-14", "#ffd23c", 44, true);
}

// ---------- boot ----------
document.getElementById("backdrop").innerHTML = backdropArt();
fitStage();
startEmbers();
const shot = params.get("shot");
if (shot) setupShot(shot);
else render();
window.__emberfall = { G, newRun, enterNode, playCard, endTurn };
