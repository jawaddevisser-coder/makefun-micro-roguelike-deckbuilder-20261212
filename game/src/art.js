// art.js — all of SALTBOUND's pictures, drawn as inline SVG.
// One palette everywhere: ink-teal depths, salt cream, ember orange,
// brass. No image files, no emoji icons — figures, card glyphs, node
// markers and the cavern backdrop are all vector shapes from this file.

export const PALETTE = {
  ink: '#0a2027',
  deep: '#0e2e36',
  teal: '#2e7f7a',
  tealBright: '#46b8ac',
  salt: '#eef3e6',
  parchment: '#f3e5c3',
  ember: '#ff9a3c',
  emberDeep: '#e86a17',
  brass: '#c9a24b',
  poison: '#8fce4e',
  blood: '#d94f3d',
};

// Small glyphs for card art windows, relics, intents and map nodes.
// Drawn in a 48x48 box, filled with the caller's colour.
const GLYPHS = {
  flame: '<path d="M24 4c3 8 12 12 12 23a12 12 0 1 1-24 0c0-6 3-9 6-13 1 4 3 6 5 7-1-6 0-12 1-17z"/>',
  ember: '<circle cx="24" cy="26" r="10"/><path d="M24 4l3 9h-6zM10 12l7 6-5 3zM38 12l-7 6 5 3z"/>',
  drop: '<path d="M24 4c6 10 13 17 13 26a13 13 0 1 1-26 0c0-9 7-16 13-26z"/>',
  shield: '<path d="M24 4l16 5v13c0 11-7 18-16 22C15 40 8 33 8 22V9z"/>',
  pick: '<path d="M8 14c10-7 22-7 32 0l-3 6C29 15 19 15 11 20z"/><rect x="21" y="14" width="6" height="30" rx="3" transform="rotate(18 24 24)"/>',
  hand: '<path d="M14 44V22a4 4 0 0 1 8 0V12a4 4 0 0 1 8 0v8a4 4 0 0 1 8 0v10c0 9-6 14-13 14z"/>',
  crystal: '<path d="M24 3l9 12-9 30L15 15z"/><path d="M15 15h18" stroke="rgba(0,0,0,.35)" stroke-width="3" fill="none"/>',
  wall: '<path d="M6 12h36v10H6zM6 26h36v10H6zM18 12v10M32 26v10M14 26v10" stroke-width="0"/><rect x="6" y="10" width="36" height="28" rx="2" fill="none" stroke="currentColor" stroke-width="4"/><path d="M6 24h36M18 10v14M30 24v14" stroke="currentColor" stroke-width="4" fill="none"/>',
  boot: '<path d="M14 4h13v22l13 8v8H14z"/>',
  lamp: '<rect x="17" y="12" width="14" height="24" rx="3"/><path d="M24 4v8M14 40h20" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="24" cy="24" r="5" fill="#fff3d6"/>',
  eye: '<path d="M3 24c6-10 13-15 21-15s15 5 21 15c-6 10-13 15-21 15S9 34 3 24z"/><circle cx="24" cy="24" r="7" fill="#0a2027"/>',
  crack: '<path d="M26 3L16 20h9L14 45l20-24h-10z"/>',
  maul: '<rect x="8" y="6" width="26" height="16" rx="3"/><rect x="19" y="20" width="7" height="24" rx="3" transform="rotate(14 22 32)"/>',
  veil: '<path d="M8 6c8 6 24 6 32 0v26c-8 6-24 6-32 0z" opacity=".85"/><path d="M14 12v22M24 14v22M34 12v22" stroke="rgba(0,0,0,.3)" stroke-width="3"/>',
  heart: '<path d="M24 42S6 30 6 17a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 13-18 25-18 25z"/>',
  storm: '<path d="M10 34a10 10 0 1 1 4-19 13 13 0 0 1 24 3 9 9 0 0 1-2 16z"/><path d="M24 34l-5 11h7l-4 8 12-13h-8l4-6z"/>',
  grave: '<path d="M12 44V18a12 12 0 0 1 24 0v26z"/><path d="M24 16v14M17 22h14" stroke="rgba(0,0,0,.4)" stroke-width="4"/>',
  sun: '<circle cx="24" cy="24" r="10"/><path d="M24 3v8M24 37v8M3 24h8M37 24h8M9 9l6 6M33 33l6 6M39 9l-6 6M15 33l-6 6" stroke="currentColor" stroke-width="4"/>',
  bell: '<path d="M24 6a14 14 0 0 1 14 14c0 9 3 12 5 14H5c2-2 5-5 5-14A14 14 0 0 1 24 6z"/><circle cx="24" cy="40" r="4"/>',
  crown: '<path d="M5 36L3 14l13 9L24 8l8 15 13-9-2 22z"/><rect x="5" y="38" width="38" height="5" rx="2"/>',
  wing: '<path d="M42 6C26 8 12 20 7 42c14-2 26-12 33-26z"/><path d="M12 36C20 26 30 16 40 10" stroke="rgba(0,0,0,.3)" stroke-width="3" fill="none"/>',
  compass: '<circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="4"/><path d="M31 15l-4 12-12 4 4-12z"/>',
  sword: '<path d="M36 4l8 8-22 22-8-8z"/><path d="M14 28l6 6M10 34l4 4-6 6-4-4z"/>',
  up: '<path d="M24 5l13 15h-8v23h-10V20h-8z"/>',
  hex: '<path d="M24 4l17 10v20L24 44 7 34V14z"/><circle cx="24" cy="24" r="6" fill="#0a2027"/>',
  skull: '<path d="M24 5a16 15 0 0 1 16 15c0 7-3 10-7 12v8H15v-8c-4-2-7-5-7-12A16 15 0 0 1 24 5z"/><circle cx="17" cy="22" r="4" fill="#0a2027"/><circle cx="31" cy="22" r="4" fill="#0a2027"/>',
  coin: '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="11" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="3"/>',
  campfire: '<path d="M24 4c3 7 10 10 10 19a10 10 0 1 1-20 0c0-5 2-8 5-11 1 3 2 5 4 6-1-5 0-10 1-14z"/><path d="M8 42l32-6M8 36l32 6" stroke="currentColor" stroke-width="5"/>',
  question: '<path d="M17 15a8 8 0 1 1 11 7c-3 2-4 3-4 7h-5c0-6 2-8 5-10a4 4 0 1 0-6-3z"/><circle cx="22" cy="39" r="3.5"/>',
  deck: '<rect x="10" y="6" width="24" height="36" rx="3" transform="rotate(-8 22 24)"/><rect x="16" y="6" width="24" height="36" rx="3" fill="rgba(0,0,0,.25)"/>',
  map: '<path d="M6 10l12-4 12 4 12-4v32l-12 4-12-4-12 4z"/><path d="M18 6v32M30 10v32" stroke="rgba(0,0,0,.35)" stroke-width="3"/>',
};

