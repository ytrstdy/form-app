import { Check, ListChecks, Plus, Trash2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { useToast } from '../../components/Toast';
import { Field, Panel, ToolHeader } from '../../components/ui';
import { db, loadChecklist, removeChecklist, saveChecklist } from '../../core/storage/db';

interface Item {
  id: string;
  label: string;
  done: boolean;
}

const DEFAULT_ITEMS: Item[] = [
  { id: 'brief', label: 'Briefing aprovado pelo cliente', done: false },
  { id: 'referencias', label: 'Referências visuais organizadas', done: false },
  { id: 'paleta', label: 'Paleta de cores validada (contraste)', done: false },
  { id: 'tipografia', label: 'Tipografia e escala definidas', done: false },
  { id: 'componentes', label: 'Componentes revisados', done: false },
  { id: 'export', label: 'Arquivos exportados nos formatos certos', done: false },
  { id: 'nomeacao', label: 'Arquivos nomeados e versionados', done: false },
  { id: 'aprovacao', label: 'Aprovação final registrada', done: false },
];

const LAST_CHECKLIST_KEY = 'frm.last-checklist';

const progressOf = (items: Item[]): number =>
  items.length === 0 ? 0 : Math.round((items.filter((item) => item.done).length / items.length) * 100);

export function ChecklistTool() {
  const [project, setProject] = useState(() => localStorage.getItem(LAST_CHECKLIST_KEY) ?? '');
  const [items, setItems] = useState<Item[]>(DEFAULT_ITEMS);
  const [ready, setReady] = useState(false);
  const [newItem, setNewItem] = useState('');
  const { notify } = useToast();
  const saved = useLiveQuery(() => db.checklists.toArray(), []);

  useEffect(() => {
    const initialProject = localStorage.getItem(LAST_CHECKLIST_KEY);
    if (!initialProject) {
      setReady(true);
      return;
    }
    let active = true;
    void loadChecklist(initialProject).then((stored) => {
      if (!active) return;
      if (stored) setItems(stored.items);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !project.trim()) return;
    const timer = window.setTimeout(() => {
      void saveChecklist({ project: project.trim(), items });
      localStorage.setItem(LAST_CHECKLIST_KEY, project.trim());
    }, 450);
    return () => window.clearTimeout(timer);
  }, [items, project, ready]);

  const doneCount = items.filter((item) => item.done).length;
  const progress = progressOf(items);

  const toggle = (id: string) =>
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    );

  const addItem = () => {
    const label = newItem.trim();
    if (!label) return;
    setItems((current) => [...current, { id: `${Date.now()}`, label, done: false }]);
    setNewItem('');
  };

  const startNew = () => {
    setProject('');
    setItems(DEFAULT_ITEMS);
    setReady(true);
    localStorage.removeItem(LAST_CHECKLIST_KEY);
  };

  const openSaved = (entry: { project: string; items: Item[] }) => {
    setProject(entry.project);
    setItems(entry.items);
    localStorage.setItem(LAST_CHECKLIST_KEY, entry.project);
  };

  return (
    <div>
      <ToolHeader
        icon={ListChecks}
        title="Checklist de entrega"
        description="Escolha um projeto salvo ou comece um novo. As mudanças são salvas automaticamente."
        action={<span className="chip-success">salvamento automático</span>}
      />

      <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel
            title="Projetos salvos"
            description="Clique em um projeto para abrir o checklist dele."
            action={
              <button type="button" className="btn !px-2 !py-1.5" onClick={startNew}>
                <Plus size={13} /> Novo
              </button>
            }
          >
            <div className="space-y-2">
              {(saved ?? [])
                .slice()
                .sort((a, b) => b.updatedAt - a.updatedAt)
                .map((entry) => {
                  const entryProgress = progressOf(entry.items);
                  const active = entry.project === project.trim();
                  return (
                    <div
                      key={entry.id}
                      className={`group flex items-center gap-2 rounded-xl border p-3 transition ${
                        active ? 'border-accent/40 bg-sunken' : 'border-line bg-surface hover:border-accent/30'
                      }`}
                    >
                      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => openSaved(entry)}>
                        <p className="truncate text-xs font-medium text-ink">{entry.project}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                            <div className="h-full rounded-full" style={{ width: `${entryProgress}%`, backgroundColor: 'var(--accent)' }} />
                          </div>
                          <span className="font-mono text-[10px] text-faint">{entryProgress}%</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost !px-1.5 !py-1 opacity-40 hover:text-danger group-hover:opacity-100"
                        title="Excluir checklist"
                        onClick={() => {
                          if (entry.id !== undefined) void removeChecklist(entry.id);
                          if (active) startNew();
                          notify('Checklist excluído');
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              {(saved?.length ?? 0) === 0 && (
                <p className="py-6 text-center text-xs text-faint">Nenhum checklist salvo ainda.</p>
              )}
            </div>
          </Panel>

          <Panel title="Projeto atual">
            <Field label="Nome do projeto" hint="Comece a digitar para criar um novo checklist.">
              <input
                className="input"
                placeholder="Ex.: Identidade Acme"
                value={project}
                onChange={(event) => setProject(event.target.value)}
              />
            </Field>
          </Panel>

          <Panel title="Progresso">
            <p className="text-4xl font-semibold text-ink">{progress}%</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${progress}%`, backgroundColor: 'var(--accent)' }}
              />
            </div>
            <p className="mt-3 text-xs text-muted">
              {doneCount} de {items.length} itens concluídos
            </p>
          </Panel>

          <Panel title="Adicionar item">
            <div className="flex gap-2">
              <input
                className="input"
                placeholder="Novo item..."
                value={newItem}
                onChange={(event) => setNewItem(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') addItem();
                }}
              />
              <button type="button" className="btn" onClick={addItem}>
                <Plus size={14} />
              </button>
            </div>
          </Panel>
        </div>

        <Panel title="Itens">
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className={`flex items-center gap-3 rounded-xl border transition ${
                  item.done ? 'card-success' : 'border-line bg-sunken/60 p-3'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    item.done ? 'checkbox-done' : 'border-line hover:border-accent'
                  }`}
                  aria-label={item.done ? 'Desmarcar item' : 'Marcar item'}
                >
                  {item.done && <Check size={13} />}
                </button>
                <span className={`flex-1 text-sm ${item.done ? 'text-muted line-through' : 'text-ink'}`}>
                  {item.label}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost !px-1.5 !py-1 text-faint hover:text-danger"
                  onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
                  title="Remover item"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          {items.length === 0 && (
            <p className="py-16 text-center text-xs text-faint">Adicione o primeiro item da sua lista.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
