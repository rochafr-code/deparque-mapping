import { CheckCircle2, Flame, Heart, Lightbulb, RotateCcw, Star, X, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FlagBadge } from '../components/FlagBadge';
import type { Difficulty, MissedQuestion, QuizCategory, QuizQuestion } from '../types';
import { generateQuiz } from '../utils/quizEngine';

interface QuizPlayViewProps {
  category: QuizCategory;
  difficulty: Difficulty;
  count: number;
  onFinish: (result: {
    category: QuizCategory;
    difficulty: Difficulty;
    score: number;
    correct: number;
    total: number;
    missed: MissedQuestion[];
    isSurvival: boolean;
  }) => void;
  onExit: () => void;
  onPlaySound: (kind: 'correct' | 'wrong' | 'click' | 'win') => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

const CATEGORY_TITLES: Record<QuizCategory, string> = {
  diario: 'Desafio do Dia',
  capitais: 'Capitais',
  bandeiras: 'Bandeiras',
  continentes: 'Continentes',
  populacao: 'População & Área',
  curiosidades: 'Curiosidades',
  misto: 'Misturar Tudo',
  sobrevivencia: 'Sobrevivência',
  duelo: 'Maior ou Menor?',
};

export function QuizPlayView({
  category,
  difficulty,
  count,
  onFinish,
  onExit,
  onPlaySound,
}: QuizPlayViewProps) {
  const [sessionId, setSessionId] = useState(0);
  const questions = useMemo<QuizQuestion[]>(
    () => generateQuiz(category, difficulty, count),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [category, difficulty, count, sessionId]
  );

  const isSurvival = category === 'sobrevivencia';
  const basePts = difficulty === 'facil' ? 10 : difficulty === 'medio' ? 20 : 30;

  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [missed, setMissed] = useState<MissedQuestion[]>([]);
  const [done, setDone] = useState(false);

  const current = questions[index];
  const answered = selectedIdx !== null;
  const isCorrect = answered && selectedIdx === current.correctIndex;
  const isDuel = current.options.length === 2;

  const handleAnswer = (optIdx: number) => {
    if (answered || done) return;
    setSelectedIdx(optIdx);

    if (optIdx === current.correctIndex) {
      onPlaySound('correct');
      const nextCombo = combo + 1;
      const bonus = nextCombo >= 5 ? 10 : nextCombo >= 3 ? 5 : 0;
      setCombo(nextCombo);
      setScore((s) => s + basePts + bonus);
      setCorrectCount((c) => c + 1);
    } else {
      onPlaySound('wrong');
      setCombo(0);
      setMissed((prev) => [
        ...prev,
        {
          id: `${current.id}-${Date.now()}`,
          prompt: current.prompt,
          flagIso2: current.flagIso2,
          correctLabel: current.options[current.correctIndex].label,
          fact: current.fact,
          countryIso2: current.countryIso2,
          category: current.category,
          options: current.options.map((o) => ({ label: o.label, iso2: o.iso2 })),
          correctIndex: current.correctIndex,
          addedAt: new Date().toISOString(),
        },
      ]);
      if (isSurvival) {
        setLives((l) => Math.max(0, l - 1));
      }
    }
  };

  const handleNext = () => {
    const outOfLives = isSurvival && lives <= 0;
    const isLast = index + 1 >= questions.length;
    if (outOfLives || isLast) {
      onPlaySound('win');
      setDone(true);
      onFinish({
        category,
        difficulty,
        score,
        correct: correctCount,
        total: index + 1,
        missed,
        isSurvival,
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelectedIdx(null);
  };

  const handleRestart = () => {
    setSessionId((s) => s + 1);
    setIndex(0);
    setSelectedIdx(null);
    setScore(0);
    setCorrectCount(0);
    setCombo(0);
    setLives(3);
    setMissed([]);
    setDone(false);
  };

  if (done) {
    const totalPlayed = index + 1;
    const pct = Math.round((correctCount / Math.max(totalPlayed, 1)) * 100);
    const emoji = pct === 100 ? '🏆' : pct >= 70 ? '🎉' : pct >= 40 ? '👍' : '🗺️';
    const headline =
      pct === 100
        ? 'Perfeito! Você mandou muito bem!'
        : pct >= 70
          ? 'Excelente resultado!'
          : pct >= 40
            ? 'Bom progresso, continue assim!'
            : 'Boa tentativa — hora de revisar!';

    return (
      <div className="page-scroll no-nav view-enter" style={{ justifyContent: 'center' }}>
        <div className="card card-mint-border" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 16, padding: 24 }}>
          <div style={{ fontSize: '3.6rem', lineHeight: 1 }}>{emoji}</div>
          <div>
            <h1 style={{ fontSize: '1.45rem' }}>{headline}</h1>
            <p className="muted small" style={{ marginTop: 4 }}>{CATEGORY_TITLES[category]}</p>
          </div>

          <div className="stats-4-grid">
            <div className="stat-tile" style={{ alignItems: 'center' }}>
              <span className="stat-tile-value" style={{ color: 'var(--amber)' }}>+{score}</span>
              <span className="stat-tile-label">XP ganhos</span>
            </div>
            <div className="stat-tile" style={{ alignItems: 'center' }}>
              <span className="stat-tile-value" style={{ color: 'var(--mint)' }}>{correctCount}/{totalPlayed}</span>
              <span className="stat-tile-label">Acertos ({pct}%)</span>
            </div>
          </div>

          {missed.length > 0 && (
            <div className="small muted">
              {missed.length} {missed.length === 1 ? 'questão salva' : 'questões salvas'} na sua fila de revisão para treinar depois.
            </div>
          )}

          <div className="flex-row" style={{ marginTop: 4 }}>
            <button type="button" className="btn-secondary tap-scale" style={{ flex: 1 }} onClick={handleRestart}>
              <RotateCcw size={16} /> Jogar de novo
            </button>
            <button type="button" className="btn-primary tap-scale" style={{ flex: 1 }} onClick={onExit}>
              Concluir
            </button>
          </div>
        </div>
      </div>
    );
  }

  const maxDuelVal = isDuel
    ? Math.max(current.options[0].numericVal ?? 1, current.options[1].numericVal ?? 1)
    : 1;

  return (
    <div className="page-scroll no-nav view-enter">
      {/* Top Quiz Header */}
      <div className="flex-between" style={{ gap: 10 }}>
        <button type="button" className="icon-circle-btn tap-scale" onClick={onExit} aria-label="Sair do desafio">
          <X size={20} />
        </button>

        <div style={{ flex: 1 }}>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: isSurvival
                  ? `${Math.min(100, (index + 1) * 5)}%`
                  : `${((index + (answered ? 1 : 0)) / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="stat-pill">
          <Star size={14} color="#FFB830" fill="#FFB830" />
          <span>{score}</span>
        </div>
      </div>

      {/* Meta strip */}
      <div className="flex-between">
        <span className="chip chip-cyan">
          {CATEGORY_TITLES[category]} · {isSurvival ? `#${index + 1}` : `${index + 1}/${questions.length}`}
        </span>

        <div className="flex-row">
          {combo >= 2 && (
            <span className="chip chip-amber">
              <Flame size={12} /> Combo x{combo}
            </span>
          )}
          {isSurvival && (
            <div className="flex-row" style={{ gap: 3 }}>
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  size={18}
                  color={i < lives ? '#FF6B57' : '#334155'}
                  fill={i < lives ? '#FF6B57' : 'none'}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Question Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'center', padding: 20 }}>
        {current.flagIso2 && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <FlagBadge
              iso2={current.flagIso2}
              width={current.category === 'bandeiras' ? 148 : 84}
              height={current.category === 'bandeiras' ? 104 : 60}
              style={{ borderRadius: 10 }}
            />
          </div>
        )}
        <h2 style={{ fontSize: '1.25rem', lineHeight: 1.3 }}>{current.prompt}</h2>
        {current.subPrompt && (
          <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.45 }}>{current.subPrompt}</p>
        )}
      </div>

