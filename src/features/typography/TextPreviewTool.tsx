import { Baseline, Shuffle, Type } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { ColorField, Field, Panel, SegmentedControl, SliderField, ToolHeader } from '../../components/ui';
import { GOOGLE_FONTS } from '../../core/data/fontPairings';
import { openTool } from '../../core/navigation';
import { loadGoogleFont, readFontSelection, saveFontSelection } from '../../core/typography/googleFonts';

const SAMPLES = [
  { label: 'Editorial', title: 'O design da simplicidade', body: 'Uma boa composição tipográfica equilibra ritmo, hierarquia e respiro. Cada escolha comunica antes mesmo da leitura.' },
  { label: 'Produto', title: 'Organize seu fluxo criativo', body: 'Todas as suas ferramentas em um só lugar, com atalhos que ajudam a manter o foco no que importa.' },
  { label: 'Curto', title: 'Faça mais com menos', body: 'Clareza em cada detalhe.' },
];

export function TextPreviewTool() {
  const [selection, setSelection] = useState(readFontSelection);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [headingSize, setHeadingSize] = useState(56);
  const [bodySize, setBodySize] = useState(18);
  const [lineHeight, setLineHeight] = useState(1.5);
  const [letterSpacing, setLetterSpacing] = useState(-0.02);
  const [align, setAlign] = useState<'left' | 'center'>('left');
  const [background, setBackground] = useState('#f4f4f5');
  const [foreground, setForeground] = useState('#18181b');

  useEffect(() => {
    loadGoogleFont(selection.heading);
    loadGoogleFont(selection.body);
    saveFontSelection(selection);
  }, [selection]);

  const sample = SAMPLES[sampleIndex];

  return (
    <div>
      <ToolHeader
        icon={Baseline}
        title="Preview de texto"
        description="Teste combinações de fontes do Google Fonts em títulos e parágrafos reais."
        action={
          <div className="flex items-center gap-2">
            <button type="button" className="btn" onClick={() => openTool('font-pairing')}>
              <Type size={13} /> Combinar fontes
            </button>
            <FavoriteButton
              kind="font"
              title={`${selection.heading} + ${selection.body}`}
              data={selection}
              tags={['preview']}
            />
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Fontes">
            <div className="space-y-4">
              <Field label="Título">
                <select
                  className="input"
                  value={selection.heading}
                  onChange={(event) => setSelection((current) => ({ ...current, heading: event.target.value }))}
                >
                  {GOOGLE_FONTS.map((font) => (
                    <option key={font}>{font}</option>
                  ))}
                </select>
              </Field>
              <Field label="Texto">
                <select
                  className="input"
                  value={selection.body}
                  onChange={(event) => setSelection((current) => ({ ...current, body: event.target.value }))}
                >
                  {GOOGLE_FONTS.map((font) => (
                    <option key={font}>{font}</option>
                  ))}
                </select>
              </Field>
              <button
                type="button"
                className="btn w-full"
                onClick={() => {
                  const first = GOOGLE_FONTS[Math.floor(Math.random() * GOOGLE_FONTS.length)];
                  let second = GOOGLE_FONTS[Math.floor(Math.random() * GOOGLE_FONTS.length)];
                  if (second === first) second = GOOGLE_FONTS[(GOOGLE_FONTS.indexOf(first) + 1) % GOOGLE_FONTS.length];
                  setSelection({ heading: first, body: second });
                }}
              >
                <Shuffle size={13} /> Sortear par
              </button>
            </div>
          </Panel>

          <Panel title="Ajustes">
            <div className="space-y-4">
              <SliderField label="Tamanho do título" value={headingSize} min={24} max={96} suffix="px" onChange={setHeadingSize} />
              <SliderField label="Tamanho do texto" value={bodySize} min={12} max={32} suffix="px" onChange={setBodySize} />
              <SliderField label="Altura da linha" value={lineHeight} min={1} max={2} step={0.05} onChange={setLineHeight} />
              <SliderField label="Espaçamento" value={letterSpacing} min={-0.08} max={0.12} step={0.01} onChange={setLetterSpacing} />
              <SegmentedControl
                value={align}
                onChange={setAlign}
                options={[
                  { value: 'left', label: 'Esquerda' },
                  { value: 'center', label: 'Centro' },
                ]}
              />
              <ColorField label="Fundo" value={background} onChange={setBackground} />
              <ColorField label="Texto" value={foreground} onChange={setForeground} />
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel
            title="Prévia"
            action={
              <div className="flex flex-wrap gap-1">
                {SAMPLES.map((item, index) => (
                  <button
                    key={item.label}
                    type="button"
                    className={`rounded-lg px-2.5 py-1 text-[11px] ${sampleIndex === index ? '' : 'text-muted hover:bg-sunken'}`}
                    style={
                      sampleIndex === index
                        ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                        : undefined
                    }
                    onClick={() => setSampleIndex(index)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            }
          >
            <div
              className="min-h-[380px] rounded-xl p-8 transition-colors sm:p-12"
              style={{ backgroundColor: background, color: foreground, textAlign: align }}
            >
              <p className="mb-6 text-[10px] uppercase tracking-[0.2em] opacity-50">
                {selection.heading} · {selection.body}
              </p>
              <h2
                style={{
                  fontFamily: `'${selection.heading}', serif`,
                  fontSize: `${headingSize}px`,
                  fontWeight: 700,
                  letterSpacing: `${letterSpacing}em`,
                  lineHeight: 1.1,
                }}
              >
                {sample.title}
              </h2>
              <p
                className="mx-auto mt-6 max-w-xl"
                style={{
                  fontFamily: `'${selection.body}', sans-serif`,
                  fontSize: `${bodySize}px`,
                  lineHeight,
                }}
              >
                {sample.body}
              </p>
              <div className="mt-8 flex justify-center gap-3 sm:justify-start" style={{ justifyContent: align === 'center' ? 'center' : 'flex-start' }}>
                <span className="rounded-full px-4 py-2 text-xs font-semibold" style={{ backgroundColor: foreground, color: background, fontFamily: `'${selection.body}', sans-serif` }}>
                  Botão primário
                </span>
                <span className="rounded-full border px-4 py-2 text-xs font-semibold" style={{ borderColor: foreground, fontFamily: `'${selection.body}', sans-serif` }}>
                  Secundário
                </span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
