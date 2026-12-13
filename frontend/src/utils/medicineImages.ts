import augmentinImg from '../assets/augmentin.jpg';
import paracetamolImg from '../assets/paracetamol.jpg';
import pantoprazoleImg from '../assets/pantoprazole.jpg';
import doloImg from '../assets/dolo.jpg';
import crocinImg from '../assets/crocin.jpg';
import calpolImg from '../assets/calpol.jpg';
import cetaphilImg from '../assets/cetaphil.jpg';
import candidBImg from '../assets/candid_b.jpg';
import soframycinImg from '../assets/soframycin.jpg';
import sunscreenImg from '../assets/sunscreen.jpg';
import diabetesImg from '../assets/diabetes.jpg';
import heartcareImg from '../assets/heartcare.jpg';
import paingelImg from '../assets/paingel.jpg';
import syrupImg from '../assets/syrup.jpg';
import vitaminsImg from '../assets/vitamins.jpg';
import eyedropsImg from '../assets/eyedrops.jpg';
import inhalerImg from '../assets/inhaler.jpg';

interface MedicineLike {
  imageUrl?: string;
  name?: string;
  brandName?: string;
  activeIngredient?: string;
  strength?: string;
  dosageForm?: string;
  manufacturer?: string;
  category?: string;
  prescriptionRequired?: boolean;
}

interface StudioBackdrop {
  wallTop: string;
  wallBottom: string;
  tableTop: string;
  tableBottom: string;
  bokeh: string;
}

interface BrandTheme {
  accent: string;
  accentDark: string;
  accentSoft: string;
  pillColor: string;
  pillColor2: string;
  pillShape: 'round' | 'oval' | 'capsule' | 'softgel';
}

const STUDIO_BACKDROPS: StudioBackdrop[] = [
  { wallTop: '#e8eef5', wallBottom: '#d6e0ec', tableTop: '#f8fafc', tableBottom: '#e2e8f0', bokeh: '#ffffff' },
  { wallTop: '#f6f2ea', wallBottom: '#e7dfd0', tableTop: '#fcfaf6', tableBottom: '#ede5d8', bokeh: '#fffbeb' },
  { wallTop: '#e6f4f1', wallBottom: '#cce4de', tableTop: '#f4fbf9', tableBottom: '#dff0ec', bokeh: '#ffffff' },
  { wallTop: '#eef2ff', wallBottom: '#dce3f5', tableTop: '#f9faff', tableBottom: '#e6ebf7', bokeh: '#ffffff' },
  { wallTop: '#edf6ff', wallBottom: '#d5e6f8', tableTop: '#f7fbff', tableBottom: '#e2eefb', bokeh: '#ffffff' },
  { wallTop: '#f2f4f7', wallBottom: '#dfe4ec', tableTop: '#fafbfc', tableBottom: '#e5e9f0', bokeh: '#ffffff' },
];

const FALLBACK_THEMES: BrandTheme[] = [
  { accent: '#0f766e', accentDark: '#115e59', accentSoft: '#ccfbf1', pillColor: '#ffffff', pillColor2: '#0f766e', pillShape: 'oval' },
  { accent: '#1d4ed8', accentDark: '#1e3a8a', accentSoft: '#dbeafe', pillColor: '#fffbeb', pillColor2: '#2563eb', pillShape: 'round' },
  { accent: '#be123c', accentDark: '#881337', accentSoft: '#ffe4e6', pillColor: '#fda4af', pillColor2: '#be123c', pillShape: 'round' },
  { accent: '#d97706', accentDark: '#92400e', accentSoft: '#fef3c7', pillColor: '#fed7aa', pillColor2: '#ea580c', pillShape: 'oval' },
  { accent: '#056b46', accentDark: '#064e3b', accentSoft: '#d1fae5', pillColor: '#ecfdf5', pillColor2: '#059669', pillShape: 'round' },
  { accent: '#6d28d9', accentDark: '#4c1d95', accentSoft: '#ede9fe', pillColor: '#f5f3ff', pillColor2: '#7c3aed', pillShape: 'oval' },
  { accent: '#0369a1', accentDark: '#0c4a6e', accentSoft: '#e0f2fe', pillColor: '#f0f9ff', pillColor2: '#0284c7', pillShape: 'round' },
  { accent: '#c2410c', accentDark: '#7c2d12', accentSoft: '#ffedd5', pillColor: '#fff7ed', pillColor2: '#ea580c', pillShape: 'oval' },
];

