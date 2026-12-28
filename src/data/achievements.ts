import type { AchievementDef, ContinentId } from '../types';

export const CONTINENTS: {
  id: ContinentId;
  short: string;
  color: string;
  emoji: string;
  description: string;
  sampleIso2: string[];
  center: [number, number]; // [lng, lat]
  scale: number;
}[] = [
  {
    id: 'América do Sul',
    short: 'Am. do Sul',
    color: '#2DD4BF',
    emoji: '🌎',
    description: 'Andes, Amazônia e culturas vibrantes',
    sampleIso2: ['br', 'ar', 'pe', 'co'],
    center: [-60, -18],
    scale: 420,
  },
  {
    id: 'América do Norte',
    short: 'Am. do Norte',
    color: '#38BDF8',
    emoji: '🗽',
    description: 'Do Ártico ao Caribe e América Central',
    sampleIso2: ['us', 'ca', 'mx', 'cu'],
    center: [-98, 38],
    scale: 290,
  },
  {
    id: 'Europa',
    short: 'Europa',
    color: '#60A5FA',
    emoji: '🏰',
    description: 'História, arte e dezenas de idiomas',
    sampleIso2: ['pt', 'fr', 'it', 'de'],
    center: [14, 52],
    scale: 520,
  },
  {
    id: 'África',
    short: 'África',
    color: '#FBBF24',
    emoji: '🦁',
    description: 'Berço da humanidade, savanas e desertos',
    sampleIso2: ['eg', 'za', 'ma', 'ke'],
    center: [18, 2],
    scale: 350,
  },
  {
    id: 'Ásia',
    short: 'Ásia',
    color: '#FB7185',
    emoji: '🏯',
    description: 'O maior e mais populoso continente',
    sampleIso2: ['jp', 'cn', 'in', 'th'],
    center: [92, 32],
    scale: 300,
  },
  {
    id: 'Oceania',
    short: 'Oceania',
    color: '#34D399',
    emoji: '🦘',
    description: 'Ilhas paradisíacas e recifes de corais',
    sampleIso2: ['au', 'nz', 'pg', 'fj'],
    center: [145, -26],
    scale: 450,
  },
];

export const CONTINENT_COLORS: Record<ContinentId, string> = {
  'América do Sul': '#2DD4BF',
  'América do Norte': '#38BDF8',
  Europa: '#60A5FA',
  África: '#F59E0B',
  Ásia: '#F472B6',
  Oceania: '#4ADE80',
};

export const EXPLORER_RANKS = [
  { level: 1, title: 'Turista', minXp: 0, icon: '🎒' },
  { level: 2, title: 'Mochileiro', minXp: 150, icon: '🥾' },
  { level: 3, title: 'Navegador', minXp: 400, icon: '🧭' },
  { level: 4, title: 'Cartógrafo', minXp: 800, icon: '🗺️' },
  { level: 5, title: 'Embaixador', minXp: 1400, icon: '🌍' },
  { level: 6, title: 'Mestre do Atlas', minXp: 2200, icon: '👑' },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-quiz',
    title: 'Primeira Viagem',
    description: 'Complete seu 1º desafio',
    icon: '🚀',
    target: 1,
    category: 'quiz',
  },
  {
    id: 'perfect-quiz',
    title: 'Mira Certeira',
    description: 'Acerte 100% de um quiz',
    icon: '🎯',
    target: 1,
    category: 'quiz',
  },
  {
    id: 'xp-100',
    title: '100 Pontos',
    description: 'Alcance 100 XP',
    icon: '⭐',
    target: 100,
    category: 'quiz',
  },
  {
    id: 'xp-500',
    title: '500 Pontos',
    description: 'Alcance 500 XP',
    icon: '🌟',
    target: 500,
    category: 'quiz',
  },
  {
    id: 'streak-3',
    title: 'Em Chamas',
    description: 'Mantenha 3 dias seguidos',
    icon: '🔥',
    target: 3,
    category: 'streak',
  },
  {
    id: 'survival-10',
    title: 'Invencível',
    description: '10 acertos no Sobrevivência',
    icon: '❤️',
    target: 10,
    category: 'quiz',
  },
  {
    id: 'visited-10',
    title: 'Explorador',
    description: 'Visite 10 países no Atlas',
    icon: '🧭',
    target: 10,
    category: 'map',
  },
  {
    id: 'visited-30',
    title: 'Globetrotter',
    description: 'Visite 30 países no Atlas',
    icon: '✈️',
    target: 30,
    category: 'map',
  },
  {
    id: 'locate-5',
    title: 'Mestre do Mapa',
    description: '5 acertos no modo Localizar',
    icon: '📍',
    target: 5,
    category: 'map',
  },
  {
    id: 'compare-1',
    title: 'Analista',
    description: 'Compare 2 países no mapa',
    icon: '⚖️',
    target: 1,
    category: 'map',
  },
  {
    id: 'flag-creator',
    title: 'Vexilologista',
    description: 'Salve 1 bandeira criada',
    icon: '🏳️',
    target: 1,
    category: 'studio',
  },
  {
    id: 'ball-creator',
    title: 'Artista Ball',
    description: 'Salve 1 Countryball',
    icon: '🎨',
    target: 1,
    category: 'studio',
  },
];

export const AVATAR_OPTIONS = [
  { iso2: 'br', label: 'Brasil' },
  { iso2: 'pt', label: 'Portugal' },
  { iso2: 'jp', label: 'Japão' },
  { iso2: 'fr', label: 'França' },
  { iso2: 'it', label: 'Itália' },
  { iso2: 'ar', label: 'Argentina' },
  { iso2: 'us', label: 'EUA' },
  { iso2: 'ca', label: 'Canadá' },
  { iso2: 'gb', label: 'Reino Unido' },
  { iso2: 'de', label: 'Alemanha' },
  { iso2: 'es', label: 'Espanha' },
  { iso2: 'mx', label: 'México' },
];
