import { useCallback, useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { Confetti } from './components/Confetti';
import { Toast } from './components/Toast';
import { ACHIEVEMENTS } from './data/achievements';
import type {
  AppState,
  ContinentId,
  CountryballDesign,
  Difficulty,
  FlagDesign,
  MapMode,
  MissedQuestion,
  QuizCategory,
  RouteName,
  UserProfile,
} from './types';
import { todayKey } from './utils/geo';
import { playSound } from './utils/sound';
import { computeNewBadges, DEFAULT_STATE, loadState, saveState, updateStreak } from './utils/store';
import { BallStudioView } from './views/BallStudioView';
import { CreateView } from './views/CreateView';
import { ExploreView } from './views/ExploreView';
import { FlagStudioView } from './views/FlagStudioView';
import { HomeView } from './views/HomeView';
import { MapsView } from './views/MapsView';
import { ProfileView } from './views/ProfileView';
import { QuizHubView } from './views/QuizHubView';
import { QuizPlayView } from './views/QuizPlayView';
import { ReviewView } from './views/ReviewView';

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [route, setRoute] = useState<RouteName>('home');
  const [toast, setToast] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);

  // Route parameters
  const [mapParams, setMapParams] = useState<{ continent: ContinentId | 'Todos'; countryIso2: string | null; mode: MapMode }>({
    continent: 'Todos',
    countryIso2: null,
    mode: 'explore',
  });
  const [quizParams, setQuizParams] = useState<{ category: QuizCategory; difficulty: Difficulty; count: number }>({
    category: 'diario',
    difficulty: 'medio',
    count: 7,
  });
  const [editingFlag, setEditingFlag] = useState<FlagDesign | null>(null);
  const [editingBall, setEditingBall] = useState<CountryballDesign | null>(null);
  const [ballInitCountry, setBallInitCountry] = useState<string | null>(null);
  const [ballInitCustomFlagId, setBallInitCustomFlagId] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  const triggerConfetti = useCallback(() => {
    setConfetti(true);
    setTimeout(() => setConfetti(false), 3200);
  }, []);

  const applyStateUpdate = useCallback(
    (updater: (prev: AppState) => AppState) => {
      setState((prev) => {
        const nextDraft = updater(prev);
        const newBadges = computeNewBadges(nextDraft);
        const finalState =
          newBadges.length > 0
            ? { ...nextDraft, unlockedBadges: [...nextDraft.unlockedBadges, ...newBadges] }
            : nextDraft;
        saveState(finalState);
        if (newBadges.length > 0) {
          const def = ACHIEVEMENTS.find((a) => a.id === newBadges[0]);
          if (def) {
            setTimeout(() => {
              notify(`Conquista desbloqueada: ${def.icon} ${def.title}!`);
              playSound('badge', finalState.soundEnabled);
            }, 350);
          }
        }
        return finalState;
      });
    },
    [notify]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [route]);

  const sound = (kind: 'correct' | 'wrong' | 'click' | 'win') => playSound(kind, state.soundEnabled);

  const navigate = (next: RouteName) => {
    sound('click');
    if (next === 'flag-studio') setEditingFlag(null);
    if (next === 'ball-studio') {
      setEditingBall(null);
      setBallInitCountry(null);
      setBallInitCustomFlagId(null);
    }
    setRoute(next);
  };

  const openMap = (mode: MapMode = 'explore', countryIso2: string | null = null, continent: ContinentId | 'Todos' = 'Todos') => {
    sound('click');
    setMapParams({ mode, countryIso2, continent });
    setRoute('maps');
  };

  const startQuiz = (category: QuizCategory, difficulty: Difficulty, count: number) => {
    sound('click');
    setQuizParams({ category, difficulty, count });
    setRoute('quiz-play');
  };

  const handleQuizFinish = (res: {
    category: QuizCategory;
    difficulty: Difficulty;
    score: number;
    correct: number;
    total: number;
    missed: MissedQuestion[];
    isSurvival: boolean;
  }) => {
    const pct = res.total > 0 ? res.correct / res.total : 0;
    if (pct >= 0.7 || res.score >= 100) triggerConfetti();

    applyStateUpdate((prev) => {
      const streakData = updateStreak(prev);
      const isDaily = res.category === 'diario';
      const existingPrompts = new Set(prev.missedQuestions.map((m) => m.prompt));
      const freshMissed = res.missed.filter((m) => !existingPrompts.has(m.prompt));

      return {
        ...prev,
        ...streakData,
        xp: prev.xp + res.score,
        dailyCompletedDate: isDaily ? todayKey() : prev.dailyCompletedDate,
        dailyBestScore: isDaily ? Math.max(prev.dailyBestScore, res.score) : prev.dailyBestScore,
        survivalBest: res.isSurvival ? Math.max(prev.survivalBest, res.correct) : prev.survivalBest,
        quizzesCompleted: prev.quizzesCompleted + 1,
        perfectQuizzes: prev.perfectQuizzes + (res.correct === res.total && res.total >= 5 ? 1 : 0),
        totalCorrectAnswers: prev.totalCorrectAnswers + res.correct,
        totalAnswered: prev.totalAnswered + res.total,
        history: [
          {
            id: `m-${Date.now()}`,
            mode: res.category,
            difficulty: res.difficulty,
            score: res.score,
            correct: res.correct,
            total: res.total,
            date: new Date().toISOString(),
          },
          ...prev.history,
        ].slice(0, 20),
        missedQuestions: [...freshMissed, ...prev.missedQuestions].slice(0, 40),
      };
    });
  };

  const handleMarkVisited = (iso2: string) => {
    if (state.visitedCountries.includes(iso2)) return;
    applyStateUpdate((prev) => ({
      ...prev,
      xp: prev.xp + 5,
      visitedCountries: prev.visitedCountries.includes(iso2)
        ? prev.visitedCountries
        : [...prev.visitedCountries, iso2],
    }));
  };

  const handleLocateHit = (streak: number) => {
    applyStateUpdate((prev) => ({
      ...prev,
      ...updateStreak(prev),
      xp: prev.xp + 15,
      locateTotalHits: prev.locateTotalHits + 1,
      locateBest: Math.max(prev.locateBest, streak),
    }));
  };

  const handleCompareUsed = () => {
    applyStateUpdate((prev) => ({
      ...prev,
      compareCount: prev.compareCount + 1,
    }));
  };

  const handleSaveFlag = (flag: FlagDesign) => {
    applyStateUpdate((prev) => ({
      ...prev,
      savedFlags: [flag, ...prev.savedFlags.filter((f) => f.id !== flag.id)].slice(0, 24),
    }));
  };

  const handleSaveBall = (ball: CountryballDesign) => {
    applyStateUpdate((prev) => ({
      ...prev,
      savedBalls: [ball, ...prev.savedBalls.filter((b) => b.id !== ball.id)].slice(0, 24),
    }));
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deparque-mapping-backup-${todayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Backup exportado em JSON!');
  };

  const showNav = route !== 'quiz-play';

  return (
    <div className="app-backdrop">
      <main className="app-shell">
        {route === 'home' && (
          <HomeView
            state={state}
            onNavigate={navigate}
            onOpenMap={(mode, iso) => openMap(mode, iso ?? null)}
            onStartQuiz={startQuiz}
            onToggleSound={() => applyStateUpdate((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
          />
        )}

        {route === 'explore' && (
          <ExploreView
            visitedCountries={state.visitedCountries}
            onStartQuiz={startQuiz}
            onOpenContinent={(ct) => openMap('explore', null, ct)}
            onOpenCountry={(iso) => openMap('explore', iso)}
          />
        )}

        {route === 'create' && (
          <CreateView
            savedFlags={state.savedFlags}
            savedBalls={state.savedBalls}
            onNavigate={navigate}
            onEditFlag={(fl) => {
              setEditingFlag(fl);
              setRoute('flag-studio');
            }}
            onDeleteFlag={(id) => {
              applyStateUpdate((p) => ({ ...p, savedFlags: p.savedFlags.filter((f) => f.id !== id) }));
              notify('Bandeira removida.');
            }}
            onEditBall={(ball) => {
              setEditingBall(ball);
              setRoute('ball-studio');
            }}
            onDeleteBall={(id) => {
              applyStateUpdate((p) => ({ ...p, savedBalls: p.savedBalls.filter((b) => b.id !== id) }));
              notify('Countryball removido.');
            }}
          />
        )}

        {route === 'profile' && (
          <ProfileView
            state={state}
            onUpdateProfile={(profile: UserProfile) => {
              applyStateUpdate((p) => ({ ...p, profile }));
              notify('Perfil atualizado!');
            }}
            onToggleSound={() => applyStateUpdate((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
            onOpenReview={() => navigate('review')}
            onResetAll={() => {
              saveState(DEFAULT_STATE);
              setState(DEFAULT_STATE);
              notify('Progresso zerado.');
            }}
            onExportBackup={handleExportBackup}
          />
        )}

        {route === 'maps' && (
          <MapsView
            initialContinent={mapParams.continent}
            initialCountryIso2={mapParams.countryIso2}
            initialMode={mapParams.mode}
            visitedCountries={state.visitedCountries}
            locateBest={state.locateBest}
            onMarkVisited={handleMarkVisited}
            onLocateHit={handleLocateHit}
            onCompareUsed={handleCompareUsed}
            onOpenBallForCountry={(iso) => {
              setEditingBall(null);
              setBallInitCustomFlagId(null);
              setBallInitCountry(iso);
              setRoute('ball-studio');
            }}
            onPlaySound={sound}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'quiz-hub' && (
          <QuizHubView
            dailyCompletedDate={state.dailyCompletedDate}
            survivalBest={state.survivalBest}
            missedCount={state.missedQuestions.length}
            onStartQuiz={startQuiz}
            onOpenReview={() => navigate('review')}
            onBack={() => navigate('home')}
          />
        )}

        {route === 'quiz-play' && (
          <QuizPlayView
            category={quizParams.category}
            difficulty={quizParams.difficulty}
            count={quizParams.count}
            onFinish={handleQuizFinish}
            onExit={() => navigate('quiz-hub')}
            onPlaySound={sound}
          />
        )}

        {route === 'flag-studio' && (
          <FlagStudioView
            initialFlag={editingFlag}
            onSaveFlag={handleSaveFlag}
            onSendToBall={(fl) => {
              setEditingBall(null);
              setBallInitCountry(null);
              setBallInitCustomFlagId(fl.id);
              setRoute('ball-studio');
              notify('Bandeira carregada no Countryball! ✨');
            }}
            onNotify={notify}
            onBack={() => navigate('create')}
          />
        )}

        {route === 'ball-studio' && (
          <BallStudioView
            savedFlags={state.savedFlags}
            initialCountryIso2={ballInitCountry}
            initialCustomFlagId={ballInitCustomFlagId}
            initialBall={editingBall}
            onSaveBall={handleSaveBall}
            onNotify={notify}
            onBack={() => navigate('create')}
          />
        )}

        {route === 'review' && (
          <ReviewView
            missedQuestions={state.missedQuestions}
            onMasterQuestion={(id) => {
              applyStateUpdate((p) => ({
                ...p,
                xp: p.xp + 5,
                missedQuestions: p.missedQuestions.filter((m) => m.id !== id),
              }));
              notify('Questão dominada! +5 XP');
            }}
            onClearAll={() => {
              applyStateUpdate((p) => ({ ...p, missedQuestions: [] }));
              notify('Fila de revisão limpa.');
            }}
            onPlaySound={sound}
            onBack={() => navigate('profile')}
          />
        )}

        {showNav && <BottomNav current={route} onNavigate={navigate} />}
        <Confetti show={confetti} />
        <Toast message={toast} />
      </main>
    </div>
  );
}

export default App;