const BRAND_THEME_OVERRIDES: Array<{ match: string; theme: BrandTheme }> = [
  { match: 'zerodol', theme: { accent: '#1e40af', accentDark: '#1e3a8a', accentSoft: '#dbeafe', pillColor: '#fefce8', pillColor2: '#1d4ed8', pillShape: 'oval' } },
  { match: 'voveran', theme: { accent: '#0f766e', accentDark: '#134e4a', accentSoft: '#ccfbf1', pillColor: '#f4a28c', pillColor2: '#c2410c', pillShape: 'round' } },
  { match: 'saridon', theme: { accent: '#eab308', accentDark: '#1e293b', accentSoft: '#fef9c3', pillColor: '#ffffff', pillColor2: '#ca8a04', pillShape: 'round' } },
  { match: 'meftal', theme: { accent: '#0284c7', accentDark: '#0c4a6e', accentSoft: '#e0f2fe', pillColor: '#fef08a', pillColor2: '#0369a1', pillShape: 'oval' } },
  { match: 'flexon', theme: { accent: '#dc2626', accentDark: '#991b1b', accentSoft: '#fee2e2', pillColor: '#dbeafe', pillColor2: '#dc2626', pillShape: 'oval' } },
  { match: 'combiflam', theme: { accent: '#ea580c', accentDark: '#9a3412', accentSoft: '#ffedd5', pillColor: '#ffffff', pillColor2: '#ea580c', pillShape: 'oval' } },
  { match: 'brufen', theme: { accent: '#db2777', accentDark: '#9d174d', accentSoft: '#fce7f3', pillColor: '#f472b6', pillColor2: '#be185d', pillShape: 'round' } },
  { match: 'sinarest', theme: { accent: '#2563eb', accentDark: '#1e3a8a', accentSoft: '#dbeafe', pillColor: '#fef08a', pillColor2: '#2563eb', pillShape: 'round' } },
  { match: 'cheston', theme: { accent: '#0d9488', accentDark: '#115e59', accentSoft: '#ccfbf1', pillColor: '#bae6fd', pillColor2: '#0d9488', pillShape: 'oval' } },
  { match: 'allegra', theme: { accent: '#7c3aed', accentDark: '#4c1d95', accentSoft: '#ede9fe', pillColor: '#fbcfe8', pillColor2: '#7c3aed', pillShape: 'oval' } },
  { match: 'cetirizine', theme: { accent: '#0284c7', accentDark: '#075985', accentSoft: '#e0f2fe', pillColor: '#ffffff', pillColor2: '#0284c7', pillShape: 'round' } },
  { match: 'metformin', theme: { accent: '#0f766e', accentDark: '#115e59', accentSoft: '#ccfbf1', pillColor: '#ffffff', pillColor2: '#0f766e', pillShape: 'oval' } },
  { match: 'janumet', theme: { accent: '#059669', accentDark: '#065f46', accentSoft: '#d1fae5', pillColor: '#fed7aa', pillColor2: '#059669', pillShape: 'oval' } },
  { match: 'galvus', theme: { accent: '#b45309', accentDark: '#78350f', accentSoft: '#fef3c7', pillColor: '#fef08a', pillColor2: '#d97706', pillShape: 'round' } },
  { match: 'amaryl', theme: { accent: '#be123c', accentDark: '#881337', accentSoft: '#ffe4e6', pillColor: '#bbf7d0', pillColor2: '#15803d', pillShape: 'oval' } },
  { match: 'trajenta', theme: { accent: '#4338ca', accentDark: '#312e81', accentSoft: '#e0e7ff', pillColor: '#fda4af', pillColor2: '#be123c', pillShape: 'round' } },
  { match: 'jardiance', theme: { accent: '#0369a1', accentDark: '#0c4a6e', accentSoft: '#e0f2fe', pillColor: '#fde68a', pillColor2: '#0369a1', pillShape: 'round' } },
  { match: 'forxiga', theme: { accent: '#d97706', accentDark: '#78350f', accentSoft: '#fef3c7', pillColor: '#fde047', pillColor2: '#b45309', pillShape: 'oval' } },
  { match: 'neurobion', theme: { accent: '#dc2626', accentDark: '#991b1b', accentSoft: '#fee2e2', pillColor: '#fb7185', pillColor2: '#dc2626', pillShape: 'round' } },
  { match: 'shelcal', theme: { accent: '#0284c7', accentDark: '#0c4a6e', accentSoft: '#e0f2fe', pillColor: '#f8fafc', pillColor2: '#0284c7', pillShape: 'oval' } },
  { match: 'limcee', theme: { accent: '#ea580c', accentDark: '#9a3412', accentSoft: '#ffedd5', pillColor: '#fb923c', pillColor2: '#ea580c', pillShape: 'round' } },
  { match: 'evion', theme: { accent: '#15803d', accentDark: '#14532d', accentSoft: '#dcfce7', pillColor: '#4ade80', pillColor2: '#16a34a', pillShape: 'softgel' } },
  { match: 'becosules', theme: { accent: '#c2410c', accentDark: '#7c2d12', accentSoft: '#ffedd5', pillColor: '#ea580c', pillColor2: '#facc15', pillShape: 'capsule' } },
  { match: 'atorva', theme: { accent: '#2563eb', accentDark: '#1e3a8a', accentSoft: '#dbeafe', pillColor: '#ffffff', pillColor2: '#2563eb', pillShape: 'oval' } },
  { match: 'ecosprin', theme: { accent: '#b91c1c', accentDark: '#7f1d1d', accentSoft: '#fee2e2', pillColor: '#fef2f2', pillColor2: '#dc2626', pillShape: 'round' } },
  { match: 'stamlo', theme: { accent: '#0d9488', accentDark: '#134e4a', accentSoft: '#ccfbf1', pillColor: '#ffffff', pillColor2: '#0d9488', pillShape: 'round' } },
  { match: 'rosuvas', theme: { accent: '#9333ea', accentDark: '#581c87', accentSoft: '#f3e8ff', pillColor: '#f9a8d4', pillColor2: '#db2777', pillShape: 'round' } },
  { match: 'azithral', theme: { accent: '#be123c', accentDark: '#881337', accentSoft: '#ffe4e6', pillColor: '#fda4af', pillColor2: '#be123c', pillShape: 'oval' } },
  { match: 'pan-d', theme: { accent: '#0f766e', accentDark: '#115e59', accentSoft: '#ccfbf1', pillColor: '#0284c7', pillColor2: '#f8fafc', pillShape: 'capsule' } },
  { match: 'omez', theme: { accent: '#be123c', accentDark: '#881337', accentSoft: '#ffe4e6', pillColor: '#f43f5e', pillColor2: '#fce7f3', pillShape: 'capsule' } },
];

