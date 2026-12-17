import { Monitor, Moon, Search, Sparkles, Sun, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ToastProvider } from './components/Toast';
import {
  CATEGORIES,
  CATEGORY_COLORS,
  CATEGORY_COLORS_DARK,
  TOOLS,
  type ToolDefinition,
} from './app/tools';
import { OPEN_TOOL_EVENT } from './core/navigation';
import {
  prefersDarkSystem,
  readThemePreference,
  storeThemePreference,
  type ThemePreference,
} from './core/theme';

const LAST_TOOL_KEY = 'frm.last-tool';

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Modo claro', icon: Sun },
  { value: 'dark', label: 'Modo escuro', icon: Moon },
  { value: 'system', label: 'Seguir o sistema', icon: Monitor },
];

const categoryColor = (categoryId: string, isDark: boolean): string =>
  (isDark ? CATEGORY_COLORS_DARK[categoryId] : CATEGORY_COLORS[categoryId]) ??
  (isDark ? '#a78bfa' : '#5e24e5');

function Sidebar({
  activeId,
  onSelect,
  search,
  onSearch,
  themePreference,
  onThemeChange,
  isDark,
}: {
  activeId: string;
  onSelect: (tool: ToolDefinition) => void;
  search: string;
  onSearch: (value: string) => void;
  themePreference: ThemePreference;
  onThemeChange: (value: ThemePreference) => void;
  isDark: boolean;
}) {
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return TOOLS;
    return TOOLS.filter(
      (tool) =>
        tool.name.toLowerCase().includes(term) ||
        tool.description.toLowerCase().includes(term) ||
        CATEGORIES.find((category) => category.id === tool.category)?.label.toLowerCase().includes(term),
    );
  }, [search]);

  return (
    <aside className="flex h-full w-[268px] shrink-0 flex-col border-r border-line bg-surface shadow-[1px_0_2px_rgba(94,36,229,0.08)]">
      <div className="flex items-center gap-3 border-b border-line px-5 py-5">
        <span className="relative flex h-9 w-11 items-center justify-center rounded-xl bg-[#5e24e5] text-[11px] font-bold tracking-[-0.04em] text-white shadow-lg shadow-[#5e24e5]/30">
          FRM
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#14e614] ring-2 ring-surface" />
        </span>
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-ink">FRM</p>
          <p className="text-[11px] text-muted">design toolkit</p>
        </div>
      </div>

      <div className="px-4 py-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input pl-9 pr-8 text-xs"
            placeholder="Buscar ferramenta..."
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
          {search && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              onClick={() => onSearch('')}
              aria-label="Limpar busca"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-6 [scrollbar-gutter:stable]">
        {CATEGORIES.map((category) => {
          const tools = filtered.filter((tool) => tool.category === category.id);
          if (tools.length === 0) return null;
          const Icon = category.icon;
          const color = categoryColor(category.id, isDark);
          return (
            <div key={category.id} className="mb-5">
              <p
                className="mb-2 flex items-center gap-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color }}
              >
                <Icon size={12} /> {category.label}
              </p>
              <div className="space-y-0.5">
                {tools.map((tool) => {
                  const ToolIcon = tool.icon;
                  const active = tool.id === activeId;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => onSelect(tool)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                        active ? 'font-medium' : 'text-muted hover:bg-sunken hover:text-ink'
                      }`}
                      style={active ? { backgroundColor: `${color}1f`, color } : undefined}
                    >
                      <ToolIcon
                        size={15}
                        style={{ color: active ? color : undefined }}
                        className={active ? undefined : 'text-faint'}
                      />
                      <span className="flex-1 truncate">{tool.name}</span>
                      {tool.badge && <span className="badge-new">{tool.badge}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="px-3 py-8 text-center text-xs text-faint">Nenhuma ferramenta encontrada.</p>
        )}
      </nav>

      <div className="border-t border-line px-4 py-4">
        <div className="mb-3 flex items-center justify-between gap-1">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = themePreference === option.value;
            return (
              <button
                key={option.value}
                type="button"
                title={option.label}
                aria-label={option.label}
                aria-pressed={active}
                onClick={() => onThemeChange(option.value)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] transition ${
                  active
                    ? 'bg-sunken font-medium text-ink'
                    : 'text-faint hover:bg-sunken hover:text-ink'
                }`}
                style={active ? { color: 'var(--accent)' } : undefined}
              >
                <Icon size={13} />
                {option.value === 'system' ? 'Auto' : option.value === 'light' ? 'Claro' : 'Escuro'}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center font-mono text-[10px] text-faint">
          by{' '}
          <span style={{ color: 'var(--brand-purple)' }}>madebyzkn</span> · built with{' '}
          <span style={{ color: 'var(--brand-green)' }}>OpenCode</span>
        </p>
        <p className="text-center text-[10px] text-faint">v0.1.0 · dados salvos localmente</p>
      </div>
    </aside>
  );
}

export function App() {
  const [activeId, setActiveId] = useState<string>(() =>
    localStorage.getItem(LAST_TOOL_KEY) ?? 'color-wheel',
  );
  const [search, setSearch] = useState('');
  const [themePreference, setThemePreference] = useState<ThemePreference>(readThemePreference);
  const [systemDark, setSystemDark] = useState(prefersDarkSystem);

  const activeTool = TOOLS.find((tool) => tool.id === activeId) ?? TOOLS[0];
  const ActiveComponent = activeTool.component;
  const isDark = themePreference === 'dark' || (themePreference === 'system' && systemDark);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    localStorage.setItem(LAST_TOOL_KEY, activeId);
  }, [activeId]);

  useEffect(() => {
    const handler = (event: Event) => {
      const { id } = (event as CustomEvent<{ id: string }>).detail;
      if (TOOLS.some((tool) => tool.id === id)) setActiveId(id);
    };
    window.addEventListener(OPEN_TOOL_EVENT, handler);
    return () => window.removeEventListener(OPEN_TOOL_EVENT, handler);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    storeThemePreference(themePreference);
    document.documentElement.style.setProperty(
      '--accent',
      categoryColor(activeTool.category, isDark),
    );
  }, [isDark, themePreference, activeTool.category]);

  return (
    <ToastProvider>
      <div className="flex h-screen bg-canvas text-ink">
        <Sidebar
          activeId={activeTool.id}
          onSelect={(tool) => setActiveId(tool.id)}
          search={search}
          onSearch={setSearch}
          themePreference={themePreference}
          onThemeChange={setThemePreference}
          isDark={isDark}
        />
        <main className="flex-1 overflow-y-auto [scrollbar-gutter:stable]">
          <div className="mx-auto max-w-[1180px] px-8 py-7">
            <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
              <div className="flex items-center gap-2 text-xs text-muted">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--brand-green)' }}
                />
                <Sparkles size={13} style={{ color: 'var(--accent)' }} />
                <span>Made by a designer, for designers.</span>
              </div>
              <span className="text-[11px] text-faint">{TOOLS.length} ferramentas</span>
            </div>
            <ActiveComponent />
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}
