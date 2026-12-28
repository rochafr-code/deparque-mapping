import { useMemo } from 'react';

const COLORS = ['#24E4B5', '#52E272', '#FFB830', '#38BDF8', '#FF6B57', '#F472B6', '#FFFFFF'];

export function Confetti({ show }: { show: boolean }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: `${(i * 2.95) % 100}%`,
        color: COLORS[i % COLORS.length],
        delay: `${(i % 9) * 0.08}s`,
        duration: `${2.1 + (i % 5) * 0.28}s`,
        rotate: (i * 37) % 360,
      })),
    []
  );

  if (!show) return null;

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            background: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}