      {/* Options */}
      {isDuel ? (
        <div className="duel-grid">
          {current.options.map((opt, idx) => {
            const isSel = selectedIdx === idx;
            const isRight = idx === current.correctIndex;
            let cls = 'duel-card tap-scale';
            if (answered) {
              if (isRight) cls += ' correct';
              else if (isSel) cls += ' wrong';
            }
            const pct = ((opt.numericVal ?? 0) / maxDuelVal) * 100;
            return (
              <button
                key={opt.label}
                type="button"
                className={cls}
                disabled={answered}
                onClick={() => handleAnswer(idx)}
              >
                {opt.iso2 && <FlagBadge iso2={opt.iso2} width={54} height={40} />}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex-between">
                    <span className="row-title" style={{ fontSize: '1.08rem' }}>{opt.label}</span>
                    {answered && (
                      <span style={{ fontWeight: 800, color: isRight ? 'var(--cta-green)' : 'var(--text-primary)' }}>
                        {opt.value}
                      </span>
                    )}
                  </div>
                  {answered && (
                    <div className="compare-bar-track" style={{ marginTop: 8 }}>
                      <div
                        className="compare-bar-fill"
                        style={{ width: `${pct}%`, background: isRight ? 'var(--cta-green)' : 'var(--cyan)' }}
                      />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="list-stack">
          {current.options.map((opt, idx) => {
            const isSel = selectedIdx === idx;
            const isRight = idx === current.correctIndex;
            let cls = 'quiz-option tap-scale';
            if (answered) {
              if (isRight) cls += ' correct';
              else if (isSel) cls += ' wrong';
              else cls += ' dimmed';
            }
            return (
              <button
                key={opt.label}
                type="button"
                className={cls}
                disabled={answered}
                onClick={() => handleAnswer(idx)}
              >
                <span className="option-letter">{LETTERS[idx]}</span>
                <span style={{ flex: 1 }}>{opt.label}</span>
                {answered && isRight && <CheckCircle2 size={20} color="#4ADE68" />}
                {answered && isSel && !isRight && <XCircle size={20} color="#F87171" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Feedback & Next */}
      {answered && (
        <div className="card card-tight" style={{ display: 'flex', flexDirection: 'column', gap: 12, animation: 'fadeSlideUp 0.2s ease both' }}>
          <div className="flex-row" style={{ fontWeight: 800, color: isCorrect ? 'var(--cta-green)' : 'var(--danger)' }}>
            {isCorrect ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
            <span>
              {isCorrect
                ? `Certo! +${basePts + (combo >= 5 ? 10 : combo >= 3 ? 5 : 0)} XP`
                : `Ops! A resposta certa é: ${current.options[current.correctIndex].label}`}
            </span>
          </div>

          <div className="fact-box">
            <Lightbulb size={18} color="#FFB830" style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{current.fact}</span>
          </div>

          <button type="button" className="btn-primary tap-scale" onClick={handleNext}>
            {isSurvival && lives <= 0
              ? 'Ver resultado final'
              : index + 1 >= questions.length
                ? 'Finalizar desafio'
                : 'Próxima pergunta'}
          </button>
        </div>
      )}
    </div>
  );
}
