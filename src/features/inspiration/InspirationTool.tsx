import { Copy, Dices, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy } from '../../components/Toast';
import { Field, Panel, SegmentedControl, Swatch, ToolHeader } from '../../components/ui';
import {
  TYPOGRAPHY_DIRECTIONS,
  VISUAL_STYLES,
  generateInspiration,
  type Inspiration,
} from '../../core/data/inspiration';
import { generatePalette } from '../../core/color/harmony';

export function InspirationTool() {
  const [inspiration, setInspiration] = useState<Inspiration>(() => generateInspiration());
  const [view, setView] = useState<'direcao' | 'prompt'>('direcao');
  const copy = useCopy();

  const generate = () => setInspiration(generateInspiration());

  const reroll = (partial: Partial<Inspiration>) => {
    setInspiration((current) => {
      const next: Inspiration = {
        ...current,
        ...partial,
        seed: Math.floor(Math.random() * 1_000_000),
      };
      return {
        ...next,
        prompt: `Crie uma direção visual ${next.style.toLowerCase()} para ${next.aesthetic.toLowerCase()}, usando paleta ${next.palette.join(', ')}, tipografia ${next.typography.toLowerCase()} e elementos como ${next.elements.join(' e ').toLowerCase()}.`,
      };
    });
  };

  const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

  return (
    <div>
      <ToolHeader
        icon={Sparkles}
        title="Gerador de inspiração"
        description="Uma direção visual completa para os dias em que a criatividade não colabora."
        action={
          <FavoriteButton
            kind="inspiration"
            title={`Direção #${inspiration.seed}`}
            data={inspiration}
            tags={['inspiração']}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Gerar">
            <button type="button" className="btn btn-primary w-full" onClick={generate}>
              <Dices size={14} /> Nova direção
            </button>
            <div className="mt-4">
              <Field label="Seed (opcional)" hint="Use a mesma seed para reproduzir uma direção.">
                <div className="flex gap-2">
                  <input
                    className="input font-mono text-xs"
                    type="number"
                    value={inspiration.seed}
                    onChange={(event) => {
                      const seed = Number(event.target.value);
                      if (Number.isFinite(seed)) setInspiration(generateInspiration(seed));
                    }}
                  />
                </div>
              </Field>
            </div>
          </Panel>

          <Panel title="Como usar" description="Esta direção combina cinco eixos:">
            <ul className="space-y-2 text-xs text-muted">
              {['Paleta de cores', 'Estilo visual', 'Tipografia', 'Elementos gráficos', 'Referência estética'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] leading-relaxed text-muted">
              Use como ponto de partida, não como receita. Combine, ajuste e salve o que fizer sentido.
            </p>
          </Panel>

          <Panel title="Ajustes rápidos" description="Mude apenas um eixo sem perder o resto da direção.">
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn" onClick={() => reroll({ palette: generatePalette(5) })}>
                Trocar paleta
              </button>
              <button type="button" className="btn" onClick={() => reroll({ style: pick(VISUAL_STYLES) })}>
                Trocar estilo
              </button>
              <button type="button" className="btn" onClick={() => reroll({ typography: pick(TYPOGRAPHY_DIRECTIONS) })}>
                Trocar tipografia
              </button>
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel
            title={`Direção #${inspiration.seed}`}
            action={
              <SegmentedControl
                value={view}
                onChange={setView}
                options={[
                  { value: 'direcao', label: 'Direção' },
                  { value: 'prompt', label: 'Prompt' },
                ]}
              />
            }
          >
            {view === 'direcao' ? (
              <div className="space-y-5">
                <div>
                  <p className="label">Paleta</p>
                  <div className="grid grid-cols-5 gap-2">
                    {inspiration.palette.map((color, index) => (
                      <div key={`${color}-${index}`}>
                        <Swatch color={color} />
                        <p className="mt-1.5 text-center font-mono text-[9px] uppercase text-muted">{color}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Estilo visual', value: inspiration.style },
                    { label: 'Tipografia', value: inspiration.typography },
                    { label: 'Referência estética', value: inspiration.aesthetic },
                    { label: 'Elementos gráficos', value: inspiration.elements.join(' · ') },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-line bg-sunken p-4">
                      <p className="text-[10px] uppercase tracking-wider text-accent">{item.label}</p>
                      <p className="mt-2 text-sm text-ink">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm leading-relaxed text-ink">{inspiration.prompt}</p>
                <button
                  type="button"
                  className="btn mt-4"
                  onClick={() => void copy(inspiration.prompt, 'Prompt copiado')}
                >
                  <Copy size={13} /> Copiar prompt
                </button>
              </div>
            )}
          </Panel>

          <Panel title="Composição sugerida" description="Um esboço simples usando a direção gerada.">
            <div className="relative h-64 overflow-hidden rounded-xl border border-line" style={{ backgroundColor: inspiration.palette[0] }}>
              <div
                className="absolute -right-10 -top-10 h-52 w-52 rounded-full opacity-80 blur-xl"
                style={{ backgroundColor: inspiration.palette[1] }}
              />
              <div
                className="absolute bottom-0 left-0 h-32 w-40 rounded-tr-[80px]"
                style={{ backgroundColor: inspiration.palette[2] }}
              />
              <div className="relative flex h-full flex-col justify-center px-8">
                <span className="text-[10px] uppercase tracking-[0.25em] text-white/70">{inspiration.aesthetic}</span>
                <p className="mt-2 max-w-md text-2xl font-bold text-white drop-shadow">{inspiration.style}</p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
