import type { FlagDesign, FlagLayout, FlagShape, FlagSymbol } from '../types';

export const FLAG_PALETTE = [
  '#009739', '#FEDD00', '#012169', '#D52B1E', '#FFFFFF', '#111827', '#0EA5E9',
  '#F97316', '#7C3AED', '#EC4899', '#14B8A6', '#84CC16', '#92400E', '#64748B',
];

export const DEFAULT_FLAG: FlagDesign = {
  id: 'draft',
  name: 'Minha Bandeira',
  layout: 'solid',
  color1: '#009739',
  color2: '#FEDD00',
  color3: '#012169',
  shape: 'diamond',
  shapeColor: '#FEDD00',
  shapeSize: 70,
  shapeX: 50,
  shapeY: 50,
  shapeRotate: 0,
  symbol: 'globe',
  symbolColor: '#012169',
  symbolSize: 32,
  symbolX: 50,
  symbolY: 50,
  createdAt: new Date().toISOString(),
};

export const FLAG_LAYOUTS: { id: FlagLayout; label: string }[] = [
  { id: 'solid', label: 'Lisa' },
  { id: 'h-bicolor', label: '2 Faixas H' },
  { id: 'v-bicolor', label: '2 Faixas V' },
  { id: 'h-tricolor', label: 'Tricolor H' },
  { id: 'v-tricolor', label: 'Tricolor V' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'nordic-cross', label: 'Nórdica' },
  { id: 'center-cross', label: 'Cruz' },
  { id: 'saltire', label: 'Xadrez X' },
  { id: 'triangle-left', label: 'Triângulo' },
  { id: 'stripes-h', label: 'Listras' },
  { id: 'quartered', label: '4 Cantos' },
];

export const FLAG_SHAPES: { id: FlagShape; label: string }[] = [
  { id: 'none', label: 'Nenhuma' },
  { id: 'circle', label: 'Círculo' },
  { id: 'ring', label: 'Anel' },
  { id: 'diamond', label: 'Losango' },
  { id: 'star5', label: 'Estrela 5' },
  { id: 'star8', label: 'Estrela 8' },
  { id: 'crescent', label: 'Lua' },
  { id: 'triangle', label: 'Triângulo' },
  { id: 'shield', label: 'Escudo' },
  { id: 'sash', label: 'Faixa' },
];

export const FLAG_SYMBOLS: { id: FlagSymbol; label: string }[] = [
  { id: 'none', label: 'Nenhum' },
  { id: 'star', label: 'Estrela' },
  { id: 'sun', label: 'Sol' },
  { id: 'moon', label: 'Lua' },
  { id: 'heart', label: 'Coração' },
  { id: 'crown', label: 'Coroa' },
  { id: 'anchor', label: 'Âncora' },
  { id: 'leaf', label: 'Folha' },
  { id: 'bolt', label: 'Raio' },
  { id: 'mountain', label: 'Montanha' },
  { id: 'globe', label: 'Globo' },
  { id: 'cross-small', label: 'Cruz' },
];

