import { ArrowRight, ImagePlus, ScanSearch, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useToast } from '../../components/Toast';
import { Field, Panel, ToolHeader } from '../../components/ui';
import { GOOGLE_FONTS } from '../../core/data/fontPairings';
import { identifyFontFromImage, type IdentifyFontOptions } from '../../core/typography/fontIdentification';
import { REFERENCE_TEXT, type FontCandidateScore } from '../../core/typography/fontMetrics';
import { loadGoogleFont, saveFontSelection } from '../../core/typography/googleFonts';
import { openTool } from '../../core/navigation';

export function FontIdentifierTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [text, setText] = useState(REFERENCE_TEXT);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; family: string } | null>(null);
  const [results, setResults] = useState<FontCandidateScore[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { notify } = useToast();

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    results.slice(0, 3).forEach((result) => loadGoogleFont(result.family));
  }, [results]);

  const handleFile = (next: File) => {
    if (!next.type.startsWith('image/')) {
      setError('Escolha um arquivo de imagem.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(next);
    setPreviewUrl(URL.createObjectURL(next));
    setResults([]);
    setError(null);
  };

  const runIdentification = async () => {
    if (!file) {
      setError('Envie uma imagem com texto para identificar.');
      return;
    }
    setBusy(true);
    setError(null);
    setResults([]);
    setProgress({ done: 0, total: GOOGLE_FONTS.length, family: '' });
    try {
      const options: IdentifyFontOptions = {
        text,
        onProgress: (done, total, family) => setProgress({ done, total, family }),
      };
      const ranked = await identifyFontFromImage(file, options);
      setResults(ranked);
      if (ranked.length === 0) setError('Não foi possível encontrar correspondências.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha ao identificar a fonte.');
    } finally {
      setBusy(false);
    }
  };

  const useInPreview = (family: string) => {
    saveFontSelection({ heading: family, body: family });
    notify(`${family} aplicada no preview de texto`);
    openTool('text-preview');
  };

  return (
    <div>
      <ToolHeader
        icon={ScanSearch}
        title="Identificação de fonte"
        description="Estimativa aproximada por métricas de renderização. Funciona melhor com uma linha curta, alto contraste e texto digitado corretamente."
        action={
          results[0] ? (
            <FavoriteButton kind="font" title={`Fonte provável: ${results[0].family}`} data={{ heading: results[0].family, body: results[0].family }} tags={['identificação']} />
          ) : undefined
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Panel title="Imagem de referência" description="Envie uma captura ou foto com o texto que você quer identificar.">
            <div
              onClick={() => inputRef.current?.click()}
              className="flex min-h-[260px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-sunken transition hover:border-accent/50"
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Imagem para identificação" className="max-h-[360px] w-full object-contain" />
              ) : (
                <div className="text-center">
                  <Upload className="mx-auto mb-3 text-faint" size={28} />
                  <p className="text-sm text-muted">Clique para escolher uma imagem</p>
                  <p className="mt-1 text-xs text-faint">PNG, JPG, WEBP</p>
                </div>
              )}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const chosen = event.target.files?.[0];
                if (chosen) handleFile(chosen);
                event.target.value = '';
              }}
            />
          </Panel>

          <Panel title="Texto de referência" description="Digite o texto exatamente como aparece na imagem para melhorar a comparação.">
            <div className="space-y-3">
              <Field label="Texto">
                <input className="input" value={text} onChange={(event) => setText(event.target.value)} placeholder={REFERENCE_TEXT} />
              </Field>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void runIdentification()}>
                <ScanSearch size={14} /> {busy ? 'Identificando…' : 'Identificar fonte'}
              </button>
              {busy && progress && (
                <div className="space-y-1">
                  <div className="h-2 overflow-hidden rounded-full bg-sunken">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(progress.done / Math.max(1, progress.total)) * 100}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                  <p className="text-[11px] text-faint">
                    {progress.done}/{progress.total} {progress.family ? `· testando ${progress.family}` : '· finalizando'}
                  </p>
                </div>
              )}
              {error && <p className="text-xs text-danger">{error}</p>}
              <p className="text-[11px] leading-relaxed text-faint">
                Limitações: não é OCR, não identifica fontes fora do catálogo carregado e pode errar em imagens com ruído, perspectiva ou texto muito pequeno.
              </p>
            </div>
          </Panel>
        </div>

        <Panel title="Resultados prováveis" description="Comparação por largura, cobertura e forma contra fontes do Google Fonts.">
          {results.length === 0 ? (
            <div className="flex min-h-[220px] items-center justify-center text-center">
              <div>
                <ImagePlus className="mx-auto mb-2 text-faint" size={24} />
                <p className="text-xs text-muted">Envie uma imagem e clique em identificar.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((result, index) => (
                <div key={result.family} className="rounded-xl border border-line bg-sunken p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {index + 1}. {result.family}
                      </p>
                      <p className="text-[11px] text-muted">Confiança estimada: {Math.round(result.confidence * 100)}%</p>
                    </div>
                    <span className="rounded-md bg-surface px-2 py-1 font-mono text-[10px] text-faint">d={result.distance.toFixed(3)}</span>
                  </div>
                  <p
                    className="mt-3 overflow-hidden text-ellipsis whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-3 text-2xl text-ink"
                    style={{ fontFamily: `'${result.family}', sans-serif` }}
                  >
                    {text || REFERENCE_TEXT}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className="btn" onClick={() => useInPreview(result.family)}>
                      Usar no preview <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