const svgCache = new Map<string, string>();

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function resolveTheme(medicine: MedicineLike, h: number): BrandTheme {
  const combined = `${medicine.name || ''} ${medicine.brandName || ''}`.toLowerCase();
  for (const entry of BRAND_THEME_OVERRIDES) {
    if (combined.includes(entry.match)) return entry.theme;
  }
  const base = FALLBACK_THEMES[h % FALLBACK_THEMES.length];
  const formLower = (medicine.dosageForm || combined).toLowerCase();
  if (formLower.includes('capsule')) {
    return { ...base, pillShape: 'capsule' };
  }
  return base;
}

function build3DCarton(
  x: number,
  y: number,
  w: number,
  h: number,
  depth: number,
  sideOnRight: boolean,
  theme: BrandTheme,
  title: string,
  ingredient: string,
  strength: string,
  mfr: string,
  catLabel: string,
  uid: string
): string {
  const sidePath = sideOnRight
    ? `M ${x + w} ${y} L ${x + w + depth} ${y - depth * 0.45} L ${x + w + depth} ${y + h - depth * 0.45} L ${x + w} ${y + h} Z`
    : `M ${x} ${y} L ${x - depth} ${y - depth * 0.45} L ${x - depth} ${y + h - depth * 0.45} L ${x} ${y + h} Z`;

  const topPath = sideOnRight
    ? `M ${x} ${y} L ${x + depth} ${y - depth * 0.45} L ${x + w + depth} ${y - depth * 0.45} L ${x + w} ${y} Z`
    : `M ${x} ${y} L ${x - depth} ${y - depth * 0.45} L ${x + w - depth} ${y - depth * 0.45} L ${x + w} ${y} Z`;

  return `
    <g filter="url(#drop_${uid})">
      <!-- Box Ground Contact Shadow -->
      <ellipse cx="${x + w * 0.52}" cy="${y + h + 5}" rx="${w * 0.56}" ry="8" fill="#0f172a" opacity="0.16"/>
      <!-- 3D Top Flap -->
      <path d="${topPath}" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="0.8"/>
      <!-- 3D Side Spine -->
      <path d="${sidePath}" fill="${theme.accentDark}" opacity="0.92"/>
      <!-- Front Carton Panel -->
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#boxface_${uid})" stroke="#cbd5e1" stroke-width="0.9"/>
      <!-- Top Brand Band + Diagonal Clinical Cut -->
      <path d="M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + 24} L ${x + w * 0.55} ${y + 30} L ${x} ${y + 24} Z" fill="${theme.accent}"/>
      <rect x="${x}" y="${y + 24}" width="6" height="${h - 24}" fill="${theme.accent}"/>
      <!-- Metallic Carton Specular Sweep -->
      <polygon points="${x + 12},${y} ${x + 56},${y} ${x + 18},${y + h} ${x},${y + h}" fill="#ffffff" opacity="0.18"/>
      <!-- Typography -->
      <text x="${x + 13}" y="${y + 16}" font-family="Segoe UI, Arial, sans-serif" font-size="8.5" font-weight="800" fill="#ffffff" letter-spacing="0.9">${escapeXml(catLabel)}</text>
      <text x="${x + 14}" y="${y + 52}" font-family="Segoe UI, Arial, sans-serif" font-size="16.5" font-weight="800" fill="#0f172a">${escapeXml(title)}</text>
      <text x="${x + 14}" y="${y + 70}" font-family="Segoe UI, Arial, sans-serif" font-size="10" font-weight="600" fill="#475569">${escapeXml(ingredient)}</text>
      <!-- Strength Pill Badge -->
      <rect x="${x + 14}" y="${y + 82}" width="${Math.min(w - 28, Math.max(66, strength.length * 6.5 + 16))}" height="20" rx="4" fill="${theme.accentSoft}" stroke="${theme.accent}" stroke-opacity="0.25" stroke-width="0.8"/>
      <text x="${x + 22}" y="${y + 95.5}" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="800" fill="${theme.accentDark}">${escapeXml(strength)}</text>
      <!-- Footer Manufacturer & Mini Barcode -->
      <line x1="${x + 14}" y1="${y + h - 22}" x2="${x + w - 12}" y2="${y + h - 22}" stroke="#e2e8f0" stroke-width="1"/>
      <text x="${x + 14}" y="${y + h - 9}" font-family="Segoe UI, Arial, sans-serif" font-size="8" font-weight="700" fill="#64748b" letter-spacing="0.5">${escapeXml(mfr)}</text>
      <g transform="translate(${x + w - 42}, ${y + h - 18})" opacity="0.55">
        <rect x="0" y="0" width="2" height="11" fill="#334155"/>
        <rect x="4" y="0" width="1" height="11" fill="#334155"/>
        <rect x="7" y="0" width="3" height="11" fill="#334155"/>
        <rect x="12" y="0" width="1.5" height="11" fill="#334155"/>
        <rect x="15" y="0" width="2.5" height="11" fill="#334155"/>
        <rect x="20" y="0" width="1" height="11" fill="#334155"/>
        <rect x="23" y="0" width="2" height="11" fill="#334155"/>
        <rect x="27" y="0" width="1.5" height="11" fill="#334155"/>
      </g>
    </g>
  `;
}

