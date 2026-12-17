import { Copy, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useCopy } from '../../components/Toast';
import { Panel, ToolHeader } from '../../components/ui';
import { PLATFORMS, SOCIAL_PRESETS } from '../../core/data/socialPresets';
import { ScanLine } from 'lucide-react';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export function SocialSizesTool() {
  const [platform, setPlatform] = useState<string>('Todas');
  const [search, setSearch] = useState('');
  const copy = useCopy();

  const presets = useMemo(() => {
    const term = search.toLowerCase().trim();
    return SOCIAL_PRESETS.filter(
      (preset) =>
        (platform === 'Todas' || preset.platform === platform) &&
        (!term || `${preset.platform} ${preset.label}`.toLowerCase().includes(term)),
    );
  }, [platform, search]);

  return (
    <div>
      <ToolHeader
        icon={ScanLine}
        title="Tamanhos & safe area"
        description="Dimensões oficiais e margens seguras para os principais formatos sociais."
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="input pl-9 text-xs"
              placeholder="Buscar formato..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select className="input max-w-[220px] text-xs" value={platform} onChange={(event) => setPlatform(event.target.value)}>
            <option>Todas</option>
            {PLATFORMS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
      </Panel>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {presets.map((preset) => {
          const divisor = gcd(preset.width, preset.height);
          const ratio = `${preset.width / divisor}:${preset.height / divisor}`;
          return (
            <div key={preset.id} className="panel !p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-accent">{preset.platform}</p>
                  <p className="mt-0.5 text-sm font-medium text-ink">{preset.label}</p>
                </div>
                <button
                  type="button"
                  className="btn !px-2 !py-1.5"
                  onClick={() => void copy(`${preset.width}x${preset.height}`, 'Tamanho copiado')}
                  title="Copiar dimensão"
                >
                  <Copy size={13} />
                </button>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <div
                  className="shrink-0 rounded-md border border-line bg-sunken"
                  style={{
                    width: 34,
                    height: Math.max(14, Math.min(34, (34 * preset.height) / preset.width)),
                  }}
                />
                <div>
                  <p className="font-mono text-sm text-ink">{preset.width} × {preset.height}</p>
                  <p className="text-[11px] text-muted">Proporção {ratio}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip">Safe area: {preset.safeMargin}px</span>
                <span className="chip">{(preset.width / preset.height).toFixed(2)}:1</span>
              </div>
              {preset.note && <p className="mt-3 text-[11px] leading-relaxed text-muted">{preset.note}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
