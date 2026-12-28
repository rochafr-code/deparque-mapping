import type {
  BallAccessory,
  BallBackground,
  BallEyeStyle,
  CountryballDesign,
  FlagDesign,
} from '../types';
import { buildFlagSvg } from './flagSvg';

export const DEFAULT_BALL: CountryballDesign = {
  id: 'draft-ball',
  name: 'Meu Countryball',
  sourceType: 'country',
  countryIso2: 'br',
  eyeStyle: 'happy',
  eyeSize: 1.0,
  eyeTilt: 0,
  accessory: 'none',
  background: 'navy',
  speechText: '',
  createdAt: new Date().toISOString(),
};

export const EYE_STYLES: { id: BallEyeStyle; label: string; emoji: string }[] = [
  { id: 'happy', label: 'Feliz', emoji: '😄' },
  { id: 'normal', label: 'Clássico', emoji: '👀' },
  { id: 'angry', label: 'Bravo', emoji: '😠' },
  { id: 'sad', label: 'Triste', emoji: '🥺' },
  { id: 'surprised', label: 'Surpreso', emoji: '😲' },
  { id: 'sleepy', label: 'Sono', emoji: '😴' },
  { id: 'wink', label: 'Piscada', emoji: '😉' },
  { id: 'love', label: 'Apaixonado', emoji: '😍' },
];

export const ACCESSORIES: { id: BallAccessory; label: string; emoji: string }[] = [
  { id: 'none', label: 'Nenhum', emoji: '🚫' },
  { id: 'tophat', label: 'Cartola', emoji: '🎩' },
  { id: 'cap', label: 'Boné', emoji: '🧢' },
  { id: 'crown', label: 'Coroa', emoji: '👑' },
  { id: 'bow', label: 'Laço', emoji: '🎀' },
  { id: 'sunglasses', label: 'Óculos', emoji: '😎' },
  { id: 'beret', label: 'Boina', emoji: '🎨' },
  { id: 'cowboy', label: 'Cowboy', emoji: '🤠' },
  { id: 'headphones', label: 'Fone', emoji: '🎧' },
  { id: 'halo', label: 'Auréola', emoji: '😇' },
  { id: 'party', label: 'Festa', emoji: '🥳' },
];

