import { Bookmark, Copy, Download, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useCopy } from '../../components/Toast';
import { Panel, ToolHeader } from '../../components/ui';
import { db, removeFavorite, type FavoriteKind } from '../../core/storage/db';

const KIND_LABELS: Record<FavoriteKind, string> = {
  palette: 'Paletas',
  font: 'Fontes',
  gradient: 'Gradientes',
  inspiration: 'Inspirações',
  brief: 'Briefings',
  client: 'Clientes fictícios',
};

function extractColors(data: unknown): string[] {
  if (!data || typeof data !== 'object') return [];
  const record = data as Record<string, unknown>;
  const colors = Array.isArray(record.colors) ? record.colors : [];
  const single = typeof record.foreground === 'string' || typeof record.background === 'string'
    ? [record.foreground, record.background]
    : [];
  return [...colors, ...single].filter((value): value is string => typeof value === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value));
}

export function FavoritesTool() {
  const [filter, setFilter] = useState<FavoriteKind | 'all'>('all');
  const copy = useCopy();
  const favorites = useLiveQuery(() => db.favorites.orderBy('createdAt').reverse().toArray(), []);
  const visible = (favorites ?? []).filter((item) => filter === 'all' || item.kind === filter);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(visible, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'frm-favoritos.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <ToolHeader
        icon={Bookmark}
        title="Biblioteca de favoritos"
        description="Tudo o que você salvou fica no seu computador, sem necessidade de conta."
        action={
          <button type="button" className="btn" onClick={exportJson} disabled={visible.length === 0}>
            <Download size={13} /> Exportar JSON
          </button>
        }
      />

      <Panel>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="chip"
            style={
              filter === 'all'
                ? {
                    borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--color-surface))',
                    backgroundColor: 'color-mix(in srgb, var(--accent) 10%, var(--color-surface))',
                    color: 'var(--accent)',
                  }
                : undefined
            }
            onClick={() => setFilter('all')}
          >
            Todos ({favorites?.length ?? 0})
          </button>
          {(Object.keys(KIND_LABELS) as FavoriteKind[]).map((kind) => {
            const count = (favorites ?? []).filter((item) => item.kind === kind).length;
            return (
              <button
                key={kind}
                type="button"
                className="chip"
                style={
                  filter === kind
                    ? {
                        borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--color-surface))',
                        backgroundColor: 'color-mix(in srgb, var(--accent) 10%, var(--color-surface))',
                        color: 'var(--accent)',
                      }
                    : undefined
                }
                onClick={() => setFilter(kind)}
              >
                {KIND_LABELS[kind]} ({count})
              </button>
            );
          })}
        </div>
      </Panel>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((item) => (
          <div key={item.id} className="panel !p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-accent">{KIND_LABELS[item.kind]}</p>
                <p className="mt-0.5 truncate text-sm font-medium text-ink">{item.title}</p>
              </div>
              <button
                type="button"
                className="btn btn-ghost !px-1.5 !py-1 text-danger"
                onClick={() => void removeFavorite(item.id!)}
                title="Excluir"
              >
                <Trash2 size={13} />
              </button>
            </div>
            {(() => {
              const colors = extractColors(item.data);
              if (colors.length === 0) return null;
              return (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {colors.slice(0, 8).map((color, index) => (
                    <div key={`${item.id}-${color}-${index}`} className="flex items-center gap-1.5 rounded-md border border-line bg-sunken px-1.5 py-1">
                      <span className="h-4 w-4 rounded border border-line" style={{ backgroundColor: color }} />
                      <span className="font-mono text-[10px] uppercase text-muted">{color}</span>
                    </div>
                  ))}
                </div>
              );
            })()}
            <pre className="mt-3 max-h-28 overflow-auto rounded-lg bg-sunken p-3 font-mono text-[10px] leading-relaxed text-muted">
              {JSON.stringify(item.data, null, 2)}
            </pre>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[10px] text-faint">
                {new Date(item.createdAt).toLocaleString('pt-BR')}
              </span>
              <button
                type="button"
                className="btn !px-2 !py-1"
                onClick={() => void copy(JSON.stringify(item.data, null, 2), 'Item copiado')}
              >
                <Copy size={12} />
              </button>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="panel col-span-full py-16 text-center">
            <Bookmark className="mx-auto mb-3 text-faint" size={28} />
            <p className="text-sm text-muted">Nada salvo por aqui ainda.</p>
            <p className="mt-1 text-xs text-faint">Use o botão “Salvar” nas ferramentas para guardar resultados.</p>
          </div>
        )}
      </div>
    </div>
  );
}
