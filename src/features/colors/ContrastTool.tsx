import { ArrowLeftRight, Check, Copy, X } from 'lucide-react';
import { useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy } from '../../components/Toast';
import { ColorField, Panel, SegmentedControl, Swatch, ToolHeader } from '../../components/ui';
import {
  contrastRatio,
  parseColor,
  readableTextColor,
  suggestAccessibleColor,
  wcagLevel,
  type ContrastLevel,
} from '../../core/color';
import { Contrast } from 'lucide-react';

function LevelBadge({ level }: { level: ContrastLevel }) {
  const pass = level !== 'Falha';
  return (
    <span
      className={pass ? 'badge-success' : 'badge-error'}
    >
      {pass ? <Check size={12} /> : <X size={12} />} {level}
    </span>
  );
}

export function ContrastTool() {
  const [foreground, setForeground] = useState('#767676');
  const [background, setBackground] = useState('#ffffff');
  const [largeText, setLargeText] = useState(false);
  const copy = useCopy();

  const ratio = contrastRatio(foreground, background);
  const normalLevel = wcagLevel(ratio, false);
  const largeLevel = wcagLevel(ratio, true);
  const suggestion = suggestAccessibleColor(foreground, background);
  const previewColor = readableTextColor(background);

  return (
    <div>
      <ToolHeader
        icon={Contrast}
        title="Contraste WCAG"
        description="Verifique se o contraste entre texto e fundo atende aos níveis AA e AAA."
        action={
          <FavoriteButton
            kind="palette"
            title={`Contraste ${ratio.toFixed(2)}:1`}
            data={{ foreground, background, ratio }}
            tags={['contraste']}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Cores">
            <div className="space-y-4">
              <ColorField label="Texto" value={foreground} onChange={(value) => setForeground(parseColor(value))} />
              <ColorField label="Fundo" value={background} onChange={(value) => setBackground(parseColor(value))} />
              <button
                type="button"
                className="btn w-full"
                onClick={() => {
                  setForeground(background);
                  setBackground(foreground);
                }}
              >
                <ArrowLeftRight size={13} /> Inverter
              </button>
            </div>
          </Panel>

          <Panel title="Regra de texto">
            <SegmentedControl
              value={largeText ? 'large' : 'normal'}
              onChange={(value) => setLargeText(value === 'large')}
              options={[
                { value: 'normal', label: 'Normal (< 18px)' },
                { value: 'large', label: 'Grande (≥ 18px)' },
              ]}
            />
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Texto grande exige pelo menos 3:1 para AA e 4.5:1 para AAA. Texto normal exige 4.5:1 e 7:1.
            </p>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Resultado">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-5xl font-semibold tracking-tight text-ink">{ratio.toFixed(2)}:1</p>
                <p className="mt-2 text-xs text-muted">Razão de contraste calculada</p>
                <p className="mt-3 text-sm font-medium" style={{ color: (largeText ? largeLevel : normalLevel) !== 'Falha' ? 'var(--brand-green)' : undefined }}>
                  <span className={(largeText ? largeLevel : normalLevel) === 'Falha' ? 'text-danger' : ''}>
                    {(largeText ? largeLevel : normalLevel) !== 'Falha'
                      ? `Aprovado para texto ${largeText ? 'grande' : 'normal'} (${largeText ? largeLevel : normalLevel})`
                      : `Reprovado para texto ${largeText ? 'grande' : 'normal'}`}
                  </span>
                </p>
              </div>
              <div className="space-y-2 text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className="text-[11px] text-muted">Normal</span>
                  <LevelBadge level={normalLevel} />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <span className="text-[11px] text-muted">Grande</span>
                  <LevelBadge level={largeLevel} />
                </div>
              </div>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {[3, 4.5, 7].map((target) => (
                <div
                  key={target}
                  className={`rounded-lg border transition ${
                    ratio >= target ? 'card-success' : 'border-line bg-sunken/60 p-3'
                  }`}
                >
                  <p className="font-mono text-sm text-ink">{target}:1</p>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {target === 3 ? 'AA · texto grande' : target === 4.5 ? 'AA · texto normal' : 'AAA · texto normal'}
                  </p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="Prévia"
            action={
              <button
                type="button"
                className="btn"
                onClick={() => void copy(`${foreground} sobre ${background} = ${ratio.toFixed(2)}:1`)}
              >
                <Copy size={13} /> Copiar resultado
              </button>
            }
          >
            <div className="rounded-xl border border-line p-6" style={{ backgroundColor: background, color: foreground }}>
              <p className={largeText ? 'text-2xl font-bold' : 'text-base font-medium'}>Exemplo de título</p>
              <p className={largeText ? 'mt-2 text-base' : 'mt-1 text-sm'}>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
              <p className="mt-3 text-xs opacity-75">Rodapé com informação secundária.</p>
            </div>
            <p className="mt-3 text-[11px] text-muted">Prévia neutra (para comparação):</p>
            <div className="mt-2 rounded-xl border border-line p-6" style={{ backgroundColor: background, color: previewColor }}>
              <p className="text-base font-medium">Exemplo com cor legível automática</p>
            </div>
          </Panel>

          {normalLevel === 'Falha' && (
            <Panel title="Sugestão" description="Ajuste o texto preservando o máximo da cor original.">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Swatch color={foreground} size="sm" />
                  <span className="text-xs text-muted">→</span>
                  <Swatch color={suggestion} size="sm" />
                  <span className="font-mono text-xs text-ink">{suggestion}</span>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setForeground(suggestion)}>
                  Aplicar
                </button>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
