import { getFlagUrl } from '../utils/geo';

interface FlagBadgeProps {
  iso2: string;
  width?: number;
  height?: number;
  alt?: string;
  style?: React.CSSProperties;
}

export function FlagBadge({ iso2, width = 32, height = 24, alt = '', style }: FlagBadgeProps) {
  return (
    <img
      src={getFlagUrl(iso2)}
      alt={alt || `Bandeira ${iso2.toUpperCase()}`}
      width={width}
      height={height}
      loading="lazy"
      className="flag-img"
      style={{ width, height, ...style }}
    />
  );
}