function renderBaseMarkup(d: FlagDesign, w = 600, h = 400): string {
  const { layout, color1, color2, color3 } = d;
  switch (layout) {
    case 'solid':
      return `<rect width="${w}" height="${h}" fill="${color1}"/>`;
    case 'h-bicolor':
      return `<rect width="${w}" height="${h / 2}" fill="${color1}"/><rect y="${h / 2}" width="${w}" height="${h / 2}" fill="${color2}"/>`;
    case 'v-bicolor':
      return `<rect width="${w / 2}" height="${h}" fill="${color1}"/><rect x="${w / 2}" width="${w / 2}" height="${h}" fill="${color2}"/>`;
    case 'h-tricolor':
      return `<rect width="${w}" height="${h / 3}" fill="${color1}"/><rect y="${h / 3}" width="${w}" height="${h / 3}" fill="${color2}"/><rect y="${(2 * h) / 3}" width="${w}" height="${h / 3 + 1}" fill="${color3}"/>`;
    case 'v-tricolor':
      return `<rect width="${w / 3}" height="${h}" fill="${color1}"/><rect x="${w / 3}" width="${w / 3}" height="${h}" fill="${color2}"/><rect x="${(2 * w) / 3}" width="${w / 3 + 1}" height="${h}" fill="${color3}"/>`;
    case 'diagonal':
      return `<rect width="${w}" height="${h}" fill="${color1}"/><polygon points="0,${h} ${w},0 ${w},${h}" fill="${color2}"/><line x1="0" y1="${h}" x2="${w}" y2="0" stroke="${color3}" stroke-width="${h * 0.14}"/>`;
    case 'nordic-cross':
      return `<rect width="${w}" height="${h}" fill="${color1}"/><rect x="${w * 0.3}" width="${w * 0.13}" height="${h}" fill="${color2}"/><rect y="${h * 0.4}" width="${w}" height="${h * 0.2}" fill="${color2}"/><rect x="${w * 0.325}" width="${w * 0.08}" height="${h}" fill="${color3}"/><rect y="${h * 0.44}" width="${w}" height="${h * 0.12}" fill="${color3}"/>`;
    case 'center-cross':
      return `<rect width="${w}" height="${h}" fill="${color1}"/><rect x="${w * 0.42}" width="${w * 0.16}" height="${h}" fill="${color2}"/><rect y="${h * 0.38}" width="${w}" height="${h * 0.24}" fill="${color2}"/><rect x="${w * 0.455}" width="${w * 0.09}" height="${h}" fill="${color3}"/><rect y="${h * 0.435}" width="${w}" height="${h * 0.13}" fill="${color3}"/>`;
    case 'saltire':
      return `<rect width="${w}" height="${h}" fill="${color1}"/><line x1="0" y1="0" x2="${w}" y2="${h}" stroke="${color2}" stroke-width="${h * 0.22}"/><line x1="${w}" y1="0" x2="0" y2="${h}" stroke="${color2}" stroke-width="${h * 0.22}"/><line x1="0" y1="0" x2="${w}" y2="${h}" stroke="${color3}" stroke-width="${h * 0.11}"/><line x1="${w}" y1="0" x2="0" y2="${h}" stroke="${color3}" stroke-width="${h * 0.11}"/>`;
    case 'triangle-left':
      return `<rect width="${w}" height="${h / 2}" fill="${color1}"/><rect y="${h / 2}" width="${w}" height="${h / 2}" fill="${color2}"/><polygon points="0,0 ${w * 0.46},${h / 2} 0,${h}" fill="${color3}"/>`;
    case 'stripes-h': {
      const count = 7;
      const sh = h / count;
      return Array.from({ length: count })
        .map((_, i) => `<rect y="${i * sh}" width="${w}" height="${sh + 0.8}" fill="${i % 2 === 0 ? color1 : color2}"/>`)
        .join('');
    }
    case 'quartered':
      return `<rect width="${w / 2}" height="${h / 2}" fill="${color1}"/><rect x="${w / 2}" width="${w / 2}" height="${h / 2}" fill="${color2}"/><rect y="${h / 2}" width="${w / 2}" height="${h / 2}" fill="${color2}"/><rect x="${w / 2}" y="${h / 2}" width="${w / 2}" height="${h / 2}" fill="${color1}"/>`;
    default:
      return `<rect width="${w}" height="${h}" fill="${color1}"/>`;
  }
}

