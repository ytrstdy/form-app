import { ArrowRight, Eye, Type } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useToast } from '../../components/Toast';
import { Field, Panel, ToolHeader } from '../../components/ui';
import {
  FONT_MOODS,
  FONT_PAIRINGS,
  GOOGLE_FONTS,
  type FontMood,
} from '../../core/data/fontPairings';
import { openTool } from '../../core/navigation';
import { saveFontSelection } from '../../core/typography/googleFonts';

export function FontPairingTool() {
  const [source, setSource] = useState('Playfair Display');
  const [mood, setMood] = useState<FontMood | 'todos'>('todos');
  const { notify } = useToast();
  const activeChipStyle = {
    borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--color-surface))',
    backgroundColor: 'color-mix(in srgb, var(--accent) 10%, var(--color-surface))',
    color: 'var(--accent)',
  };

  const sourcePairings = useMemo(
    () => FONT_PAIRINGS.filter((pair) => pair.heading === source || pair.body === source),
    [source],
  );

  const relatedFonts = useMemo(() => {
    const fonts = new Set<string>();
    sourcePairings.forEach((pair) => {
      fonts.add(pair.heading === source ? pair.body : pair.heading);
    });
    FONT_PAIRINGS.filter(
      (pair) => pair.mood === sourcePairings[0]?.mood && pair.category === sourcePairings[0]?.category,
    ).forEach((pair) => {
      fonts.add(pair.heading);
      fonts.add(pair.body);
    });
    fonts.delete(source);
    return Array.from(fonts).slice(0, 8);
  }, [source, sourcePairings]);

  const visiblePairings = FONT_PAIRINGS.filter((pair) => mood === 'todos' || pair.mood === mood);

  const usePairing = (heading: string, body: string) => {
    saveFontSelection({ heading, body });
    notify('Par salvo para o preview de texto');
  };

  const openPairing = (heading: string, body: string) => {
    saveFontSelection({ heading, body });
    openTool('text-preview');
  };

  return (
    <div>
      <ToolHeader
        icon={Type}
        title="Combinação de fontes"
        description="Escolha uma fonte e descubra pairs compatíveis para títulos e textos secundários."
      />

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Fonte de partida" description="Selecione uma fonte para encontrar semelhanças.">
            <Field label="Fonte">
              <select className="input" value={source} onChange={(event) => setSource(event.target.value)}>
                {GOOGLE_FONTS.map((font) => (
                  <option key={font}>{font}</option>
                ))}
              </select>
            </Field>
            {sourcePairings.length > 0 ? (
              <div
                className="mt-4 rounded-xl border p-4"
                style={{
                  borderColor: 'color-mix(in srgb, var(--accent) 20%, var(--color-surface))',
                  backgroundColor: 'color-mix(in srgb, var(--accent) 5%, var(--color-surface))',
                }}
              >
                <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent)' }}>Estilo identificado</p>
                <p className="mt-1 text-sm capitalize text-ink">
                  {sourcePairings[0].mood} · {sourcePairings[0].category}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-muted">{sourcePairings[0].description}</p>
              </div>
            ) : (
              <p className="mt-4 text-[11px] leading-relaxed text-muted">
                Esta fonte ainda não tem pares catalogados. Use a lista de combinações abaixo como referência.
              </p>
            )}
          </Panel>

          <Panel title="Fontes parecidas" description="Sugestões com mesmo humor ou categoria.">
            {relatedFonts.length === 0 ? (
              <p className="py-6 text-center text-xs text-faint">Nenhuma sugestão disponível.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {relatedFonts.map((font) => (
                  <button key={font} type="button" className="chip hover:border-accent/50 hover:text-accent" onClick={() => setSource(font)}>
                    {font}
                  </button>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Filtrar por estilo">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="chip capitalize"
                style={mood === 'todos' ? activeChipStyle : undefined}
                onClick={() => setMood('todos')}
              >
                Todos
              </button>
              {FONT_MOODS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip capitalize"
                  style={mood === item ? activeChipStyle : undefined}
                  onClick={() => setMood(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          {sourcePairings.length > 0 && mood === 'todos' && (
            <Panel title={`Recomendados para ${source}`} description="Pares que já combinam com a fonte selecionada.">
              <div className="grid gap-3 sm:grid-cols-2">
                {sourcePairings.map((pair) => (
                  <div key={`rec-${pair.id}`} className="rounded-xl border border-line bg-sunken p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="chip capitalize !text-[10px]">{pair.mood}</span>
                      <span className="text-[10px] text-faint">{pair.category}</span>
                    </div>
                    <p className="mt-4 truncate text-lg font-semibold" style={{ fontFamily: `'${pair.heading}', serif` }}>
                      {pair.heading}
                    </p>
                    <div className="my-1 flex items-center gap-2 text-[10px] text-faint">
                      <ArrowRight size={12} className="rotate-90" /> com
                    </div>
                    <p className="truncate text-sm text-ink" style={{ fontFamily: `'${pair.body}', sans-serif` }}>
                      {pair.body}
                    </p>
                    <p className="mt-3 text-[11px] leading-relaxed text-muted">{pair.description}</p>
                    <div className="mt-4 flex gap-2">
                      <button type="button" className="btn flex-1" onClick={() => usePairing(pair.heading, pair.body)}>
                        Usar no preview
                      </button>
                      <button type="button" className="btn btn-primary flex-1" onClick={() => openPairing(pair.heading, pair.body)}>
                        <Eye size={13} /> Abrir preview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          <Panel title="Combinações curadas" description="Cada par foi escolhido por contraste e complementaridade.">
            <div className="grid gap-3 sm:grid-cols-2">
              {visiblePairings.map((pair) => (
                <div key={pair.id} className="rounded-xl border border-line bg-sunken p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="chip capitalize !text-[10px]">{pair.mood}</span>
                    <span className="text-[10px] text-faint">{pair.category}</span>
                  </div>
                  <p className="mt-4 truncate text-lg font-semibold" style={{ fontFamily: `'${pair.heading}', serif` }}>
                    {pair.heading}
                  </p>
                  <div className="my-1 flex items-center gap-2 text-[10px] text-faint">
                    <ArrowRight size={12} className="rotate-90" /> com
                  </div>
                  <p className="truncate text-sm text-ink" style={{ fontFamily: `'${pair.body}', sans-serif` }}>
                    {pair.body}
                  </p>
                  <p className="mt-3 text-[11px] leading-relaxed text-muted">{pair.description}</p>
                  <div className="mt-4 flex gap-2">
                    <button type="button" className="btn flex-1" onClick={() => usePairing(pair.heading, pair.body)}>
                      Usar no preview
                    </button>
                    <button type="button" className="btn btn-primary flex-1" onClick={() => openPairing(pair.heading, pair.body)}>
                      <Eye size={13} /> Abrir preview
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
