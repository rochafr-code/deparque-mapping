import { Compass, Home, Palette, User } from 'lucide-react';
import type { RouteName } from '../types';

interface BottomNavProps {
  current: RouteName;
  onNavigate: (route: RouteName) => void;
}

const ITEMS: { id: RouteName; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'explore', label: 'Explorar', icon: Compass },
  { id: 'create', label: 'Criar', icon: Palette },
  { id: 'profile', label: 'Perfil', icon: User },
];

export function BottomNav({ current, onNavigate }: BottomNavProps) {
  const activeTab: RouteName =
    current === 'maps'
      ? 'explore'
      : current === 'flag-studio' || current === 'ball-studio'
        ? 'create'
        : current === 'review'
          ? 'profile'
          : current === 'quiz-hub' || current === 'quiz-play'
            ? 'home'
            : current;

  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            id={`nav-${id}`}
            type="button"
            className={`nav-item tap-scale ${isActive ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
