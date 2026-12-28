import { CheckCircle2, Lightbulb, Trash2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { FlagBadge } from '../components/FlagBadge';
import { SubHeader } from '../components/TopBar';
import type { MissedQuestion } from '../types';

interface ReviewViewProps {
  missedQuestions: MissedQuestion[];
  onMasterQuestion: (id: string) => void;
  onClearAll: () => void;
  onPlaySound: (kind: 'correct' | 'wrong' | 'click') => void;
  onBack: () => void;
}

export function ReviewView({
  missedQuestions,
  onMasterQuestion,
  onClearAll,
  onPlaySound,
  onBack,
}: ReviewViewProps) {
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({});

  return (
    <div className="page-scroll view-enter">
      <SubHeader
        title="Revisar Erros"
        subtitle={`${missedQuestions.length} para praticar`}
        onBack={onBack}
        right={
          missedQuestions.length > 0 && (
            <button
              type="button"
              className="btn-ghost btn-sm tap-scale"
              onClick={onClearAll}
              title="Limpar fila"
            >
              <Trash2 size={14} /> Limpar
            </button>
          )
        }
      />

      {missedQuestions.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize: '2.8rem' }}>🎯</div>
          <div className="row-title">Tudo dominado!</div>
          <p className="small muted">Quando você errar uma pergunta nos quizzes, ela aparece aqui para você treinar até acertar.</p>
          <button type="button" className="btn-primary tap-scale" style={{ marginTop: 8, maxWidth: 220 }} onClick={onBack}>
            Voltar ao perfil
          </button>
        </div>
      ) : (
        <div className="list-stack">
          {missedQuestions.map((q) => {
            const picked = selectedMap[q.id];
            const answered = picked !== undefined;
            const correct = picked === q.correctIndex;
            return (
              <div key={q.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="flex-row" style={{ gap: 10 }}>
                  {q.flagIso2 && <FlagBadge iso2={q.flagIso2} width={40} height={30} />}
                  <div className="row-title" style={{ fontSize: '0.98rem' }}>{q.prompt}</div>
                </div>

                <div className="list-stack" style={{ gap: 7 }}>
                  {q.options.map((opt, idx) => {
                    let cls = 'quiz-option tap-scale';
                    if (answered) {
                      if (idx === q.correctIndex) cls += ' correct';
                      else if (idx === picked) cls += ' wrong';
                      else cls += ' dimmed';
                    }
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        className={cls}
                        style={{ padding: '10px 12px', fontSize: '0.88rem' }}
                        disabled={answered}
                        onClick={() => {
                          setSelectedMap((m) => ({ ...m, [q.id]: idx }));
                          onPlaySound(idx === q.correctIndex ? 'correct' : 'wrong');
                        }}
                      >
                        <span style={{ flex: 1 }}>{opt.label}</span>
                        {answered && idx === q.correctIndex && <CheckCircle2 size={16} color="#4ADE68" />}
                        {answered && idx === picked && idx !== q.correctIndex && <XCircle size={16} color="#F87171" />}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <>
                    <div className="fact-box">
                      <Lightbulb size={16} color="#FFB830" style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>{q.fact}</span>
                    </div>
                    {correct && (
                      <button
                        type="button"
                        className="btn-primary btn-sm tap-scale"
                        onClick={() => onMasterQuestion(q.id)}
                      >
                        Marcar como dominada ✓
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
