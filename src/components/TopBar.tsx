import { ArrowLeft, Flame, Star, Volume2, VolumeX } from 'lucide-react';
import type { ReactNode } from 'react';

interface HomeTopBarProps {
  name: string;
  streak: number;
  xp: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenProfile: () => void;
}

export function HomeTopBar({
  name,
  streak,
  xp,
  soundEnabled,
  onToggleSound,
  onOpenProfile,
}: HomeTopBarProps) {
  return (
    <header className="topbar">
      <button type="button" className="brand-wrap tap-scale" onClick={onOpenProfile} style={{ textAlign: 'left' }}>
        <svg viewBox="0 0 128 128" className="brand-logo" aria-hidden="true">
          <defs>
            <linearGradient id="dm-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0B2545" />
              <stop offset="100%" stopColor="#061428" />
            </linearGradient>
            <linearGradient id="dm-mint" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22E5B5" />
              <stop offset="100%" stopColor="#52E271" />
            </linearGradient>
          </defs>
          <rect width="128" height="128" rx="30" fill="url(#dm-bg)" />
          <circle cx="64" cy="64" r="40" fill="#133A68" stroke="url(#dm-mint)" strokeWidth="5" />
          <path d="M35 55c8-8 20-12 29-7 6 3 9 9 6 16-3 6-12 8-15 15-3 6 4 14 2 20-11-3-20-12-23-23-1-7-1-15 1-21z" fill="url(#dm-mint)" />
          <path d="M74 36c9 3 17 11 20 20-5 2-11-1-15 2-4 3-3 10 2 13 4 2 10 1 13 5-3 9-10 16-19 20 0-8-4-15-8-21-5-7-1-16 4-23 3-4 4-10 3-16z" fill="url(#dm-mint)" opacity="0.9" />
          <circle cx="88" cy="40" r="6" fill="#FFB830" />
        </svg>
        <div>
          <div className="brand-title">Deparque Mapping</div>
          <div className="brand-sub">Olá, {name}! 🧭</div>
        </div>
      </button>

      <div className="stat-pills">
        <button
          type="button"
          className="stat-pill tap-scale"
          onClick={onToggleSound}
          title={soundEnabled ? 'Silenciar sons' : 'Ativar sons'}
          aria-label={soundEnabled ? 'Silenciar sons' : 'Ativar sons'}
          style={{ padding: '6px 8px' }}
        >
          {soundEnabled ? <Volume2 size={15} color="#9bb4d4" /> : <VolumeX size={15} color="#6c87aa" />}
        </button>
        <div className="stat-pill" title="Sequência diária">
          <Flame size={15} color="#FF6B57" fill="#FF6B57" />
          <span>{streak}</span>
        </div>
        <div className="stat-pill" title="Pontos (XP)">
          <Star size={15} color="#FFB830" fill="#FFB830" />
          <span>{xp}</span>
        </div>
      </div>
    </header>
  );
}

interface SubHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  right?: ReactNode;
}

export function SubHeader({ title, subtitle, onBack, right }: SubHeaderProps) {
  return (
    <header className="subpage-header">
      <div className="subpage-header-left">
        <button
          type="button"
          className="icon-circle-btn tap-scale"
          onClick={onBack}
          aria-label="Voltar"
        >
          <ArrowLeft size={20} />
        </button>
        <div style={{ minWidth: 0 }}>
          <h1 className="subpage-title">{title}</h1>
          {subtitle && <div className="subpage-subtitle">{subtitle}</div>}
        </div>
      </div>
      {right}
    </header>
  );
}
