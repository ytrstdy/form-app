import { Copy } from 'lucide-react';
import { useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy } from '../../components/Toast';
import { Field, Panel, SegmentedControl, SliderField, ToolHeader } from '../../components/ui';
import { Ruler } from 'lucide-react';

const RATIOS: Record<string, number> = {
  'Menor terça': 1.067,
  'Terça maior': 1.2,
  'Quarta perfeita': 1.333,
  'Quinta perfeita': 1.5,
  'Dobra': 2,
};

const STEP_NAMES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl'];

export function TypeScaleTool() {
  const [base, setBase] = useState(16);
  const [ratioName, setRatioName] = useState('Terça maior');
  const [customRatio, setCustomRatio] = useState(1.25);
  const [useCustom, setUseCustom] = useState(false);
  const [steps, setSteps] = useState(8);
  const [unit, setUnit] = useState<'px' | 'rem'>('rem');
  const copy = useCopy();

  const ratio = useCustom ? customRatio : RATIOS[ratioName];
  const values = Array.from({ length: steps }, (_, index) => {
    const size = base * ratio ** (index - 2);
    return unit === 'rem' ? size / 16 : size;
  });
  const css = `:root {\n${values
    .map((value, index) => `  --text-${STEP_NAMES[index] ?? index + 1}: ${value.toFixed(3)}${unit};`)
    .join('\n')}\n}`;

  return (
    <div>
      <ToolHeader
        icon={Ruler}
        title="Escala tipográfica"
        description="Gere tamanhos consistentes com uma escala modular e copie como variáveis CSS."
        action={
          <FavoriteButton kind="font" title={`Escala ${ratio.toFixed(3)}`} data={{ base, ratio, values, unit }} tags={['escala']} />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Configuração">
            <div className="space-y-4">
              <SliderField label="Tamanho base" value={base} min={12} max={24} suffix="px" onChange={setBase} />
              <Field label="Razão">
                <select
                  className="input"
                  value={useCustom ? 'custom' : ratioName}
                  onChange={(event) => {
                    if (event.target.value === 'custom') setUseCustom(true);
                    else {
                      setUseCustom(false);
                      setRatioName(event.target.value);
                    }
                  }}
                >
                  {Object.keys(RATIOS).map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                  <option value="custom">Personalizada</option>
                </select>
              </Field>
              {useCustom && (
                <SliderField label="Razão personalizada" value={customRatio} min={1.05} max={2} step={0.005} onChange={setCustomRatio} />
              )}
              <SliderField label="Quantidade de passos" value={steps} min={5} max={11} onChange={setSteps} />
              <SegmentedControl
                value={unit}
                onChange={setUnit}
                options={[
                  { value: 'rem', label: 'rem' },
                  { value: 'px', label: 'px' },
                ]}
              />
            </div>
          </Panel>
          <Panel title="Resumo">
            <p className="text-xs text-muted">
              Base <span className="font-mono text-ink">{base}px</span> · razão{' '}
              <span className="font-mono text-ink">{ratio.toFixed(3)}</span>
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              A escala usa o passo 3 como base. Valores em rem consideram 16px por rem.
            </p>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Prévia da escala">
            <div className="space-y-3">
              {values
                .map((value, index) => ({ value, index }))
                .reverse()
                .map(({ value, index }) => (
                  <div key={index} className="flex items-baseline gap-4 border-b border-line pb-3 last:border-0">
                    <span className="w-10 shrink-0 font-mono text-[10px] uppercase text-accent">
                      {STEP_NAMES[index] ?? index}
                    </span>
                    <span className="truncate text-ink" style={{ fontSize: `${Math.min(value * (unit === 'rem' ? 16 : 1), 72)}px`, lineHeight: 1.15 }}>
                      Agilidade tipográfica
                    </span>
                    <span className="ml-auto shrink-0 font-mono text-[10px] text-faint">
                      {value.toFixed(2)}{unit}
                    </span>
                  </div>
                ))}
            </div>
          </Panel>

          <Panel
            title="CSS"
            action={
              <button type="button" className="btn" onClick={() => void copy(css, 'CSS copiado')}>
                <Copy size={13} /> Copiar
              </button>
            }
          >
            <pre className="overflow-x-auto rounded-xl bg-sunken p-4 font-mono text-[11px] leading-relaxed text-muted">{css}</pre>
          </Panel>
        </div>
      </div>
    </div>
  );
}
