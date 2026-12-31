import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldData from 'world-atlas/countries-110m.json';
import { CONTINENT_COLORS } from '../data/achievements';
import { COUNTRIES, COUNTRY_BY_ID, EXTRA_ATLAS_CONTINENT } from '../data/countries';
import type { ContinentId, Country } from '../types';

interface WorldMapSvgProps {
  continentFilter: ContinentId | 'Todos';
  selectedIso2?: string | null;
  highlightCorrectIso2?: string | null;
  highlightWrongIso2?: string | null;
  visitedCountries: string[];
  onSelectCountry: (country: Country) => void;
  focusCenter?: [number, number] | null; // [lng, lat]
  focusZoom?: number;
  labelMode?: string;
}

const WIDTH = 820;
const HEIGHT = 430;

const topo = worldData as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const countriesGeo = feature(topo, topo.objects.countries);

export function WorldMapSvg({
  continentFilter,
  selectedIso2,
  highlightCorrectIso2,
  highlightWrongIso2,
  visitedCountries,
  onSelectCountry,
  focusCenter,
  focusZoom = 1,
  labelMode,
}: WorldMapSvgProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<[number, number]>([0, 0]);
  const dragRef = useRef<{ active: boolean; x: number; y: number; px: number; py: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    px: 0,
    py: 0,
    moved: false,
  });

  const projection = useMemo(
    () =>
      geoNaturalEarth1()
        .scale(152)
        .translate([WIDTH / 2, HEIGHT / 2 + 12]),
    []
  );

  const pathGen = useMemo(() => geoPath(projection), [projection]);
  const graticulePath = useMemo(() => pathGen(geoGraticule10()) || '', [pathGen]);

  const { featuresWithMeta, islandMarkers } = useMemo(() => {
    const polygonIds = new Set<string>();
    const features = countriesGeo.features
      .filter((f) => String(f.id) !== '010') // omit Antarctica for cleaner mobile map
      .map((f) => {
        const idStr = String(f.id ?? '').padStart(3, '0');
        polygonIds.add(idStr);
        const country = COUNTRY_BY_ID.get(idStr);
        const continent = country?.continent ?? EXTRA_ATLAS_CONTINENT[idStr];
        const d = pathGen(f) || '';
        return {
          key: idStr !== '000' ? idStr : f.properties?.name || Math.random().toString(),
          country,
          continent,
          d,
        };
      });

    const markers = COUNTRIES.filter((c) => !polygonIds.has(c.id))
      .map((country) => {
        const pt = projection([country.lng, country.lat]);
        return pt ? { country, x: pt[0], y: pt[1] } : null;
      })
      .filter((m): m is { country: Country; x: number; y: number } => Boolean(m));

    return { featuresWithMeta: features, islandMarkers: markers };
  }, [pathGen, projection]);

  useEffect(() => {
    if (!focusCenter) {
      setZoom(1);
      setPan([0, 0]);
      return;
    }
    const projected = projection(focusCenter);
    if (!projected) return;
    const z = Math.min(4.2, Math.max(1, focusZoom));
    setZoom(z);
    setPan([(WIDTH / 2 - projected[0]) * z, (HEIGHT / 2 - projected[1]) * z]);
  }, [focusCenter, focusZoom, projection]);

  const clampPan = (nx: number, ny: number, z: number): [number, number] => {
    const maxX = (WIDTH * (z - 1)) / 2 + 90 * z;
    const maxY = (HEIGHT * (z - 1)) / 2 + 50 * z;
    return [Math.max(-maxX, Math.min(maxX, nx)), Math.max(-maxY, Math.min(maxY, ny))];
  };

  const applyZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(4.5, Number((prev + delta).toFixed(2))));
      const ratio = next / prev;
      setPan(([px, py]) => clampPan(px * ratio, py * ratio, next));
      return next;
    });
  };

  const resetView = () => {
    setZoom(1);
    setPan([0, 0]);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY, px: pan[0], py: pan[1], moved: false };
    (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = WIDTH / Math.max(rect.width, 1);
    const dx = (e.clientX - dragRef.current.x) * scaleX;
    const dy = (e.clientY - dragRef.current.y) * scaleX;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setPan(clampPan(dragRef.current.px + dx, dragRef.current.py + dy, zoom));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    applyZoom(e.deltaY < 0 ? 0.35 : -0.35);
  };

  const selectedPin = useMemo(() => {
    if (!selectedIso2) return null;
    const c = COUNTRIES.find((x) => x.iso2 === selectedIso2);
    if (!c) return null;
    const pt = projection([c.lng, c.lat]);
    return pt ? { x: pt[0], y: pt[1], name: c.name } : null;
  }, [selectedIso2, projection]);

  const tx = WIDTH / 2 - (WIDTH / 2) * zoom + pan[0];
  const ty = HEIGHT / 2 - (HEIGHT / 2) * zoom + pan[1];

  return (
    <div className="map-frame">
      <div className="map-status-pill">
        {labelMode ? `${labelMode} · ` : ''}
        {continentFilter === 'Todos' ? 'Mundo' : continentFilter} · {Math.round(zoom * 100)}%
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="map-svg"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        role="img"
        aria-label="Mapa mundial interativo"
      >
        <g transform={`translate(${tx}, ${ty}) scale(${zoom})`}>
          {/* Graticules */}
          <path d={graticulePath} fill="none" stroke="rgba(148, 197, 255, 0.08)" strokeWidth={0.7 / zoom} />

          {/* Countries */}
          {featuresWithMeta.map(({ key, country, continent, d }) => {
            const isSelected = country && selectedIso2 === country.iso2;
            const isCorrect = country && highlightCorrectIso2 === country.iso2;
            const isWrong = country && highlightWrongIso2 === country.iso2;
            const isVisited = country && visitedCountries.includes(country.iso2);
            const inFilter =
              continentFilter === 'Todos' || (continent && continent === continentFilter);

            let fill = '#223b5e';
            if (continent) {
              fill = CONTINENT_COLORS[continent];
            }
            if (isCorrect) fill = '#4ADE68';
            else if (isWrong) fill = '#F87171';
            else if (isSelected) fill = '#FDE047';
            else if (!country) fill = '#1d3659';

            const opacity = isCorrect || isWrong || isSelected ? 1 : inFilter ? (country ? (isVisited ? 0.96 : 0.78) : 0.35) : 0.16;

            return (
              <path
                key={key}
                d={d}
                className={country ? 'map-country' : undefined}
                fill={fill}
                fillOpacity={opacity}
                stroke={isSelected || isCorrect || isWrong ? '#07172E' : 'rgba(7, 23, 46, 0.72)'}
                strokeWidth={(isSelected || isCorrect || isWrong ? 1.5 : 0.65) / Math.sqrt(zoom)}
                onClick={() => {
                  if (dragRef.current.moved || !country) return;
                  onSelectCountry(country);
                }}
              />
            );
          })}

          {/* Island countries absent from countries-110m.json */}
          {islandMarkers.map(({ country, x, y }) => {
            const isSelected = selectedIso2 === country.iso2;
            const isCorrect = highlightCorrectIso2 === country.iso2;
            const isWrong = highlightWrongIso2 === country.iso2;
            const isVisited = visitedCountries.includes(country.iso2);
            const inFilter = continentFilter === 'Todos' || country.continent === continentFilter;

            let fill = CONTINENT_COLORS[country.continent];
            if (isCorrect) fill = '#4ADE68';
            else if (isWrong) fill = '#F87171';
            else if (isSelected) fill = '#FDE047';

            const opacity = isCorrect || isWrong || isSelected ? 1 : inFilter ? (isVisited ? 0.98 : 0.85) : 0.2;
            const r = (isSelected || isCorrect || isWrong ? 4.4 : 3.2) / Math.sqrt(zoom);

            return (
              <g
                key={`marker-${country.iso2}`}
                transform={`translate(${x}, ${y})`}
                className="map-country"
                onClick={() => {
                  if (dragRef.current.moved) return;
                  onSelectCountry(country);
                }}
              >
                <title>{country.name}</title>
                <circle r={8 / Math.sqrt(zoom)} fill="transparent" />
                <circle
                  r={r}
                  fill={fill}
                  fillOpacity={opacity}
                  stroke={isSelected || isCorrect || isWrong ? '#07172E' : 'rgba(7, 23, 46, 0.85)'}
                  strokeWidth={(isSelected || isCorrect || isWrong ? 1.5 : 0.9) / Math.sqrt(zoom)}
                />
              </g>
            );
          })}

          {/* Selected Country Pin */}
          {selectedPin && (
            <g transform={`translate(${selectedPin.x}, ${selectedPin.y})`} pointerEvents="none">
              <circle r={6.5 / Math.sqrt(zoom)} fill="#FDE047" stroke="#07172E" strokeWidth={2 / Math.sqrt(zoom)} />
              <circle r={12 / Math.sqrt(zoom)} fill="none" stroke="#FDE047" strokeWidth={1.6 / Math.sqrt(zoom)} opacity="0.65" />
            </g>
          )}
        </g>
      </svg>

      <div className="map-controls">
        <button type="button" className="map-ctrl-btn tap-scale" onClick={() => applyZoom(0.55)} aria-label="Aumentar zoom">
          <Plus size={16} />
        </button>
        <button type="button" className="map-ctrl-btn tap-scale" onClick={() => applyZoom(-0.55)} aria-label="Diminuir zoom">
          <Minus size={16} />
        </button>
        <button type="button" className="map-ctrl-btn tap-scale" onClick={resetView} aria-label="Ver mapa inteiro">
          <RotateCcw size={15} />
        </button>
      </div>
    </div>
  );
}
