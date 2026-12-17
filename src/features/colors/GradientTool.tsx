import { Copy, Dices, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy } from '../../components/Toast';
import { ColorField, Panel, SegmentedControl, SliderField, ToolHeader } from '../../components/ui';
import { parseColor, readableTextColor, randomHex } from '../../core/color';
import { Blend } from 'lucide-react';

interface Stop {
  id: number;
  color: string;
  position: number;
}

const initialStops: Stop[] = [
  { id: 1, color: '#8b5cf6', position: 0 },
  { id: 2, color: '#22d3ee', position: 100 },
];

export function GradientTool() {
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<Stop[]>(initialStops);
  const copy = useCopy();

  const sortedStops = [...stops].sort((a, b) => a.position - b.position);
  const stopCss = sortedStops
    .map((stop) => `${stop.color} ${Math.round(stop.position)}%`)
    .join(', ');
  const css = type === 'linear' ? `linear-gradient(${angle}deg, ${stopCss})` : `radial-gradient(circle, ${stopCss})`;
  const previewBackground = type === 'linear' ? `linear-gradient(${angle}deg, ${stopCss})` : css;

  const updateStop = (id: number, partial: Partial<Stop>) => {
    setStops((current) =>
      current.map((stop) => (stop.id === id ? { ...stop, ...partial } : stop)),
    );
  };

  const addStop = () => {
    const id = Math.max(0, ...stops.map((stop) => stop.id)) + 1;
    setStops((current) => [...current, { id, color: randomHex(), position: 50 }]);
  };

  const randomize = () => {
    setStops((current) => current.map((stop) => ({ ...stop, color: randomHex() })));
    setAngle(Math.floor(Math.random() * 360));
  };

  return (
    <div>
      <ToolHeader
        icon={Blend}
        title="Gerador de gradientes"
        description="Monte gradientes com múltiplas paradas e copie o CSS pronto."
        action={
          <FavoriteButton
            kind="gradient"
            title={`Gradiente ${type}`}
            data={{ css, type, angle, stops }}
            tags={['gradiente']}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Configuração">
            <div className="space-y-4">
              <SegmentedControl
                value={type}
                onChange={setType}
                options={[
                  { value: 'linear', label: 'Linear' },
                  { value: 'radial', label: 'Radial' },
                ]}
              />
              {type === 'linear' && (
                <SliderField label="Ângulo" value={angle} min={0} max={360} suffix="°" onChange={setAngle} />
              )}
              <button type="button" className="btn w-full" onClick={randomize}>
                <Dices size={13} /> Cores aleatórias
              </button>
            </div>
          </Panel>

          <Panel
            title="Paradas"
            action={
              <button type="button" className="btn" onClick={addStop} disabled={stops.length >= 6}>
                <Plus size={13} /> Adicionar
              </button>
            }
          >
            <div className="space-y-4">
              {stops.map((stop) => (
                <div key={stop.id} className="rounded-xl border border-line bg-sunken p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-muted">Parada {stop.id}</span>
                    <button
                      type="button"
                      className="btn btn-ghost !px-1.5 !py-1 text-danger"
                      onClick={() => setStops((current) => current.filter((item) => item.id !== stop.id))}
                      disabled={stops.length <= 2}
                      title="Remover parada"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div className="mt-2">
                    <ColorField label="Cor" value={stop.color} onChange={(value) => updateStop(stop.id, { color: parseColor(value) })} />
                  </div>
                  <div className="mt-3">
                    <SliderField
                      label="Posição"
                      value={stop.position}
                      min={0}
                      max={100}
                      suffix="%"
                      onChange={(position) => updateStop(stop.id, { position })}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Prévia">
            <div
              className="flex h-72 items-end rounded-xl border border-line p-5"
              style={{ background: previewBackground }}
            >
              <p className="text-sm font-medium" style={{ color: readableTextColor(stops[0].color) }}>
                Prévia do gradiente
              </p>
            </div>
          </Panel>

          <Panel
            title="CSS"
            action={
              <button type="button" className="btn" onClick={() => void copy(`background: ${css};`, 'CSS copiado')}>
                <Copy size={13} /> Copiar
              </button>
            }
          >
            <pre className="overflow-x-auto rounded-xl bg-sunken p-4 font-mono text-[11px] leading-relaxed text-accent">
              {`background: ${css};`}
            </pre>
          </Panel>
        </div>
      </div>
    </div>
  );
}