export function glyph(name, size = 24, color = 'currentColor') {
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 48 48" fill="${color}" aria-hidden="true">${GLYPHS[name] || GLYPHS.crystal}</svg>`;
}

// ---- figures --------------------------------------------------------------
// Each enemy is one silhouette with a single glowing accent, readable at
// contact-sheet size. viewBox 0 0 200 200, feet near y=188.

const FIGURES = {
  'salt-mite': `
    <ellipse cx="100" cy="150" rx="72" ry="40" fill="#d8dfc9"/>
    <path d="M40 128l14-34 12 30zM74 116l12-40 14 36zM112 114l14-34 10 34zM142 124l16-24 6 30z" fill="#46b8ac"/>
    <ellipse cx="100" cy="152" rx="72" ry="40" fill="none" stroke="#0a2027" stroke-width="5"/>
    <path d="M52 138q48 18 96 0M58 160q42 14 84 0" stroke="#9db08e" stroke-width="5" fill="none"/>
    <circle cx="72" cy="146" r="8" fill="#0a2027"/><circle cx="128" cy="146" r="8" fill="#0a2027"/>
    <circle cx="75" cy="143" r="2.6" fill="#fff"/><circle cx="131" cy="143" r="2.6" fill="#fff"/>
    <path d="M84 168q16 10 32 0l-6 10h-20z" fill="#0a2027"/>
    <path d="M44 184l-10 8M76 188l-4 8M124 188l4 8M156 184l10 8" stroke="#0a2027" stroke-width="7" stroke-linecap="round"/>`,
  'brine-bat': `
    <path d="M96 92C60 50 26 44 6 58c14 6 18 16 16 30 12-6 22-4 30 4 4-12 16-16 30-12z" fill="#1d4a4a"/>
    <path d="M104 92c36-42 70-48 90-34-14 6-18 16-16 30-12-6-22-4-30 4-4-12-16-16-30-12z" fill="#1d4a4a"/>
    <ellipse cx="100" cy="122" rx="34" ry="46" fill="#2e7f7a"/>
    <path d="M78 84l-8-30 26 16zM122 84l8-30-26 16z" fill="#2e7f7a"/>
    <circle cx="86" cy="112" r="7" fill="#ff9a3c"/><circle cx="114" cy="112" r="7" fill="#ff9a3c"/>
    <path d="M84 134q16 10 32 0l-5 14-6-9-5 9-6-9-5 9z" fill="#eef3e6"/>
    <path d="M100 168q-4 14 0 22 4-8 0-22" fill="#8fce4e"/>
    <path d="M84 172l-6 14M116 172l6 14" stroke="#0a2027" stroke-width="6" stroke-linecap="round"/>`,
  'lamp-eater': `
    <path d="M92 96C50 60 18 66 10 96c-6 24 18 44 46 40 22-3 36-20 36-40z" fill="#c9a24b"/>
    <path d="M108 96c42-36 74-30 82 0 6 24-18 44-46 40-22-3-36-20-36-40z" fill="#c9a24b"/>
    <circle cx="52" cy="98" r="17" fill="#0a2027"/><circle cx="148" cy="98" r="17" fill="#0a2027"/>
    <circle cx="52" cy="98" r="8" fill="#ff9a3c"/><circle cx="148" cy="98" r="8" fill="#ff9a3c"/>
    <ellipse cx="100" cy="118" rx="27" ry="56" fill="#5a4632"/>
    <path d="M78 96q22 12 44 0M76 122q24 12 48 0M80 148q20 10 40 0" stroke="#3d2f21" stroke-width="6" fill="none"/>
    <circle cx="100" cy="128" r="13" fill="#ffd98a"/>
    <path d="M88 66C76 44 60 36 44 38M112 66c12-22 28-30 44-28" stroke="#5a4632" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="82" r="6" fill="#0a2027"/><circle cx="112" cy="82" r="6" fill="#0a2027"/>`,
  'crystal-golem': `
    <path d="M58 70l-30 66 26 12 22-52zM142 70l30 66-26 12-22-52z" fill="#2e7f7a"/>
    <path d="M62 58h76l14 92H48z" fill="#46b8ac"/>
    <path d="M62 58l38 44 38-44M48 150l52-48 52 48" stroke="#1d5a56" stroke-width="5" fill="none"/>
    <path d="M84 44l16-34 16 34-16 14z" fill="#a8e6dd"/>
    <circle cx="100" cy="112" r="17" fill="#ff9a3c"/>
    <circle cx="100" cy="112" r="8" fill="#fff3d6"/>
    <path d="M66 150l-6 38h30l4-38zM134 150l6 38h-30l-4-38z" fill="#2e7f7a"/>
    <path d="M34 128l-14 30 30 8 8-26zM166 128l14 30-30 8-8-26z" fill="#46b8ac"/>
    <circle cx="90" cy="66" r="4.5" fill="#0a2027"/><circle cx="110" cy="66" r="4.5" fill="#0a2027"/>`,
  'shaft-wraith': `
    <path d="M100 14c34 0 52 30 52 66l8 108-24-18-16 20-20-22-20 22-16-20-24 18 8-108c0-36 18-66 52-66z" fill="#173f47"/>
    <path d="M100 14c34 0 52 30 52 66l3 40c-16-10-34-14-55-14s-39 4-55 14l3-40c0-36 18-66 52-66z" fill="#1f5560"/>
    <ellipse cx="100" cy="74" rx="30" ry="36" fill="#07161b"/>
    <circle cx="87" cy="72" r="6" fill="#a8e6dd"/><circle cx="113" cy="72" r="6" fill="#a8e6dd"/>
    <path d="M88 96q12 8 24 0" stroke="#46b8ac" stroke-width="4" fill="none"/>
    <path d="M52 122l-30 34 12 6 8-16 4 18 12-8zM148 122l30 34-12 6-8-16-4 18-12-8z" fill="#173f47"/>
    <circle cx="100" cy="138" r="10" fill="#46b8ac" opacity=".8"/>`,
  'pick-revenant': `
    <path d="M70 196l6-62h16l2 62zM128 196l-6-62h-16l-2 62z" fill="#3d2f21"/>
    <path d="M66 70h68l8 66H58z" fill="#6b5636"/>
    <path d="M72 92h56M70 110h60M70 128h60" stroke="#eef3e6" stroke-width="7"/>
    <circle cx="100" cy="46" r="27" fill="#e8e2cc"/>
    <path d="M70 40a30 26 0 0 1 60 0z" fill="#c9a24b"/>
    <rect x="64" y="38" width="72" height="9" rx="4" fill="#a37f33"/>
    <circle cx="100" cy="26" r="8" fill="#ffd98a"/>
    <circle cx="89" cy="50" r="6" fill="#0a2027"/><circle cx="111" cy="50" r="6" fill="#0a2027"/>
    <path d="M86 66h28M92 66v8M100 66v8M108 66v8" stroke="#0a2027" stroke-width="4"/>
    <path d="M132 78l38-40" stroke="#e8e2cc" stroke-width="11" stroke-linecap="round"/>
    <path d="M138 22c16-10 34-10 48 2l-6 10c-12-8-26-8-38-2z" fill="#9fb4ad"/>
    <rect x="164" y="18" width="8" height="52" rx="4" transform="rotate(24 168 44)" fill="#5a4632"/>
    <path d="M66 80L36 122" stroke="#e8e2cc" stroke-width="11" stroke-linecap="round"/>`,
  'brine-matriarch': `
    <ellipse cx="100" cy="148" rx="80" ry="46" fill="#b9c9a4"/>
    <path d="M34 122l16-40 14 34zM72 108l14-48 16 44zM114 106l16-42 12 42zM148 118l20-30 6 36z" fill="#8fce4e"/>
    <ellipse cx="100" cy="150" rx="80" ry="46" fill="none" stroke="#0a2027" stroke-width="5"/>
    <path d="M46 136q54 20 108 0M54 162q46 16 92 0" stroke="#7d9268" stroke-width="5" fill="none"/>
    <circle cx="58" cy="140" r="7" fill="#0a2027"/><circle cx="84" cy="132" r="8" fill="#0a2027"/>
    <circle cx="116" cy="132" r="8" fill="#0a2027"/><circle cx="142" cy="140" r="7" fill="#0a2027"/>
    <path d="M76 170q24 14 48 0l-8 14H84z" fill="#0a2027"/>
    <circle cx="38" cy="176" r="14" fill="#d8e6b8"/><circle cx="162" cy="176" r="14" fill="#d8e6b8"/>
    <circle cx="38" cy="176" r="6" fill="#8fce4e"/><circle cx="162" cy="176" r="6" fill="#8fce4e"/>
    <path d="M70 66l8-22 12 16 10-26 10 26 12-16 8 22z" fill="#c9a24b"/>`,
  'furnace-knight': `
    <path d="M64 196l4-58h24l2 58zM136 196l-4-58h-24l-2 58z" fill="#2b3438"/>
    <path d="M58 62h84l10 80H48z" fill="#46525a"/>
    <path d="M58 62h84l4 30H54z" fill="#5b6a72"/>
    <rect x="76" y="98" width="48" height="38" rx="6" fill="#1a1210"/>
    <path d="M84 130c2-12 8-16 10-26 4 8 12 10 12 20a11 11 0 1 1-22 6z" fill="#ff9a3c"/>
    <path d="M82 98v38M94 98v38M106 98v38M118 98v38" stroke="#0a2027" stroke-width="4"/>
    <path d="M72 62V34a28 24 0 0 1 56 0v28z" fill="#5b6a72"/>
    <rect x="80" y="46" width="40" height="8" rx="4" fill="#ff9a3c"/>
    <path d="M100 12c14-8 30-6 40 4-12 2-20 8-26 16z" fill="#d94f3d"/>
    <path d="M52 70L18 118l20 14 24-40zM148 70l34 48-20 14-24-40z" fill="#46525a"/>
    <path d="M160 122l26 52" stroke="#c8d4d8" stroke-width="9" stroke-linecap="round"/>
    <path d="M14 104h40v52l-20 16-20-16z" fill="#2e7f7a"/>
    <circle cx="34" cy="128" r="9" fill="#c9a24b"/>`,
  'salt-king': `
    <path d="M100 58l66 138H34z" fill="#1f5560"/>
    <path d="M100 58l66 138h-40L100 96 74 196H34z" fill="#2e7f7a"/>
    <path d="M40 96l-34 66 30 10 26-52zM160 96l34 66-30 10-26-52z" fill="#1f5560"/>
    <path d="M22 70l-16-44 34 22zM178 70l16-44-34 22z" fill="#46b8ac"/>
    <circle cx="100" cy="66" r="34" fill="#e8e2cc"/>
    <path d="M72 84l10 44 10-30 8 40 8-40 10 30 10-44q-28 12-56 0z" fill="#eef3e6"/>
    <circle cx="87" cy="62" r="6" fill="#0a2027"/><circle cx="113" cy="62" r="6" fill="#0a2027"/>
    <path d="M76 48h20M104 48h20" stroke="#0a2027" stroke-width="6" stroke-linecap="round"/>
    <path d="M62 40l6-32 16 20L100 0l16 28 16-20 6 32z" fill="#c9a24b"/>
    <circle cx="100" cy="22" r="7" fill="#d94f3d"/>
    <circle cx="100" cy="128" r="19" fill="#ff9a3c"/>
    <circle cx="100" cy="128" r="9" fill="#fff3d6"/>
    <path d="M168 160l14-96" stroke="#c9a24b" stroke-width="8" stroke-linecap="round"/>
    <path d="M182 30l12 22-12 22-12-22z" fill="#a8e6dd"/>
    <path d="M52 150l14-10 8 16zM148 150l-14-10-8 16z" fill="#a8e6dd"/>`,
};

