import { ChevronRight, Trash2 } from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import type { CountryballDesign, FlagDesign, RouteName } from '../types';
import { buildCountryballSvg } from '../utils/countryballSvg';
import { flagSvgToDataUrl } from '../utils/flagSvg';
import { getFlagUrl } from '../utils/geo';

interface CreateViewProps {
  savedFlags: FlagDesign[];
  savedBalls: CountryballDesign[];
  onNavigate: (route: RouteName) => void;
  onEditFlag: (flag: FlagDesign) => void;
  onDeleteFlag: (id: string) => void;
  onEditBall: (ball: CountryballDesign) => void;
  onDeleteBall: (id: string) => void;
}

export function CreateView({
  savedFlags,
  savedBalls,
  onNavigate,
  onEditFlag,
  onDeleteFlag,
  onEditBall,
  onDeleteBall,
}: CreateViewProps) {
  return (
    <div className="page-scroll view-enter">
      <div>
        <h1 style={{ fontSize: '1.5rem' }}>Estúdio Criativo</h1>
        <p className="small muted" style={{ marginTop: 2 }}>
          Monte bandeiras, personagens e explore o mapa do seu jeito
        </p>
      </div>

      <div className="list-stack">
        <button type="button" className="row-card tap-scale" onClick={() => onNavigate('flag-studio')}>
          <div className="row-card-left">
            <div className="row-icon" style={{ background: 'rgba(36, 228, 181, 0.16)' }}>🏳️</div>
            <div>
              <div className="flex-row">
                <span className="row-title">Desenhar bandeiras</span>
                <span className="chip chip-mint" style={{ fontSize: '0.65rem', padding: '2px 7px' }}>12 layouts</span>
              </div>
              <div className="row-sub">Cores livres, formas, emblemas e PNG/SVG</div>
            </div>
          </div>
          <ChevronRight size={18} color="#6c87aa" />
        </button>

        <button type="button" className="row-card tap-scale" onClick={() => onNavigate('ball-studio')}>
          <div className="row-card-left">
            <div className="row-icon" style={{ background: 'rgba(255, 107, 87, 0.16)' }}>🔴</div>
            <div>
              <div className="flex-row">
                <span className="row-title">Criar Countryballs</span>
                <span className="chip chip-cyan" style={{ fontSize: '0.65rem', padding: '2px 7px' }}>{COUNTRIES.length} países</span>
              </div>
              <div className="row-sub">Use países reais ou suas próprias bandeiras!</div>
            </div>
          </div>
          <ChevronRight size={18} color="#6c87aa" />
        </button>

        <button type="button" className="row-card tap-scale" onClick={() => onNavigate('maps')}>
          <div className="row-card-left">
            <div className="row-icon" style={{ background: 'rgba(56, 189, 248, 0.16)' }}>🗺️</div>
            <div>
              <div className="row-title">Explorar e Comparar Mapas</div>
              <div className="row-sub">Globo interativo, localizar e duelo de dados</div>
            </div>
          </div>
          <ChevronRight size={18} color="#6c87aa" />
        </button>
      </div>

      {/* Saved Gallery */}
      <div className="section-header" style={{ marginTop: 4 }}>
        <span className="section-title">Minha Galeria ({savedFlags.length + savedBalls.length})</span>
      </div>

      {savedFlags.length === 0 && savedBalls.length === 0 ? (
        <div className="card empty-state">
          <div style={{ fontSize: '2.2rem' }}>🎨</div>
          <div className="small muted">Suas bandeiras e Countryballs salvas aparecerão aqui.</div>
        </div>
      ) : (
        <div className="gallery-grid">
          {savedFlags.map((fl) => (
            <div key={fl.id} className="gallery-item">
              <button type="button" onClick={() => onEditFlag(fl)} className="tap-scale" style={{ width: '100%' }}>
                <img
                  src={flagSvgToDataUrl(fl, 240, 160)}
                  alt={fl.name}
                  style={{ width: '100%', aspectRatio: '3/2', borderRadius: 8 }}
                />
              </button>
              <div className="flex-between">
                <span className="small" style={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {fl.name}
                </span>
                <button type="button" onClick={() => onDeleteFlag(fl.id)} aria-label="Excluir bandeira" style={{ color: 'var(--text-muted)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          {savedBalls.map((ball) => {
            const customFlag =
              ball.sourceType === 'custom-flag' ? savedFlags.find((f) => f.id === ball.customFlagId) : undefined;
            const svg = buildCountryballSvg(ball, {
              flagDataUrl: getFlagUrl(ball.countryIso2),
              customFlag,
            });
            const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
            return (
              <div key={ball.id} className="gallery-item">
                <button type="button" onClick={() => onEditBall(ball)} className="tap-scale" style={{ width: '100%' }}>
                  <img
                    src={url}
                    alt={ball.name}
                    style={{ width: '100%', aspectRatio: '1/1', borderRadius: 8, background: 'rgba(0,0,0,0.2)' }}
                  />
                </button>
                <div className="flex-between">
                  <span className="small" style={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ball.name}
                  </span>
                  <button type="button" onClick={() => onDeleteBall(ball.id)} aria-label="Excluir Countryball" style={{ color: 'var(--text-muted)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
