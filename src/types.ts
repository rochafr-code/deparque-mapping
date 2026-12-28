export type ContinentId =
  | 'América do Sul'
  | 'América do Norte'
  | 'Europa'
  | 'África'
  | 'Ásia'
  | 'Oceania';

export type Difficulty = 'facil' | 'medio' | 'dificil';

export interface Country {
  id: string; // 3-digit ISO numeric matching world-atlas/countries-110m.json
  iso2: string; // 2-letter lowercase matching public/flags/<iso2>.svg
  name: string;
  capital: string;
  continent: ContinentId;
  subregion: string;
  population: number; // approximate inhabitants
  areaKm2: number;
  language: string;
  currency: string;
  fact: string;
  landmark: string;
  neighbors: string[]; // iso2 codes of neighboring countries in our list
  lat: number;
  lng: number;
  difficulty: Difficulty;
}

export type RouteName =
  | 'home'
  | 'explore'
  | 'create'
  | 'profile'
  | 'maps'
  | 'quiz-hub'
  | 'quiz-play'
  | 'flag-studio'
  | 'ball-studio'
  | 'review';

export type MapMode = 'explore' | 'locate' | 'compare';

export type QuizCategory =
  | 'diario'
  | 'capitais'
  | 'bandeiras'
  | 'continentes'
  | 'populacao'
  | 'curiosidades'
  | 'misto'
  | 'sobrevivencia'
  | 'duelo';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  prompt: string;
  subPrompt?: string;
  flagIso2?: string;
  options: { label: string; iso2?: string; value?: string; numericVal?: number }[];
  correctIndex: number;
  fact: string;
  countryIso2: string;
  difficulty: Difficulty;
  metricLabel?: string; // used by higher/lower duel
  metricUnit?: string;
}

export interface MissedQuestion {
  id: string;
  prompt: string;
  flagIso2?: string;
  correctLabel: string;
  fact: string;
  countryIso2: string;
  category: QuizCategory;
  options: { label: string; iso2?: string }[];
  correctIndex: number;
  addedAt: string;
}

export interface MatchRecord {
  id: string;
  mode: QuizCategory;
  difficulty: Difficulty;
  score: number;
  correct: number;
  total: number;
  date: string;
}

export type FlagLayout =
  | 'solid'
  | 'h-bicolor'
  | 'v-bicolor'
  | 'h-tricolor'
  | 'v-tricolor'
  | 'diagonal'
  | 'nordic-cross'
  | 'center-cross'
  | 'saltire'
  | 'triangle-left'
  | 'stripes-h'
  | 'quartered';

export type FlagShape =
  | 'none'
  | 'circle'
  | 'ring'
  | 'diamond'
  | 'star5'
  | 'star8'
  | 'crescent'
  | 'triangle'
  | 'shield'
  | 'sash';

export type FlagSymbol =
  | 'none'
  | 'star'
  | 'sun'
  | 'moon'
  | 'heart'
  | 'crown'
  | 'anchor'
  | 'leaf'
  | 'bolt'
  | 'mountain'
  | 'globe'
  | 'cross-small';

export interface FlagDesign {
  id: string;
  name: string;
  layout: FlagLayout;
  color1: string;
  color2: string;
  color3: string;
  shape: FlagShape;
  shapeColor: string;
  shapeSize: number; // 20 - 95
  shapeX: number; // 15 - 85 (%)
  shapeY: number; // 15 - 85 (%)
  shapeRotate: number; // -180 to 180
  symbol: FlagSymbol;
  symbolColor: string;
  symbolSize: number; // 12 - 65
  symbolX: number; // 15 - 85
  symbolY: number; // 15 - 85
  createdAt: string;
}

export type BallEyeStyle =
  | 'happy'
  | 'normal'
  | 'angry'
  | 'sad'
  | 'surprised'
  | 'sleepy'
  | 'wink'
  | 'love';

export type BallAccessory =
  | 'none'
  | 'tophat'
  | 'cap'
  | 'crown'
  | 'bow'
  | 'sunglasses'
  | 'beret'
  | 'cowboy'
  | 'headphones'
  | 'halo'
  | 'party';

export type BallBackground =
  | 'transparent'
  | 'navy'
  | 'sky'
  | 'sunset'
  | 'mint'
  | 'space';

export interface CountryballDesign {
  id: string;
  name: string;
  sourceType: 'country' | 'custom-flag';
  countryIso2: string;
  customFlagId?: string;
  eyeStyle: BallEyeStyle;
  eyeSize: number; // 0.75 - 1.35
  eyeTilt: number; // -18 to 18
  accessory: BallAccessory;
  background: BallBackground;
  speechText: string;
  createdAt: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  category: 'quiz' | 'map' | 'studio' | 'streak';
}

export interface UserProfile {
  name: string;
  avatarIso2: string;
  avatarEmoji: string;
}

export interface AppState {
  profile: UserProfile;
  xp: number;
  streak: number;
  bestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  dailyCompletedDate: string | null;
  dailyBestScore: number;
  survivalBest: number;
  locateBest: number;
  locateTotalHits: number;
  compareCount: number;
  visitedCountries: string[]; // iso2 list
  quizzesCompleted: number;
  perfectQuizzes: number;
  totalCorrectAnswers: number;
  totalAnswered: number;
  history: MatchRecord[];
  missedQuestions: MissedQuestion[];
  savedFlags: FlagDesign[];
  savedBalls: CountryballDesign[];
  unlockedBadges: string[];
  soundEnabled: boolean;
}