function starPoints(cx: number, cy: number, spikes: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / spikes) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function renderShapeMarkup(d: FlagDesign, w = 600, h = 400): string {
  if (d.shape === 'none') return '';
  const cx = (d.shapeX / 100) * w;
  const cy = (d.shapeY / 100) * h;
  const r = (d.shapeSize / 100) * (h * 0.55);
  const tr = d.shapeRotate ? ` transform="rotate(${d.shapeRotate} ${cx} ${cy})"` : '';
  const fill = d.shapeColor;
  switch (d.shape) {
    case 'circle':
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${tr}/>`;
    case 'ring':
      return `<circle cx="${cx}" cy="${cy}" r="${r * 0.9}" fill="none" stroke="${fill}" stroke-width="${Math.max(10, r * 0.28)}"${tr}/>`;
    case 'diamond':
      return `<polygon points="${cx},${cy - r * 0.95} ${cx + r * 1.45},${cy} ${cx},${cy + r * 0.95} ${cx - r * 1.45},${cy}" fill="${fill}"${tr}/>`;
    case 'star5':
      return `<polygon points="${starPoints(cx, cy, 5, r, r * 0.4)}" fill="${fill}"${tr}/>`;
    case 'star8':
      return `<polygon points="${starPoints(cx, cy, 8, r, r * 0.48)}" fill="${fill}"${tr}/>`;
    case 'crescent':
      return `<g${tr}><path d="M ${cx + r * 0.5} ${cy - r * 0.85} A ${r} ${r} 0 1 0 ${cx + r * 0.5} ${cy + r * 0.85} A ${r * 0.78} ${r * 0.78} 0 1 1 ${cx + r * 0.5} ${cy - r * 0.85} Z" fill="${fill}"/></g>`;
    case 'triangle':
      return `<polygon points="${cx},${cy - r} ${cx + r * 1.05},${cy + r * 0.8} ${cx - r * 1.05},${cy + r * 0.8}" fill="${fill}"${tr}/>`;
    case 'shield':
      return `<path d="M ${cx - r * 0.8} ${cy - r * 0.85} H ${cx + r * 0.8} V ${cy + r * 0.1} Q ${cx + r * 0.75} ${cy + r * 0.85} ${cx} ${cy + r * 1.08} Q ${cx - r * 0.75} ${cy + r * 0.85} ${cx - r * 0.8} ${cy + r * 0.1} Z" fill="${fill}"${tr}/>`;
    case 'sash':
      return `<rect x="${cx - w * 0.75}" y="${cy - r * 0.34}" width="${w * 1.5}" height="${r * 0.68}" fill="${fill}" transform="rotate(${d.shapeRotate || -30} ${cx} ${cy})"/>`;
    default:
      return '';
  }
}

function renderSymbolMarkup(d: FlagDesign, w = 600, h = 400): string {
  if (d.symbol === 'none') return '';
  const cx = (d.symbolX / 100) * w;
  const cy = (d.symbolY / 100) * h;
  const s = (d.symbolSize / 100) * (h * 0.65);
  const c = d.symbolColor;
  switch (d.symbol) {
    case 'star':
      return `<polygon points="${starPoints(cx, cy, 5, s, s * 0.42)}" fill="${c}"/>`;
    case 'sun': {
      const rays = Array.from({ length: 12 })
        .map((_, i) => {
          const a = (i * Math.PI) / 6;
          return `<line x1="${(cx + Math.cos(a) * s * 0.62).toFixed(1)}" y1="${(cy + Math.sin(a) * s * 0.62).toFixed(1)}" x2="${(cx + Math.cos(a) * s * 1.08).toFixed(1)}" y2="${(cy + Math.sin(a) * s * 1.08).toFixed(1)}" stroke="${c}" stroke-width="${Math.max(4, s * 0.14)}" stroke-linecap="round"/>`;
        })
        .join('');
      return `${rays}<circle cx="${cx}" cy="${cy}" r="${s * 0.52}" fill="${c}"/>`;
    }
    case 'moon':
      return `<path d="M ${cx + s * 0.45} ${cy - s * 0.85} A ${s * 0.92} ${s * 0.92} 0 1 0 ${cx + s * 0.45} ${cy + s * 0.85} A ${s * 0.7} ${s * 0.7} 0 1 1 ${cx + s * 0.45} ${cy - s * 0.85} Z" fill="${c}"/>`;
    case 'heart':
      return `<path d="M ${cx} ${cy + s * 0.85} C ${cx - s * 1.2} ${cy + s * 0.05} ${cx - s * 1.05} ${cy - s * 0.95} ${cx} ${cy - s * 0.3} C ${cx + s * 1.05} ${cy - s * 0.95} ${cx + s * 1.2} ${cy + s * 0.05} ${cx} ${cy + s * 0.85} Z" fill="${c}"/>`;
    case 'crown':
      return `<path d="M ${cx - s * 0.95} ${cy + s * 0.55} L ${cx - s * 0.95} ${cy - s * 0.45} L ${cx - s * 0.42} ${cy + s * 0.05} L ${cx} ${cy - s * 0.72} L ${cx + s * 0.42} ${cy + s * 0.05} L ${cx + s * 0.95} ${cy - s * 0.45} L ${cx + s * 0.95} ${cy + s * 0.55} Z" fill="${c}"/>`;
    case 'anchor':
      return `<g fill="none" stroke="${c}" stroke-width="${Math.max(5, s * 0.14)}" stroke-linecap="round" stroke-linejoin="round"><circle cx="${cx}" cy="${cy - s * 0.65}" r="${s * 0.2}"/><line x1="${cx}" y1="${cy - s * 0.45}" x2="${cx}" y2="${cy + s * 0.8}"/><line x1="${cx - s * 0.48}" y1="${cy - s * 0.1}" x2="${cx + s * 0.48}" y2="${cy - s * 0.1}"/><path d="M ${cx - s * 0.72} ${cy + s * 0.22} Q ${cx} ${cy + s * 1.08} ${cx + s * 0.72} ${cy + s * 0.22}"/></g>`;
    case 'leaf':
      return `<path d="M ${cx} ${cy - s * 0.9} C ${cx + s * 0.95} ${cy - s * 0.45} ${cx + s * 0.85} ${cy + s * 0.55} ${cx} ${cy + s * 0.85} C ${cx - s * 0.85} ${cy + s * 0.55} ${cx - s * 0.95} ${cy - s * 0.45} ${cx} ${cy - s * 0.9} Z" fill="${c}"/><line x1="${cx}" y1="${cy - s * 0.55}" x2="${cx}" y2="${cy + s * 0.78}" stroke="rgba(0,0,0,0.22)" stroke-width="${Math.max(3, s * 0.08)}"/>`;
    case 'bolt':
      return `<polygon points="${cx + s * 0.18},${cy - s * 0.95} ${cx - s * 0.55},${cy + s * 0.1} ${cx - s * 0.05},${cy + s * 0.1} ${cx - s * 0.22},${cy + s * 0.95} ${cx + s * 0.55},${cy - s * 0.12} ${cx + s * 0.05},${cy - s * 0.12}" fill="${c}"/>`;
    case 'mountain':
      return `<polygon points="${cx - s * 0.98},${cy + s * 0.65} ${cx - s * 0.28},${cy - s * 0.65} ${cx + s * 0.3},${cy + s * 0.65}" fill="${c}"/><polygon points="${cx - s * 0.15},${cy + s * 0.65} ${cx + s * 0.32},${cy - s * 0.28} ${cx + s * 0.98},${cy + s * 0.65}" fill="${c}" opacity="0.82"/>`;
    case 'globe':
      return `<g fill="none" stroke="${c}" stroke-width="${Math.max(4, s * 0.11)}"><circle cx="${cx}" cy="${cy}" r="${s * 0.82}"/><ellipse cx="${cx}" cy="${cy}" rx="${s * 0.4}" ry="${s * 0.82}"/><line x1="${cx - s * 0.82}" y1="${cy}" x2="${cx + s * 0.82}" y2="${cy}"/><line x1="${cx - s * 0.68}" y1="${cy - s * 0.42}" x2="${cx + s * 0.68}" y2="${cy - s * 0.42}"/><line x1="${cx - s * 0.68}" y1="${cy + s * 0.42}" x2="${cx + s * 0.68}" y2="${cy + s * 0.42}"/></g>`;
    case 'cross-small':
      return `<rect x="${cx - s * 0.22}" y="${cy - s * 0.82}" width="${s * 0.44}" height="${s * 1.64}" rx="${s * 0.06}" fill="${c}"/><rect x="${cx - s * 0.82}" y="${cy - s * 0.22}" width="${s * 1.64}" height="${s * 0.44}" rx="${s * 0.06}" fill="${c}"/>`;
    default:
      return '';
  }
}

export function buildFlagSvg(design: FlagDesign, width = 600, height = 400): string {
  const clipId = `fc-${design.id.replace(/[^a-zA-Z0-9]/g, '')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs><clipPath id="${clipId}"><rect width="${width}" height="${height}" rx="0"/></clipPath></defs>
    <g clip-path="url(#${clipId})">
      ${renderBaseMarkup(design, width, height)}
      ${renderShapeMarkup(design, width, height)}
      ${renderSymbolMarkup(design, width, height)}
    </g>
  </svg>`;
}

export function flagSvgToDataUrl(design: FlagDesign, width = 600, height = 400): string {
  const svg = buildFlagSvg(design, width, height);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function randomFlag(base: FlagDesign): FlagDesign {
  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
  const c1 = pick(FLAG_PALETTE);
  let c2 = pick(FLAG_PALETTE);
  while (c2 === c1) c2 = pick(FLAG_PALETTE);
  let c3 = pick(FLAG_PALETTE);
  while (c3 === c1 || c3 === c2) c3 = pick(FLAG_PALETTE);
  const shape = pick(FLAG_SHAPES).id;
  const symbol = pick(FLAG_SYMBOLS).id;
  return {
    ...base,
    layout: pick(FLAG_LAYOUTS).id,
    color1: c1,
    color2: c2,
    color3: c3,
    shape,
    shapeColor: pick(FLAG_PALETTE.filter((c) => c !== c1)),
    shapeSize: 55 + Math.floor(Math.random() * 26),
    shapeX: 50,
    shapeY: 50,
    shapeRotate: shape === 'sash' ? -30 : 0,
    symbol,
    symbolColor: pick(FLAG_PALETTE),
    symbolSize: 24 + Math.floor(Math.random() * 18),
    symbolX: 50,
    symbolY: 50,
  };
}

export async function downloadSvgAsPng(svgString: string, filename: string, width = 1200, height = 800): Promise<void> {
  const img = new Image();
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = (e) => reject(e);
    img.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(img, 0, 0, width, height);
  URL.revokeObjectURL(url);
  const pngUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = pngUrl;
  a.download = filename;
  a.click();
}

export function downloadRawSvg(svgString: string, filename: string): void {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
