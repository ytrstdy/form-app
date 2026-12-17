import { Copy, ImagePlus, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy } from '../../components/Toast';
import { Panel, SliderField, Swatch, ToolHeader } from '../../components/ui';
import { extractColorsFromFile, readableTextColor } from '../../core/color';

export function ImageExtractorTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [colors, setColors] = useState<string[]>([]);
  const [count, setCount] = useState(6);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const copy = useCopy();

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setError(null);

    void extractColorsFromFile(file, count)
      .then((result) => {
        if (cancelled) {
          URL.revokeObjectURL(result.url);
          return;
        }
        setColors(result.colors);
        setPreviewUrl(result.url);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setColors([]);
        setPreviewUrl(null);
        setError(cause instanceof Error ? cause.message : 'Não foi possível ler a imagem.');
      });

    return () => {
      cancelled = true;
    };
  }, [file, count]);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = Array.from(event.clipboardData?.items ?? []);
      const imageItem = items.find((item) => item.type.startsWith('image/'));
      const pasted = imageItem?.getAsFile();
      if (pasted) {
        event.preventDefault();
        setFile(pasted);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const css = `:root {\n${colors.map((color, index) => `  --image-color-${index + 1}: ${color};`).join('\n')}\n}`;

  return (
    <div>
      <ToolHeader
        icon={ImagePlus}
        title="Extrator de cores de imagem"
        description="Envie uma imagem e obtenha as cores dominantes automaticamente."
        action={
          <FavoriteButton
            kind="palette"
            title="Paleta extraída de imagem"
            data={{ colors }}
            tags={['imagem']}
            disabled={colors.length === 0}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Imagem" description="Arraste, clique para escolher ou cole com Ctrl+V.">
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const dropped = event.dataTransfer.files[0];
              if (dropped) setFile(dropped);
            }}
            onClick={() => inputRef.current?.click()}
            className={`flex min-h-[320px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed transition ${
              dragging ? 'border-accent bg-accent/10' : 'border-line bg-sunken hover:border-accent/50'
            }`}
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Prévia da imagem enviada" className="max-h-[420px] w-full object-contain" />
            ) : (
              <div className="text-center">
                <Upload className="mx-auto mb-3 text-faint" size={28} />
                <p className="text-sm text-muted">Solte sua imagem aqui</p>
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
              if (chosen) setFile(chosen);
              event.target.value = '';
            }}
          />
          {error && <p className="mt-3 text-xs text-danger">{error}</p>}
        </Panel>

        <div className="space-y-5">
          <Panel title="Configuração">
            <SliderField label="Quantidade de cores" value={count} min={3} max={10} onChange={setCount} />
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              A extração usa median cut sobre uma versão reduzida da imagem e recalcula automaticamente ao ajustar a
              quantidade.
            </p>
          </Panel>

          <Panel title="Cores extraídas">
            {colors.length === 0 ? (
              <p className="py-10 text-center text-xs text-faint">Envie uma imagem para ver as cores.</p>
            ) : (
              <div className="space-y-2">
                {colors.map((color, index) => (
                  <div key={`${color}-${index}`} className="flex items-center gap-3">
                    <div
                      className="flex h-10 flex-1 items-center justify-between rounded-lg border border-line px-3"
                      style={{ backgroundColor: color, color: readableTextColor(color) }}
                    >
                      <span className="font-mono text-[11px] uppercase">{color}</span>
                      <span className="text-[10px] opacity-70">{Math.round(((index + 1) / colors.length) * 100)}%</span>
                    </div>
                  </div>
                ))}
                <div className="grid grid-cols-5 gap-1 pt-2">
                  {colors.map((color, index) => (
                    <Swatch key={`swatch-${color}-${index}`} color={color} size="sm" />
                  ))}
                </div>
              </div>
            )}
          </Panel>

          {colors.length > 0 && (
            <Panel
              title="CSS"
              action={
                <button type="button" className="btn" onClick={() => void copy(css, 'CSS copiado')}>
                  <Copy size={13} /> Copiar
                </button>
              }
            >
              <pre className="overflow-x-auto rounded-xl bg-sunken p-4 font-mono text-[11px] text-muted">{css}</pre>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
