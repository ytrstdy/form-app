import { ImagePlus, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { ColorField, Field, Panel, SliderField, ToolHeader } from '../../components/ui';
import { SOCIAL_PRESETS, type SocialPreset } from '../../core/data/socialPresets';
import { Smartphone } from 'lucide-react';

export function PostPreviewTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [presetId, setPresetId] = useState('ig-post');
  const [background, setBackground] = useState('#111118');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('Seu título aqui');
  const [subtitle, setSubtitle] = useState('Texto de apoio');
  const [showSafeArea, setShowSafeArea] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [opacity, setOpacity] = useState(85);

  const preset: SocialPreset = SOCIAL_PRESETS.find((item) => item.id === presetId) ?? SOCIAL_PRESETS[0];
  const marginX = (preset.safeMargin / preset.width) * 100;
  const marginY = (preset.safeMargin / preset.height) * 100;

  return (
    <div>
      <ToolHeader
        icon={Smartphone}
        title="Preview de post"
        description="Visualize o resultado com a área segura sobreposta antes de publicar."
      />

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Formato">
            <label className="block">
              <span className="label">Preset</span>
              <select className="input" value={presetId} onChange={(event) => setPresetId(event.target.value)}>
                {SOCIAL_PRESETS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.platform} · {item.label} ({item.width}×{item.height})
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4">
              <ColorField label="Fundo" value={background} onChange={setBackground} />
            </div>
          </Panel>

          <Panel title="Conteúdo">
            <div className="space-y-4">
              <Field label="Imagem de fundo">
                <button type="button" className="btn w-full" onClick={() => inputRef.current?.click()}>
                  <Upload size={13} /> {imageUrl ? 'Trocar imagem' : 'Escolher imagem'}
                </button>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) setImageUrl(URL.createObjectURL(file));
                  }}
                />
                {imageUrl && (
                  <button type="button" className="mt-2 text-[11px] text-danger hover:underline" onClick={() => setImageUrl(null)}>
                    Remover imagem
                  </button>
                )}
              </Field>
              <Field label="Título">
                <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} />
              </Field>
              <Field label="Subtítulo">
                <input className="input" value={subtitle} onChange={(event) => setSubtitle(event.target.value)} />
              </Field>
              <SliderField label="Opacidade da sobreposição" value={opacity} min={0} max={100} suffix="%" onChange={setOpacity} />
            </div>
          </Panel>

          <Panel title="Guias">
            <div className="space-y-3 text-xs text-muted">
              <label className="flex cursor-pointer items-center justify-between">
                Área segura
                <input type="checkbox" checked={showSafeArea} onChange={(event) => setShowSafeArea(event.target.checked)} className="accent-accent" />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                Grade de terços
                <input type="checkbox" checked={showGrid} onChange={(event) => setShowGrid(event.target.checked)} className="accent-accent" />
              </label>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-muted">
              Margem segura deste formato: {preset.safeMargin}px ({marginX.toFixed(1)}% da largura).
              {preset.note ? ` ${preset.note}` : ''}
            </p>
          </Panel>
        </div>

        <Panel title="Prévia" description={`${preset.width} × ${preset.height} px · ${preset.platform}`}>
          <div className="flex min-h-[560px] items-center justify-center rounded-xl bg-sunken p-4">
            <div
              className="relative max-h-[520px] w-full overflow-hidden rounded-lg shadow-2xl"
              style={{
                aspectRatio: `${preset.width} / ${preset.height}`,
                backgroundColor: background,
                backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div
                className="absolute inset-0"
                style={{ backgroundColor: `rgba(8,8,13,${opacity / 100})` }}
              />
              {showGrid && (
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute inset-y-0 left-1/3 w-px bg-ink/20" />
                  <div className="absolute inset-y-0 left-2/3 w-px bg-ink/20" />
                  <div className="absolute inset-x-0 top-1/3 h-px bg-ink/20" />
                  <div className="absolute inset-x-0 top-2/3 h-px bg-ink/20" />
                </div>
              )}
              {showSafeArea && (
                <div
                  className="pointer-events-none absolute rounded-md border border-dashed border-sky-600/80"
                  style={{
                    inset: `${marginY}% ${marginX}%`,
                    boxShadow: '0 0 0 9999px rgba(0,0,0,0.04)',
                  }}
                />
              )}
              <div
                className="absolute flex flex-col items-center justify-center text-center text-white"
                style={{ inset: `${marginY}% ${marginX}%` }}
              >
                <p className="text-2xl font-bold drop-shadow-lg sm:text-4xl">{title}</p>
                <p className="mt-2 text-xs drop-shadow-md sm:text-base">{subtitle}</p>
              </div>
            </div>
          </div>
          <p className="mt-3 flex items-center justify-center gap-2 text-[11px] text-faint">
            <ImagePlus size={12} /> A prévia é redimensionada para caber na tela; exporte em {preset.width}×{preset.height}.
          </p>
        </Panel>
      </div>
    </div>
  );
}
