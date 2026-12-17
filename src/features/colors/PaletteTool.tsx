import { Copy, Lock, LockOpen, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy } from '../../components/Toast';
import { ColorField, Panel, SliderField, Swatch, ToolHeader } from '../../components/ui';
import {
  HARMONY_LABELS,
  generatePalette,
  getHarmony,
  readableTextColor,
  type HarmonyType,
} from '../../core/color';
import { Shapes } from 'lucide-react';

const HARMONIES = Object.keys(HARMONY_LABELS) as HarmonyType[];

const HARMONY_ANGLES: Record<HarmonyType, number[]> = {
  complementary: [0, 180],
  analogous: [330, 0, 30],
  triadic: [0, 120, 240],
  splitComplementary: [0, 150, 210],
  tetradic: [0, 90, 180, 270],
  monochromatic: [0, 0, 0, 0],
};

function HarmonyIcon({ type }: { type: HarmonyType }) {
  const angles = HARMONY_ANGLES[type];
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" className="shrink-0" aria-hidden="true">
      <circle cx="14" cy="14" r="10" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      {type === 'monochromatic' ? (
        [6, 9, 12, 15].map((r, i) => <circle key={i} cx={14 + r * 0.55} cy={14 - r * 0.55} r="1.8" fill="var(--accent)" />)
      ) : (
        angles.map((angle, index) => {
          const rad = ((angle - 90) * Math.PI) / 180;
          return <circle key={index} cx={14 + 7.5 * Math.cos(rad)} cy={14 + 7.5 * Math.sin(rad)} r="2.2" fill={index === 0 ? 'var(--accent)' : 'currentColor'} />;
        })
      )}
      {type !== 'monochromatic' && <circle cx="14" cy="14" r="1.2" fill="currentColor" fillOpacity="0.35" />}
    </svg>
  );
}

export function PaletteTool() {
  const [base, setBase] = useState('#3b82f6');
  const [harmony, setHarmony] = useState<HarmonyType>('analogous');
  const [count, setCount] = useState(5);
  const [locked, setLocked] = useState<Record<number, string>>({});
  const copy = useCopy();

  const generated = getHarmony(base, harmony, count);
  const colors = generated.map((color, index) => locked[index] ?? color);

  const shuffle = () => {
    const next = generatePalette(count);
    setBase(next[0]);
    setLocked({});
  };

  const toggleLock = (index: number) => {
    setLocked((current) => {
      const next = { ...current };
      if (next[index]) {
        delete next[index];
      } else {
        next[index] = colors[index];
      }
      return next;
    });
  };

  const cssVariables = `:root {\n${colors
    .map((color, index) => `  --color-${index + 1}: ${color};`)
    .join('\n')}\n}`;

  return (
    <div>
      <ToolHeader
        icon={Shapes}
        title="Paleta & harmonia"
        description="Gere combinações harmoniosas a partir de uma cor base — escolhida no seletor ou informada pelo código — e trave as cores que já gostou."
        action={
          <FavoriteButton
            kind="palette"
            title={`Paleta ${harmony} · ${base}`}
            data={{ base, harmony, colors }}
            tags={[harmony]}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Configuração">
            <div className="space-y-4">
              <ColorField
                label="Código da cor base"
                value={base}
                onChange={setBase}
                hint="Hex (#fff ou #RRGGBB), rgb(...) ou hsl(...)."
              />
              <div>
                <span className="label">Harmonia</span>
                <div className="flex items-center gap-3">
                  <div className="text-muted">
                    <HarmonyIcon type={harmony} />
                  </div>
                  <select
                    className="input"
                    value={harmony}
                    onChange={(event) => setHarmony(event.target.value as HarmonyType)}
                  >
                    {HARMONIES.map((type) => (
                      <option key={type} value={type}>
                        {HARMONY_LABELS[type]}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="mt-2 text-[11px] text-faint">{HARMONY_LABELS[harmony]}</p>
              </div>
              <SliderField label="Quantidade" value={count} min={3} max={8} onChange={setCount} />
              <div className="flex gap-2">
                <button type="button" className="btn flex-1" onClick={shuffle}>
                  <Shuffle size={13} /> Aleatória
                </button>
                <button type="button" className="btn" onClick={() => setLocked({})} title="Destravar todas">
                  <LockOpen size={13} />
                </button>
              </div>
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel
            title="Paleta gerada"
            description="Clique em uma cor para copiar; use o cadeado para mantê-la ao trocar a base."
          >
            <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(count, 8)}, minmax(0, 1fr))` }}>
              {colors.map((color, index) => (
                <div key={index}>
                  <div className="relative">
                    <Swatch color={color} />
                    <button
                      type="button"
                      onClick={() => toggleLock(index)}
                      className="absolute right-2 top-2 rounded-md bg-black/30 p-1 text-white/80 hover:bg-black/50"
                      title={locked[index] ? 'Destravar cor' : 'Travar cor'}
                    >
                      {locked[index] ? <Lock size={12} /> : <LockOpen size={12} />}
                    </button>
                  </div>
                  <p className="mt-2 text-center font-mono text-[10px] uppercase text-muted">{color}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Aplicação">
            <div className="grid gap-3 sm:grid-cols-2">
              {colors.slice(0, 4).map((color, index) => (
                <div
                  key={index}
                  className="rounded-xl p-4"
                  style={{ backgroundColor: color, color: readableTextColor(color) }}
                >
                  <p className="text-sm font-semibold">Título {index + 1}</p>
                  <p className="mt-1 text-[11px] opacity-80">Texto de apoio sobre a cor {color}.</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="CSS"
            action={
              <button type="button" className="btn" onClick={() => void copy(cssVariables, 'CSS copiado')}>
                <Copy size={13} /> Copiar
              </button>
            }
          >
            <pre className="overflow-x-auto rounded-xl bg-sunken p-4 font-mono text-[11px] leading-relaxed text-muted">
              {cssVariables}
            </pre>
          </Panel>
        </div>
      </div>
    </div>
  );
}
