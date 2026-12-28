import { ACHIEVEMENTS, EXPLORER_RANKS } from '../data/achievements';
import type { AppState } from '../types';
import { todayKey } from './geo';

const STORAGE_KEY = 'deparque_mapping_state_v1';

export const DEFAULT_STATE: AppState = {
  profile: {
    name: 'Explorador',
    avatarIso2: 'br',
    avatarEmoji: '🧭',
  },
  xp: 0,
  streak: 0,
  bestStreak: 0,
  lastActiveDate: null,
  dailyCompletedDate: null,
  dailyBestScore: 0,
  survivalBest: 0,
  locateBest: 0,
  locateTotalHits: 0,
  compareCount: 0,
  visitedCountries: ['br'],
  quizzesCompleted: 0,
  perfectQuizzes: 0,
  totalCorrectAnswers: 0,
  totalAnswered: 0,
  history: [],
  missedQuestions: [],
  savedFlags: [],
  savedBalls: [],
  unlockedBadges: [],
  soundEnabled: true,
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_STATE.profile,
        ...(parsed.profile || {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function getRankInfo(xp: number) {
  let current = EXPLORER_RANKS[0];
  let next = EXPLORER_RANKS[1];
  for (let i = 0; i < EXPLORER_RANKS.length; i++) {
    if (xp >= EXPLORER_RANKS[i].minXp) {
      current = EXPLORER_RANKS[i];
      next = EXPLORER_RANKS[i + 1] ?? EXPLORER_RANKS[i];
    }
  }
  const span = Math.max(next.minXp - current.minXp, 1);
  const progress = next === current ? 100 : Math.min(100, Math.round(((xp - current.minXp) / span) * 100));
  return { current, next, progress };
}

export function updateStreak(state: AppState): Pick<AppState, 'streak' | 'bestStreak' | 'lastActiveDate'> {
  const today = todayKey();
  if (state.lastActiveDate === today) {
    return { streak: state.streak, bestStreak: state.bestStreak, lastActiveDate: today };
  }
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yKey = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(
    yesterdayDate.getDate()
  ).padStart(2, '0')}`;
  const newStreak = state.lastActiveDate === yKey ? state.streak + 1 : 1;
  return {
    streak: newStreak,
    bestStreak: Math.max(state.bestStreak, newStreak),
    lastActiveDate: today,
  };
}

export function getBadgeProgress(state: AppState, badgeId: string): number {
  switch (badgeId) {
    case 'first-quiz':
      return state.quizzesCompleted;
    case 'perfect-quiz':
      return state.perfectQuizzes;
    case 'xp-100':
    case 'xp-500':
      return state.xp;
    case 'streak-3':
      return state.bestStreak;
    case 'survival-10':
      return state.survivalBest;
    case 'visited-10':
    case 'visited-30':
      return state.visitedCountries.length;
    case 'locate-5':
      return state.locateTotalHits;
    case 'compare-1':
      return state.compareCount;
    case 'flag-creator':
      return state.savedFlags.length;
    case 'ball-creator':
      return state.savedBalls.length;
    default:
      return 0;
  }
}

export function computeNewBadges(state: AppState): string[] {
  const newlyUnlocked: string[] = [];
  for (const def of ACHIEVEMENTS) {
    if (!state.unlockedBadges.includes(def.id) && getBadgeProgress(state, def.id) >= def.target) {
      newlyUnlocked.push(def.id);
    }
  }
  return newlyUnlocked;
}
