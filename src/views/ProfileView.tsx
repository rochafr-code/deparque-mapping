import { ChevronRight, Download, Edit3, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { FlagBadge } from '../components/FlagBadge';
import { ACHIEVEMENTS, AVATAR_OPTIONS, CONTINENTS } from '../data/achievements';
import { COUNTRIES } from '../data/countries';
import type { AppState, QuizCategory, UserProfile } from '../types';
import { getBadgeProgress, getRankInfo } from '../utils/store';

interface ProfileViewProps {
  state: AppState;
  onUpdateProfile: (profile: UserProfile) => void;
  onToggleSound: () => void;
  onOpenReview: () => void;
  onResetAll: () => void;
  onExportBackup: () => void;
}

const MODE_LABELS: Record<QuizCategory, string> = {
  diario: 'Desafio do Dia',
  capitais: 'Capitais',
  bandeiras: 'Bandeiras',
  continentes: 'Continentes',
  populacao: 'População & Área',
  curiosidades: 'Curiosidades',
  misto: 'Misto',
  sobrevivencia: 'Sobrevivência',
  duelo: 'Maior ou Menor?',
};

export function ProfileView({
  state,
  onUpdateProfile,
  onToggleSound,
  onOpenReview,
  onResetAll,
  onExportBackup,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [draftName, setDraftName] = useState(state.profile.name);
  const [draftIso, setDraftIso] = useState(state.profile.avatarIso2);

  const { current: rank, next: nextRank, progress: rankPct } = getRankInfo(state.xp);
  const accuracy = state.totalAnswered > 0 ? Math.round((state.totalCorrectAnswers / state.totalAnswered) * 100) : 0;

  const saveEdit = () => {
    const clean = draftName.trim() || 'Explorador';
    onUpdateProfile({ ...state.profile, name: clean, avatarIso2: draftIso });
    setEditing(false);
  };

  return (
    <div className="page-scroll view-enter">
      {/* Explorer Header Card */}
      <div className="card card-mint-border" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="flex-between">
          <div className="flex-row" style={{ gap: 12 }}>
            <div style={{ position: 'relative' }}>
              <FlagBadge iso2={state.profile.avatarIso2} width={54} height={40} style={{ borderRadius: 10 }} />
              <span style={{ position: 'absolute', bottom: -6, right: -6, fontSize: '1.1rem' }}>{rank.icon}</span>
            </div>
            <div>
              <h1 style={{ fontSize: '1.28rem' }}>{state.profile.name}</h1>
              <div className="small" style={{ color: 'var(--mint)', fontWeight: 800 }}>
                Nível {rank.level} · {rank.title}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn-ghost btn-sm tap-scale"
            onClick={() => {
              setDraftName(state.profile.name);
              setDraftIso(state.profile.avatarIso2);
              setEditing(true);
            }}
          >
            <Edit3 size={14} /> Editar
          </button>
        </div>

        <div>
          <div className="flex-between small muted" style={{ marginBottom: 5, fontWeight: 700 }}>
            <span>{state.xp} XP</span>
            <span>{rank.level === nextRank.level ? 'Nível máximo!' : `Próximo: ${nextRank.title} (${nextRank.minXp} XP)`}</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${Math.max(4, rankPct)}%` }} />
          </div>
        </div>
      </div>

      {/* 4 Main Stats */}
      <div className="stats-4-grid">
        <div className="stat-tile">
          <span className="stat-tile-value" style={{ color: 'var(--amber)' }}>⭐ {state.xp}</span>
          <span className="stat-tile-label">Pontos totais</span>
        </div>
        <div className="stat-tile">
          <span className="stat-tile-value" style={{ color: 'var(--coral)' }}>🔥 {state.streak}</span>
          <span className="stat-tile-label">Sequência (rec: {state.bestStreak})</span>
        </div>
        <div className="stat-tile">
          <span className="stat-tile-value" style={{ color: 'var(--mint)' }}>
            {state.visitedCountries.length}/{COUNTRIES.length}
          </span>
          <span className="stat-tile-label">Países explorados</span>
        </div>
        <div className="stat-tile">
          <span className="stat-tile-value" style={{ color: 'var(--cyan)' }}>{accuracy}%</span>
          <span className="stat-tile-label">Precisão ({state.totalAnswered} resp.)</span>
        </div>
      </div>

      {/* Review Missed Questions Link */}
      <button type="button" className="row-card tap-scale" onClick={onOpenReview}>
        <div className="row-card-left">
          <div className="row-icon" style={{ background: 'rgba(255, 184, 48, 0.14)' }}>📝</div>
          <div>
            <div className="row-title">Revisar questões erradas</div>
            <div className="row-sub">
              {state.missedQuestions.length === 0
                ? 'Nenhuma pendente no momento'
                : `${state.missedQuestions.length} para praticar e dominar`}
            </div>
          </div>
        </div>
        <ChevronRight size={18} color="#6c87aa" />
      </button>

      {/* Progress by Continent */}
      <div className="section-header">
        <span className="section-title">Progresso por Continente</span>
      </div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {CONTINENTS.map((ct) => {
          const allIn = COUNTRIES.filter((c) => c.continent === ct.id);
          const doneIn = allIn.filter((c) => state.visitedCountries.includes(c.iso2)).length;
          const pct = Math.round((doneIn / Math.max(allIn.length, 1)) * 100);
          return (
            <div key={ct.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div className="flex-between small">
                <span style={{ fontWeight: 700 }}>{ct.emoji} {ct.id}</span>
                <span className="muted" style={{ fontWeight: 700 }}>{doneIn}/{allIn.length}</span>
              </div>
              <div className="progress-track" style={{ height: 7 }}>
                <div className="progress-fill" style={{ width: `${pct}%`, background: ct.color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 12 Achievements */}
      <div className="section-header">
        <span className="section-title">
          Conquistas ({state.unlockedBadges.length}/{ACHIEVEMENTS.length})
        </span>
      </div>
      <div className="badges-grid">
        {ACHIEVEMENTS.map((b) => {
          const unlocked = state.unlockedBadges.includes(b.id);
          const prog = Math.min(b.target, getBadgeProgress(state, b.id));
          return (
            <div key={b.id} className={`badge-card ${unlocked ? 'unlocked' : ''}`}>
              <div className="badge-icon">{unlocked ? b.icon : '🔒'}</div>
              <div className="badge-title">{b.title}</div>
              <div className="badge-desc">{b.description}</div>
              {!unlocked && b.target > 1 && (
                <span className="small muted" style={{ fontSize: '0.64rem', fontWeight: 800 }}>
                  {prog}/{b.target}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent History */}
      <div className="section-header">
        <span className="section-title">Histórico Recente</span>
      </div>
      {state.history.length === 0 ? (
        <div className="card small muted" style={{ textAlign: 'center' }}>
          Jogue um desafio para começar seu histórico!
        </div>
      ) : (
        <div className="list-stack" style={{ gap: 8 }}>
          {state.history.slice(0, 8).map((h) => (
            <div key={h.id} className="card card-tight flex-between">
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{MODE_LABELS[h.mode]}</div>
                <div className="small muted">
                  {h.correct}/{h.total} acertos · {new Date(h.date).toLocaleDateString('pt-BR')}
                </div>
              </div>
              <span className="chip chip-amber">+{h.score} XP</span>
            </div>
          ))}
        </div>
      )}

      {/* Preferences & Data */}
      <div className="section-header">
        <span className="section-title">Configurações</span>
      </div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="button" className="btn-secondary btn-sm tap-scale" style={{ justifyContent: 'space-between' }} onClick={onToggleSound}>
          <span>Efeitos sonoros</span>
          {state.soundEnabled ? <Volume2 size={16} color="#24E4B5" /> : <VolumeX size={16} color="#6c87aa" />}
        </button>
        <button type="button" className="btn-secondary btn-sm tap-scale" style={{ justifyContent: 'space-between' }} onClick={onExportBackup}>
          <span>Exportar backup (JSON)</span>
          <Download size={16} />
        </button>
        <button
          type="button"
          className="btn-secondary btn-danger btn-sm tap-scale"
          style={{ justifyContent: 'space-between' }}
          onClick={() => setConfirmReset(true)}
        >
          <span>Zerar progresso</span>
          <RotateCcw size={16} />
        </button>
        <p className="small muted" style={{ textAlign: 'center', marginTop: 2 }}>
          Todo seu progresso fica salvo localmente neste aparelho. 100% gratuito!
        </p>
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.22rem' }}>Editar perfil</h2>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="small muted" style={{ fontWeight: 700 }}>Seu nome</span>
              <input
                type="text"
                className="text-input"
                maxLength={22}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
              />
            </label>
            <div>
              <div className="small muted" style={{ fontWeight: 700, marginBottom: 8 }}>Bandeira de destaque</div>
              <div className="flex-row flex-wrap">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av.iso2}
                    type="button"
                    className={`tap-scale ${draftIso === av.iso2 ? 'country-pill selected' : 'country-pill'}`}
                    onClick={() => setDraftIso(av.iso2)}
                  >
                    <FlagBadge iso2={av.iso2} width={22} height={16} />
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-row">
              <button type="button" className="btn-secondary btn-sm tap-scale" style={{ flex: 1 }} onClick={() => setEditing(false)}>
                Cancelar
              </button>
              <button type="button" className="btn-primary btn-sm tap-scale" style={{ flex: 1 }} onClick={saveEdit}>
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Reset Modal */}
      {confirmReset && (
        <div className="modal-backdrop" onClick={() => setConfirmReset(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.2rem' }}>Zerar todo o progresso?</h2>
            <p className="small muted">
              Isso apaga XP, sequência, conquistas, países visitados e sua galeria salva neste aparelho.
            </p>
            <div className="flex-row">
              <button type="button" className="btn-secondary btn-sm tap-scale" style={{ flex: 1 }} onClick={() => setConfirmReset(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn-primary btn-sm tap-scale"
                style={{ flex: 1, background: 'var(--danger)', color: '#fff' }}
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
              >
                Zerar tudo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
