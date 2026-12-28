import { CalendarCheck, ChevronRight, Globe2, Trophy } from 'lucide-react';
import { FlagBadge } from '../components/FlagBadge';
import { HomeTopBar } from '../components/TopBar';
import { COUNTRIES } from '../data/countries';
import type { AppState, Difficulty, MapMode, QuizCategory, RouteName } from '../types';
import { formatPopulation, getCountryOfDay, todayKey } from '../utils/geo';
import { getRankInfo } from '../utils/store';

interface HomeViewProps {
  state: AppState;
  onNavigate: (route: RouteName) => void;
  onOpenMap: (mode?: MapMode, countryIso2?: string) => void;
  onStartQuiz: (category: QuizCategory, difficulty: Difficulty, count: number) => void;
  onToggleSound: () => void;
}

export function HomeView({
  state,
  onNavigate,
  onOpenMap,
  onStartQuiz,
  onToggleSound,
}: HomeViewProps) {
  const dailyDone = state.dailyCompletedDate === todayKey();
  const countryOfDay = getCountryOfDay();
  const { current: rank, progress: rankPct } = getRankInfo(state.xp);
  const atlasPct = Math.round((state.visitedCountries.length / COUNTRIES.length) * 100);

  return (
    <div className="page-scroll view-enter">
      <HomeTopBar
        name={state.profile.name}
        streak={state.streak}
        xp={state.xp}
        soundEnabled={state.soundEnabled}
        onToggleSound={onToggleSound}
        onOpenProfile={() => onNavigate('profile')}
      />

      <h1 className="hero-greeting">O que vamos explorar hoje? 🌍</h1>

      {/* 2x2 Mint Hero Cards (improved over reference) */}
      <div className="hero-grid">
        <button type="button" className="hero-card tap-scale" onClick={() => onOpenMap('explore')}>
          <div className="hero-card-icon">🗺️</div>
          <div>
            <div className="hero-card-title">Explorar mapas</div>
            <div className="hero-card-desc">{COUNTRIES.length} países e comparar</div>
          </div>
        </button>

        <button type="button" className="hero-card tap-scale" onClick={() => onNavigate('flag-studio')}>
          <div className="hero-card-icon">🏳️</div>
          <div>
            <div className="hero-card-title">Desenhar bandeiras</div>
            <div className="hero-card-desc">12 layouts e emblemas</div>
          </div>
        </button>

        <button type="button" className="hero-card tap-scale" onClick={() => onNavigate('ball-studio')}>
          <div className="hero-card-icon">🔴</div>
          <div>
            <div className="hero-card-title">Criar Countryballs</div>
            <div className="hero-card-desc">Olhos, itens e falas</div>
          </div>
        </button>

        <button type="button" className="hero-card tap-scale" onClick={() => onNavigate('quiz-hub')}>
          <div className="hero-card-icon">🏆</div>
          <div>
            <div className="hero-card-title">Desafios de geografia</div>
            <div className="hero-card-desc">Quizzes, duelo e vidas</div>
          </div>
        </button>
      </div>

      {/* Daily Challenge Card */}
      <div className={`card daily-card ${dailyDone ? '' : 'card-mint-border'}`}>
        <div className="daily-top">
          <div className={`daily-badge-icon ${dailyDone ? 'done' : ''}`}>
            {dailyDone ? <CalendarCheck size={26} /> : <Trophy size={26} />}
          </div>
          <div style={{ flex: 1 }}>
            <div className="flex-between">
              <div className="row-title" style={{ fontSize: '1.08rem' }}>Desafio do dia</div>
              <span className={`chip ${dailyDone ? 'chip-mint' : 'chip-coral'}`}>
                {dailyDone ? 'Feito hoje ✓' : '7 perguntas'}
              </span>
            </div>
            <div className="row-sub" style={{ marginTop: 3 }}>
              {dailyDone
                ? `Sequência ativa de ${state.streak} dia(s)! Quer tentar superar seu recorde?`
                : 'Perguntas variadas de hoje. Ganhe XP e mantenha sua sequência!'}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary tap-scale"
          onClick={() => onStartQuiz('diario', 'medio', 7)}
        >
          <span>{dailyDone ? 'Jogar novamente' : 'Começar agora'}</span>
          <ChevronRight size={18} />
        </button>
      </div>

      {/* País do Dia Spotlight (NEW!) */}
      <div className="section-header">
        <span className="section-title">País do Dia</span>
        <button type="button" className="section-link" onClick={() => onOpenMap('explore', countryOfDay.iso2)}>
          Ver no mapa
        </button>
      </div>

      <button
        type="button"
        className="card spotlight-card tap-scale"
        onClick={() => onOpenMap('explore', countryOfDay.iso2)}
      >
        <FlagBadge iso2={countryOfDay.iso2} width={58} height={44} />
        <div className="spotlight-meta">
          <div className="flex-between">
            <div className="row-title">{countryOfDay.name}</div>
            <span className="chip chip-cyan">{countryOfDay.capital}</span>
          </div>
          <p className="small muted" style={{ marginTop: 4, lineHeight: 1.35 }}>
            {countryOfDay.fact}
          </p>
          <div className="small" style={{ color: 'var(--mint)', fontWeight: 700, marginTop: 5 }}>
            {countryOfDay.continent} · {formatPopulation(countryOfDay.population)} hab.
          </div>
        </div>
      </button>

      {/* Compact Atlas & Rank Progress */}
      <button
        type="button"
        className="card card-tight tap-scale"
        style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 10 }}
        onClick={() => onNavigate('profile')}
      >
        <div className="flex-between">
          <div className="flex-row">
            <Globe2 size={18} color="#24E4B5" />
            <span className="row-title" style={{ fontSize: '0.95rem' }}>
              {rank.icon} Nível {rank.level} · {rank.title}
            </span>
          </div>
          <span className="small" style={{ color: 'var(--mint)', fontWeight: 800 }}>
            {state.visitedCountries.length}/{COUNTRIES.length} países ({atlasPct}%)
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${Math.max(4, rankPct)}%` }} />
        </div>
      </button>
    </div>
  );
}