function renderBlisterCell(
  cx: number,
  cy: number,
  theme: BrandTheme,
  shape: BrandTheme['pillShape'],
  uid: string
): string {
  if (shape === 'capsule') {
    return `
      <g transform="translate(${cx}, ${cy})">
        <rect x="-15" y="-8.5" width="30" height="17" rx="8.5" fill="#94a3b8" opacity="0.35"/>
        <rect x="-13" y="-6.5" width="26" height="13" rx="6.5" fill="${theme.pillColor}" stroke="#475569" stroke-opacity="0.25" stroke-width="0.6"/>
        <path d="M 0 -6.5 L 6.5 -6.5 A 6.5 6.5 0 0 1 6.5 6.5 L 0 6.5 Z" fill="${theme.pillColor2}"/>
        <rect x="-10" y="-4" width="20" height="3" rx="1.5" fill="#ffffff" opacity="0.55"/>
      </g>`;
  }

  if (shape === 'softgel') {
    return `
      <g transform="translate(${cx}, ${cy})">
        <ellipse cx="0" cy="1" rx="12" ry="7.5" fill="#0f172a" opacity="0.22"/>
        <ellipse cx="0" cy="0" rx="11" ry="6.8" fill="url(#pill_${uid})"/>
        <ellipse cx="-3" cy="-2.2" rx="5.5" ry="2" fill="#ffffff" opacity="0.62"/>
      </g>`;
  }

  if (shape === 'oval') {
    return `
      <g transform="translate(${cx}, ${cy})">
        <rect x="-13.5" y="-6.5" width="27" height="14" rx="7" fill="#64748b" opacity="0.3"/>
        <rect x="-12.5" y="-6.5" width="25" height="12.5" rx="6.2" fill="url(#pill_${uid})" stroke="#94a3b8" stroke-width="0.6"/>
        <line x1="0" y1="-5" x2="0" y2="5" stroke="#94a3b8" stroke-opacity="0.45" stroke-width="0.8"/>
        <rect x="-9" y="-4.3" width="14" height="2.4" rx="1.2" fill="#ffffff" opacity="0.65"/>
      </g>`;
  }

  // Round 3D coated tablet with score line & highlight
  return `
    <g transform="translate(${cx}, ${cy})">
      <circle cx="1" cy="1.8" r="9.8" fill="#475569" opacity="0.32"/>
      <circle cx="0" cy="0" r="9.2" fill="url(#pill_${uid})" stroke="#94a3b8" stroke-opacity="0.5" stroke-width="0.7"/>
      <line x1="-6" y1="-1" x2="6" y2="1" stroke="#64748b" stroke-opacity="0.3" stroke-width="0.9"/>
      <ellipse cx="-2.8" cy="-3.2" rx="4.2" ry="2.2" transform="rotate(-25 -2.8 -3.2)" fill="#ffffff" opacity="0.68"/>
    </g>`;
}

