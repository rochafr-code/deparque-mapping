import { COUNTRIES } from '../data/countries';
import type { Country, Difficulty, QuizCategory, QuizQuestion } from '../types';
import { formatArea, formatPopulation, seededRandom, todayKey } from './geo';

function shuffle<T>(arr: T[], rng: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function poolByDifficulty(diff: Difficulty): Country[] {
  if (diff === 'facil') return COUNTRIES.filter((c) => c.difficulty === 'facil');
  if (diff === 'medio') return COUNTRIES.filter((c) => c.difficulty !== 'dificil');
  return COUNTRIES;
}

function makeCapitalQuestion(target: Country, all: Country[], rng: () => number): QuizQuestion {
  const distractors = shuffle(
    all.filter((c) => c.iso2 !== target.iso2 && c.capital !== target.capital),
    rng
  ).slice(0, 3);
  const opts = shuffle([target, ...distractors], rng);
  return {
    id: `cap-${target.iso2}`,
    category: 'capitais',
    prompt: `Qual é a capital de ${target.name}?`,
    flagIso2: target.iso2,
    options: opts.map((c) => ({ label: c.capital, iso2: c.iso2 })),
    correctIndex: opts.findIndex((c) => c.iso2 === target.iso2),
    fact: `${target.capital} é a capital de ${target.name}. ${target.fact}`,
    countryIso2: target.iso2,
    difficulty: target.difficulty,
  };
}

function makeFlagQuestion(target: Country, all: Country[], rng: () => number): QuizQuestion {
  const distractors = shuffle(
    all.filter((c) => c.iso2 !== target.iso2),
    rng
  ).slice(0, 3);
  const opts = shuffle([target, ...distractors], rng);
  return {
    id: `flg-${target.iso2}`,
    category: 'bandeiras',
    prompt: 'A qual país pertence esta bandeira?',
    flagIso2: target.iso2,
    options: opts.map((c) => ({ label: c.name })),
    correctIndex: opts.findIndex((c) => c.iso2 === target.iso2),
    fact: `Essa é a bandeira de ${target.name} (${target.capital}). ${target.fact}`,
    countryIso2: target.iso2,
    difficulty: target.difficulty,
  };
}

function makeContinentQuestion(target: Country, rng: () => number): QuizQuestion {
  const allContinents = [
    'América do Sul',
    'América do Norte',
    'Europa',
    'África',
    'Ásia',
    'Oceania',
  ];
  const distractors = shuffle(
    allContinents.filter((ct) => ct !== target.continent),
    rng
  ).slice(0, 3);
  const opts = shuffle([target.continent, ...distractors], rng);
  return {
    id: `con-${target.iso2}`,
    category: 'continentes',
    prompt: `Em qual continente fica ${target.name}?`,
    flagIso2: target.iso2,
    options: opts.map((label) => ({ label })),
    correctIndex: opts.findIndex((label) => label === target.continent),
    fact: `${target.name} fica na ${target.continent} (${target.subregion}).`,
    countryIso2: target.iso2,
    difficulty: target.difficulty,
  };
}

function makeFactQuestion(target: Country, all: Country[], rng: () => number): QuizQuestion {
  const distractors = shuffle(
    all.filter((c) => c.iso2 !== target.iso2),
    rng
  ).slice(0, 3);
  const opts = shuffle([target, ...distractors], rng);
  const variants = [
    {
      prompt: `Qual país abriga "${target.landmark}"?`,
      sub: `Dica: fica na ${target.continent}.`,
    },
    {
      prompt: `Qual país tem esta curiosidade?`,
      sub: target.fact,
    },
  ];
  const v = variants[Math.floor(rng() * variants.length)];
  return {
    id: `fac-${target.iso2}-${rng().toFixed(4)}`,
    category: 'curiosidades',
    prompt: v.prompt,
    subPrompt: v.sub,
    options: opts.map((c) => ({ label: c.name, iso2: c.iso2 })),
    correctIndex: opts.findIndex((c) => c.iso2 === target.iso2),
    fact: `${target.name} (${target.landmark}): ${target.fact}`,
    countryIso2: target.iso2,
    difficulty: target.difficulty,
  };
}

function makeDuelQuestion(pool: Country[], rng: () => number, idx: number): QuizQuestion {
  const metric = idx % 2 === 0 ? 'population' : 'areaKm2';
  const a = pool[Math.floor(rng() * pool.length)];
  let b = pool[Math.floor(rng() * pool.length)];
  let guard = 0;
  while ((b.iso2 === a.iso2 || b[metric] === a[metric]) && guard < 30) {
    b = pool[Math.floor(rng() * pool.length)];
    guard++;
  }
  const correctIndex = a[metric] > b[metric] ? 0 : 1;
  const winner = correctIndex === 0 ? a : b;
  const isPop = metric === 'population';
  return {
    id: `duel-${metric}-${a.iso2}-${b.iso2}-${idx}`,
    category: 'duelo',
    prompt: isPop ? 'Qual país tem MAIOR população?' : 'Qual país tem MAIOR área territorial?',
    options: [
      {
        label: a.name,
        iso2: a.iso2,
        value: isPop ? formatPopulation(a.population) : formatArea(a.areaKm2),
        numericVal: a[metric],
      },
      {
        label: b.name,
        iso2: b.iso2,
        value: isPop ? formatPopulation(b.population) : formatArea(b.areaKm2),
        numericVal: b[metric],
      },
    ],
    correctIndex,
    fact: isPop
      ? `${winner.name} tem cerca de ${formatPopulation(winner.population)} de habitantes.`
      : `${winner.name} cobre ${formatArea(winner.areaKm2)}.`,
    countryIso2: winner.iso2,
    difficulty: winner.difficulty,
    metricLabel: isPop ? 'População' : 'Área',
  };
}

export function generateQuiz(
  category: QuizCategory,
  difficulty: Difficulty,
  count: number
): QuizQuestion[] {
  const rng = category === 'diario' ? seededRandom(`daily-${todayKey()}`) : Math.random;
  const basePool = category === 'diario' ? COUNTRIES : poolByDifficulty(difficulty);
  const pool = basePool.length >= 6 ? basePool : COUNTRIES;
  const actualCount = category === 'diario' ? 7 : category === 'sobrevivencia' ? 40 : count;

  if (category === 'duelo') {
    return Array.from({ length: actualCount }, (_, i) => makeDuelQuestion(pool, rng, i));
  }

  const picked = shuffle(pool, rng);
  const questions: QuizQuestion[] = [];
  for (let i = 0; i < actualCount; i++) {
    const target = picked[i % picked.length];
    let qCat: QuizCategory = category;
    if (category === 'diario' || category === 'misto' || category === 'sobrevivencia') {
      const cycle: QuizCategory[] = ['capitais', 'bandeiras', 'continentes', 'populacao', 'curiosidades'];
      qCat = cycle[i % cycle.length];
    }
    switch (qCat) {
      case 'capitais':
        questions.push(makeCapitalQuestion(target, COUNTRIES, rng));
        break;
      case 'bandeiras':
        questions.push(makeFlagQuestion(target, COUNTRIES, rng));
        break;
      case 'continentes':
        questions.push(makeContinentQuestion(target, rng));
        break;
      case 'populacao':
        questions.push(makeDuelQuestion(pool, rng, i));
        break;
      case 'curiosidades':
        questions.push(makeFactQuestion(target, COUNTRIES, rng));
        break;
      default:
        questions.push(makeCapitalQuestion(target, COUNTRIES, rng));
    }
  }
  return questions;
}
