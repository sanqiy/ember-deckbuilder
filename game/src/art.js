// Emberfall art: every illustration is inline SVG drawn by code — the hero,
// nine creatures of the Ashen Stair, card artwork and the burning backdrop.
// No image files, no network: gradients, silhouettes and glowing eyes.

let uid = 0;
function grad(stops, vertical = true) {
  const id = "g" + (++uid);
  const body = stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");
  return { id, def: `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${body}</linearGradient>` };
}
const eyes = (x, y, gap, r = 4.5, color = "#ffd23c") =>
  `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>
   <circle cx="${x - gap}" cy="${y}" r="${r * 2.4}" fill="${color}" opacity="0.22"/><circle cx="${x + gap}" cy="${y}" r="${r * 2.4}" fill="${color}" opacity="0.22"/>`;
const sparks = (n, w, h, seed = 7) => {
  let s = "", v = seed;
  for (let i = 0; i < n; i++) {
    v = (v * 37 + 11) % 997;
    const x = (v % w), y = ((v * 13) % h), r = 1 + (v % 3);
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffb347" opacity="${0.35 + (v % 50) / 90}"/>`;
  }
  return s;
};

export function backdropArt() {
  const sky = grad([[0, "#120a18"], [0.55, "#2a1210"], [1, "#3d1808"]]);
  const far = "#241126", mid = "#1c0d14", near = "#120709";
  const ridge = (base, amp, seed) => {
    let d = `M0 ${base}`, v = seed;
    for (let x = 0; x <= 1280; x += 90) { v = (v * 41 + 17) % 613; d += ` L${x} ${base - (v % amp)}`; }
    return d + ` L1280 800 L0 800 Z`;
  };
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="none">
    <defs>${sky.def}</defs>
    <rect width="1280" height="800" fill="url(#${sky.id})"/>
    <circle cx="1055" cy="128" r="58" fill="#ffdf9e" opacity="0.9"/>
    <circle cx="1055" cy="128" r="92" fill="#ffb347" opacity="0.20"/>
    <circle cx="1055" cy="128" r="140" fill="#ff7a2f" opacity="0.10"/>
    ${sparks(70, 1280, 560, 31)}
    <path d="${ridge(520, 150, 7)}" fill="${far}" opacity="0.85"/>
    <path d="${ridge(620, 120, 53)}" fill="${mid}" opacity="0.92"/>
    <path d="${ridge(712, 80, 97)}" fill="${near}"/>
    <path d="M0 800 L1280 800 L1280 748 Q640 706 0 752 Z" fill="#0d0505"/>
    <path d="M120 800 Q420 742 640 758 T1180 800" stroke="#ff6a1f" stroke-width="3" fill="none" opacity="0.5"/>
    <path d="M60 800 Q500 766 900 778 T1260 800" stroke="#ffb347" stroke-width="2" fill="none" opacity="0.35"/>
  </svg>`;
}

export function heroArt() {
  const cloak = grad([[0, "#7a2a4a"], [0.6, "#4a1830"], [1, "#2a0e1e"]]);
  const steel = grad([[0, "#d8e4f0"], [0.5, "#8fa4ba"], [1, "#54687e"]]);
  const flame = grad([[0, "#fff0c8"], [0.45, "#ffb347"], [1, "#ff5a1f"]]);
  return `<svg viewBox="0 0 220 260">
    <defs>${cloak.def}${steel.def}${flame.def}</defs>
    <ellipse cx="110" cy="246" rx="72" ry="11" fill="#000" opacity="0.5"/>
    <path d="M110 34 Q158 60 164 130 L178 244 Q110 226 42 244 L56 130 Q62 60 110 34Z" fill="url(#${cloak.id})"/>
    <path d="M110 34 Q138 56 142 118 L148 240 Q110 230 74 240 L80 118 Q84 56 110 34Z" fill="#000" opacity="0.22"/>
    <path d="M74 96 L146 96 L138 168 L82 168Z" fill="url(#${steel.id})"/>
    <path d="M74 96 L146 96 L143 122 L77 122Z" fill="#fff" opacity="0.28"/>
    <path d="M110 104 l13 20 l-13 20 l-13 -20Z" fill="url(#${flame.id})"/>
    <circle cx="110" cy="62" r="27" fill="#e8b98a"/>
    <path d="M82 60 Q84 26 110 24 Q136 26 138 60 L128 48 Q110 58 92 48Z" fill="#2c1a12"/>
    <path d="M84 44 Q110 22 136 44 L132 30 Q110 14 88 30Z" fill="url(#${steel.id})"/>
    ${eyes(110, 64, 10, 3.2, "#3a2410")}
    <path d="M100 80 Q110 85 120 80" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M146 110 L196 58 L204 66 L158 128Z" fill="url(#${steel.id})"/>
    <path d="M196 58 L214 34 L206 70Z" fill="url(#${flame.id})"/>
    <rect x="138" y="118" width="26" height="8" rx="3" transform="rotate(-42 151 122)" fill="#8a5a2a"/>
    <path d="M66 108 Q38 128 40 172 Q62 190 80 172 L78 120Z" fill="url(#${steel.id})"/>
    <path d="M60 128 l10 16 l-10 16 l-10 -16Z" fill="url(#${flame.id})"/>
    ${sparks(10, 220, 240, 13)}
  </svg>`;
}

const CREATURES = {
  rat: (b, a) => `
    <ellipse cx="110" cy="238" rx="76" ry="10" fill="#000" opacity=".5"/>
    <path d="M30 218 Q4 196 16 168 Q34 196 52 204Z" fill="${a}"/>
    <path d="M46 226 Q40 158 96 138 Q168 118 188 176 Q196 214 176 228Z" fill="url(#${b})"/>
    <path d="M150 140 Q196 128 202 162 Q196 192 158 190 Q140 166 150 140Z" fill="url(#${b})"/>
    <circle cx="140" cy="128" r="19" fill="url(#${b})"/><circle cx="140" cy="128" r="10" fill="#e58aa0"/>
    <path d="M196 176 l22 8 l-24 6Z" fill="#f3e2c7"/>
    ${eyes(178, 158, 9, 4)}
    <path d="M70 150 q8 26 -4 44 M104 140 q10 28 -2 50" stroke="#ff7a2f" stroke-width="5" fill="none" opacity=".8" stroke-linecap="round"/>`,
  imp: (b, a) => `
    <ellipse cx="110" cy="240" rx="62" ry="10" fill="#000" opacity=".5"/>
    <path d="M58 118 Q16 84 26 40 Q58 66 74 96Z" fill="${a}"/><path d="M162 118 Q204 84 194 40 Q162 66 146 96Z" fill="${a}"/>
    <path d="M110 92 Q156 92 160 156 Q162 214 132 238 L88 238 Q58 214 60 156 Q64 92 110 92Z" fill="url(#${b})"/>
    <path d="M84 52 Q76 22 58 12 Q84 14 94 40Z" fill="#f3e2c7"/><path d="M136 52 Q144 22 162 12 Q136 14 126 40Z" fill="#f3e2c7"/>
    <circle cx="110" cy="70" r="34" fill="url(#${b})"/>
    ${eyes(110, 66, 13, 5)}
    <path d="M88 90 Q110 104 132 90 L124 102 L116 92 L108 103 L100 92 L94 101Z" fill="#fff3d6"/>
    <path d="M110 140 q16 22 0 44 q-16 -22 0 -44Z" fill="#ffb347"/>
    <path d="M62 160 Q30 178 34 208 M158 160 Q190 178 186 208" stroke="${a}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  hound: (b, a) => `
    <ellipse cx="110" cy="242" rx="86" ry="10" fill="#000" opacity=".5"/>
    <path d="M40 158 Q8 140 14 100 Q40 124 54 146Z" fill="${a}"/>
    <path d="M14 100 q-4 22 12 34 q-2 -20 -12 -34Z" fill="#ff7a2f"/>
    <path d="M48 232 L60 176 Q52 138 96 128 Q150 116 176 140 L188 176 L180 232 L156 232 L152 196 L92 198 L84 232Z" fill="url(#${b})"/>
    <path d="M150 128 Q172 100 198 108 Q220 116 214 142 Q208 166 178 168 Q150 168 146 148Z" fill="url(#${b})"/>
    <path d="M158 116 L146 74 L178 102Z" fill="${a}"/><path d="M190 110 L196 70 L212 104Z" fill="${a}"/>
    <path d="M196 146 Q216 146 214 158 Q204 168 190 162Z" fill="#2a1408"/>
    ${eyes(188, 130, 9, 4.2)}
    <path d="M194 150 l5 13 l6 -11 l6 11 l4 -13" stroke="#fff3d6" stroke-width="4.5" fill="none" stroke-linejoin="round"/>
    <path d="M70 148 q34 -14 68 -6 M76 170 q36 -10 70 -2" stroke="#ff8a2a" stroke-width="6" fill="none" opacity=".9" stroke-linecap="round"/>
    <circle cx="100" cy="158" r="5" fill="#ffd23c"/><circle cx="132" cy="152" r="4" fill="#ffd23c"/>`,
  acolyte: (b, a) => `
    <ellipse cx="110" cy="244" rx="64" ry="10" fill="#000" opacity=".5"/>
    <path d="M110 26 Q152 44 158 120 L170 242 Q110 226 50 242 L62 120 Q68 44 110 26Z" fill="url(#${b})"/>
    <path d="M110 26 Q138 44 142 112 L148 238 Q110 228 74 238 L80 112 Q84 44 110 26Z" fill="#000" opacity=".3"/>
    <ellipse cx="110" cy="74" rx="27" ry="32" fill="#140a10"/>
    ${eyes(110, 72, 11, 4.2, "#ff9a3c")}
    <path d="M110 118 q14 20 0 40 q-14 -20 0 -40Z" fill="#ffb347"/>
    <path d="M158 96 L186 210" stroke="#8a5a2a" stroke-width="8" stroke-linecap="round"/>
    <circle cx="156" cy="84" r="17" fill="#ff7a2f"/><circle cx="156" cy="84" r="26" fill="#ff7a2f" opacity=".25"/>
    <path d="M66 150 q44 18 88 0" stroke="${a}" stroke-width="6" fill="none"/>`,
  wraith: (b, a) => `
    <ellipse cx="110" cy="242" rx="58" ry="9" fill="#000" opacity=".45"/>
    <path d="M110 22 Q160 34 164 104 Q166 168 146 208 L132 176 L116 216 L100 180 L84 214 L72 176 Q54 150 56 100 Q60 34 110 22Z" fill="url(#${b})" opacity=".94"/>
    <path d="M110 22 Q140 36 144 100 Q144 150 132 186 L120 158 L108 192 L96 158 Q78 130 78 96 Q80 36 110 22Z" fill="#fff" opacity=".13"/>
    <ellipse cx="110" cy="76" rx="30" ry="36" fill="#0d1420"/>
    ${eyes(110, 72, 12, 5, "#9fe8ff")}
    <ellipse cx="110" cy="100" rx="8" ry="13" fill="#0d1420"/>
    <path d="M60 128 Q26 146 30 182 M160 128 Q194 146 190 182" stroke="${a}" stroke-width="11" fill="none" stroke-linecap="round" opacity=".85"/>`,
  golem: (b, a) => `
    <ellipse cx="110" cy="242" rx="82" ry="11" fill="#000" opacity=".55"/>
    <path d="M52 240 L58 150 L40 96 L78 66 L142 66 L180 96 L162 150 L168 240 L128 240 L122 186 L98 186 L92 240Z" fill="url(#${b})"/>
    <path d="M78 66 L142 66 L132 34 L88 34Z" fill="url(#${b})"/>
    <path d="M40 96 L14 168 L44 184 L58 130Z" fill="${a}"/><path d="M180 96 L206 168 L176 184 L162 130Z" fill="${a}"/>
    ${eyes(110, 52, 13, 4.6, "#ff8a2a")}
    <path d="M84 92 l18 26 l-12 30 M140 88 l-16 30 l14 26 M96 158 h34" stroke="#ffb347" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="128" r="13" fill="#ff7a2f"/><circle cx="110" cy="128" r="22" fill="#ff7a2f" opacity=".28"/>
    <path d="M58 150 h104" stroke="#000" stroke-width="4" opacity=".35"/>`,
  sentinel: (b, a) => `
    <ellipse cx="110" cy="244" rx="78" ry="11" fill="#000" opacity=".55"/>
    <path d="M110 18 L150 52 L158 150 L146 242 L74 242 L62 150 L70 52Z" fill="url(#${b})"/>
    <path d="M110 18 L150 52 L110 78 L70 52Z" fill="${a}"/>
    <path d="M62 120 L22 196 L52 212 L74 156Z" fill="url(#${b})"/><path d="M158 120 L198 196 L168 212 L146 156Z" fill="url(#${b})"/>
    <path d="M198 196 L214 108 L226 116 L212 210Z" fill="#cfd9e6"/>
    ${eyes(110, 96, 14, 4.6, "#c792ff")}
    <path d="M110 126 l17 26 l-17 26 l-17 -26Z" fill="#c792ff"/>
    <path d="M78 196 h64 M84 218 h52" stroke="#c792ff" stroke-width="4" opacity=".7"/>`,
  revenant: (b, a) => `
    <ellipse cx="110" cy="244" rx="70" ry="10" fill="#000" opacity=".55"/>
    <path d="M64 242 L72 128 Q76 76 110 70 Q144 76 148 128 L156 242 L126 228 L110 244 L94 228Z" fill="url(#${b})"/>
    <circle cx="110" cy="52" r="30" fill="#e8dcc4"/>
    <path d="M84 40 Q110 16 136 40 L130 26 Q110 8 90 26Z" fill="${a}"/>
    ${eyes(110, 52, 11, 5, "#ff5a3c")}
    <path d="M96 74 h28 M100 74 v8 M110 74 v8 M120 74 v8" stroke="#8a7a5c" stroke-width="3"/>
    <path d="M72 128 L34 188 M148 128 L188 176" stroke="url(#${b})" stroke-width="17" stroke-linecap="round"/>
    <path d="M188 176 L208 118 L218 126 L200 186Z" fill="#cfd9e6"/>
    <path d="M88 120 q22 14 44 0 M90 156 q20 12 40 0" stroke="#ff7a2f" stroke-width="5" fill="none" opacity=".85"/>`,
  matriarch: (b, a) => `
    <ellipse cx="165" cy="330" rx="118" ry="14" fill="#000" opacity=".6"/>
    <path d="M52 168 Q6 104 30 34 Q84 88 96 148Z" fill="${a}"/><path d="M278 168 Q324 104 300 34 Q246 88 234 148Z" fill="${a}"/>
    <path d="M52 168 Q22 122 34 74 Q72 116 84 152Z" fill="#ff7a2f" opacity=".55"/>
    <path d="M278 168 Q308 122 296 74 Q258 116 246 152Z" fill="#ff7a2f" opacity=".55"/>
    <path d="M165 108 Q228 108 238 206 Q244 292 200 330 L130 330 Q86 292 92 206 Q102 108 165 108Z" fill="url(#${b})"/>
    <path d="M118 66 Q104 24 76 8 Q116 12 130 48Z" fill="#f3e2c7"/><path d="M212 66 Q226 24 254 8 Q214 12 200 48Z" fill="#f3e2c7"/>
    <path d="M132 44 l10 -30 l12 24 l11 -34 l11 34 l12 -24 l10 30 Q165 58 132 44Z" fill="#ffc95e"/>
    <circle cx="165" cy="84" r="44" fill="url(#${b})"/>
    ${eyes(165, 80, 17, 6.5, "#ffd23c")}
    <path d="M136 108 Q165 126 194 108 L184 124 L174 110 L165 126 L156 110 L146 124Z" fill="#fff3d6"/>
    <path d="M165 168 q26 34 0 70 q-26 -34 0 -70Z" fill="#ffb347"/>
    <path d="M165 188 q15 20 0 42 q-15 -20 0 -42Z" fill="#fff0c8"/>
    <path d="M96 210 Q48 238 56 288 M234 210 Q282 238 274 288" stroke="${a}" stroke-width="19" fill="none" stroke-linecap="round"/>
    <path d="M44 292 l-12 20 M58 296 l-4 22 M286 292 l12 20 M272 296 l4 22" stroke="#f3e2c7" stroke-width="6" stroke-linecap="round"/>
    <path d="M92 322 Q110 288 128 318 Q146 284 165 316 Q184 284 202 318 Q220 288 238 322 Q200 340 165 338 Q130 340 92 322Z" fill="#ff7a2f" opacity=".9"/>
    <path d="M118 140 q47 22 94 0" stroke="#ffc95e" stroke-width="6" fill="none"/>`,
};

const PALETTES = {
  rat: [["#8a6a4a", "#5d4028", "#33200f"], "#4a3220"],
  imp: [["#e0683a", "#b03a1c", "#6e1e0e"], "#8a2c14"],
  hound: [["#6e3a2a", "#472217", "#26100a"], "#38200f"],
  acolyte: [["#5d2a4a", "#3c1830", "#200c1c"], "#c9962e"],
  wraith: [["#7a94b8", "#46587a", "#232f47"], "#5d7699"],
  golem: [["#7a6a5c", "#4f4237", "#2c2119"], "#3d2f24"],
  sentinel: [["#3a3f52", "#23263a", "#12141f"], "#565e7d"],
  revenant: [["#4a4a42", "#2e2e28", "#171713"], "#6e5a2a"],
  matriarch: [["#c24a24", "#8a2412", "#4a0f08"], "#6e1a0c"],
};

export function creatureArt(kind) {
  const [stops, accent] = PALETTES[kind] || PALETTES.imp;
  const body = grad([[0, stops[0]], [0.55, stops[1]], [1, stops[2]]]);
  const boss = kind === "matriarch";
  const draw = CREATURES[kind] || CREATURES.imp;
  return `<svg viewBox="0 0 ${boss ? 330 : 220} ${boss ? 348 : 260}">
    <defs>${body.def}</defs>${draw(body.id, accent)}${sparks(boss ? 16 : 9, boss ? 330 : 220, boss ? 320 : 240, kind.length * 17)}
  </svg>`;
}

// Card artwork: a hue-washed scene with one bold emblem per card family.
const EMBLEMS = {
  slash: `<path d="M28 74 L118 12 L128 20 L46 82Z" fill="#e8f0fa"/><path d="M118 12 L140 2 L130 28Z" fill="#ffb347"/><path d="M20 84 Q80 60 142 78" stroke="#ff7a2f" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  shield: `<path d="M80 8 L124 22 V52 Q124 82 80 94 Q36 82 36 52 V22Z" fill="#7cc4ff"/><path d="M80 18 L114 29 V52 Q114 74 80 84 Q46 74 46 52 V29Z" fill="#2f6fb8"/><path d="M80 34 l10 14 l-10 14 l-10 -14Z" fill="#eaf6ff"/>`,
  flame: `<path d="M80 4 Q104 34 96 58 Q116 48 112 76 Q106 96 80 96 Q54 96 48 76 Q44 50 64 40 Q58 20 80 4Z" fill="#ff7a2f"/><path d="M80 40 Q94 58 88 74 Q84 86 80 86 Q68 84 68 70 Q68 54 80 40Z" fill="#ffd23c"/>`,
  fangs: `<path d="M44 10 Q40 52 58 84 Q66 48 66 14Z" fill="#f3e2c7"/><path d="M116 10 Q120 52 102 84 Q94 48 94 14Z" fill="#f3e2c7"/><path d="M30 14 Q80 -4 130 14 L124 30 Q80 16 36 30Z" fill="#c792ff"/>`,
  arc: `<path d="M14 78 Q80 -16 146 78" stroke="#ffb347" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M30 86 Q80 14 130 86" stroke="#ff5a1f" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  bellows: `<path d="M30 70 L96 26 L116 44 L58 88Z" fill="#a8743c"/><path d="M96 26 L138 10 L142 22 L116 44Z" fill="#6e4a24"/><path d="M116 58 q22 4 30 -8 M112 72 q24 6 34 -4" stroke="#ffd23c" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  wall: `<rect x="26" y="24" width="108" height="58" rx="6" fill="#8fa4ba"/><path d="M26 44 h108 M26 63 h108 M62 24 v20 M98 24 v20 M80 44 v19 M50 63 v19 M110 63 v19" stroke="#3d4c5e" stroke-width="5"/>`,
  cards: `<rect x="34" y="18" width="52" height="74" rx="7" transform="rotate(-13 60 55)" fill="#5d3a1c" stroke="#ffc95e" stroke-width="3"/><rect x="76" y="14" width="52" height="74" rx="7" transform="rotate(11 102 51)" fill="#7a4a22" stroke="#ffd98a" stroke-width="3"/><path d="M102 34 q9 12 0 24 q-9 -12 0 -24Z" fill="#ffb347"/>`,
  hammer: `<rect x="72" y="38" width="13" height="56" rx="5" transform="rotate(24 78 66)" fill="#8a5a2a"/><path d="M38 12 h66 l8 30 h-82Z" fill="#b8c6d6"/><path d="M38 12 h66 l3 12 h-72Z" fill="#e8f0fa"/><circle cx="128" cy="72" r="5" fill="#ffd23c"/><circle cx="140" cy="56" r="4" fill="#ff7a2f"/>`,
  wind: `<path d="M16 34 Q74 10 116 32 Q138 44 124 60 Q112 72 98 60 M10 62 Q64 44 108 60" stroke="#a8e8d8" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M120 76 l22 -6 l-12 16Z" fill="#ffb347"/>`,
  smoke: `<circle cx="56" cy="62" r="26" fill="#9a8fb8" opacity=".8"/><circle cx="92" cy="48" r="30" fill="#b8aed4" opacity=".75"/><circle cx="118" cy="68" r="20" fill="#7a6f99" opacity=".8"/><path d="M40 86 Q80 72 124 86" stroke="#e8e2fa" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  embershield: `<path d="M80 6 L126 20 V52 Q126 84 80 96 Q34 84 34 52 V20Z" fill="#8a3a1c"/><path d="M80 16 L116 27 V52 Q116 76 80 86 Q44 76 44 52 V27Z" fill="#c2540e"/><path d="M80 30 Q94 48 88 64 Q84 74 80 74 Q68 72 68 58 Q68 44 80 30Z" fill="#ffd23c"/>`,
  meteor: `<circle cx="98" cy="58" r="30" fill="#8a5a3a"/><circle cx="88" cy="48" r="8" fill="#5d3a22"/><circle cx="110" cy="66" r="6" fill="#5d3a22"/><path d="M76 38 L16 6 L34 44 L8 34 L52 66Z" fill="#ff7a2f" opacity=".9"/><path d="M84 30 L40 8" stroke="#ffd23c" stroke-width="7" stroke-linecap="round"/>`,
  target: `<circle cx="80" cy="50" r="38" fill="#e5484d"/><circle cx="80" cy="50" r="26" fill="#f3e2c7"/><circle cx="80" cy="50" r="14" fill="#e5484d"/><path d="M80 50 L132 8" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/><path d="M132 8 l-20 2 l12 14Z" fill="#cfd9e6"/>`,
  banner: `<rect x="44" y="6" width="8" height="88" fill="#8a5a2a"/><path d="M52 10 h72 l-16 22 l16 22 h-72Z" fill="#c22e3e"/><path d="M84 22 q10 12 0 24 q-10 -12 0 -24Z" fill="#ffd23c"/>`,
  heart: `<path d="M80 88 Q26 54 34 28 Q42 8 64 14 Q76 18 80 30 Q84 18 96 14 Q118 8 126 28 Q134 54 80 88Z" fill="#e5484d"/><path d="M52 30 Q58 20 70 22" stroke="#ffb0b8" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  flurry: `<path d="M18 22 L96 66 M40 8 L122 56 M12 48 L84 88" stroke="#e8d8ff" stroke-width="10" stroke-linecap="round"/><path d="M96 66 l18 8 l-20 6 M122 56 l18 6 l-18 8" fill="#c792ff"/>`,
  armor: `<path d="M52 14 L80 6 L108 14 L118 44 L104 92 L56 92 L42 44Z" fill="#6e7f94"/><path d="M52 14 L80 6 L108 14 L112 36 L48 36Z" fill="#a8bccd"/><path d="M80 44 q12 16 0 32 q-12 -16 0 -32Z" fill="#ff8a2a"/>`,
  inferno: `<path d="M80 92 Q30 70 40 36 Q48 62 60 52 Q54 22 80 4 Q106 22 100 52 Q112 62 120 36 Q130 70 80 92Z" fill="#ff5a1f"/><path d="M80 84 Q56 68 64 44 Q72 58 80 38 Q88 58 96 44 Q104 68 80 84Z" fill="#ffb347"/><circle cx="80" cy="66" r="9" fill="#fff0c8"/>`,
  feather: `<path d="M118 6 Q58 16 40 78 Q36 92 30 96 Q52 92 78 70 Q116 38 118 6Z" fill="#ffb347"/><path d="M112 14 Q72 52 36 92" stroke="#c2540e" stroke-width="5" fill="none"/><path d="M92 30 l-24 2 M80 46 l-24 2 M66 62 l-22 2" stroke="#ff8a2a" stroke-width="5" stroke-linecap="round"/>`,
  cataclysm: `<path d="M80 96 L34 40 Q80 18 126 40Z" fill="#5d3a2a"/><path d="M52 44 Q80 30 108 44 L96 58 Q80 50 64 58Z" fill="#ff5a1f"/><path d="M80 34 Q66 12 44 8 M80 30 Q84 6 104 0 M72 36 Q56 20 34 22" stroke="#ffb347" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="40" cy="6" r="6" fill="#ffd23c"/><circle cx="110" cy="4" r="5" fill="#ff7a2f"/>`,
  axe: `<rect x="72" y="34" width="12" height="62" rx="5" transform="rotate(16 78 65)" fill="#8a5a2a"/><path d="M82 6 Q136 10 134 54 Q118 34 96 36 Q84 38 80 30Z" fill="#cfd9e6"/><path d="M82 6 Q116 8 130 34 Q108 22 88 26Z" fill="#fff"/><path d="M80 30 Q74 44 84 52 L94 40Z" fill="#8fa4ba"/>`,
  dance: `<path d="M26 86 Q52 34 92 42 Q128 50 120 18" stroke="#ffd23c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M34 92 Q66 58 104 66" stroke="#ff8a2a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M120 18 q14 -14 6 -24 q16 8 10 26 q-4 12 -16 -2Z" fill="#ff7a2f"/><circle cx="44" cy="62" r="6" fill="#ffb347"/><circle cx="76" cy="84" r="5" fill="#ff8a2a"/><circle cx="104" cy="30" r="4" fill="#ffd23c"/>`,
  storm: `<path d="M44 30 a24 24 0 1 1 30 -22 a28 28 0 1 1 34 26 q14 18 -8 26 h-52 q-20 -8 -4 -30Z" fill="#6e6f99"/><path d="M84 52 L62 88 h16 L66 104 L102 66 H84Z" fill="#ffd23c"/>`,
};

export function cardArt(card) {
  const bg = grad([[0, `hsl(${card.hue} 62% 34%)`], [0.6, `hsl(${card.hue} 58% 20%)`], [1, `hsl(${card.hue} 55% 11%)`]]);
  const emblem = EMBLEMS[card.art] || EMBLEMS.flame;
  return `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
    <defs>${bg.def}</defs>
    <rect width="160" height="100" fill="url(#${bg.id})"/>
    <circle cx="80" cy="52" r="46" fill="#fff" opacity="0.10"/>
    ${sparks(12, 160, 100, card.hue + 3)}
    <g transform="translate(0 0)">${emblem}</g>
  </svg>`;
}
