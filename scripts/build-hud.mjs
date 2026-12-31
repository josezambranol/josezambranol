import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT_DIR = path.resolve(process.cwd(), 'assets', 'hud');
fs.mkdirSync(OUT_DIR, { recursive: true });

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ---------------------------------------------------------------------------
// 1. SECTION HEADERS (STARK HUD DIVIDERS)
// ---------------------------------------------------------------------------
function generateSectionHeader({ code, title, subtitle, accent = '#38BDF8', secondary = '#00F0FF' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 68" width="100%" role="img" aria-label="${esc(title)}">
  <defs>
    <linearGradient id="bg-${esc(code)}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0A1222" stop-opacity="0.95"/>
      <stop offset="65%" stop-color="#0D172A" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#0D1117" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="line-${esc(code)}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${secondary}" stop-opacity="0.9"/>
      <stop offset="50%" stop-color="${accent}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <filter id="glow-${esc(code)}" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2.5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <style>
      .spin-cw { transform-origin: 34px 34px; animation: spinCw 10s linear infinite; }
      .spin-ccw { transform-origin: 34px 34px; animation: spinCcw 6s linear infinite; }
      .pulse { animation: pulseCore 2.4s ease-in-out infinite; }
      .scan { animation: scanX 4.5s ease-in-out infinite; }
      @keyframes spinCw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes spinCcw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
      @keyframes pulseCore { 0%, 100% { opacity: 0.65; } 50% { opacity: 1; } }
      @keyframes scanX { 0% { transform: translateX(0px); opacity: 0; } 20% { opacity: 0.9; } 80% { opacity: 0.9; } 100% { transform: translateX(420px); opacity: 0; } }
      .font-mono { font-family: 'Segoe UI', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .font-sans { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; }
    </style>
  </defs>

  <!-- Main chamfered panel -->
  <polygon points="12,4 838,4 846,12 846,56 838,64 12,64 4,56 4,12" fill="url(#bg-${esc(code)})" stroke="${accent}" stroke-opacity="0.22" stroke-width="1"/>

  <!-- Left HUD Bracket -->
  <polyline points="18,4 4,18 4,50 18,64" fill="none" stroke="${secondary}" stroke-width="2" filter="url(#glow-${esc(code)})"/>
  <rect x="4" y="24" width="3" height="20" fill="${secondary}" class="pulse"/>

  <!-- Mini Arc Reactor -->
  <g filter="url(#glow-${esc(code)})">
    <circle cx="34" cy="34" r="16" fill="none" stroke="${accent}" stroke-opacity="0.3" stroke-width="1"/>
    <circle cx="34" cy="34" r="13" fill="none" stroke="${secondary}" stroke-width="1.6" stroke-dasharray="10 6 4 6" class="spin-cw"/>
    <circle cx="34" cy="34" r="8.5" fill="none" stroke="${accent}" stroke-width="1.4" stroke-dasharray="6 4" class="spin-ccw"/>
    <circle cx="34" cy="34" r="4" fill="${secondary}" class="pulse"/>
  </g>

  <!-- Code tag & Title -->
  <text x="64" y="23" fill="${secondary}" font-size="10.5" font-weight="600" letter-spacing="2.2" class="font-mono">${esc(code)} // J.A.R.V.I.S. INTERFACE</text>
  <text x="64" y="46" fill="#F1F5F9" font-size="20" font-weight="700" letter-spacing="1.2" class="font-sans">${esc(title)}</text>

  <!-- Right tactical telemetry -->
  <text x="826" y="26" text-anchor="end" fill="#64748B" font-size="10" letter-spacing="1.4" class="font-mono">${esc(subtitle)}</text>
  <line x1="360" y1="42" x2="826" y2="42" stroke="url(#line-${esc(code)})" stroke-width="1.2"/>
  <rect x="360" y="40.5" width="46" height="3" rx="1.5" fill="${secondary}" class="scan" filter="url(#glow-${esc(code)})"/>

  <!-- Decorative status pips -->
  <rect x="780" y="50" width="14" height="3" rx="1" fill="${secondary}" fill-opacity="0.9"/>
  <rect x="798" y="50" width="10" height="3" rx="1" fill="${accent}" fill-opacity="0.6"/>
  <rect x="812" y="50" width="14" height="3" rx="1" fill="${accent}" fill-opacity="0.3"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. PROJECT HUD CARDS (2-COLUMN TACTICAL GRID)
// ---------------------------------------------------------------------------
const PROJECTS = [
  {
    id: 'odyssey',
    mark: 'MK-01 // SMART DESTINATION',
    title: 'Odyssey v5.0',
    status: 'CI: PASSING',
    statusColor: '#10B981',
    accent: '#00F0FF',
    accentSoft: '#38BDF8',
    descLines: [
      'Plataforma Smart Destination & PWA Offline-First con',
      'Visión Multimodal anti-sobrecobros, pases QR HMAC-SHA256,',
      'motor semántico vectorial y streaming SSE + Voz.'
    ],
    tags: ['Java 21', 'Spring Boot 3', 'MySQL 8', 'Multimodal AI', 'PWA', 'Docker'],
    footerLeft: 'DEMO ONLINE · HABEAS DATA',
    footerRight: 'INSPECT SYSTEM ▸'
  },
  {
    id: 'calistrainer',
    mark: 'MK-02 // ADAPTIVE FITNESS PWA',
    title: 'CalisTrainer',
    status: 'CI: PASSING',
    statusColor: '#10B981',
    accent: '#38BDF8',
    accentSoft: '#60A5FA',
    descLines: [
      'PWA de entrenamiento personal adaptativo sin equipamiento,',
      'arquitectura offline-first resiliente y pasarela de pagos',
      'sandbox validada con pruebas E2E automatizadas.'
    ],
    tags: ['Java 21', 'Spring Boot 3.5', 'React 19', 'TypeScript', 'PostgreSQL', 'Playwright'],
    footerLeft: 'OFFLINE-FIRST · E2E VERIFIED',
    footerRight: 'INSPECT SYSTEM ▸'
  },
  {
    id: 'barberpro',
    mark: 'MK-03 // SECURE BOOKING ENGINE',
    title: 'Barber-Pro',
    status: 'CI: PASSING',
    statusColor: '#10B981',
    accent: '#0EA5E9',
    accentSoft: '#38BDF8',
    descLines: [
      'Sistema de reservas públicas por token UUID v4 con panel',
      'administrativo RBAC, JWT rotativo, rate limiting con',
      'Bucket4j y trazabilidad completa de auditoría.'
    ],
    tags: ['Java 17', 'Spring Boot 3.5', 'Spring Security 6', 'PostgreSQL', 'Flyway'],
    footerLeft: 'RBAC · JWT ROTATION · BUCKET4J',
    footerRight: 'INSPECT SYSTEM ▸'
  },
  {
    id: 'pixelvibe',
    mark: 'MK-04 // AUDIO DSP CONSOLE',
    title: 'PixelVibe',
    status: 'REL: v3.4.0',
    statusColor: '#F59E0B',
    accent: '#A855F7',
    accentSoft: '#38BDF8',
    descLines: [
      'Consola musical 8/16-Bit multi-servicio (Spotify PKCE,',
      'YT Music, Deezer, Windows SMTC) con motor Web Audio DSP',
      'de 6 bandas, FFT en vivo, Equalizer APO y Karaoke O(log n).'
    ],
    tags: ['TypeScript', 'Electron', 'Web Audio DSP', 'Windows SMTC', 'Vitest'],
    footerLeft: 'WEB · DESKTOP INSTALLER',
    footerRight: 'INSPECT SYSTEM ▸'
  },
  {
    id: 'minijefe',
    mark: 'MK-05 // AI DISCORD AGENT',
    title: 'MiniJefe Bot',
    status: 'CI: PASSING',
    statusColor: '#10B981',
    accent: '#22D3EE',
    accentSoft: '#38BDF8',
    descLines: [
      'Bot asíncrono 24/7 en Discord impulsado por Gemini',
      'Function Calling, generación de tarjetas gráficas dinámicas',
      'y recordatorios periódicos en lenguaje natural.'
    ],
    tags: ['Python 3.12', 'Discord.py', 'Gemini AI', 'aiosqlite', 'Pillow'],
    footerLeft: '24/7 ASYNC · FUNCTION CALLING',
    footerRight: 'INSPECT SYSTEM ▸'
  },
  {
    id: 'observabilidad',
    mark: 'MK-06 // MICROSERVICES TELEMETRY',
    title: 'Observabilidad Microservicios',
    status: 'CI: PASSING',
    statusColor: '#10B981',
    accent: '#34D399',
    accentSoft: '#38BDF8',
    descLines: [
      'Arquitectura de microservicios desacoplados con monitoreo',
      'de salud en tiempo real, métricas HTTP dimensionales y',
      'pruebas de resiliencia ante fallos distribuidos.'
    ],
    tags: ['Java 21', 'Spring Boot 3.5', 'Actuator', 'Micrometer'],
    footerLeft: 'HEALTH PROBES · METRICS',
    footerRight: 'INSPECT SYSTEM ▸'
  }
];

function renderTagPills(tags, accent) {
  let x = 22;
  let y = 148;
  const maxWidth = 398;
  const pills = [];

  for (const tag of tags) {
    const w = Math.max(46, Math.round(tag.length * 6.3 + 16));
    if (x + w > maxWidth) {
      x = 22;
      y += 23;
    }
    if (y > 175) break; // keep within 2 clean rows
    pills.push(`
      <g transform="translate(${x}, ${y})">
        <rect width="${w}" height="18" rx="3" fill="#0F1C33" stroke="${accent}" stroke-opacity="0.38" stroke-width="0.9"/>
        <text x="${w / 2}" y="12.5" text-anchor="middle" fill="#BAE6FD" font-size="9.5" font-weight="600" class="font-mono">${esc(tag)}</text>
      </g>`);
    x += w + 6;
  }
  return pills.join('');
}

function generateProjectCard(p, index) {
  const delay = (index * 0.7).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 226" width="100%" role="img" aria-label="${esc(p.title)}">
  <defs>
    <linearGradient id="cardBg-${p.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0A1222"/>
      <stop offset="55%" stop-color="#0B1528"/>
      <stop offset="100%" stop-color="#080D18"/>
    </linearGradient>
    <linearGradient id="topBar-${p.id}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.95"/>
      <stop offset="60%" stop-color="${p.accentSoft}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${p.accentSoft}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="scanBeam-${p.id}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${p.accent}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid-${p.id}" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#38BDF8" stroke-opacity="0.045" stroke-width="0.7"/>
    </pattern>
    <clipPath id="clip-${p.id}">
      <polygon points="14,3 406,3 417,14 417,212 406,223 14,223 3,212 3,14"/>
    </clipPath>
    <filter id="glow-${p.id}" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <style>
      .font-mono { font-family: 'Segoe UI', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .font-sans { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; }
      .led { animation: ledPulse 2.2s ease-in-out infinite; animation-delay: ${delay}s; }
      .scanline { animation: scanDown 6.5s linear infinite; animation-delay: ${delay}s; }
      @keyframes ledPulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
      @keyframes scanDown { 0% { transform: translateY(-40px); } 100% { transform: translateY(250px); } }
    </style>
  </defs>

  <!-- Chamfered card body with subtle blueprint grid & animated scanline -->
  <g clip-path="url(#clip-${p.id})">
    <rect x="0" y="0" width="420" height="226" fill="url(#cardBg-${p.id})"/>
    <rect x="0" y="0" width="420" height="226" fill="url(#grid-${p.id})"/>
    <rect x="0" y="0" width="420" height="36" fill="url(#scanBeam-${p.id})" class="scanline"/>
  </g>

  <!-- Outer HUD border -->
  <polygon points="14,3 406,3 417,14 417,212 406,223 14,223 3,212 3,14" fill="none" stroke="${p.accentSoft}" stroke-opacity="0.28" stroke-width="1"/>

  <!-- Glowing Stark corner brackets -->
  <g stroke="${p.accent}" stroke-width="1.8" fill="none" filter="url(#glow-${p.id})">
    <polyline points="3,30 3,14 14,3 34,3"/>
    <polyline points="386,3 406,3 417,14 417,30"/>
    <polyline points="3,196 3,212 14,223 34,223"/>
    <polyline points="386,223 406,223 417,212 417,196"/>
  </g>

  <!-- Top telemetry header -->
  <text x="22" y="25" fill="${p.accent}" font-size="9.5" font-weight="700" letter-spacing="1.6" class="font-mono">${esc(p.mark)}</text>

  <!-- Status pill (CI Passing / Release) -->
  <g transform="translate(310, 11)">
    <rect width="88" height="19" rx="3" fill="#07131E" stroke="${p.statusColor}" stroke-opacity="0.55" stroke-width="0.9"/>
    <circle cx="11" cy="9.5" r="3" fill="${p.statusColor}" class="led" filter="url(#glow-${p.id})"/>
    <text x="20" y="13" fill="${p.statusColor}" font-size="9" font-weight="700" letter-spacing="0.7" class="font-mono">${esc(p.status)}</text>
  </g>

  <!-- Title & glowing accent underline -->
  <text x="22" y="55" fill="#F8FAFC" font-size="20" font-weight="700" letter-spacing="0.4" class="font-sans">${esc(p.title)}</text>
  <rect x="22" y="63" width="376" height="1.5" fill="url(#topBar-${p.id})"/>

  <!-- Technical description -->
  <text x="22" y="84" fill="#CBD5E1" font-size="11.5" class="font-sans">${esc(p.descLines[0])}</text>
  <text x="22" y="101" fill="#CBD5E1" font-size="11.5" class="font-sans">${esc(p.descLines[1])}</text>
  <text x="22" y="118" fill="#CBD5E1" font-size="11.5" class="font-sans">${esc(p.descLines[2])}</text>

  <!-- Tech Stack HUD Chips -->
  ${renderTagPills(p.tags, p.accent)}

  <!-- Bottom tactical telemetry bar -->
  <line x1="22" y1="196" x2="398" y2="196" stroke="#38BDF8" stroke-opacity="0.16" stroke-width="1"/>
  <text x="22" y="212" fill="#64748B" font-size="9" font-weight="600" letter-spacing="1.1" class="font-mono">${esc(p.footerLeft)}</text>
  <text x="398" y="212" text-anchor="end" fill="${p.accent}" font-size="9.5" font-weight="700" letter-spacing="1.1" class="font-mono">${esc(p.footerRight)}</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. STARK TELEMETRY / ACTIVITY HUD (LIVE-UPDATABLE VIA GITHUB ACTIONS)
// ---------------------------------------------------------------------------
export function generateTelemetryHud(stats) {
  const {
    username = 'josezambranol',
    totalCommits = 486,
    totalRepos = 24,
    totalStars = 18,
    totalPRs = 42,
    streakDays = 14,
    bestStreak = 14,
    weeklyActivity = [6, 11, 8, 15, 22, 14, 19, 27, 16, 24, 31, 18, 25, 29, 21, 34],
    languages = [
      { name: 'Java', pct: 46, color: '#00F0FF' },
      { name: 'TypeScript', pct: 26, color: '#38BDF8' },
      { name: 'Python', pct: 16, color: '#818CF8' },
      { name: 'SQL / Shell', pct: 12, color: '#34D399' }
    ],
    updatedAt = 'LIVE TELEMETRY // SYNC READY'
  } = stats;

  // Build weekly oscilloscope bars
  const maxVal = Math.max(...weeklyActivity, 1);
  const barWidth = 11;
  const barGap = 5.5;
  const chartBaseY = 236;
  const chartMaxH = 74;
  const chartStartX = 248;

  const barsSvg = weeklyActivity.map((val, i) => {
    const h = Math.max(6, Math.round((val / maxVal) * chartMaxH));
    const x = chartStartX + i * (barWidth + barGap);
    const y = chartBaseY - h;
    const isPeak = val === maxVal;
    const fill = isPeak ? '#00F0FF' : '#38BDF8';
    const opacity = isPeak ? '0.95' : (0.35 + (val / maxVal) * 0.55).toFixed(2);
    return `
      <rect x="${x.toFixed(1)}" y="${y}" width="${barWidth}" height="${h}" rx="2" fill="${fill}" fill-opacity="${opacity}"/>
      <rect x="${x.toFixed(1)}" y="${y}" width="${barWidth}" height="2.5" rx="1" fill="#E0F2FE"/>`;
  }).join('');

  // Build polyline over the bars for oscilloscope feel
  const linePoints = weeklyActivity.map((val, i) => {
    const h = Math.max(6, Math.round((val / maxVal) * chartMaxH));
    const x = chartStartX + i * (barWidth + barGap) + barWidth / 2;
    const y = chartBaseY - h - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  // Build segmented Iron-Man style language power bars
  const langSvg = languages.slice(0, 4).map((lang, idx) => {
    const y = 92 + idx * 42;
    const totalSegments = 16;
    const filledSegments = Math.max(1, Math.round((lang.pct / 100) * totalSegments));
    const segments = [];
    for (let s = 0; s < totalSegments; s++) {
      const sx = 576 + s * 14.5;
      const active = s < filledSegments;
      segments.push(
        `<rect x="${sx.toFixed(1)}" y="${y + 12}" width="11" height="8" rx="1.5" fill="${active ? lang.color : '#1E293B'}" fill-opacity="${active ? '0.9' : '0.65'}"/>`
      );
    }
    return `
      <g>
        <text x="576" y="${y + 5}" fill="#E2E8F0" font-size="11" font-weight="600" class="font-mono">${esc(lang.name)}</text>
        <text x="806" y="${y + 5}" text-anchor="end" fill="${lang.color}" font-size="11" font-weight="700" class="font-mono">${lang.pct}%</text>
        ${segments.join('')}
      </g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 286" width="100%" role="img" aria-label="J.A.R.V.I.S. GitHub Telemetry HUD">
  <defs>
    <linearGradient id="hudBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#070D19"/>
      <stop offset="50%" stop-color="#0A1428"/>
      <stop offset="100%" stop-color="#070B14"/>
    </linearGradient>
    <radialGradient id="reactorGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#00F0FF" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="#0284C7" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#070D19" stop-opacity="0"/>
    </radialGradient>
    <pattern id="hudGrid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#38BDF8" stroke-opacity="0.045" stroke-width="0.8"/>
    </pattern>
    <filter id="neon" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="2.6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <clipPath id="hudClip">
      <polygon points="18,4 832,4 846,18 846,268 832,282 18,282 4,268 4,18"/>
    </clipPath>
    <style>
      .font-mono { font-family: 'Segoe UI', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .font-sans { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; }
      .rot-cw { transform-origin: 118px 152px; animation: rotCw 18s linear infinite; }
      .rot-ccw { transform-origin: 118px 152px; animation: rotCcw 11s linear infinite; }
      .rot-fast { transform-origin: 118px 152px; animation: rotCw 7s linear infinite; }
      .core-pulse { animation: pulse 2.6s ease-in-out infinite; }
      .blink { animation: blink 1.6s steps(2, start) infinite; }
      @keyframes rotCw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes rotCcw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
      @keyframes pulse { 0%, 100% { opacity: 0.72; } 50% { opacity: 1; } }
      @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
    </style>
  </defs>

  <!-- Main HUD Background -->
  <g clip-path="url(#hudClip)">
    <rect width="850" height="286" fill="url(#hudBg)"/>
    <rect width="850" height="286" fill="url(#hudGrid)"/>
    <circle cx="118" cy="152" r="95" fill="url(#reactorGlow)"/>
  </g>

  <!-- Outer Frame & Corner Brackets -->
  <polygon points="18,4 832,4 846,18 846,268 832,282 18,282 4,268 4,18" fill="none" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="1"/>
  <g stroke="#00F0FF" stroke-width="2" fill="none" filter="url(#neon)">
    <polyline points="4,36 4,18 18,4 44,4"/>
    <polyline points="806,4 832,4 846,18 846,36"/>
    <polyline points="4,250 4,268 18,282 44,282"/>
    <polyline points="806,282 832,282 846,268 846,250"/>
  </g>

  <!-- Top Telemetry Bar -->
  <rect x="22" y="18" width="806" height="26" rx="3" fill="#0D1930" stroke="#38BDF8" stroke-opacity="0.22" stroke-width="0.9"/>
  <circle cx="36" cy="31" r="3.5" fill="#10B981" class="blink" filter="url(#neon)"/>
  <text x="48" y="35" fill="#00F0FF" font-size="10.5" font-weight="700" letter-spacing="1.8" class="font-mono">STARK.OS // TELEMETRY CORE — @${esc(username.toUpperCase())}</text>
  <text x="814" y="35" text-anchor="end" fill="#94A3B8" font-size="9.5" letter-spacing="1.2" class="font-mono">${esc(updatedAt)}</text>

  <!-- Vertical Module Dividers -->
  <line x1="226" y1="60" x2="226" y2="262" stroke="#38BDF8" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="4 4"/>
  <line x1="554" y1="60" x2="554" y2="262" stroke="#38BDF8" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="4 4"/>

  <!-- ================= MODULE 1: ARC REACTOR CORE ================= -->
  <text x="118" y="72" text-anchor="middle" fill="#64748B" font-size="9.5" font-weight="700" letter-spacing="1.6" class="font-mono">ARC REACTOR // OUTPUT</text>

  <g filter="url(#neon)">
    <!-- Outer segmented ring -->
    <circle cx="118" cy="152" r="62" fill="none" stroke="#38BDF8" stroke-opacity="0.25" stroke-width="1.2"/>
    <circle cx="118" cy="152" r="56" fill="none" stroke="#00F0FF" stroke-width="3" stroke-dasharray="18 11 6 11" class="rot-cw"/>
    <!-- Middle counter-rotating ring -->
    <circle cx="118" cy="152" r="44" fill="none" stroke="#38BDF8" stroke-width="2" stroke-dasharray="12 8 4 8" class="rot-ccw"/>
    <!-- Inner fast ring -->
    <circle cx="118" cy="152" r="34" fill="none" stroke="#7DD3FC" stroke-width="1.2" stroke-dasharray="5 5" class="rot-fast"/>
    <!-- Core -->
    <circle cx="118" cy="152" r="28" fill="#081426" stroke="#00F0FF" stroke-width="1.4" class="core-pulse"/>
  </g>
  <text x="118" y="150" text-anchor="middle" fill="#F8FAFC" font-size="21" font-weight="800" class="font-sans">${esc(totalCommits)}</text>
  <text x="118" y="165" text-anchor="middle" fill="#38BDF8" font-size="8.5" font-weight="700" letter-spacing="1.4" class="font-mono">COMMITS</text>

  <rect x="44" y="232" width="148" height="22" rx="3" fill="#0C192F" stroke="#10B981" stroke-opacity="0.45" stroke-width="0.9"/>
  <text x="118" y="246.5" text-anchor="middle" fill="#34D399" font-size="9.5" font-weight="700" letter-spacing="1.1" class="font-mono">${esc(streakDays > 0 ? `STREAK: ${streakDays} DAYS ACTIVE` : `PEAK STREAK: ${bestStreak} DAYS`)}</text>

  <!-- ================= MODULE 2: TELEMETRY MATRIX & ACTIVITY WAVE ================= -->
  <text x="248" y="72" fill="#64748B" font-size="9.5" font-weight="700" letter-spacing="1.6" class="font-mono">SYSTEM METRICS // 16-WEEK PULSE</text>

  <!-- 3 KPI Mini-Boxes -->
  <g transform="translate(248, 84)">
    <rect width="90" height="48" rx="4" fill="#0C182D" stroke="#38BDF8" stroke-opacity="0.3" stroke-width="0.9"/>
    <text x="10" y="17" fill="#64748B" font-size="8.5" font-weight="700" letter-spacing="1" class="font-mono">REPOS</text>
    <text x="10" y="38" fill="#F8FAFC" font-size="18" font-weight="700" class="font-sans">${esc(totalRepos)}</text>
  </g>
  <g transform="translate(348, 84)">
    <rect width="90" height="48" rx="4" fill="#0C182D" stroke="#38BDF8" stroke-opacity="0.3" stroke-width="0.9"/>
    <text x="10" y="17" fill="#64748B" font-size="8.5" font-weight="700" letter-spacing="1" class="font-mono">PULL REQS</text>
    <text x="10" y="38" fill="#00F0FF" font-size="18" font-weight="700" class="font-sans">${esc(totalPRs)}</text>
  </g>
  <g transform="translate(448, 84)">
    <rect width="84" height="48" rx="4" fill="#0C182D" stroke="#38BDF8" stroke-opacity="0.3" stroke-width="0.9"/>
    <text x="10" y="17" fill="#64748B" font-size="8.5" font-weight="700" letter-spacing="1" class="font-mono">STARS</text>
    <text x="10" y="38" fill="#F59E0B" font-size="18" font-weight="700" class="font-sans">${esc(totalStars)}</text>
  </g>

  <!-- Activity Oscilloscope Box -->
  <rect x="244" y="146" width="290" height="108" rx="4" fill="#081121" stroke="#38BDF8" stroke-opacity="0.2" stroke-width="0.9"/>
  <line x1="248" y1="184" x2="530" y2="184" stroke="#38BDF8" stroke-opacity="0.08" stroke-width="1" stroke-dasharray="3 3"/>
  <line x1="248" y1="210" x2="530" y2="210" stroke="#38BDF8" stroke-opacity="0.08" stroke-width="1" stroke-dasharray="3 3"/>
  <line x1="248" y1="236" x2="530" y2="236" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="1"/>
  ${barsSvg}
  <polyline points="${linePoints}" fill="none" stroke="#00F0FF" stroke-opacity="0.65" stroke-width="1.3" filter="url(#neon)"/>
  <text x="250" y="249" fill="#64748B" font-size="8" letter-spacing="1" class="font-mono">W-16</text>
  <text x="528" y="249" text-anchor="end" fill="#38BDF8" font-size="8" letter-spacing="1" class="font-mono">CURRENT WEEK</text>

  <!-- ================= MODULE 3: LANGUAGE POWER CELLS ================= -->
  <text x="576" y="72" fill="#64748B" font-size="9.5" font-weight="700" letter-spacing="1.6" class="font-mono">CORE STACK // POWER ALLOCATION</text>
  ${langSvg}

  <text x="576" y="266" fill="#475569" font-size="8.5" letter-spacing="1.2" class="font-mono">PROTOCOL: GITHUB GRAPHQL v4 // AUTO-SYNC</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// BUILD ALL ASSETS
// ---------------------------------------------------------------------------
function main() {
  // 1. Section headers
  fs.writeFileSync(
    path.join(OUT_DIR, 'section-projects.svg'),
    generateSectionHeader({
      code: 'SYS.01',
      title: 'PROYECTOS DESTACADOS',
      subtitle: '6 ACTIVE SYSTEMS // PRODUCTION & LABS'
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(OUT_DIR, 'section-telemetry.svg'),
    generateSectionHeader({
      code: 'SYS.02',
      title: 'ACTIVIDAD & TELEMETRÍA',
      subtitle: 'REAL-TIME DIAGNOSTICS // GITHUB CORE',
      accent: '#22D3EE',
      secondary: '#00F0FF'
    }),
    'utf8'
  );

  // 2. Project cards
  for (let i = 0; i < PROJECTS.length; i++) {
    const p = PROJECTS[i];
    fs.writeFileSync(
      path.join(OUT_DIR, `project-${p.id}.svg`),
      generateProjectCard(p, i),
      'utf8'
    );
  }

  // 3. Default Telemetry HUD (can be overwritten live by scripts/update-telemetry.mjs)
  fs.writeFileSync(
    path.join(OUT_DIR, 'stark-telemetry.svg'),
    generateTelemetryHud({}),
    'utf8'
  );

  console.log(`Generated ${PROJECTS.length + 3} Stark HUD SVG assets in ${OUT_DIR}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