function build3DBlisterStrip(
  tx: number,
  ty: number,
  angleDeg: number,
  scale: number,
  theme: BrandTheme,
  uid: string
): string {
  const cols = [26, 56, 86, 116];
  const rows = [24, 52];
  let pillsSvg = '';
  for (const r of rows) {
    for (const c of cols) {
      pillsSvg += renderBlisterCell(c, r, theme, theme.pillShape, uid);
    }
  }

  return `
    <g transform="translate(${tx}, ${ty}) rotate(${angleDeg}) scale(${scale})">
      <!-- Blister Desk Shadow -->
      <rect x="4" y="8" width="142" height="76" rx="9" fill="#0f172a" opacity="0.22"/>
      <!-- Aluminum Foil Backing -->
      <rect x="0" y="0" width="142" height="76" rx="8" fill="url(#foil_${uid})" stroke="#94a3b8" stroke-width="1"/>
      <!-- Foil Embossed Perforations -->
      <rect x="4" y="4" width="134" height="68" rx="6" fill="none" stroke="#ffffff" stroke-opacity="0.6" stroke-width="0.8"/>
      <line x1="71" y1="5" x2="71" y2="71" stroke="#64748b" stroke-opacity="0.3" stroke-dasharray="3,2" stroke-width="0.9"/>
      <!-- Realistic Shaded 3D Tablets/Capsules -->
      ${pillsSvg}
      <!-- Gloss Foil Reflection -->
      <polygon points="10,0 45,0 16,76 0,76" fill="#ffffff" opacity="0.24"/>
    </g>
  `;
}

