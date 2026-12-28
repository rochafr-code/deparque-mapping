import { CalendarCheck, ChevronRight, Flame, Heart, Swords, Trophy } from 'lucide-react';
import { useState } from 'react';
import { SubHeader } from '../components/TopBar';
import type { Difficulty, QuizCategory } from '../types';
import { todayKey } from '../utils/geo';

interface QuizHubViewProps {
  dailyCompletedDate: string | null;
  survivalBest: number;
  missedCount: number;
  onStartQuiz: (category: QuizCategory, difficulty: Difficulty, count: number) => void;
  onOpenReview: () => void;
  onBack: () => void;
}

const CATEGORIES: { id: QuizCategory; title: string; desc: string; icon: string }[] = [
  { id: 'capitais', title: 'Capitais do Mundo', desc: 'Você conhece as capitais?', icon: '🏛️' },
  { id: 'bandeiras', title: 'Bandeiras', desc: 'Identifique pelo visual', icon: '🚩' },
  { id: 'continentes', title: 'Continentes', desc: 'Onde fica cada país?', icon: '🌐' },
  { id: 'populacao', title: 'População & Área', desc: 'Qual país é maior?', icon: '📊' },
  { id: 'curiosidades', title: 'Curiosidades', desc: 'Monumentos e fatos reais', icon: '💡' },
  { id: 'misto', title: 'Misturar Tudo', desc: 'Rodada variada completa', icon: '🎲' },
];

export function QuizHubView({
  dailyCompletedDate,
  survivalBest,
  missedCount,
  onStartQuiz,
  onOpenReview,
  onBack,
}: QuizHubViewProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('facil');
  const [length, setLength] = useState<number>(5);
  const dailyDone = dailyCompletedDate === todayKey();

  return (
    <div className="page-scroll view-enter">
      <SubHeader title="Desafios de Geografia" subtitle="Escolha seu modo e bata recordes" onBack={onBack} />

      {/* Daily Challenge Card */}
      <button
        type="button"
        className={`card daily-card tap-scale ${dailyDone ? '' : 'card-mint-border'}`}
        onClick={() => onStartQuiz('diario', 'medio', 7)}
        style={{ textAlign: 'left', width: '100%' }}
      >
        <div className="daily-top">
          <div className={`daily-badge-icon ${dailyDone ? 'done' : ''}`}>
            {dailyDone ? <CalendarCheck size={26} /> : <Trophy size={26} />}
          </div>
          <div style={{ flex: 1 }}>
            <div className="flex-between">
              <div className="row-title" style={{ fontSize: '1.1rem' }}>Desafio do Dia</div>
              <span className={`chip ${dailyDone ? 'chip-mint' : 'chip-coral'}`}>
                {dailyDone ? 'Concluído ✓' : '7 perguntas'}
              </span>
            </div>
            <div className="row-sub" style={{ marginTop: 4 }}>
              {dailyDone
                ? 'Você já garantiu sua sequência de hoje. Toque para jogar novamente!'
                : 'Perguntas especiais do dia. Mantenha sua sequência acesa!'}
            </div>
          </div>
        </div>
      </button>

      {/* Special Modes */}
      <div className="grid-2">
        <button
          type="button"
          className="card card-tight tap-scale"
          onClick={() => onStartQuiz('sobrevivencia', difficulty, 40)}
          style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }}
        >
          <div className="flex-between">
            <Heart size={20} color="#FF6B57" fill="#FF6B57" />
            <span className="chip chip-amber">Rec: {survivalBest}</span>
          </div>
          <div className="row-title" style={{ marginTop: 2 }}>Sobrevivência</div>
          <div className="small muted">3 vidas + combo de XP!</div>
        </button>

        <button
          type="button"
          className="card card-tight tap-scale"
          onClick={() => onStartQuiz('duelo', difficulty, length)}
          style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }}
        >
          <div className="flex-between">
            <Swords size={20} color="#38BDF8" />
            <span className="chip chip-cyan">Novo</span>
          </div>
          <div className="row-title" style={{ marginTop: 2 }}>Maior ou Menor?</div>
          <div className="small muted">Duelo de população e área</div>
        </button>
      </div>

      {/* Difficulty & Length */}
      <div className="card card-tight" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="flex-between">
          <span className="small muted" style={{ fontWeight: 800 }}>Dificuldade</span>
          <span className="small" style={{ color: 'var(--amber)', fontWeight: 800 }}>
            {difficulty === 'facil' ? '10 pts/acerto' : difficulty === 'medio' ? '20 pts/acerto' : '30 pts/acerto'}
          </span>
        </div>
        <div className="segmented segmented-3">
          {([
            { id: 'facil', label: 'Fácil' },
            { id: 'medio', label: 'Médio' },
            { id: 'dificil', label: 'Difícil' },
          ] as { id: Difficulty; label: string }[]).map((d) => (
            <button
              key={d.id}
              type="button"
              className={`segmented-btn ${difficulty === d.id ? 'active' : ''}`}
              onClick={() => setDifficulty(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="flex-between">
          <span className="small muted" style={{ fontWeight: 800 }}>Tamanho da partida</span>
          <div className="flex-row">
            {[5, 10, 15].map((n) => (
              <button
                key={n}
                type="button"
                className={`filter-pill ${length === n ? 'active-mint' : ''}`}
                style={{ padding: '4px 11px' }}
                onClick={() => setLength(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Thematic Categories */}
      <div className="section-header">
        <span className="section-title">Temas</span>
        {missedCount > 0 && (
          <button type="button" className="section-link" onClick={onOpenReview}>
            Revisar erros ({missedCount})
          </button>
        )}
      </div>

      <div className="list-stack">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className="row-card tap-scale"
            onClick={() => onStartQuiz(cat.id, difficulty, length)}
          >
            <div className="row-card-left">
              <div className="row-icon">{cat.icon}</div>
              <div>
                <div className="row-title">{cat.title}</div>
                <div className="row-sub">{cat.desc}</div>
              </div>
            </div>
            <ChevronRight size={18} color="#6c87aa" />
          </button>
        ))}
      </div>

      <div className="small muted" style={{ textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 5 }}>
        <Flame size={14} color="#FF6B57" /> Combos seguidos dão bônus extra de XP!
      </div>
    </div>
  );
}