export const BALL_BACKGROUNDS: { id: BallBackground; label: string; css: string }[] = [
  { id: 'transparent', label: 'Limpo', css: 'transparent' },
  { id: 'navy', label: 'Atlas', css: 'radial-gradient(circle at 50% 35%, #193f73, #07172e)' },
  { id: 'sky', label: 'Céu', css: 'linear-gradient(180deg, #38bdf8 0%, #bae6fd 100%)' },
  { id: 'sunset', label: 'Pôr do Sol', css: 'linear-gradient(180deg, #fb7185 0%, #fbbf24 100%)' },
  { id: 'mint', label: 'Menta', css: 'linear-gradient(135deg, #0d9488 0%, #4ade80 100%)' },
  { id: 'space', label: 'Espaço', css: 'radial-gradient(circle at 70% 25%, #312e81, #090d1f)' },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderBg(bg: BallBackground): string {
  switch (bg) {
    case 'navy':
      return `<defs><radialGradient id="cb-bg" cx="50%" cy="35%" r="70%"><stop offset="0%" stop-color="#193f73"/><stop offset="100%" stop-color="#07172e"/></radialGradient></defs><rect width="500" height="500" rx="32" fill="url(#cb-bg)"/>`;
    case 'sky':
      return `<defs><linearGradient id="cb-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient></defs><rect width="500" height="500" rx="32" fill="url(#cb-bg)"/><circle cx="110" cy="110" r="34" fill="#fde047" opacity="0.9"/><ellipse cx="385" cy="118" rx="46" ry="20" fill="#fff" opacity="0.75"/><ellipse cx="415" cy="110" rx="28" ry="18" fill="#fff" opacity="0.75"/>`;
    case 'sunset':
      return `<defs><linearGradient id="cb-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f43f5e"/><stop offset="55%" stop-color="#fb923c"/><stop offset="100%" stop-color="#fde047"/></linearGradient></defs><rect width="500" height="500" rx="32" fill="url(#cb-bg)"/><circle cx="250" cy="295" r="110" fill="#fef08a" opacity="0.35"/>`;
    case 'mint':
      return `<defs><linearGradient id="cb-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#34d399"/></linearGradient></defs><rect width="500" height="500" rx="32" fill="url(#cb-bg)"/>`;
    case 'space':
      return `<defs><radialGradient id="cb-bg" cx="70%" cy="25%" r="80%"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#050814"/></radialGradient></defs><rect width="500" height="500" rx="32" fill="url(#cb-bg)"/>
        <circle cx="80" cy="90" r="2.5" fill="#fff"/><circle cx="145" cy="58" r="1.8" fill="#fff"/><circle cx="420" cy="85" r="3" fill="#fde68a"/><circle cx="445" cy="160" r="2" fill="#fff"/><circle cx="62" cy="220" r="2" fill="#fff"/><circle cx="385" cy="210" r="1.5" fill="#fff"/><circle cx="100" cy="390" r="2.2" fill="#93c5fd"/><circle cx="415" cy="380" r="2" fill="#fff"/>`;
    default:
      return '';
  }
}

function renderEyes(style: BallEyeStyle, size: number, tilt: number): string {
  const cx = 250;
  const cy = 266;
  const dx = 46;
  const s = size;
  const eyeOutline = `fill="#FFFFFF" stroke="#111827" stroke-width="6.5" stroke-linejoin="round"`;
  let inner = '';
  switch (style) {
    case 'normal':
      inner = `<ellipse cx="${cx - dx}" cy="${cy}" rx="${24 * s}" ry="${30 * s}" ${eyeOutline}/>
               <ellipse cx="${cx + dx}" cy="${cy}" rx="${24 * s}" ry="${30 * s}" ${eyeOutline}/>`;
      break;
    case 'happy':
      inner = `<path d="M ${cx - dx - 26 * s} ${cy + 14 * s} A ${26 * s} ${30 * s} 0 0 1 ${cx - dx + 26 * s} ${cy + 14 * s} Q ${cx - dx} ${cy - 4 * s} ${cx - dx - 26 * s} ${cy + 14 * s} Z" ${eyeOutline}/>
               <path d="M ${cx + dx - 26 * s} ${cy + 14 * s} A ${26 * s} ${30 * s} 0 0 1 ${cx + dx + 26 * s} ${cy + 14 * s} Q ${cx + dx} ${cy - 4 * s} ${cx + dx - 26 * s} ${cy + 14 * s} Z" ${eyeOutline}/>`;
      break;
    case 'angry':
      inner = `<path d="M ${cx - dx - 26 * s} ${cy - 18 * s} L ${cx - dx + 28 * s} ${cy + 2 * s} A ${26 * s} ${28 * s} 0 0 1 ${cx - dx - 24 * s} ${cy + 18 * s} Z" ${eyeOutline}/>
               <path d="M ${cx + dx + 26 * s} ${cy - 18 * s} L ${cx + dx - 28 * s} ${cy + 2 * s} A ${26 * s} ${28 * s} 0 0 0 ${cx + dx + 24 * s} ${cy + 18 * s} Z" ${eyeOutline}/>`;
      break;
    case 'sad':
      inner = `<path d="M ${cx - dx - 24 * s} ${cy + 6 * s} L ${cx - dx + 24 * s} ${cy - 16 * s} A ${24 * s} ${28 * s} 0 0 1 ${cx - dx - 24 * s} ${cy + 6 * s} Z" ${eyeOutline}/>
               <path d="M ${cx + dx + 24 * s} ${cy + 6 * s} L ${cx + dx - 24 * s} ${cy - 16 * s} A ${24 * s} ${28 * s} 0 0 0 ${cx + dx + 24 * s} ${cy + 6 * s} Z" ${eyeOutline}/>
               <ellipse cx="${cx - dx - 18 * s}" cy="${cy + 26 * s}" rx="6" ry="10" fill="#38bdf8"/>`;
      break;
    case 'surprised':
      inner = `<circle cx="${cx - dx}" cy="${cy - 4}" r="${28 * s}" ${eyeOutline}/>
               <circle cx="${cx + dx}" cy="${cy - 4}" r="${28 * s}" ${eyeOutline}/>`;
      break;
    case 'sleepy':
      inner = `<path d="M ${cx - dx - 26 * s} ${cy + 2} Q ${cx - dx} ${cy + 18 * s} ${cx - dx + 26 * s} ${cy + 2}" fill="none" stroke="#111827" stroke-width="7.5" stroke-linecap="round"/>
               <path d="M ${cx + dx - 26 * s} ${cy + 2} Q ${cx + dx} ${cy + 18 * s} ${cx + dx + 26 * s} ${cy + 2}" fill="none" stroke="#111827" stroke-width="7.5" stroke-linecap="round"/>
               <text x="${cx + 95}" y="${cy - 55}" fill="#ffffff" font-family="Fredoka, sans-serif" font-size="28" font-weight="700" stroke="#111827" stroke-width="4" paint-order="stroke">Z</text>`;
      break;
    case 'wink':
      inner = `<ellipse cx="${cx - dx}" cy="${cy}" rx="${24 * s}" ry="${30 * s}" ${eyeOutline}/>
               <path d="M ${cx + dx - 26 * s} ${cy + 4} Q ${cx + dx} ${cy - 18 * s} ${cx + dx + 26 * s} ${cy + 4}" fill="none" stroke="#111827" stroke-width="7.5" stroke-linecap="round"/>`;
      break;
    case 'love':
      inner = `<path d="M ${cx - dx} ${cy + 24 * s} C ${cx - dx - 36 * s} ${cy} ${cx - dx - 30 * s} ${cy - 30 * s} ${cx - dx} ${cy - 10 * s} C ${cx - dx + 30 * s} ${cy - 30 * s} ${cx - dx + 36 * s} ${cy} ${cx - dx} ${cy + 24 * s} Z" fill="#f43f5e" stroke="#111827" stroke-width="5.5"/>
               <path d="M ${cx + dx} ${cy + 24 * s} C ${cx + dx - 36 * s} ${cy} ${cx + dx - 30 * s} ${cy - 30 * s} ${cx + dx} ${cy - 10 * s} C ${cx + dx + 30 * s} ${cy - 30 * s} ${cx + dx + 36 * s} ${cy} ${cx + dx} ${cy + 24 * s} Z" fill="#f43f5e" stroke="#111827" stroke-width="5.5"/>`;
      break;
  }
  return `<g transform="rotate(${tilt} ${cx} ${cy})">${inner}</g>`;
}

function renderAccessory(acc: BallAccessory): string {
  switch (acc) {
    case 'tophat':
      return `<g transform="translate(250,148) rotate(-8)">
        <rect x="-54" y="-88" width="108" height="90" rx="8" fill="#1f2937" stroke="#0b0f19" stroke-width="6"/>
        <rect x="-54" y="-22" width="108" height="18" fill="#ef4444"/>
        <ellipse cx="0" cy="4" rx="86" ry="18" fill="#111827" stroke="#0b0f19" stroke-width="5"/>
      </g>`;
    case 'cap':
      return `<g transform="translate(250,165) rotate(-5)">
        <path d="M -90 12 A 92 72 0 0 1 90 12 Z" fill="#ef4444" stroke="#111827" stroke-width="6"/>
        <path d="M 10 8 Q 100 0 122 24 Q 72 34 8 22 Z" fill="#b91c1c" stroke="#111827" stroke-width="6"/>
        <circle cx="0" cy="-58" r="9" fill="#b91c1c" stroke="#111827" stroke-width="5"/>
      </g>`;
    case 'crown':
      return `<g transform="translate(250,155) rotate(-6)">
        <path d="M -72 16 L -80 -48 L -34 -12 L 0 -64 L 34 -12 L 80 -48 L 72 16 Z" fill="#fbbf24" stroke="#111827" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="-36" cy="-4" r="7" fill="#ef4444"/><circle cx="0" cy="-8" r="8" fill="#38bdf8"/><circle cx="36" cy="-4" r="7" fill="#4ade80"/>
      </g>`;
    case 'bow':
      return `<g transform="translate(318,162) rotate(18)">
        <path d="M 0 0 L -42 -26 Q -56 0 -42 26 Z" fill="#ec4899" stroke="#111827" stroke-width="5" stroke-linejoin="round"/>
        <path d="M 0 0 L 42 -26 Q 56 0 42 26 Z" fill="#ec4899" stroke="#111827" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="14" fill="#db2777" stroke="#111827" stroke-width="5"/>
      </g>`;
    case 'sunglasses':
      return `<g transform="translate(250,262)">
        <line x1="-112" y1="-8" x2="112" y2="-8" stroke="#111827" stroke-width="10" stroke-linecap="round"/>
        <path d="M -88 -12 H -12 L -18 28 Q -50 42 -82 28 Z" fill="#0f172a" stroke="#111827" stroke-width="6"/>
        <path d="M 12 -12 H 88 L 82 28 Q 50 42 18 28 Z" fill="#0f172a" stroke="#111827" stroke-width="6"/>
        <line x1="-70" y1="-2" x2="-52" y2="18" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
        <line x1="30" y1="-2" x2="48" y2="18" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    case 'beret':
      return `<g transform="translate(242,155) rotate(-10)">
        <ellipse cx="0" cy="0" rx="92" ry="30" fill="#1e293b" stroke="#0f172a" stroke-width="6"/>
        <path d="M -8 -28 Q -6 -48 8 -46" fill="none" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/>
      </g>`;
    case 'cowboy':
      return `<g transform="translate(250,152) rotate(-4)">
        <ellipse cx="0" cy="14" rx="120" ry="22" fill="#92400e" stroke="#111827" stroke-width="6"/>
        <path d="M -58 10 Q -50 -62 -18 -56 Q 0 -46 18 -56 Q 50 -62 58 10 Z" fill="#b45309" stroke="#111827" stroke-width="6"/>
        <rect x="-56" y="-8" width="112" height="14" rx="4" fill="#451a03"/>
      </g>`;
    case 'headphones':
      return `<g>
        <path d="M 124 275 A 126 126 0 0 1 376 275" fill="none" stroke="#1f2937" stroke-width="18" stroke-linecap="round"/>
        <rect x="102" y="246" width="36" height="72" rx="14" fill="#24e4b5" stroke="#111827" stroke-width="6"/>
        <rect x="362" y="246" width="36" height="72" rx="14" fill="#24e4b5" stroke="#111827" stroke-width="6"/>
      </g>`;
    case 'halo':
      return `<ellipse cx="250" cy="118" rx="76" ry="18" fill="none" stroke="#fde047" stroke-width="12"/>
              <ellipse cx="250" cy="118" rx="76" ry="18" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.65"/>`;
    case 'party':
      return `<g transform="translate(250,150) rotate(-14)">
        <polygon points="0,-96 -52,18 52,18" fill="#8b5cf6" stroke="#111827" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="-12" cy="-28" r="7" fill="#fde047"/><circle cx="14" cy="-8" r="6" fill="#4ade80"/><circle cx="-26" cy="4" r="6" fill="#f43f5e"/>
        <circle cx="0" cy="-98" r="14" fill="#fbbf24" stroke="#111827" stroke-width="5"/>
      </g>`;
    default:
      return '';
  }
}

function renderSpeech(text: string): string {
  const trimmed = text.trim().slice(0, 26);
  if (!trimmed) return '';
  const w = Math.max(120, Math.min(260, trimmed.length * 11 + 42));
  const x = 480 - w;
  const y = 32;
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="52" rx="22" fill="#FFFFFF" stroke="#111827" stroke-width="5"/>
    <polygon points="${x + 44},${y + 50} ${x + 26},${y + 78} ${x + 74},${y + 50}" fill="#FFFFFF" stroke="#111827" stroke-width="5" stroke-linejoin="round"/>
    <rect x="${x + 36}" y="${y + 42}" width="44" height="14" fill="#FFFFFF"/>
    <text x="${x + w / 2}" y="${y + 33}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="19" font-weight="700" fill="#0f172a">${escapeXml(trimmed)}</text>
  </g>`;
}

export function buildCountryballSvg(
  design: CountryballDesign,
  options: { flagDataUrl?: string; customFlag?: FlagDesign }
): string {
  const id = `cb-${design.id.replace(/[^a-zA-Z0-9]/g, '')}`;
  let flagLayer = `<rect x="115" y="155" width="270" height="270" fill="#1e3a5f"/>`;
  if (design.sourceType === 'custom-flag' && options.customFlag) {
    const innerFlag = buildFlagSvg(options.customFlag, 380, 268)
      .replace(/^<svg[^>]*>/, '')
      .replace(/<\/svg>$/, '');
    flagLayer = `<g transform="translate(60, 156)">${innerFlag}</g>`;
  } else if (options.flagDataUrl) {
    flagLayer = `<image href="${options.flagDataUrl}" x="70" y="155" width="360" height="270" preserveAspectRatio="xMidYMid slice"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 500 500" width="500" height="500">
    <defs>
      <clipPath id="${id}-clip"><circle cx="250" cy="290" r="134"/></clipPath>
      <radialGradient id="${id}-shade" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
        <stop offset="48%" stop-color="#ffffff" stop-opacity="0.02"/>
        <stop offset="82%" stop-color="#000000" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.46"/>
      </radialGradient>
    </defs>
    ${renderBg(design.background)}
    <ellipse cx="250" cy="434" rx="108" ry="18" fill="rgba(0,0,0,0.34)"/>
    <g clip-path="url(#${id}-clip)">
      ${flagLayer}
      <circle cx="250" cy="290" r="134" fill="url(#${id}-shade)"/>
      <ellipse cx="204" cy="212" rx="46" ry="22" fill="#ffffff" opacity="0.26" transform="rotate(-28 204 212)"/>
    </g>
    <circle cx="250" cy="290" r="134" fill="none" stroke="#0d1726" stroke-width="10"/>
    ${renderEyes(design.eyeStyle, design.eyeSize, design.eyeTilt)}
    ${renderAccessory(design.accessory)}
    ${renderSpeech(design.speechText)}
  </svg>`;
}

export async function fetchFlagAsDataUrl(iso2: string): Promise<string> {
  const { getFlagUrl } = await import('./geo');
  return getFlagUrl(iso2);
}