function buildStudioDosageHero(
  formLower: string,
  layoutIdx: number,
  theme: BrandTheme,
  title: string,
  ingredient: string,
  strength: string,
  mfr: string,
  catLabel: string,
  uid: string
): string {
  // Specialized 3D Syrup Bottle + Carton
  if (formLower.includes('syrup') || formLower.includes('suspension')) {
    const carton = build3DCarton(44, 34, 174, 154, 24, true, theme, title, ingredient, strength, mfr, catLabel, uid);
    return `
      ${carton}
      <g filter="url(#drop_${uid})" transform="translate(278, 28)">
        <ellipse cx="44" cy="166" rx="38" ry="8" fill="#0f172a" opacity="0.22"/>
        <!-- Ribbed Cap -->
        <rect x="26" y="4" width="36" height="20" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
        <line x1="32" y1="6" x2="32" y2="22" stroke="#cbd5e1" stroke-width="1.2"/>
        <line x1="40" y1="6" x2="40" y2="22" stroke="#cbd5e1" stroke-width="1.2"/>
        <line x1="48" y1="6" x2="48" y2="22" stroke="#cbd5e1" stroke-width="1.2"/>
        <line x1="56" y1="6" x2="56" y2="22" stroke="#cbd5e1" stroke-width="1.2"/>
        <!-- Bottle Neck & Amber Glass Body -->
        <rect x="30" y="24" width="28" height="14" fill="#78350f"/>
        <path d="M 30 38 C 14 48, 8 58, 8 72 L 8 154 C 8 162, 16 166, 26 166 L 62 166 C 72 166, 80 162, 80 154 L 80 72 C 80 58, 74 48, 58 38 Z" fill="url(#amber_${uid})"/>
        <!-- Glass Specular Highlights -->
        <rect x="14" y="64" width="8" height="92" rx="4" fill="#ffffff" opacity="0.32"/>
        <!-- Wrapped Label -->
        <rect x="10" y="76" width="68" height="62" rx="3" fill="#ffffff"/>
        <rect x="10" y="76" width="68" height="15" fill="${theme.accent}"/>
        <text x="16" y="86.5" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="800" fill="#ffffff">${escapeXml(title.slice(0, 11))}</text>
        <text x="16" y="106" font-family="Segoe UI, Arial, sans-serif" font-size="8" font-weight="700" fill="#0f172a">${escapeXml(strength)}</text>
        <line x1="16" y1="116" x2="68" y2="116" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>
        <line x1="16" y1="125" x2="54" y2="125" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
      </g>`;
  }

  // Specialized 3D Laminated Cream/Gel Tube + Carton
  if (formLower.includes('gel') || formLower.includes('cream') || formLower.includes('ointment') || formLower.includes('lotion')) {
    const carton = build3DCarton(36, 40, 178, 148, 22, true, theme, title, ingredient, strength, mfr, catLabel, uid);
    return `
      ${carton}
      <g filter="url(#drop_${uid})" transform="translate(274, 30)">
        <ellipse cx="44" cy="162" rx="32" ry="7" fill="#0f172a" opacity="0.22"/>
        <!-- Crimped Top Edge -->
        <rect x="10" y="8" width="68" height="9" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.9"/>
        <!-- Tapered 3D Laminated Tube -->
        <path d="M 12 17 L 76 17 L 64 134 L 24 134 Z" fill="url(#boxface_${uid})" stroke="#cbd5e1" stroke-width="0.9"/>
        <path d="M 14 38 L 74 38 L 70 76 L 18 76 Z" fill="${theme.accent}"/>
        <text x="44" y="55" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="800" fill="#ffffff">${escapeXml(title.slice(0, 10))}</text>
        <text x="44" y="68" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="7" font-weight="600" fill="#f8fafc">${escapeXml(strength)}</text>
        <!-- Gloss Tube Highlight -->
        <polygon points="22,18 32,18 34,132 27,132" fill="#ffffff" opacity="0.45"/>
        <!-- Screw Cap -->
        <rect x="30" y="134" width="28" height="24" rx="4" fill="${theme.accentDark}"/>
        <line x1="36" y1="136" x2="36" y2="156" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.2"/>
        <line x1="44" y1="136" x2="44" y2="156" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.2"/>
        <line x1="52" y1="136" x2="52" y2="156" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.2"/>
      </g>`;
  }

  // Specialized Dropper / Nasal Spray Bottle + Carton
  if (formLower.includes('drop') || formLower.includes('spray')) {
    const carton = build3DCarton(44, 42, 174, 146, 22, true, theme, title, ingredient, strength, mfr, catLabel, uid);
    return `
      ${carton}
      <g filter="url(#drop_${uid})" transform="translate(284, 34)">
        <ellipse cx="40" cy="156" rx="28" ry="7" fill="#0f172a" opacity="0.2"/>
        <polygon points="40,4 48,30 32,30" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
        <rect x="24" y="30" width="32" height="16" rx="3" fill="${theme.accent}"/>
        <rect x="14" y="46" width="52" height="106" rx="14" fill="url(#boxface_${uid})" stroke="#cbd5e1" stroke-width="1"/>
        <rect x="18" y="66" width="44" height="58" rx="4" fill="${theme.accentSoft}"/>
        <rect x="18" y="66" width="44" height="13" rx="2" fill="${theme.accent}"/>
        <text x="40" y="75" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="7" font-weight="800" fill="#ffffff">${escapeXml(title.slice(0, 9))}</text>
        <rect x="22" y="50" width="7" height="96" rx="3.5" fill="#ffffff" opacity="0.5"/>
      </g>`;
  }

  // Specialized Inhaler + Carton
  if (formLower.includes('inhaler') || formLower.includes('respule')) {
    const carton = build3DCarton(38, 42, 174, 146, 22, true, theme, title, ingredient, strength, mfr, catLabel, uid);
    return `
      ${carton}
      <g filter="url(#drop_${uid})" transform="translate(274, 32)">
        <ellipse cx="48" cy="158" rx="36" ry="7" fill="#0f172a" opacity="0.22"/>
        <rect x="30" y="8" width="28" height="54" rx="6" fill="url(#foil_${uid})" stroke="#94a3b8" stroke-width="1"/>
        <path d="M 22 52 L 66 52 L 66 116 L 90 116 L 90 148 L 30 148 C 24 148 22 142 22 134 Z" fill="${theme.accent}" stroke="${theme.accentDark}" stroke-width="1.2"/>
        <rect x="64" y="121" width="22" height="22" rx="3" fill="#f1f5f9"/>
        <rect x="27" y="58" width="6" height="72" rx="3" fill="#ffffff" opacity="0.3"/>
      </g>`;
  }

  // 4 Distinct Studio Layouts for Tablets & Capsules so adjacent cards look uniquely photographed!
  if (layoutIdx === 1) {
    // Carton angled right with left spine + Blister strip foreground left + 1 loose tablet
    return `
      ${build3DCarton(212, 34, 198, 142, 24, false, theme, title, ingredient, strength, mfr, catLabel, uid)}
      ${build3DBlisterStrip(32, 108, -11, 1.12, theme, uid)}
      <g transform="translate(198, 192)">
        ${renderBlisterCell(0, 0, theme, theme.pillShape, uid)}
      </g>
    `;
  }

  if (layoutIdx === 2) {
    // Hero tilted slightly + prominent foil strip center-right + 2 loose tablets
    return `
      ${build3DCarton(34, 28, 206, 144, 24, true, theme, title, ingredient, strength, mfr, catLabel, uid)}
      ${build3DBlisterStrip(256, 86, 10, 1.12, theme, uid)}
      <g transform="translate(232, 194)">
        ${renderBlisterCell(0, 0, theme, theme.pillShape, uid)}
        ${renderBlisterCell(32, -6, theme, theme.pillShape, uid)}
      </g>
    `;
  }

  if (layoutIdx === 3) {
    // Tall standing carton left + wide horizontal metallic foil strip foreground lower-right
    return `
      ${build3DCarton(32, 24, 184, 166, 26, true, theme, title, ingredient, strength, mfr, catLabel, uid)}
      ${build3DBlisterStrip(236, 114, -4, 1.24, theme, uid)}
      <g transform="translate(384, 72)">
        ${renderBlisterCell(0, 0, theme, theme.pillShape, uid)}
      </g>
    `;
  }

  // Layout 0: Standing 3D carton left + angled metallic blister right
  return `
    ${build3DCarton(38, 36, 202, 146, 24, true, theme, title, ingredient, strength, mfr, catLabel, uid)}
    ${build3DBlisterStrip(262, 104, -12, 1.15, theme, uid)}
  `;
}

