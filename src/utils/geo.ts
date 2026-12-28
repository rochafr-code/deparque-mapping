import { COUNTRIES } from '../data/countries';
import { FLAG_DATA_URIS } from '../data/flagDataUris';
import type { Country } from '../types';

export function formatPopulation(n: number): string {
  if (n >= 1_000_000_000) {
    return `${(n / 1_000_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} bi`;
  }
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  }
  if (n >= 1_000) {
    return `${Math.round(n / 1_000).toLocaleString('pt-BR')} mil`;
  }
  return n.toLocaleString('pt-BR');
}

export function formatArea(km2: number): string {
  return `${km2.toLocaleString('pt-BR')} km²`;
}

export function formatDensity(c: Country): string {
  const d = c.population / Math.max(c.areaKm2, 1);
  return `${d.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} hab/km²`;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function seededRandom(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getCountryOfDay(): Country {
  const rng = seededRandom(`country-${todayKey()}`);
  const idx = Math.floor(rng() * COUNTRIES.length);
  return COUNTRIES[idx];
}

export function getFlagUrl(iso2: string): string {
  const code = iso2.toLowerCase();
  return FLAG_DATA_URIS[code] ?? `/flags/${code}.svg`;
}

export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
