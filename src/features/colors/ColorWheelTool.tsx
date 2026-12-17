import { Copy, Dices, Palette } from 'lucide-react';
import { useEffect, useState, type PointerEvent } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy } from '../../components/Toast';
import { ColorField, Field, Panel, SliderField, Swatch, ToolHeader } from '../../components/ui';
import {
  contrastRatio,
  hexToHsl,
  hexToHsv,
  hexToRgb,
  hsvToHex,
  randomHex,
  tryParseColor,
  type HSV,
} from '../../core/color';

const STORAGE_KEY = 'frm.color-wheel.hex';
const clampPercent = (value: number): number => Math.min(100, Math.max(0, value));

/** Posição do marcador no anel: 0° no topo, avançando no sentido horário. */
function hueMarkerPosition(hue: number) {
  const radians = ((hue - 90) * Math.PI) / 180;
  return {
    left: `${50 + 45 * Math.cos(radians)}%`,
    top: `${50 + 45 * Math.sin(radians)}%`,
  };
}

function readStoredHex(): string {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? tryParseColor(raw) : null;
    return parsed ?? '#8b5cf6';
  } catch {
    return '#8b5cf6';
  }
}

export function ColorWheelTool() {
  const [hex, setHex] = useState(readStoredHex);
  const copy = useCopy();
  const hsv = hexToHsv(hex);
  const hsl = hexToHsl(hex);
  const rgb = hexToRgb(hex);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, hex);
    } catch {
      // ignore
    }
  }, [hex]);

  const updateHsv = (partial: Partial<HSV>) => {
    setHex(hsvToHex({ ...hsv, ...partial }));
  };

  const pickHue = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    updateHsv({ h: (angle + 90 + 360) % 360 });
  };

  const pickSquare = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = clampPercent(((event.clientX - rect.left) / rect.width) * 100);
    const y = clampPercent(((event.clientY - rect.top) / rect.height) * 100);
    updateHsv({ s: x, v: 100 - y });
  };

  const startPointerDrag = (event: PointerEvent<HTMLDivElement>, onMove: (event: PointerEvent<HTMLDivElement>) => void) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    onMove(event);
  };

  const hueColor = hsvToHex({ h: hsv.h, s: 100, v: 100 });
  const variations = [0.85, 0.7, 0.55].map((factor) =>
    hsvToHex({ ...hsv, v: clampPercent(hsv.v * factor) }),
  );

  return (
    <div>
      <ToolHeader
        icon={Palette}
        title="Roda de cores"
        description="Selecione uma cor explorando matiz, saturação e valor, ou digite o código da cor."
        action={<FavoriteButton kind="palette" title={`Cor ${hex}`} data={{ colors: [hex] }} tags={['cor']} />}
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)]">
        <Panel title="Seletor" description="Clique no anel para escolher o matiz e no quadrado para saturação e valor, ou informe o código ao lado.">
          <div className="flex flex-col items-center gap-5">
            <div
              className="relative h-56 w-56 cursor-crosshair touch-none select-none rounded-full"
              onPointerDown={(event) => startPointerDrag(event, pickHue)}
              onPointerMove={(event) => event.buttons === 1 && pickHue(event)}
              style={{
                background:
                  'conic-gradient(from 0deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
              }}
            >
              <div className="absolute inset-[22px] rounded-full bg-surface shadow-[inset_0_1px_3px_rgba(28,27,31,0.12)]" />
              <div
                className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-surface shadow-md ring-1 ring-ink/15"
                style={{ ...hueMarkerPosition(hsv.h), backgroundColor: hueColor }}
              />
            </div>

            <div
              className="relative h-40 w-full cursor-crosshair touch-none select-none overflow-hidden rounded-xl border border-line"
              onPointerDown={(event) => startPointerDrag(event, pickSquare)}
              onPointerMove={(event) => event.buttons === 1 && pickSquare(event)}
              style={{
                background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hueColor})`,
              }}
            >
              <div
                className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface shadow ring-1 ring-ink/20"
                style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, backgroundColor: hex }}
              />
            </div>
            <div className="flex w-full justify-between text-[10px] text-faint">
              <span>← menos saturação</span>
              <span>mais saturação →</span>
            </div>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Cor selecionada">
            <div className="mb-4 flex gap-3">
              <Swatch color={hex} size="lg" />
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <p className="font-mono text-2xl uppercase text-ink">{hex}</p>
                  <div className="mt-2 space-y-1 font-mono text-[11px] text-muted">
                    <p>RGB: rgb({rgb.r}, {rgb.g}, {rgb.b})</p>
                    <p>HSL: hsl({Math.round(hsl.h)}, {Math.round(hsl.s)}%, {Math.round(hsl.l)}%)</p>
                    <p>HSV: hsv({Math.round(hsv.h)}, {Math.round(hsv.s)}%, {Math.round(hsv.v)}%)</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="btn" type="button" onClick={() => void copy(hex)}>
                    <Copy size={13} /> Copiar
                  </button>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => setHex(randomHex())}
                    title="Cor aleatória"
                  >
                    <Dices size={13} />
                  </button>
                </div>
              </div>
            </div>
            <ColorField
              label="Editar cor"
              value={hex}
              onChange={setHex}
              hint="Aceita Hex (#fff ou #RRGGBB), rgb(...) ou hsl(...)."
            />
          </Panel>

          <Panel title="Ajustes">
            <div className="space-y-4">
              <SliderField label="Matiz" value={hsv.h} min={0} max={360} suffix="°" onChange={(h) => updateHsv({ h })} />
              <SliderField label="Saturação" value={hsv.s} min={0} max={100} suffix="%" onChange={(s) => updateHsv({ s })} />
              <SliderField label="Valor" value={hsv.v} min={0} max={100} suffix="%" onChange={(v) => updateHsv({ v })} />
            </div>
          </Panel>

          <Panel title="Tons relacionados" description="Mesma cor com valor reduzido.">
            <div className="grid grid-cols-4 gap-2">
              {[hex, ...variations].map((color, index) => (
                <div key={`${color}-${index}`}>
                  <Swatch color={color} size="sm" />
                  <p className="mt-1 text-center font-mono text-[9px] uppercase text-muted">{color}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <Field label="Exemplo de uso">
              {(() => {
                const textColor = contrastRatio(hex, '#ffffff') >= contrastRatio(hex, '#111318') ? '#ffffff' : '#111318';
                return (
                  <div className="rounded-xl p-4" style={{ backgroundColor: hex, color: textColor }}>
                    <p className="text-lg font-semibold">Título de destaque</p>
                    <p className="text-xs opacity-80">Texto secundário com a cor selecionada como fundo.</p>
                    <p className="mt-2 font-mono text-[10px] opacity-70">Texto: {textColor === '#ffffff' ? 'branco' : 'escuro'} (melhor contraste)</p>
                  </div>
                );
              })()}
            </Field>
          </Panel>
        </div>
      </div>
    </div>
  );
}
