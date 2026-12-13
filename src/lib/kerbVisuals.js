// Studio 4:5 Front & Back Cutout Visual Generator + 3:2 Macro Blueprint Generator
// Strictly uses Day-20 Kerbcode palette & typography (Krona One + Inter Tight).

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const wrapLines = (text = '', max = 18, maxLines = 3) => {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  words.forEach((w) => {
    if ((cur + ' ' + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  });
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
};

const PALETTES = {
  ink: { bg: '#0E0F11', panel: '#16181D', accent: '#EC6A2C', text: '#F6F6F4', sub: '#A49A74', ring: '#EC6A2C' },
  ember: { bg: '#EC6A2C', panel: '#C95119', accent: '#0E0F11', text: '#0E0F11', sub: '#FBF9F2', ring: '#0E0F11' },
  chalk: { bg: '#F6F6F4', panel: '#E1E5EA', accent: '#EC6A2C', text: '#0E0F11', sub: '#4B5058', ring: '#0E0F11' },
  navy: { bg: '#1B2537', panel: '#111826', accent: '#EC6A2C', text: '#F6F6F4', sub: '#A49A74', ring: '#E3EDF9' },
  teal: { bg: '#0E3A4C', panel: '#07161D', accent: '#EC6A2C', text: '#F6F6F4', sub: '#A49A74', ring: '#EC6A2C' },
  khaki: { bg: '#A49A74', panel: '#8C8260', accent: '#0E0F11', text: '#0E0F11', sub: '#FBF9F2', ring: '#EC6A2C' },
  red: { bg: '#E3262D', panel: '#A8171C', accent: '#F6F6F4', text: '#F6F6F4', sub: '#0E0F11', ring: '#0E0F11' },
};

const TONE_KEYS = ['ink', 'ember', 'navy', 'teal', 'khaki', 'chalk', 'red'];

/**
 * Generates a 4:5 studio monolith card (transparent outer canvas so Kerbcode's floor contact shadow works!).
 * @param {object} opts
 * @param {'front'|'back'} side
 */
export function makeCutoutSvg(opts = {}, side = 'front') {
  const {
    index = '01',
    title = 'PROJECT',
    subtitle = 'SYSTEM ARCHITECTURE',
    badge = 'SPRING BOOT · REACT',
    tags = ['JAVA 21', 'SPRING BOOT 3', 'POSTGRESQL', 'GSAP'],
    detail = 'Layered architecture with secure JWT authentication and 60fps UI motion.',
    tone = 'ink',
    stamp = 'VERIFIED',
  } = opts;

  const p = PALETTES[tone] || PALETTES[TONE_KEYS[Math.abs(String(title).length) % TONE_KEYS.length]];
  const titleLines = wrapLines(title.toUpperCase(), 13, 2);
  const detailLines = wrapLines(detail, 34, 4);
  const pillTags = (tags && tags.length ? tags : ['JAVA', 'REACT', 'SQL']).slice(0, 4);

  if (side === 'back') {
    const svgBack = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800" width="640" height="800">
      <defs>
        <pattern id="gridB" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${p.text}" stroke-opacity="0.08" stroke-width="1"/>
        </pattern>
      </defs>
      <!-- Outer studio silhouette with chamfered architectural corners -->
      <path d="M68 48 H532 L572 88 V732 L532 752 H68 L48 732 V68 Z" fill="${p.panel}" stroke="${p.accent}" stroke-width="3"/>
      <path d="M68 48 H532 L572 88 V732 L532 752 H68 L48 732 V68 Z" fill="url(#gridB)"/>
      <!-- Top tape bar -->
      <rect x="230" y="36" width="180" height="18" fill="${p.accent}"/>
      <!-- Header -->
      <text x="92" y="118" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="14" letter-spacing="4" fill="${p.sub}">SPEC SHEET // BACK VIEW</text>
      <text x="530" y="122" text-anchor="end" font-family="'Krona One', sans-serif" font-size="24" fill="${p.accent}">${esc(index)}</text>
      <line x1="92" y1="144" x2="532" y2="144" stroke="${p.text}" stroke-opacity="0.22" stroke-width="1.5"/>

      <!-- Title -->
      <text x="92" y="196" font-family="'Krona One', sans-serif" font-size="26" fill="${p.text}">${esc(titleLines[0] || '')}</text>
      ${titleLines[1] ? `<text x="92" y="232" font-family="'Krona One', sans-serif" font-size="26" fill="${p.text}">${esc(titleLines[1])}</text>` : ''}

      <!-- Architecture / Detail breakdown -->
      <rect x="92" y="264" width="440" height="176" fill="${p.bg}" stroke="${p.text}" stroke-opacity="0.18" stroke-width="1.5"/>
      <text x="114" y="298" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="12" letter-spacing="3" fill="${p.accent}">ARCHITECTURE &amp; PROOF</text>
      ${detailLines
        .map(
          (l, idx) =>
            `<text x="114" y="${332 + idx * 26}" font-family="'Inter Tight', sans-serif" font-weight="500" font-size="16" fill="${p.text}" fill-opacity="0.9">${esc(l)}</text>`
        )
        .join('')}

      <!-- Tech stack chips -->
      <text x="92" y="486" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="13" letter-spacing="3" fill="${p.sub}">STACK &amp; MODULES</text>
      ${pillTags
        .map((t, i) => {
          const row = Math.floor(i / 2);
          const col = i % 2;
          const x = 92 + col * 226;
          const y = 506 + row * 56;
          return `<g transform="translate(${x}, ${y})">
            <rect width="212" height="42" fill="${p.bg}" stroke="${p.accent}" stroke-width="1.5"/>
            <circle cx="20" cy="21" r="5" fill="${p.accent}"/>
            <text x="36" y="26" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="13" letter-spacing="1.5" fill="${p.text}">${esc(String(t).toUpperCase().slice(0, 18))}</text>
          </g>`;
        })
        .join('')}

      <!-- Bottom barcode & stamp -->
      <line x1="92" y1="646" x2="532" y2="646" stroke="${p.text}" stroke-opacity="0.22" stroke-width="1.5"/>
      <text x="92" y="684" font-family="monospace" font-weight="700" font-size="14" letter-spacing="2" fill="${p.sub}">${esc(badge.toUpperCase().slice(0, 32))}</text>
      <rect x="92" y="700" width="210" height="24" fill="${p.accent}" fill-opacity="0.85"/>
      <text x="197" y="717" text-anchor="middle" font-family="'Krona One', sans-serif" font-size="11" fill="${p.bg}">${esc(stamp)}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgBack)}`;
  }

  // Front view: bold geometric monument card with quarter-cut dial & typographic hierarchy
  const svgFront = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 800" width="640" height="800">
    <defs>
      <pattern id="gridF" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="${p.text}" stroke-opacity="0.07" stroke-width="1"/>
      </pattern>
    </defs>
    <!-- Main architectural monolith body (transparent margins for cutout contact shadow) -->
    <path d="M64 44 H540 L580 84 V728 L540 756 H64 L44 728 V72 Z" fill="${p.bg}" stroke="${p.text}" stroke-opacity="0.22" stroke-width="2.5"/>
    <path d="M64 44 H540 L580 84 V728 L540 756 H64 L44 728 V72 Z" fill="url(#gridF)"/>

    <!-- Accent top corner notch -->
    <path d="M540 44 L580 84 H540 Z" fill="${p.accent}"/>
    <rect x="88" y="44" width="110" height="10" fill="${p.accent}"/>

    <!-- Top index & eyebrow -->
    <text x="92" y="122" font-family="'Krona One', sans-serif" font-size="42" fill="${p.accent}">${esc(index)}</text>
    <text x="536" y="110" text-anchor="end" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="13" letter-spacing="3" fill="${p.sub}">${esc(subtitle.toUpperCase().slice(0, 24))}</text>

    <!-- Geometric quarter-cut emblem in centre -->
    <g transform="translate(316, 330)">
      <circle r="136" fill="${p.panel}" stroke="${p.text}" stroke-opacity="0.16" stroke-width="2"/>
      <path d="M0 0 L0 -126 A126 126 0 1 1 -126 0 Z" fill="${p.accent}" fill-opacity="0.9"/>
      <path d="M0 0 L-126 0 A126 126 0 0 1 0 -126 Z" fill="none" stroke="${p.text}" stroke-width="2" stroke-dasharray="6 8" transform="translate(-8 -8)"/>
      <circle r="54" fill="${p.bg}" stroke="${p.text}" stroke-width="2"/>
      <text x="0" y="10" text-anchor="middle" font-family="'Krona One', sans-serif" font-size="24" fill="${p.text}">${esc(index)}</text>
    </g>

    <!-- Title block -->
    <rect x="88" y="512" width="456" height="2" fill="${p.text}" fill-opacity="0.18"/>
    <text x="92" y="572" font-family="'Krona One', sans-serif" font-size="34" fill="${p.text}">${esc(titleLines[0] || '')}</text>
    ${titleLines[1] ? `<text x="92" y="616" font-family="'Krona One', sans-serif" font-size="34" fill="${p.text}">${esc(titleLines[1])}</text>` : ''}

    <!-- Bottom badge pill -->
    <rect x="92" y="652" width="444" height="54" rx="27" fill="${p.panel}" stroke="${p.accent}" stroke-width="2"/>
    <circle cx="124" cy="679" r="8" fill="${p.accent}"/>
    <text x="148" y="685" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="15" letter-spacing="2" fill="${p.text}">${esc(badge.toUpperCase().slice(0, 30))}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgFront)}`;
}

/**
 * Generates the 3:2 macro architecture blueprint image for the Fabric (Callout Lines) section.
 */
export function makeMacroBlueprintSvg(title = 'SYSTEM ARCHITECTURE', subtitle = 'JAVA 21 · SPRING BOOT 3 · POSTGRESQL · REACT') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
    <defs>
      <pattern id="bpGrid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#A49A74" stroke-opacity="0.18" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="1200" height="800" fill="#0E0F11"/>
    <rect width="1200" height="800" fill="url(#bpGrid)"/>

    <!-- Architectural Layer Nodes matching callout coordinates:
         (0.36, 0.34), (0.78, 0.28), (0.52, 0.66), (0.20, 0.74) -->
    <g stroke="#A49A74" stroke-opacity="0.45" stroke-width="2" fill="none">
      <line x1="432" y1="272" x2="936" y2="224"/>
      <line x1="432" y1="272" x2="624" y2="528"/>
      <line x1="936" y1="224" x2="624" y2="528"/>
      <line x1="240" y1="592" x2="432" y2="272"/>
      <line x1="240" y1="592" x2="624" y2="528"/>
    </g>

    <!-- Node 1: (0.36, 0.34) -> (432, 272) -->
    <g transform="translate(272, 192)">
      <rect width="320" height="160" fill="#16181D" stroke="#EC6A2C" stroke-width="2.5"/>
      <rect width="320" height="28" fill="#EC6A2C"/>
      <text x="16" y="19" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="12" letter-spacing="2" fill="#0E0F11">LAYER 01 // CORE SERVICE</text>
      <text x="24" y="78" font-family="'Krona One', sans-serif" font-size="22" fill="#F6F6F4">SPRING BOOT 3</text>
      <text x="24" y="112" font-family="monospace" font-size="14" fill="#A49A74">Controller → Service → JPA</text>
      <text x="24" y="136" font-family="monospace" font-size="13" fill="#E1E5EA">Java 21 · REST APIs · Maven</text>
    </g>

    <!-- Node 2: (0.78, 0.28) -> (936, 224) -->
    <g transform="translate(760, 144)">
      <rect width="340" height="160" fill="#16181D" stroke="#A49A74" stroke-width="2"/>
      <rect width="340" height="28" fill="#A49A74"/>
      <text x="16" y="19" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="12" letter-spacing="2" fill="#0E0F11">LAYER 02 // AUTH &amp; SECURITY</text>
      <text x="24" y="78" font-family="'Krona One', sans-serif" font-size="22" fill="#F6F6F4">JWT + RBAC</text>
      <text x="24" y="112" font-family="monospace" font-size="14" fill="#EC6A2C">Stateless Token Guard</text>
      <text x="24" y="136" font-family="monospace" font-size="13" fill="#E1E5EA">Role-Based Access Control</text>
    </g>

    <!-- Node 3: (0.52, 0.66) -> (624, 528) -->
    <g transform="translate(464, 448)">
      <rect width="340" height="160" fill="#16181D" stroke="#E3EDF9" stroke-width="2"/>
      <rect width="340" height="28" fill="#0E3A4C"/>
      <text x="16" y="19" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="12" letter-spacing="2" fill="#F6F6F4">LAYER 03 // DATA ENGINE</text>
      <text x="24" y="78" font-family="'Krona One', sans-serif" font-size="22" fill="#F6F6F4">POSTGRESQL</text>
      <text x="24" y="112" font-family="monospace" font-size="14" fill="#A49A74">Indexed Relational Schema</text>
      <text x="24" y="136" font-family="monospace" font-size="13" fill="#E1E5EA">Hibernate ORM · Oracle SQL</text>
    </g>

    <!-- Node 4: (0.20, 0.74) -> (240, 592) -->
    <g transform="translate(80, 512)">
      <rect width="320" height="160" fill="#16181D" stroke="#EC6A2C" stroke-width="2"/>
      <rect width="320" height="28" fill="#E3262D"/>
      <text x="16" y="19" font-family="'Inter Tight', sans-serif" font-weight="700" font-size="12" letter-spacing="2" fill="#F6F6F4">LAYER 04 // CLIENT ENGINE</text>
      <text x="24" y="78" font-family="'Krona One', sans-serif" font-size="22" fill="#F6F6F4">REACT + GSAP</text>
      <text x="24" y="112" font-family="monospace" font-size="14" fill="#EC6A2C">60fps ScrollTrigger + Lenis</text>
      <text x="24" y="136" font-family="monospace" font-size="13" fill="#E1E5EA">TypeScript · Tailwind CSS</text>
    </g>

    <!-- Top & bottom technical frame -->
    <text x="64" y="64" font-family="'Krona One', sans-serif" font-size="20" fill="#EC6A2C">${esc(title)}</text>
    <text x="1136" y="64" text-anchor="end" font-family="monospace" font-size="14" fill="#A49A74">${esc(subtitle)}</text>
    <rect x="48" y="36" width="1104" height="728" fill="none" stroke="#E1E5EA" stroke-opacity="0.18" stroke-width="1.5"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Alias helper used by cross-reference modules (VoltTechStack, NovaPadLoupe, EmberRoastDial, IronProgrammePile, WatchBento, CircuitDirectory, CairnTrekArc)
 */
export function makeArchitectureSvg(opts = {}) {
  const {
    code = 'SYS-01',
    title = 'SYSTEM ARCHITECTURE',
    subtitle = 'PRODUCTION STACK',
    nodes = ['JAVA 21', 'SPRING BOOT 3', 'POSTGRESQL', 'REACT'],
    metrics = [],
    variant = 0,
  } = opts;
  const tones = ['ink', 'ember', 'navy', 'teal', 'khaki', 'chalk', 'red'];
  const tone = tones[Math.abs(variant) % tones.length];
  const metricText = metrics.map((m) => `${m.k}: ${m.v}`).join(' · ');
  return makeCutoutSvg(
    {
      index: String(code).slice(0, 6),
      title,
      subtitle,
      badge: (nodes || []).slice(0, 3).join(' · '),
      tags: nodes,
      detail: metricText || subtitle,
      tone,
      stamp: 'VERIFIED',
    },
    'back'
  );
}

export function makeGarmentCutout(opts = {}) {
  const {
    code = '01',
    title = 'PROJECT',
    subtitle = 'VERIFIED',
    tags = ['JAVA', 'REACT'],
    stat = 'CERTIFIED',
    side = 'front',
  } = opts;
  return makeCutoutSvg(
    {
      index: code,
      title,
      subtitle,
      badge: stat,
      tags,
      detail: `${title} — ${subtitle}`,
      tone: 'ink',
      stamp: stat,
    },
    side
  );
}