function generateUniqueMedicinePackImage(medicine: MedicineLike): string {
  const name = (medicine.name || 'PharmaGrid Formulation').trim();
  const cacheKey = `${name}|${medicine.strength || ''}|${medicine.manufacturer || ''}|${medicine.category || ''}`;
  const cached = svgCache.get(cacheKey);
  if (cached) return cached;

  const h = hashString(name);
  const uid = h.toString(36);
  const backdrop = STUDIO_BACKDROPS[h % STUDIO_BACKDROPS.length];
  const theme = resolveTheme(medicine, h);
  const layoutIdx = (h >>> 4) % 4;

  const titleRaw = (medicine.brandName || name).replace(/\s+(Tablet|Capsule|Syrup|Drops|Inhaler|Gel|Cream)$/i, '');
  const displayTitle = titleRaw.length > 18 ? titleRaw.slice(0, 17) + '…' : titleRaw;
  const ingredientRaw = medicine.activeIngredient || 'Standard Clinical Formulation';
  const displayIngredient = ingredientRaw.length > 26 ? ingredientRaw.slice(0, 25) + '…' : ingredientRaw;
  const strengthText = medicine.strength || medicine.dosageForm || 'Standard';
  const mfrText = (medicine.manufacturer || 'CDSCO Verified').toUpperCase();
  const catLabel = (medicine.category || 'PHARMACEUTICAL').toUpperCase();
  const formLower = (medicine.dosageForm || name).toLowerCase();

  const heroArt = buildStudioDosageHero(
    formLower,
    layoutIdx,
    theme,
    displayTitle,
    displayIngredient,
    strengthText,
    mfrText,
    catLabel,
    uid
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="230" viewBox="0 0 460 230">
    <defs>
      <linearGradient id="wall_${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${backdrop.wallTop}"/>
        <stop offset="100%" stop-color="${backdrop.wallBottom}"/>
      </linearGradient>
      <linearGradient id="table_${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${backdrop.tableTop}"/>
        <stop offset="100%" stop-color="${backdrop.tableBottom}"/>
      </linearGradient>
      <linearGradient id="boxface_${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#f1f5f9"/>
      </linearGradient>
      <linearGradient id="foil_${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#cbd5e1"/>
        <stop offset="35%" stop-color="#f8fafc"/>
        <stop offset="68%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#e2e8f0"/>
      </linearGradient>
      <radialGradient id="pill_${uid}" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
        <stop offset="35%" stop-color="${theme.pillColor}"/>
        <stop offset="100%" stop-color="${theme.pillColor2}" stop-opacity="0.45"/>
      </radialGradient>
      <linearGradient id="amber_${uid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#78350f"/>
        <stop offset="40%" stop-color="#b45309"/>
        <stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
      <filter id="drop_${uid}" x="-15%" y="-15%" width="135%" height="135%">
        <feDropShadow dx="2" dy="6" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.18"/>
      </filter>
    </defs>

    <!-- Studio Wall & Soft Blurred Pharmacy Bokeh -->
    <rect x="0" y="0" width="460" height="145" fill="url(#wall_${uid})"/>
    <circle cx="${70 + (h % 60)}" cy="48" r="34" fill="${backdrop.bokeh}" opacity="0.45"/>
    <circle cx="${350 - (h % 50)}" cy="38" r="46" fill="${backdrop.bokeh}" opacity="0.35"/>
    <rect x="${20 + (h % 80)}" y="24" width="22" height="65" rx="4" fill="${backdrop.bokeh}" opacity="0.22"/>
    <rect x="${380 - (h % 70)}" y="18" width="30" height="72" rx="4" fill="${backdrop.bokeh}" opacity="0.2"/>

    <!-- Studio Pharmacy Tabletop Horizon -->
    <rect x="0" y="138" width="460" height="92" fill="url(#table_${uid})"/>
    <line x1="0" y1="138" x2="460" y2="138" stroke="#cbd5e1" stroke-opacity="0.55" stroke-width="1"/>

    <!-- 3D Pharmaceutical Studio Scene -->
    ${heroArt}
  </svg>`;

  const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  svgCache.set(cacheKey, dataUri);
  return dataUri;
}

/**
 * Resolves a unique product image per medicine: uses exact brand studio photographs
 * where available, and generates distinct 3D studio-lit packaging renders for every other medicine.
 */
export function resolveMedicineImage(medicine: MedicineLike): string {
  if (medicine.imageUrl) return medicine.imageUrl;

  const nameLower = (medicine.name || '').toLowerCase();
  const brandLower = (medicine.brandName || '').toLowerCase();
  const combined = `${nameLower} ${brandLower}`;

  // Exact hero brand studio photographs
  if (combined.includes('dolo 650') || combined.includes('dolo-650')) return doloImg;
  if (combined.includes('paracetamol 650') || nameLower === 'paracetamol 650') return paracetamolImg;
  if (combined.includes('calpol')) return calpolImg;
  if (combined.includes('crocin')) return crocinImg;
  if (combined.includes('augmentin')) return augmentinImg;
  if (combined.includes('pantoprazole 40') || brandLower === 'pan 40') return pantoprazoleImg;
  if (combined.includes('cetaphil')) return cetaphilImg;
  if (combined.includes('candid-b') || combined.includes('candid b')) return candidBImg;
  if (combined.includes('soframycin')) return soframycinImg;
  if (combined.includes('derma shield')) return sunscreenImg;
  if (combined.includes('glycomet-gp 1')) return diabetesImg;
  if (combined.includes('telma 40')) return heartcareImg;
  if (combined.includes('volini')) return paingelImg;
  if (combined.includes('benadryl')) return syrupImg;
  if (combined.includes('zincovit')) return vitaminsImg;
  if (combined.includes('refresh tears')) return eyedropsImg;
  if (combined.includes('asthalin')) return inhalerImg;

  // Distinct 3D studio-rendered pharmaceutical packaging per medicine
  return generateUniqueMedicinePackImage(medicine);
}