export function enemyFigure(defId) {
  return `<svg class="figure" viewBox="0 0 200 200" aria-hidden="true">${FIGURES[defId] || FIGURES['salt-mite']}</svg>`;
}

// The keeper: teal cloak, wide hat, and the lantern that is the whole
// point of the descent. viewBox 0 0 200 240.
export function keeperFigure() {
  return `<svg class="figure keeper" viewBox="0 0 200 240" aria-hidden="true">
    <path d="M100 66c30 0 44 26 46 58l10 104H44L54 124c2-32 16-58 46-58z" fill="#14555c"/>
    <path d="M100 66c30 0 44 26 46 58l4 44c-16-10-33-15-50-15s-34 5-50 15l4-44c2-32 16-58 46-58z" fill="#1d6e74"/>
    <path d="M78 228l6-52h14l2 52zM122 228l-6-52h-14l-2 52z" fill="#0d2f38"/>
    <ellipse cx="100" cy="58" rx="27" ry="30" fill="#e8c39a"/>
    <path d="M70 44a32 28 0 0 1 60 0z" fill="#7a4a21"/>
    <ellipse cx="100" cy="46" rx="46" ry="10" fill="#96602c"/>
    <circle cx="90" cy="60" r="4" fill="#0a2027"/><circle cx="110" cy="60" r="4" fill="#0a2027"/>
    <path d="M90 76q10 6 20 0" stroke="#7a4a21" stroke-width="4" fill="none"/>
    <path d="M84 88h32l-4 26H88z" fill="#c9a24b"/>
    <path d="M140 108l34 30" stroke="#14555c" stroke-width="17" stroke-linecap="round"/>
    <circle cx="180" cy="146" r="30" fill="#ff9a3c" opacity=".28"/>
    <rect x="164" y="128" width="32" height="42" rx="6" fill="#2b3438"/>
    <rect x="170" y="136" width="20" height="26" rx="4" fill="#ffd98a"/>
    <path d="M180 142c3 6 7 8 7 13a7 7 0 1 1-14 0c0-5 4-7 7-13z" fill="#e86a17"/>
    <path d="M168 128q12-14 24 0" stroke="#2b3438" stroke-width="5" fill="none"/>
    <path d="M58 110L28 152" stroke="#14555c" stroke-width="17" stroke-linecap="round"/>
    <rect x="16" y="148" width="30" height="36" rx="7" fill="#7a4a21"/>
    <path d="M16 162h30" stroke="#5a3617" stroke-width="5"/>
  </svg>`;
}

