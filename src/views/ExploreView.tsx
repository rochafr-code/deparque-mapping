import { ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FlagBadge } from '../components/FlagBadge';
import { CONTINENTS } from '../data/achievements';
import { COUNTRIES } from '../data/countries';
import type { ContinentId, Difficulty, QuizCategory } from '../types';
import { formatArea, formatPopulation, normalizeText } from '../utils/geo';

interface ExploreViewProps {
  visitedCountries: string[];
  onStartQuiz: (category: QuizCategory, difficulty: Difficulty, count: number) => void;
  onOpenContinent: (continent: ContinentId) => void;
  onOpenCountry: (iso2: string) => void;
}

const THEMES: { id: QuizCategory; title: string; emoji: string; sub: string }[] = [
  { id: 'capitais', title: 'Capitais', emoji: '🏛️', sub: 'Teste rápido' },
  { id: 'bandeiras', title: 'Bandeiras', emoji: '🚩', sub: 'Visual e cores' },
  { id: 'continentes', title: 'Continentes', emoji: '🌍', sub: 'Localização' },
  { id: 'curiosidades', title: 'Curiosidades', emoji: '💡', sub: 'Fatos incríveis' },
];

export function ExploreView({
  visitedCountries,
  onStartQuiz,
  onOpenContinent,
  onOpenCountry,
}: ExploreViewProps) {
  const [query, setQuery] = useState('');
  const [rankTab, setRankTab] = useState<'pop' | 'area'>('pop');

  const searchResults = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return [];
    return COUNTRIES.filter(
      (c) =>
        normalizeText(c.name).includes(q) ||
        normalizeText(c.capital).includes(q) ||
        normalizeText(c.continent).includes(q) ||
        normalizeText(c.language).includes(q)
    ).slice(0, 12);
  }, [query]);

  const topCountries = useMemo(() => {
    return [...COUNTRIES]
      .sort((a, b) => (rankTab === 'pop' ? b.population - a.population : b.areaKm2 - a.areaKm2))
      .slice(0, 5);
  }, [rankTab]);

  return (
    <div className="page-scroll view-enter">
      <div>
        <h1 style={{ fontSize: '1.5rem' }}>Explorar</h1>
        <p className="small muted" style={{ marginTop: 2 }}>
          Descubra continentes, temas e recordes do planeta
        </p>
      </div>

      {/* Global Search */}
      <div className="search-box">
        <Search size={17} color="#6c87aa" />
        <input
          type="text"
          placeholder="Buscar qualquer país, capital ou idioma..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {query.trim() && (
        <div className="list-stack">
          {searchResults.length === 0 ? (
            <div className="card small muted" style={{ textAlign: 'center' }}>
              Nenhum país encontrado para "{query}".
            </div>
          ) : (
            searchResults.map((c) => (
              <button key={c.iso2} type="button" className="row-card tap-scale" onClick={() => onOpenCountry(c.iso2)}>
                <div className="row-card-left">
                  <FlagBadge iso2={c.iso2} width={38} height={28} />
                  <div>
                    <div className="row-title">{c.name}</div>
                    <div className="row-sub">
                      {c.capital} · {c.continent}
                    </div>
                  </div>
                </div>
                <ChevronRight size={18} color="#6c87aa" />
              </button>
            ))
          )}
        </div>
      )}

      {/* Themes 2x2 */}
      <div className="section-header">
        <span className="section-title">Temas Rápidos</span>
      </div>
      <div className="grid-2">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            className="card card-tight tap-scale"
            style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: 11 }}
            onClick={() => onStartQuiz(t.id, 'facil', 5)}
          >
            <div className="row-icon" style={{ width: 40, height: 40 }}>{t.emoji}</div>
            <div>
              <div className="row-title" style={{ fontSize: '0.94rem' }}>{t.title}</div>
              <div className="small muted">{t.sub}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Continents with Progress */}
      <div className="section-header">
        <span className="section-title">Continentes</span>
      </div>
      <div className="list-stack">
        {CONTINENTS.map((ct) => {
          const allIn = COUNTRIES.filter((c) => c.continent === ct.id);
          const doneIn = allIn.filter((c) => visitedCountries.includes(c.iso2)).length;
          const pct = Math.round((doneIn / Math.max(allIn.length, 1)) * 100);
          return (
            <button
              key={ct.id}
              type="button"
              className="card card-tight tap-scale"
              style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 9 }}
              onClick={() => onOpenContinent(ct.id)}
            >
              <div className="flex-between">
                <div>
                  <div className="row-title">{ct.emoji} {ct.id}</div>
                  <div className="small muted" style={{ marginTop: 2 }}>{ct.description}</div>
                </div>
                <span className="chip chip-mint">Explorar</span>
              </div>

              <div className="flex-between">
                <div className="flex-row" style={{ gap: 5 }}>
                  {ct.sampleIso2.map((iso) => (
                    <FlagBadge key={iso} iso2={iso} width={22} height={16} />
                  ))}
                </div>
                <span className="small muted" style={{ fontWeight: 700 }}>
                  {doneIn}/{allIn.length} ({pct}%)
                </span>
              </div>

              <div className="progress-track" style={{ height: 6 }}>
                <div className="progress-fill" style={{ width: `${pct}%`, background: ct.color }} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Rankings */}
      <div className="section-header">
        <span className="section-title">Rankings do Mundo</span>
      </div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="segmented segmented-2">
          <button
            type="button"
            className={`segmented-btn ${rankTab === 'pop' ? 'active' : ''}`}
            onClick={() => setRankTab('pop')}
          >
            👥 Mais Populosos
          </button>
          <button
            type="button"
            className={`segmented-btn ${rankTab === 'area' ? 'active' : ''}`}
            onClick={() => setRankTab('area')}
          >
            📐 Maiores em Área
          </button>
        </div>

        <div className="list-stack" style={{ gap: 8 }}>
          {topCountries.map((c, idx) => (
            <button
              key={c.iso2}
              type="button"
              className="flex-between tap-scale"
              style={{
                padding: '8px 10px',
                borderRadius: 12,
                background: 'rgba(7, 23, 46, 0.55)',
                width: '100%',
              }}
              onClick={() => onOpenCountry(c.iso2)}
            >
              <div className="flex-row" style={{ gap: 10 }}>
                <span style={{ width: 20, fontWeight: 800, color: idx === 0 ? 'var(--amber)' : 'var(--text-muted)' }}>
                  #{idx + 1}
                </span>
                <FlagBadge iso2={c.iso2} width={28} height={21} />
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{c.name}</span>
              </div>
              <span className="small" style={{ color: 'var(--mint)', fontWeight: 800 }}>
                {rankTab === 'pop' ? formatPopulation(c.population) : formatArea(c.areaKm2)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
