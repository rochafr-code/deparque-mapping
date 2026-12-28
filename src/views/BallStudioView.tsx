import { BookmarkPlus, Download, Redo2, RotateCcw, Search, Undo2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FlagBadge } from '../components/FlagBadge';
import { SubHeader } from '../components/TopBar';
import { CONTINENTS } from '../data/achievements';
import { COUNTRIES } from '../data/countries';
import type { ContinentId, CountryballDesign, FlagDesign } from '../types';
import {
  ACCESSORIES,
  BALL_BACKGROUNDS,
  buildCountryballSvg,
  DEFAULT_BALL,
  EYE_STYLES,
} from '../utils/countryballSvg';
import { downloadSvgAsPng, flagSvgToDataUrl } from '../utils/flagSvg';
import { getFlagUrl, normalizeText } from '../utils/geo';

interface BallStudioViewProps {
  savedFlags: FlagDesign[];
  initialCountryIso2?: string | null;
  initialCustomFlagId?: string | null;
  initialBall?: CountryballDesign | null;
  onSaveBall: (ball: CountryballDesign) => void;
  onNotify: (msg: string) => void;
  onBack: () => void;
}

type BallTab = 'pais' | 'olhos' | 'acessorios' | 'cena';

export function BallStudioView({
  savedFlags,
  initialCountryIso2,
  initialCustomFlagId,
  initialBall,
  onSaveBall,
  onNotify,
  onBack,
}: BallStudioViewProps) {
  const [design, setDesign] = useState<CountryballDesign>(() => {
    if (initialBall) return { ...initialBall };
    if (initialCustomFlagId) {
      return {
        ...DEFAULT_BALL,
        id: `ball-${Date.now()}`,
        sourceType: 'custom-flag',
        customFlagId: initialCustomFlagId,
      };
    }
    return {
      ...DEFAULT_BALL,
      id: `ball-${Date.now()}`,
      countryIso2: initialCountryIso2 || 'br',
    };
  });
  const [past, setPast] = useState<CountryballDesign[]>([]);
  const [future, setFuture] = useState<CountryballDesign[]>([]);
  const [tab, setTab] = useState<BallTab>('pais');
  const [continent, setContinent] = useState<ContinentId | 'Todos'>('Todos');
  const [search, setSearch] = useState('');
  const flagDataUrl = useMemo(
    () => (design.sourceType === 'country' ? getFlagUrl(design.countryIso2) : ''),
    [design.sourceType, design.countryIso2]
  );

  const update = (patch: Partial<CountryballDesign>) => {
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
    setDesign({ ...DEFAULT_BALL, id: `ball-${Date.now()}`, name: design.name });
  };

  const activeCustomFlag = useMemo(
    () => (design.sourceType === 'custom-flag' ? savedFlags.find((f) => f.id === design.customFlagId) : undefined),
    [design.sourceType, design.customFlagId, savedFlags]
  );

  const svgStr = useMemo(
    () => buildCountryballSvg(design, { flagDataUrl, customFlag: activeCustomFlag }),
    [design, flagDataUrl, activeCustomFlag]
  );

  const previewDataUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`,
    [svgStr]
  );

  const filteredCountries = useMemo(() => {
    const q = normalizeText(search);
    return COUNTRIES.filter((c) => {
      if (continent !== 'Todos' && c.continent !== continent) return false;
      if (!q) return true;
      return normalizeText(c.name).includes(q);
    });
  }, [continent, search]);

  const handleSave = () => {
    const saved: CountryballDesign = { ...design, id: `ball-${Date.now()}`, createdAt: new Date().toISOString() };
    onSaveBall(saved);
    setDesign(saved);
    onNotify('Countryball salvo na galeria! 🎨');
  };

  const handleDownload = async () => {
    try {
      const slug = (design.name || 'countryball')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'countryball';
      await downloadSvgAsPng(svgStr, `${slug}.png`, 1000, 1000);
      onNotify('Countryball PNG baixado!');
    } catch {
      onNotify('Erro ao exportar PNG.');
    }
  };

  return (
    <div className="page-scroll view-enter">
      <SubHeader title="Estúdio Countryball" subtitle={`${COUNTRIES.length} países + suas bandeiras criadas`} onBack={onBack} />

      <input
        type="text"
        className="text-input"
        value={design.name}
        maxLength={32}
        onChange={(e) => setDesign((d) => ({ ...d, name: e.target.value }))}
        placeholder="Nome do personagem"
      />

      <div className="studio-preview-box">
        <img
          src={previewDataUrl}
          alt={design.name || 'Countryball'}
          style={{
            width: '100%',
            maxWidth: 268,
            aspectRatio: '1 / 1',
            borderRadius: 18,
          }}
        />
        <div className="studio-toolbar">
          <button type="button" className="btn-ghost btn-sm tap-scale" onClick={undo} disabled={past.length === 0}>
            <Undo2 size={15} />
          </button>
          <button type="button" className="btn-ghost btn-sm tap-scale" onClick={redo} disabled={future.length === 0}>
            <Redo2 size={15} />
          </button>
          <button type="button" className="btn-ghost btn-sm tap-scale" onClick={reset}>
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      <div className="grid-2">
        <button type="button" className="btn-primary btn-sm tap-scale" onClick={handleSave}>
          <BookmarkPlus size={16} /> Salvar
        </button>
        <button type="button" className="btn-secondary btn-sm tap-scale" onClick={handleDownload}>
          <Download size={16} /> Baixar PNG
        </button>
      </div>

      <div className="segmented" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {([
          { id: 'pais', label: 'País' },
          { id: 'olhos', label: 'Olhos' },
          { id: 'acessorios', label: 'Itens' },
          { id: 'cena', label: 'Cena' },
        ] as { id: BallTab; label: string }[]).map((t) => (
          <button
            key={t.id}
            type="button"
            className={`segmented-btn ${tab === t.id ? 'active' : ''}`}
            style={{ fontSize: '0.78rem', padding: '8px 4px' }}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: PAÍS / BANDEIRA */}
      {tab === 'pais' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {savedFlags.length > 0 && (
            <div>
              <div className="small muted" style={{ fontWeight: 800, marginBottom: 7 }}>
                Suas Bandeiras Criadas ({savedFlags.length})
              </div>
              <div className="chip-scroll">
                {savedFlags.map((fl) => (
                  <button
                    key={fl.id}
                    type="button"
                    className={`country-pill tap-scale ${design.sourceType === 'custom-flag' && design.customFlagId === fl.id ? 'selected' : ''}`}
                    onClick={() => update({ sourceType: 'custom-flag', customFlagId: fl.id })}
                  >
                    <img src={flagSvgToDataUrl(fl, 45, 30)} alt={fl.name} width={22} height={15} style={{ borderRadius: 3 }} />
                    <span>{fl.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="search-box">
            <Search size={16} color="#6c87aa" />
            <input
              type="text"
              placeholder="Buscar país..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="chip-scroll">
            <button
              type="button"
              className={`filter-pill ${continent === 'Todos' ? 'active' : ''}`}
              onClick={() => setContinent('Todos')}
            >
              Todos
            </button>
            {CONTINENTS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`filter-pill ${continent === c.id ? 'active' : ''}`}
                onClick={() => setContinent(c.id)}
              >
                {c.short}
              </button>
            ))}
          </div>

          <div className="country-pills-grid">
            {filteredCountries.map((c) => (
              <button
                key={c.iso2}
                type="button"
                className={`country-pill tap-scale ${design.sourceType === 'country' && design.countryIso2 === c.iso2 ? 'selected' : ''}`}
                onClick={() => update({ sourceType: 'country', countryIso2: c.iso2 })}
              >
                <FlagBadge iso2={c.iso2} width={20} height={15} />
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB: OLHOS */}
      {tab === 'olhos' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="layout-grid">
            {EYE_STYLES.map((e) => (
              <button
                key={e.id}
                type="button"
                className={`layout-btn tap-scale ${design.eyeStyle === e.id ? 'active' : ''}`}
                onClick={() => update({ eyeStyle: e.id })}
              >
                <span style={{ fontSize: '1.5rem' }}>{e.emoji}</span>
                <span>{e.label}</span>
              </button>
            ))}
          </div>

          <div className="slider-row">
            <div className="slider-label">
              <span>Tamanho dos olhos</span>
              <span style={{ color: 'var(--mint)' }}>{Math.round(design.eyeSize * 100)}%</span>
            </div>
            <input
              type="range"
              min={75}
              max={135}
              value={Math.round(design.eyeSize * 100)}
              onChange={(e) => update({ eyeSize: Number(e.target.value) / 100 })}
            />
          </div>

          <div className="slider-row">
            <div className="slider-label">
              <span>Inclinação</span>
              <span style={{ color: 'var(--mint)' }}>{design.eyeTilt}°</span>
            </div>
            <input
              type="range"
              min={-18}
              max={18}
              value={design.eyeTilt}
              onChange={(e) => update({ eyeTilt: Number(e.target.value) })}
            />
          </div>
        </div>
      )}

      {/* TAB: ACESSÓRIOS */}
      {tab === 'acessorios' && (
        <div className="card">
          <div className="layout-grid">
            {ACCESSORIES.map((a) => (
              <button
                key={a.id}
                type="button"
                className={`layout-btn tap-scale ${design.accessory === a.id ? 'active' : ''}`}
                onClick={() => update({ accessory: a.id })}
              >
                <span style={{ fontSize: '1.55rem' }}>{a.emoji}</span>
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CENA & FALA */}
      {tab === 'cena' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="small muted" style={{ fontWeight: 800, marginBottom: 8 }}>Cenário de Fundo</div>
            <div className="grid-2">
              {BALL_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  className={`layout-btn tap-scale ${design.background === bg.id ? 'active' : ''}`}
                  style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 10, padding: 10 }}
                  onClick={() => update({ background: bg.id })}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: bg.css === 'transparent' ? 'repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%) 50% / 12px 12px' : bg.css,
                      border: '1px solid rgba(255,255,255,0.2)',
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: '0.84rem' }}>{bg.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="small muted" style={{ fontWeight: 800, marginBottom: 6 }}>Balão de Fala (opcional)</div>
            <input
              type="text"
              className="text-input"
              maxLength={24}
              placeholder='Ex: "Oi, mundo!"'
              value={design.speechText}
              onChange={(e) => setDesign((d) => ({ ...d, speechText: e.target.value }))}
            />
          </div>
        </div>
      )}
    </div>
  );
}
