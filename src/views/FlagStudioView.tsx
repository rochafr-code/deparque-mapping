import { BookmarkPlus, Download, Redo2, RotateCcw, Shuffle, Sparkles, Undo2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SubHeader } from '../components/TopBar';
import type { FlagDesign } from '../types';
import {
  buildFlagSvg,
  DEFAULT_FLAG,
  downloadRawSvg,
  downloadSvgAsPng,
  FLAG_LAYOUTS,
  FLAG_PALETTE,
  FLAG_SHAPES,
  FLAG_SYMBOLS,
  flagSvgToDataUrl,
  randomFlag,
} from '../utils/flagSvg';

interface FlagStudioViewProps {
  initialFlag?: FlagDesign | null;
  onSaveFlag: (flag: FlagDesign) => void;
  onSendToBall: (flag: FlagDesign) => void;
  onNotify: (msg: string) => void;
  onBack: () => void;
}

type StudioTab = 'base' | 'shape' | 'symbol';

export function FlagStudioView({
  initialFlag,
  onSaveFlag,
  onSendToBall,
  onNotify,
  onBack,
}: FlagStudioViewProps) {
  const [design, setDesign] = useState<FlagDesign>(() =>
    initialFlag ? { ...initialFlag } : { ...DEFAULT_FLAG, id: `flag-${Date.now()}` }
  );
  const [past, setPast] = useState<FlagDesign[]>([]);
  const [future, setFuture] = useState<FlagDesign[]>([]);
  const [tab, setTab] = useState<StudioTab>('base');

  const update = (patch: Partial<FlagDesign>) => {
    setPast((p) => [...p.slice(-20), design]);
    setFuture([]);
    setDesign((prev) => ({ ...prev, ...patch }));
  };

  const undo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setFuture((f) => [design, ...f]);
    setPast((p) => p.slice(0, -1));
    setDesign(prev);
  };

  const redo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setPast((p) => [...p, design]);
    setFuture((f) => f.slice(1));
    setDesign(next);
  };

  const reset = () => {
    setPast((p) => [...p.slice(-20), design]);
    setFuture([]);
    setDesign({ ...DEFAULT_FLAG, id: `flag-${Date.now()}`, name: design.name });
  };

  const svgStr = useMemo(() => buildFlagSvg(design, 600, 400), [design]);
  const previewUrl = useMemo(() => flagSvgToDataUrl(design, 600, 400), [design]);

  const slugName = (design.name || 'bandeira')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'bandeira';

  const handleSave = () => {
    const saved: FlagDesign = { ...design, id: `flag-${Date.now()}`, createdAt: new Date().toISOString() };
    onSaveFlag(saved);
    setDesign(saved);
    onNotify('Bandeira salva na sua galeria! 🏳️');
  };

  const handlePng = async () => {
    try {
      await downloadSvgAsPng(svgStr, `${slugName}.png`, 1200, 800);
      onNotify('PNG em alta resolução baixado!');
    } catch {
      onNotify('Não foi possível exportar o PNG.');
    }
  };

  const handleSvg = () => {
    downloadRawSvg(svgStr, `${slugName}.svg`);
    onNotify('Arquivo SVG baixado!');
  };

  const handleSendToBall = () => {
    const saved: FlagDesign = { ...design, id: design.id.startsWith('flag-') ? design.id : `flag-${Date.now()}`, createdAt: new Date().toISOString() };
    onSaveFlag(saved);
    onSendToBall(saved);
  };

  const needsColor2 = design.layout !== 'solid';
  const needsColor3 = !['solid', 'h-bicolor', 'v-bicolor', 'stripes-h', 'quartered'].includes(design.layout);

  return (
    <div className="page-scroll view-enter">
      <SubHeader title="Criador de Bandeiras" subtitle="12 layouts · formas · emblemas" onBack={onBack} />

      <input
        type="text"
        className="text-input"
        value={design.name}
        maxLength={32}
        onChange={(e) => setDesign((d) => ({ ...d, name: e.target.value }))}
        placeholder="Nome da sua bandeira"
        aria-label="Nome da sua bandeira"
      />

      {/* Preview Box */}
      <div className="studio-preview-box">
        <img
          src={previewUrl}
          alt={design.name || 'Prévia da bandeira'}
          style={{
            width: '100%',
            maxWidth: 330,
            aspectRatio: '3 / 2',
            borderRadius: 12,
            border: '2px solid rgba(255,255,255,0.16)',
            boxShadow: '0 14px 32px rgba(0,0,0,0.42)',
          }}
        />

        <div className="studio-toolbar">
          <button type="button" className="btn-ghost btn-sm tap-scale" onClick={undo} disabled={past.length === 0} title="Desfazer">
            <Undo2 size={15} />
          </button>
          <button type="button" className="btn-ghost btn-sm tap-scale" onClick={redo} disabled={future.length === 0} title="Refazer">
            <Redo2 size={15} />
          </button>
          <button type="button" className="btn-ghost btn-sm tap-scale" onClick={() => update(randomFlag(design))} title="Aleatório">
            <Shuffle size={15} /> Aleatória
          </button>
          <button type="button" className="btn-ghost btn-sm tap-scale" onClick={reset} title="Resetar">
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="grid-2">
        <button type="button" className="btn-primary btn-sm tap-scale" onClick={handleSave}>
          <BookmarkPlus size={16} /> Salvar na Galeria
        </button>
        <button type="button" className="btn-secondary btn-sm tap-scale" onClick={handleSendToBall}>
          <Sparkles size={16} color="#24E4B5" /> Virar Countryball
        </button>
      </div>
      <div className="grid-2">
        <button type="button" className="btn-ghost btn-sm tap-scale" onClick={handlePng}>
          <Download size={14} /> Baixar PNG (HD)
        </button>
        <button type="button" className="btn-ghost btn-sm tap-scale" onClick={handleSvg}>
          <Download size={14} /> Baixar SVG
        </button>
      </div>

      {/* Studio Tabs */}
      <div className="segmented segmented-3">
        <button type="button" className={`segmented-btn ${tab === 'base' ? 'active' : ''}`} onClick={() => setTab('base')}>
          Base
        </button>
        <button type="button" className={`segmented-btn ${tab === 'shape' ? 'active' : ''}`} onClick={() => setTab('shape')}>
          Formas
        </button>
        <button type="button" className={`segmented-btn ${tab === 'symbol' ? 'active' : ''}`} onClick={() => setTab('symbol')}>
          Símbolos
        </button>
      </div>

      {/* TAB: BASE */}
      {tab === 'base' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="small muted" style={{ fontWeight: 800 }}>Divisão / Layout</div>
          <div className="layout-grid">
            {FLAG_LAYOUTS.map((l) => {
              const miniUrl = flagSvgToDataUrl({ ...design, layout: l.id, shape: 'none', symbol: 'none' }, 90, 60);
              return (
                <button
                  key={l.id}
                  type="button"
                  className={`layout-btn tap-scale ${design.layout === l.id ? 'active' : ''}`}
                  onClick={() => update({ layout: l.id })}
                >
                  <img src={miniUrl} alt={l.label} style={{ width: '100%', aspectRatio: '3/2', borderRadius: 4 }} />
                  <span>{l.label}</span>
                </button>
              );
            })}
          </div>

          <ColorPickerRow
            label="Cor Principal"
            value={design.color1}
            onChange={(color1) => update({ color1 })}
          />
          {needsColor2 && (
            <ColorPickerRow
              label="Cor Secundária"
              value={design.color2}
              onChange={(color2) => update({ color2 })}
            />
          )}
          {needsColor3 && (
            <ColorPickerRow
              label="Terceira Cor"
              value={design.color3}
              onChange={(color3) => update({ color3 })}
            />
          )}
        </div>
      )}

      {/* TAB: SHAPE */}
      {tab === 'shape' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="small muted" style={{ fontWeight: 800 }}>Forma Geométrica</div>
          <div className="flex-row flex-wrap">
            {FLAG_SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`filter-pill tap-scale ${design.shape === s.id ? 'active-mint' : ''}`}
                onClick={() => update({ shape: s.id })}
              >
                {s.label}
              </button>
            ))}
          </div>

          {design.shape !== 'none' && (
            <>
              <ColorPickerRow
                label="Cor da Forma"
                value={design.shapeColor}
                onChange={(shapeColor) => update({ shapeColor })}
              />
              <SliderRow label="Tamanho" value={design.shapeSize} min={20} max={95} suffix="%" onChange={(shapeSize) => update({ shapeSize })} />
              <SliderRow label="Posição Horizontal" value={design.shapeX} min={15} max={85} suffix="%" onChange={(shapeX) => update({ shapeX })} />
              <SliderRow label="Posição Vertical" value={design.shapeY} min={15} max={85} suffix="%" onChange={(shapeY) => update({ shapeY })} />
              <SliderRow label="Rotação" value={design.shapeRotate} min={-180} max={180} suffix="°" onChange={(shapeRotate) => update({ shapeRotate })} />
            </>
          )}
        </div>
      )}

      {/* TAB: SYMBOL */}
      {tab === 'symbol' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="small muted" style={{ fontWeight: 800 }}>Emblema / Símbolo Central</div>
          <div className="flex-row flex-wrap">
            {FLAG_SYMBOLS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`filter-pill tap-scale ${design.symbol === s.id ? 'active-mint' : ''}`}
                onClick={() => update({ symbol: s.id })}
              >
                {s.label}
              </button>
            ))}
          </div>

          {design.symbol !== 'none' && (
            <>
              <ColorPickerRow
                label="Cor do Símbolo"
                value={design.symbolColor}
                onChange={(symbolColor) => update({ symbolColor })}
              />
              <SliderRow label="Tamanho" value={design.symbolSize} min={12} max={65} suffix="%" onChange={(symbolSize) => update({ symbolSize })} />
              <SliderRow label="Posição Horizontal" value={design.symbolX} min={15} max={85} suffix="%" onChange={(symbolX) => update({ symbolX })} />
              <SliderRow label="Posição Vertical" value={design.symbolY} min={15} max={85} suffix="%" onChange={(symbolY) => update({ symbolY })} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ColorPickerRow({ label, value, onChange }: { label: string; value: string; onChange: (c: string) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <div className="flex-between">
        <span className="small muted" style={{ fontWeight: 800 }}>{label}</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          style={{ width: 34, height: 24, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
        />
      </div>
      <div className="swatch-grid">
        {FLAG_PALETTE.map((hex) => (
          <button
            key={hex}
            type="button"
            className={`swatch tap-scale ${value.toLowerCase() === hex.toLowerCase() ? 'active' : ''}`}
            style={{ background: hex }}
            onClick={() => onChange(hex)}
            aria-label={`Cor ${hex}`}
          />
        ))}
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (n: number) => void;
}) {
  return (
    <div className="slider-row">
      <div className="slider-label">
        <span>{label}</span>
        <span style={{ color: 'var(--mint)' }}>
          {value}
          {suffix}
        </span>
      </div>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
