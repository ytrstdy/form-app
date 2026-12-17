import { Dices, Eye } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { Panel, SegmentedControl, SliderField, Swatch, ToolHeader } from '../../components/ui';
import {
  BLINDNESS_LABELS,
  contrastRatio,
  generatePalette,
  parseColor,
  simulatePalette,
  type BlindnessType,
} from '../../core/color';

const TYPES = Object.keys(BLINDNESS_LABELS) as BlindnessType[];

export function ColorBlindnessTool() {
  const [input, setInput] = useState('#e11d48, #f59e0b, #10b981, #3b82f6, #8b5cf6');
  const [type, setType] = useState<BlindnessType>('deuteranopia');
  const [severity, setSeverity] = useState(100);

  const colors = useMemo(
    () =>
      input
        .split(/[\s,;]+/)
        .map((value) => value.trim())
        .filter(Boolean)
        .map(parseColor)
        .slice(0, 12),
    [input],
  );
  const simulated = simulatePalette(colors, type, severity / 100);
  const pairs = colors.map((color, index) => ({
    original: color,
    simulated: simulated[index],
    difference: contrastRatio(color, simulated[index]),
  }));

  return (
    <div>
      <ToolHeader
        icon={Eye}
        title="Simulador de daltonismo"
        description="Compare sua paleta como ela aparece para pessoas com diferentes tipos de visão."
        action={
          <FavoriteButton
            kind="palette"
            title={`Simulação ${BLINDNESS_LABELS[type]}`}
            data={{ colors, simulated, type, severity }}
            tags={['acessibilidade']}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Paleta">
            <label className="block">
              <span className="label">Cores (separadas por vírgula)</span>
              <textarea
                className="input min-h-[110px] resize-y font-mono text-xs"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                spellCheck={false}
              />
            </label>
            <button
              type="button"
              className="btn mt-3 w-full"
              onClick={() => setInput(generatePalette(colors.length || 5).join(', '))}
            >
              <Dices size={13} /> Gerar paleta aleatória
            </button>
          </Panel>

          <Panel title="Tipo de visão">
            <SegmentedControl
              value={type}
              onChange={setType}
              options={TYPES.map((item) => ({ value: item, label: BLINDNESS_LABELS[item] }))}
            />
            <div className="mt-4">
              <SliderField label="Severidade" value={severity} min={0} max={100} suffix="%" onChange={setSeverity} />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Simulação aproximada com matrizes de Machado et al. Útil como referência, não como diagnóstico.
            </p>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Comparação" description="Esquerda: original. Direita: simulada.">
            <div className="grid grid-cols-2 gap-3 border-b border-line pb-2 text-[10px] uppercase tracking-wider text-faint">
              <span>Original</span>
              <span>{BLINDNESS_LABELS[type]}</span>
            </div>
            <div className="mt-3 space-y-2">
              {pairs.map((pair, index) => (
                <div key={index} className="grid grid-cols-2 gap-3">
                  <Swatch color={pair.original} size="sm" />
                  <Swatch color={pair.simulated} size="sm" />
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Detalhes" description="Contraste entre a cor original e a cor simulada.">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[10px] uppercase tracking-wider text-faint">
                  <tr>
                    <th className="pb-2">Original</th>
                    <th className="pb-2">Simulada</th>
                    <th className="pb-2 text-right">Diferença</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-ink">
                  {pairs.map((pair, index) => (
                    <tr key={index} className="border-t border-line">
                      <td className="py-2">{pair.original}</td>
                      <td className="py-2">{pair.simulated}</td>
                      <td className="py-2 text-right text-muted">{pair.difference.toFixed(2)}:1</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
