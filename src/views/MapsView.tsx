import { CheckCircle2, Compass, Lightbulb, MapPin, Scale, Search, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FlagBadge } from '../components/FlagBadge';
import { SubHeader } from '../components/TopBar';
import { WorldMapSvg } from '../components/WorldMapSvg';
import { CONTINENTS } from '../data/achievements';
import { COUNTRIES, COUNTRY_BY_ISO2 } from '../data/countries';
import type { ContinentId, Country, MapMode } from '../types';
import { formatArea, formatDensity, formatPopulation, haversineKm, normalizeText } from '../utils/geo';

interface MapsViewProps {
  initialContinent?: ContinentId | 'Todos';
  initialCountryIso2?: string | null;
  initialMode?: MapMode;
  visitedCountries: string[];
  locateBest: number;
  onMarkVisited: (iso2: string) => void;
  onLocateHit: (streak: number) => void;
  onCompareUsed: () => void;
  onOpenBallForCountry: (iso2: string) => void;
  onBack: () => void;
  onPlaySound: (kind: 'correct' | 'wrong' | 'click') => void;
}

export function MapsView({
  initialContinent = 'Todos',
  initialCountryIso2 = null,
  initialMode = 'explore',
  visitedCountries,
  locateBest,
  onMarkVisited,
  onLocateHit,
  onCompareUsed,
  onOpenBallForCountry,
  onBack,
  onPlaySound,
}: MapsViewProps) {
  const [mode, setMode] = useState<MapMode>(initialMode);
  const [continent, setContinent] = useState<ContinentId | 'Todos'>(initialContinent);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Country | null>(
    initialCountryIso2 ? COUNTRY_BY_ISO2.get(initialCountryIso2) ?? null : COUNTRY_BY_ISO2.get('br') ?? null
  );
  const [focusCenter, setFocusCenter] = useState<[number, number] | null>(null);
  const [focusZoom, setFocusZoom] = useState(1);

  // Locate Game state
  const [locateTarget, setLocateTarget] = useState<Country>(() => COUNTRIES[Math.floor(Math.random() * 35)]);
  const [locateStreak, setLocateStreak] = useState(0);
  const [locateStatus, setLocateStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [locateFeedback, setLocateFeedback] = useState<string>('');
  const [wrongIso2, setWrongIso2] = useState<string | null>(null);

  // Compare state
  const [compareA, setCompareA] = useState<string>('br');
  const [compareB, setCompareB] = useState<string>('jp');

  useEffect(() => {
    if (initialContinent !== 'Todos') {
      const def = CONTINENTS.find((c) => c.id === initialContinent);
      if (def) {
        setFocusCenter(def.center);
        setFocusZoom(2.1);
      }
    } else if (initialCountryIso2) {
      const c = COUNTRY_BY_ISO2.get(initialCountryIso2);
      if (c) {
        setSelected(c);
        setFocusCenter([c.lng, c.lat]);
        setFocusZoom(2.4);
      }
    }
  }, [initialContinent, initialCountryIso2]);

  const filteredCountries = useMemo(() => {
    const q = normalizeText(search);
    return COUNTRIES.filter((c) => {
      if (continent !== 'Todos' && c.continent !== continent) return false;
      if (!q) return true;
      return (
        normalizeText(c.name).includes(q) ||
        normalizeText(c.capital).includes(q) ||
        normalizeText(c.language).includes(q)
      );
    });
  }, [continent, search]);

  const pickNextLocate = (cont: ContinentId | 'Todos' = continent) => {
    const pool = cont === 'Todos' ? COUNTRIES : COUNTRIES.filter((c) => c.continent === cont);
    const list = pool.length > 0 ? pool : COUNTRIES;
    let next = list[Math.floor(Math.random() * list.length)];
    if (list.length > 1 && next.iso2 === locateTarget.iso2) {
      next = list[(list.indexOf(next) + 1) % list.length];
    }
    setLocateTarget(next);
    setLocateStatus('idle');
    setLocateFeedback('');
    setWrongIso2(null);
  };

  const handleContinentSelect = (ct: ContinentId | 'Todos') => {
    onPlaySound('click');
    setContinent(ct);
    if (ct === 'Todos') {
      setFocusCenter(null);
      setFocusZoom(1);
    } else {
      const def = CONTINENTS.find((c) => c.id === ct);
      if (def) {
        setFocusCenter(def.center);
        setFocusZoom(2.1);
      }
    }
    if (mode === 'locate') {
      pickNextLocate(ct);
    }
  };

  const handleMapSelect = (country: Country) => {
    if (mode === 'explore') {
      onPlaySound('click');
      setSelected(country);
      onMarkVisited(country.iso2);
      return;
    }

    if (mode === 'locate') {
      if (locateStatus !== 'idle') return;
      if (country.iso2 === locateTarget.iso2) {
        onPlaySound('correct');
        const ns = locateStreak + 1;
        setLocateStreak(ns);
        setLocateStatus('correct');
        setLocateFeedback(`Acertou! ${country.name} (${country.capital}) 🎉`);
        onLocateHit(ns);
        onMarkVisited(country.iso2);
      } else {
        onPlaySound('wrong');
        const km = haversineKm(country.lat, country.lng, locateTarget.lat, locateTarget.lng);
        const hint = km < 1800 ? '🔥 Quase lá!' : km < 4500 ? '🌡️ Perto da região' : '❄️ Bem longe!';
        setWrongIso2(country.iso2);
        setLocateStreak(0);
        setLocateStatus('wrong');
        setLocateFeedback(`Você clicou em ${country.name} — ${km.toLocaleString('pt-BR')} km de distância. ${hint}`);
      }
      return;
    }

    if (mode === 'compare') {
      onPlaySound('click');
      setCompareB(compareA);
      setCompareA(country.iso2);
      onCompareUsed();
    }
  };

  const countryA = COUNTRY_BY_ISO2.get(compareA) ?? COUNTRIES[0];
  const countryB = COUNTRY_BY_ISO2.get(compareB) ?? COUNTRIES[1];
  const maxPop = Math.max(countryA.population, countryB.population, 1);
  const maxArea = Math.max(countryA.areaKm2, countryB.areaKm2, 1);
  const densA = countryA.population / countryA.areaKm2;
  const densB = countryB.population / countryB.areaKm2;
  const maxDens = Math.max(densA, densB, 1);

  return (
    <div className="page-scroll view-enter">
      <SubHeader
        title="Mapas Interativos"
        subtitle={`${visitedCountries.length}/${COUNTRIES.length} países explorados`}
        onBack={onBack}
      />

      {/* 3-Mode Toggle */}
      <div className="segmented segmented-3">
        <button
          type="button"
          className={`segmented-btn ${mode === 'explore' ? 'active' : ''}`}
          onClick={() => {
            setMode('explore');
            setWrongIso2(null);
            onPlaySound('click');
          }}
        >
          <Compass size={14} /> Explorar
        </button>
        <button
          type="button"
          className={`segmented-btn ${mode === 'locate' ? 'active' : ''}`}
          onClick={() => {
            setMode('locate');
            pickNextLocate(continent);
            onPlaySound('click');
          }}
        >
          <MapPin size={14} /> Localizar
        </button>
        <button
          type="button"
          className={`segmented-btn ${mode === 'compare' ? 'active' : ''}`}
          onClick={() => {
            setMode('compare');
            onCompareUsed();
            onPlaySound('click');
          }}
        >
          <Scale size={14} /> Comparar
        </button>
      </div>

      {/* Locate Target Card */}
      {mode === 'locate' && (
        <div className="card card-tight card-mint-border">
          <div className="flex-between">
            <div className="flex-row" style={{ gap: 12 }}>
              <FlagBadge iso2={locateTarget.iso2} width={44} height={33} />
              <div>
                <div className="small muted" style={{ fontWeight: 700 }}>Onde fica este país?</div>
                <div className="row-title" style={{ fontSize: '1.15rem' }}>{locateTarget.name}</div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="chip chip-amber">🔥 {locateStreak}</div>
              <div className="small muted" style={{ marginTop: 3 }}>Recorde: {locateBest}</div>
            </div>
          </div>

          {locateFeedback && (
            <div
              className="small"
              style={{
                marginTop: 10,
                padding: '8px 11px',
                borderRadius: 10,
                fontWeight: 700,
                background: locateStatus === 'correct' ? 'rgba(74, 222, 104, 0.14)' : 'rgba(248, 113, 113, 0.14)',
                color: locateStatus === 'correct' ? '#b7f9c6' : '#fecaca',
              }}
            >
              {locateFeedback}
            </div>
          )}

          {locateStatus !== 'idle' && (
            <button
              type="button"
              className="btn-primary tap-scale"
              style={{ marginTop: 10, padding: '10px 14px', fontSize: '0.9rem' }}
              onClick={() => pickNextLocate(continent)}
            >
              Próximo país
            </button>
          )}
        </div>
      )}

      {/* Continent Chips */}
      <div className="chip-scroll">
        <button
          type="button"
          className={`filter-pill ${continent === 'Todos' ? 'active' : ''}`}
          onClick={() => handleContinentSelect('Todos')}
        >
          Todos ({COUNTRIES.length})
        </button>
        {CONTINENTS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`filter-pill ${continent === c.id ? 'active' : ''}`}
            onClick={() => handleContinentSelect(c.id)}
          >
            {c.short}
          </button>
        ))}
      </div>

      {/* Real Natural Earth Vector Map */}
      <WorldMapSvg
        continentFilter={continent}
        selectedIso2={mode === 'explore' ? selected?.iso2 : mode === 'compare' ? countryA.iso2 : null}
        highlightCorrectIso2={mode === 'locate' && locateStatus !== 'idle' ? locateTarget.iso2 : null}
        highlightWrongIso2={mode === 'locate' ? wrongIso2 : null}
        visitedCountries={visitedCountries}
        onSelectCountry={handleMapSelect}
        focusCenter={focusCenter}
        focusZoom={focusZoom}
        labelMode={mode === 'locate' ? 'Localizar' : mode === 'compare' ? 'Comparar' : undefined}
      />

      {/* EXPLORE MODE: Dossier + Search */}
      {mode === 'explore' && (
        <>
          {selected && (
            <div className="card card-mint-border" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="flex-between">
                <div className="flex-row" style={{ gap: 12 }}>
                  <FlagBadge iso2={selected.iso2} width={52} height={39} />
                  <div>
                    <div className="row-title" style={{ fontSize: '1.22rem' }}>{selected.name}</div>
                    <div className="row-sub">
                      {selected.continent} · {selected.subregion}
                    </div>
                  </div>
                </div>
                <span className="chip chip-mint">
                  <CheckCircle2 size={13} /> Explorado
                </span>
              </div>

              <div className="info-grid">
                <div className="info-tile">
                  <div className="info-tile-label">Capital</div>
                  <div className="info-tile-value">{selected.capital}</div>
                </div>
                <div className="info-tile">
                  <div className="info-tile-label">População</div>
                  <div className="info-tile-value">{formatPopulation(selected.population)}</div>
                </div>
                <div className="info-tile">
                  <div className="info-tile-label">Área</div>
                  <div className="info-tile-value">{formatArea(selected.areaKm2)}</div>
                </div>
                <div className="info-tile">
                  <div className="info-tile-label">Idioma</div>
                  <div className="info-tile-value">{selected.language}</div>
                </div>
                <div className="info-tile">
                  <div className="info-tile-label">Moeda</div>
                  <div className="info-tile-value">{selected.currency}</div>
                </div>
                <div className="info-tile">
                  <div className="info-tile-label">Ponto famoso</div>
                  <div className="info-tile-value">{selected.landmark}</div>
                </div>
              </div>

              <div className="fact-box">
                <Lightbulb size={18} color="#FFB830" style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{selected.fact}</span>
              </div>

              {selected.neighbors.length > 0 && (
                <div>
                  <div className="small muted" style={{ fontWeight: 700, marginBottom: 6 }}>
                    Fronteiras / Vizinhos:
                  </div>
                  <div className="flex-row flex-wrap">
                    {selected.neighbors
                      .map((code) => COUNTRY_BY_ISO2.get(code))
                      .filter((c): c is Country => Boolean(c))
                      .map((n) => (
                        <button
                          key={n.iso2}
                          type="button"
                          className="country-pill tap-scale"
                          onClick={() => {
                            setSelected(n);
                            setFocusCenter([n.lng, n.lat]);
                            setFocusZoom(2.5);
                            onMarkVisited(n.iso2);
                            onPlaySound('click');
                          }}
                        >
                          <FlagBadge iso2={n.iso2} width={18} height={13} />
                          {n.name}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              <div className="flex-row">
                <button
                  type="button"
                  className="btn-secondary btn-sm tap-scale"
                  style={{ flex: 1 }}
                  onClick={() => onOpenBallForCountry(selected.iso2)}
                >
                  <Sparkles size={14} color="#24E4B5" /> Criar Countryball
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm tap-scale"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setCompareA(selected.iso2);
                    setCompareB(selected.iso2 === 'br' ? 'pt' : 'br');
                    setMode('compare');
                    onCompareUsed();
                  }}
                >
                  <Scale size={14} color="#38BDF8" /> Comparar
                </button>
              </div>
            </div>
          )}

          {/* Search & List */}
          <div className="search-box">
            <Search size={17} color="#6c87aa" />
            <input
              type="text"
              placeholder="Buscar país, capital ou idioma..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="country-pills-grid">
            {filteredCountries.map((c) => {
              const isSel = selected?.iso2 === c.iso2;
              const isVis = visitedCountries.includes(c.iso2);
              return (
                <button
                  key={c.iso2}
                  type="button"
                  className={`country-pill tap-scale ${isSel ? 'selected' : ''} ${isVis ? 'visited' : ''}`}
                  onClick={() => {
                    setSelected(c);
                    setFocusCenter([c.lng, c.lat]);
                    setFocusZoom(2.5);
                    onMarkVisited(c.iso2);
                    onPlaySound('click');
                  }}
                >
                  <FlagBadge iso2={c.iso2} width={20} height={15} />
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* COMPARE MODE */}
      {mode === 'compare' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="row-title">Comparador de Países ⚖️</div>
          <p className="small muted">Toque nos países no mapa ou escolha abaixo:</p>

          <div className="grid-2">
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="small" style={{ color: 'var(--mint)', fontWeight: 800 }}>País A</span>
              <select
                className="text-input"
                value={compareA}
                onChange={(e) => {
                  setCompareA(e.target.value);
                  onCompareUsed();
                }}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.iso2} value={c.iso2}>{c.name}</option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="small" style={{ color: 'var(--cyan)', fontWeight: 800 }}>País B</span>
              <select
                className="text-input"
                value={compareB}
                onChange={(e) => {
                  setCompareB(e.target.value);
                  onCompareUsed();
                }}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.iso2} value={c.iso2}>{c.name}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex-between" style={{ padding: '6px 0' }}>
            <div className="flex-row">
              <FlagBadge iso2={countryA.iso2} width={38} height={28} />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{countryA.name}</div>
                <div className="small muted">{countryA.capital}</div>
              </div>
            </div>
            <span className="muted" style={{ fontWeight: 800 }}>vs</span>
            <div className="flex-row" style={{ textAlign: 'right' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{countryB.name}</div>
                <div className="small muted">{countryB.capital}</div>
              </div>
              <FlagBadge iso2={countryB.iso2} width={38} height={28} />
            </div>
          </div>

          {/* Bars */}
          <div className="compare-row">
            <div className="flex-between small">
              <span style={{ color: 'var(--mint)', fontWeight: 800 }}>{formatPopulation(countryA.population)}</span>
              <span className="muted" style={{ fontWeight: 700 }}>População</span>
              <span style={{ color: 'var(--cyan)', fontWeight: 800 }}>{formatPopulation(countryB.population)}</span>
            </div>
            <div className="grid-2" style={{ gap: 6 }}>
              <div className="compare-bar-track" style={{ direction: 'rtl' }}>
                <div className="compare-bar-fill" style={{ width: `${(countryA.population / maxPop) * 100}%`, background: 'var(--mint)' }} />
              </div>
              <div className="compare-bar-track">
                <div className="compare-bar-fill" style={{ width: `${(countryB.population / maxPop) * 100}%`, background: 'var(--cyan)' }} />
              </div>
            </div>
          </div>

          <div className="compare-row">
            <div className="flex-between small">
              <span style={{ color: 'var(--mint)', fontWeight: 800 }}>{formatArea(countryA.areaKm2)}</span>
              <span className="muted" style={{ fontWeight: 700 }}>Área</span>
              <span style={{ color: 'var(--cyan)', fontWeight: 800 }}>{formatArea(countryB.areaKm2)}</span>
            </div>
            <div className="grid-2" style={{ gap: 6 }}>
              <div className="compare-bar-track" style={{ direction: 'rtl' }}>
                <div className="compare-bar-fill" style={{ width: `${(countryA.areaKm2 / maxArea) * 100}%`, background: 'var(--mint)' }} />
              </div>
              <div className="compare-bar-track">
                <div className="compare-bar-fill" style={{ width: `${(countryB.areaKm2 / maxArea) * 100}%`, background: 'var(--cyan)' }} />
              </div>
            </div>
          </div>

          <div className="compare-row">
            <div className="flex-between small">
              <span style={{ color: 'var(--mint)', fontWeight: 800 }}>{formatDensity(countryA)}</span>
              <span className="muted" style={{ fontWeight: 700 }}>Densidade</span>
              <span style={{ color: 'var(--cyan)', fontWeight: 800 }}>{formatDensity(countryB)}</span>
            </div>
            <div className="grid-2" style={{ gap: 6 }}>
              <div className="compare-bar-track" style={{ direction: 'rtl' }}>
                <div className="compare-bar-fill" style={{ width: `${(densA / maxDens) * 100}%`, background: 'var(--mint)' }} />
              </div>
              <div className="compare-bar-track">
                <div className="compare-bar-fill" style={{ width: `${(densB / maxDens) * 100}%`, background: 'var(--cyan)' }} />
              </div>
            </div>
          </div>

          <div className="info-grid">
            <div className="info-tile">
              <div className="info-tile-label">{countryA.name} · Idioma</div>
              <div className="info-tile-value">{countryA.language}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">{countryB.name} · Idioma</div>
              <div className="info-tile-value">{countryB.language}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">{countryA.name} · Moeda</div>
              <div className="info-tile-value">{countryA.currency}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">{countryB.name} · Moeda</div>
              <div className="info-tile-value">{countryB.currency}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