// The cavern behind everything: strata, stalactites, crystal clusters,
// hanging lanterns, a pool of light on the salt floor.
export function cavernBackdrop() {
  const sparkles = [];
  let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 90; i++) {
    sparkles.push(`<circle cx="${Math.floor(rnd() * 1280)}" cy="${Math.floor(rnd() * 640)}" r="${(rnd() * 1.8 + 0.6).toFixed(1)}" fill="#eef3e6" opacity="${(rnd() * 0.5 + 0.15).toFixed(2)}"/>`);
  }
  const stalactites = [60, 170, 300, 470, 640, 820, 980, 1120, 1230]
    .map((x, i) => `<path d="M${x} 0h${54 + (i % 3) * 22}l-${27 + (i % 3) * 11} ${86 + (i % 4) * 34}z" fill="#0d2b33"/>`)
    .join('');
  const lantern = (x, len) => `
    <path d="M${x} 0v${len}" stroke="#07161b" stroke-width="4"/>
    <circle cx="${x}" cy="${len + 26}" r="42" fill="#ff9a3c" opacity=".16"/>
    <rect x="${x - 13}" y="${len}" width="26" height="36" rx="5" fill="#1a2e33"/>
    <rect x="${x - 8}" y="${len + 7}" width="16" height="22" rx="3" fill="#ffd98a"/>`;
  const crystals = (x, flip) => `
    <g transform="translate(${x} 720) scale(${flip} 1)">
      <path d="M0 0l26-120 30 120z" fill="#1d5a56"/>
      <path d="M40 0l20-84 24 84z" fill="#2e7f7a"/>
      <path d="M-34 0l16-64 22 64z" fill="#46b8ac" opacity=".8"/>
      <path d="M26-120l8 60" stroke="#a8e6dd" stroke-width="4" opacity=".7"/>
    </g>`;
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="cave" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a2027"/>
        <stop offset=".55" stop-color="#0e323c"/>
        <stop offset="1" stop-color="#123f42"/>
      </linearGradient>
      <radialGradient id="pool" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffca7a" stop-opacity=".34"/>
        <stop offset="1" stop-color="#ffca7a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#cave)"/>
    <path d="M0 150q320-60 640 0t640 0v570H0z" fill="#0d2b33" opacity=".55"/>
    <path d="M0 300q320-70 640 0t640 0v420H0z" fill="#0a242d" opacity=".5"/>
    <path d="M0 470q360-60 720 0t560-10v260H0z" fill="#081c22" opacity=".55"/>
    ${stalactites}
    ${sparkles.join('')}
    ${lantern(210, 120)}${lantern(1060, 96)}${lantern(640, 64)}
    <ellipse cx="640" cy="612" rx="560" ry="104" fill="url(#pool)"/>
    <ellipse cx="640" cy="640" rx="640" ry="86" fill="#0a2027" opacity=".72"/>
    ${crystals(30, 1)}${crystals(1250, -1)}
  </svg>`;
}
