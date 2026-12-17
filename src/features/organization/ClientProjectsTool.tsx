import {
  ArrowRight,
  Briefcase,
  ClipboardList,
  Copy,
  Download,
  FileText,
  Link2,
  Plus,
  Search,
  Trash2,
  Unlink,
  Users,
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCopy, useToast } from '../../components/Toast';
import { Field, Panel, SegmentedControl, ToolHeader } from '../../components/ui';
import {
  checklistProgress,
  clientMarkdown,
  deadlineInfo,
  initials,
  portfolioMarkdown,
  STATUS_CLASSES,
  STATUS_LABELS,
  STATUS_OPTIONS,
  type DeadlineInfo,
} from '../../core/data/projectManager';
import { openTool } from '../../core/navigation';
import {
  addClient,
  addProject,
  db,
  linkFavorite,
  removeClient,
  removeProject,
  updateClient,
  updateProject,
  type Client,
  type ClientInput,
  type FavoriteKind,
  type Project,
  type ProjectInput,
} from '../../core/storage/db';

const LAST_CLIENT_KEY = 'frm.last-client';
const BRIEF_DRAFT_KEY = 'frm.brief-draft';
const CHECKLIST_KEY = 'frm.last-checklist';

const EMPTY_CLIENT: ClientInput = {
  name: '',
  company: '',
  email: '',
  phone: '',
  segment: '',
  notes: '',
};

const emptyProject = (clientId: number): ProjectInput => ({
  clientId,
  name: '',
  type: 'Identidade visual',
  status: 'planejamento',
  budget: '',
  deadline: '',
  description: '',
  checklist: '',
});

const FAVORITE_LABELS: Record<FavoriteKind, string> = {
  palette: 'Paleta',
  font: 'Fonte',
  gradient: 'Gradiente',
  inspiration: 'Inspiração',
  brief: 'Briefing',
  client: 'Cliente fictício',
};

const DEADLINE_CLASSES: Record<DeadlineInfo['tone'], string> = {
  none: 'text-faint',
  overdue: 'deadline-overdue',
  soon: 'deadline-soon',
  normal: 'text-muted',
};

export function ClientProjectsTool() {
  const clients = useLiveQuery(() => db.clients.toArray(), []);
  const projects = useLiveQuery(() => db.projects.toArray(), []);
  const checklists = useLiveQuery(() => db.checklists.toArray(), []);
  const favorites = useLiveQuery(() => db.favorites.toArray(), []);
  const { notify } = useToast();
  const copy = useCopy();

  const [search, setSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<number | null>(() => {
    const stored = Number(localStorage.getItem(LAST_CLIENT_KEY));
    return Number.isFinite(stored) && stored > 0 ? stored : null;
  });
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [clientDraft, setClientDraft] = useState<ClientInput>(EMPTY_CLIENT);
  const [projectDraft, setProjectDraft] = useState<ProjectInput>(() => emptyProject(-1));
  const [favoriteToLink, setFavoriteToLink] = useState('');
  const loadedClientRef = useRef<number | null>(null);

  const filteredClients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return clients ?? [];
    return (clients ?? []).filter((client) =>
      [client.name, client.company, client.segment].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  }, [clients, search]);

  const selectedClient = clients?.find((client) => client.id === selectedClientId);
  const clientProjects = (projects ?? []).filter((project) => project.clientId === selectedClientId);
  const selectedProject = projects?.find((project) => project.id === selectedProjectId);
  const linkedChecklist = checklists?.find((entry) => entry.project === projectDraft.checklist);
  const clientFavorites = (favorites ?? []).filter((favorite) => favorite.clientId === selectedClientId);

  useEffect(() => {
    if (!clients || clients.length === 0) return;
    if (selectedClientId === -1) return;
    if (selectedClientId !== null && clients.some((client) => client.id === selectedClientId)) return;
    const remembered = Number(localStorage.getItem(LAST_CLIENT_KEY));
    const target = clients.find((client) => client.id === remembered) ?? clients[0];
    setSelectedClientId(target?.id ?? null);
  }, [clients, selectedClientId]);

  useEffect(() => {
    if (selectedClientId === null || selectedClientId === -1) {
      loadedClientRef.current = null;
      setClientDraft(EMPTY_CLIENT);
      return;
    }
    // O banco é assíncrono: o cliente pode chegar depois da seleção inicial.
    const client = clients?.find((entry) => entry.id === selectedClientId);
    if (!client || loadedClientRef.current === selectedClientId) return;
    loadedClientRef.current = selectedClientId;
    setClientDraft({
      name: client.name,
      company: client.company,
      email: client.email,
      phone: client.phone,
      segment: client.segment,
      notes: client.notes,
    });
    setSelectedProjectId(null);
  }, [clients, selectedClientId]);

  useEffect(() => {
    if (selectedClientId !== null && selectedClientId > 0) {
      localStorage.setItem(LAST_CLIENT_KEY, String(selectedClientId));
    }
  }, [selectedClientId]);

  const selectClient = (client: Client) => {
    loadedClientRef.current = client.id ?? null;
    setSelectedClientId(client.id ?? null);
    setSelectedProjectId(null);
    setClientDraft({
      name: client.name,
      company: client.company,
      email: client.email,
      phone: client.phone,
      segment: client.segment,
      notes: client.notes,
    });
  };

  const startNewClient = () => {
    setSelectedClientId(-1);
    setSelectedProjectId(null);
    setClientDraft(EMPTY_CLIENT);
  };

  const saveClient = async () => {
    const name = clientDraft.name.trim();
    const company = clientDraft.company.trim();
    if (!name && !company) {
      notify('Informe o nome ou a empresa do cliente');
      return;
    }
    const payload: ClientInput = { ...clientDraft, name: name || company, company };
    if (selectedClientId === null || selectedClientId === -1) {
      const id = await addClient(payload);
      setSelectedClientId(id);
      notify('Cliente criado');
    } else {
      await updateClient(selectedClientId, payload);
      notify('Cliente atualizado');
    }
  };

  const deleteClient = async () => {
    if (selectedClientId === null || selectedClientId === -1) return;
    const label = selectedClient?.company || selectedClient?.name || 'cliente';
    if (!window.confirm(`Excluir "${label}" e todos os projetos vinculados?`)) return;
    await removeClient(selectedClientId);
    localStorage.removeItem(LAST_CLIENT_KEY);
    setSelectedClientId(null);
    setSelectedProjectId(null);
    notify('Cliente excluído');
  };

  const startNewProject = () => {
    if (selectedClientId === null || selectedClientId === -1) {
      notify('Salve o cliente antes de criar um projeto');
      return;
    }
    setSelectedProjectId(-1);
    setProjectDraft(emptyProject(selectedClientId));
  };

  const selectProject = (project: Project) => {
    setSelectedProjectId(project.id ?? null);
    setProjectDraft({
      clientId: project.clientId,
      name: project.name,
      type: project.type,
      status: project.status,
      budget: project.budget,
      deadline: project.deadline,
      description: project.description,
      checklist: project.checklist,
    });
  };

  const saveProject = async () => {
    const name = projectDraft.name.trim();
    if (!name) {
      notify('Informe o nome do projeto');
      return;
    }
    const payload: ProjectInput = { ...projectDraft, name };
    if (selectedProjectId === -1 || selectedProjectId === null) {
      const id = await addProject(payload);
      setSelectedProjectId(id);
      notify('Projeto criado');
    } else {
      await updateProject(selectedProjectId, payload);
      notify('Projeto atualizado');
    }
  };

  const deleteProjectById = async (project: Project) => {
    if (project.id === undefined) return;
    if (!window.confirm(`Excluir o projeto "${project.name}"?`)) return;
    await removeProject(project.id);
    if (selectedProjectId === project.id) setSelectedProjectId(null);
    notify('Projeto excluído');
  };

  const openChecklist = () => {
    if (!projectDraft.checklist) return;
    localStorage.setItem(CHECKLIST_KEY, projectDraft.checklist);
    openTool('checklist');
  };

  const sendToBriefing = () => {
    localStorage.setItem(
      BRIEF_DRAFT_KEY,
      JSON.stringify({
        client: [selectedClient?.name, selectedClient?.company].filter(Boolean).join(' · '),
        project: projectDraft.name,
        goal: projectDraft.description,
        audience: selectedClient?.segment ?? '',
        tone: '',
        deliverables: projectDraft.type,
        deadline: projectDraft.deadline,
        references: '',
        notes: `Orçamento: ${projectDraft.budget || 'não informado'}\nChecklist: ${projectDraft.checklist || 'nenhum'}`,
      }),
    );
    openTool('brief');
  };

  const exportMarkdown = () => {
    const blob = new Blob([portfolioMarkdown(clients ?? [], projects ?? [])], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'frm-clientes-projetos.md';
    anchor.click();
    URL.revokeObjectURL(url);
    notify('Resumo exportado em Markdown');
  };

  const linkFavoriteToClient = async () => {
    const id = Number(favoriteToLink);
    if (!Number.isFinite(id) || selectedClientId === null || selectedClientId <= 0) return;
    const projectId =
      selectedProjectId !== null && selectedProjectId > 0 ? selectedProjectId : undefined;
    await linkFavorite(id, { clientId: selectedClientId, projectId });
    setFavoriteToLink('');
    notify('Favorito vinculado');
  };

  return (
    <div>
      <ToolHeader
        icon={Briefcase}
        title="Clientes & projetos"
        description="Cadastre clientes reais, acompanhe projetos e conecte checklists e favoritos a cada entrega."
        action={
          <div className="flex gap-2">
            <button
              type="button"
              className="btn"
              onClick={() =>
                void copy(portfolioMarkdown(clients ?? [], projects ?? []), 'Resumo copiado')
              }
              disabled={(clients?.length ?? 0) === 0}
            >
              <Copy size={13} /> Copiar resumo
            </button>
            <button type="button" className="btn" onClick={exportMarkdown} disabled={(clients?.length ?? 0) === 0}>
              <Download size={13} /> Exportar
            </button>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel
            title="Clientes"
            description="Selecione um cliente para ver e editar seus projetos."
            action={
              <button type="button" className="btn !px-2 !py-1.5" onClick={startNewClient}>
                <Plus size={13} /> Novo
              </button>
            }
          >
            <div className="relative mb-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                className="input pl-9 text-xs"
                placeholder="Buscar cliente..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              {filteredClients.map((client) => {
                const active = client.id === selectedClientId;
                const count = (projects ?? []).filter((project) => project.clientId === client.id).length;
                return (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => selectClient(client)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-accent/40 bg-sunken'
                        : 'border-line bg-surface hover:border-accent/30'
                    }`}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--accent) 15%, var(--color-surface))',
                        color: 'var(--accent)',
                      }}
                    >
                      {initials(client.company || client.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-ink">
                        {client.company || client.name}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {client.name}
                        {client.segment ? ` · ${client.segment}` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-faint">{count}</span>
                  </button>
                );
              })}
              {filteredClients.length === 0 && (
                <p className="py-8 text-center text-xs text-faint">
                  {(clients?.length ?? 0) === 0
                    ? 'Nenhum cliente cadastrado. Clique em “Novo” para começar.'
                    : 'Nenhum cliente encontrado.'}
                </p>
              )}
            </div>
          </Panel>

          <Panel title="Resumo">
            <div className="grid grid-cols-3 gap-2">
              {[
                ['Clientes', clients?.length ?? 0],
                ['Projetos', projects?.length ?? 0],
                ['Concluídos', (projects ?? []).filter((project) => project.status === 'concluido').length],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line bg-sunken/60 p-3 text-center">
                  <p className="text-xl font-semibold text-ink">{value}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted">{label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2">
              {STATUS_OPTIONS.map((option) => {
                const count = (projects ?? []).filter((project) => project.status === option.value).length;
                return (
                  <div key={option.value} className="flex items-center gap-2">
                    <span className={`status-badge ${STATUS_CLASSES[option.value]}`}>{option.label}</span>
                    <span className="ml-auto font-mono text-[11px] text-faint">{count}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          {selectedClientId === null ? (
            <Panel className="py-20 text-center">
              <Users size={32} className="mx-auto text-faint" />
              <p className="mt-3 text-sm text-muted">Selecione um cliente ou crie um novo para começar.</p>
            </Panel>
          ) : (
            <>
              <Panel
                title={selectedClientId === -1 ? 'Novo cliente' : 'Dados do cliente'}
                description="Os dados ficam salvos apenas neste computador."
                action={
                  selectedClient ? (
                    <button
                      type="button"
                      className="btn btn-ghost !px-1.5 !py-1 text-danger"
                      title="Excluir cliente"
                      onClick={() => void deleteClient()}
                    >
                      <Trash2 size={14} />
                    </button>
                  ) : undefined
                }
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Nome do contato">
                    <input
                      className="input"
                      placeholder="Ex.: Marina Alves"
                      value={clientDraft.name}
                      onChange={(event) => setClientDraft({ ...clientDraft, name: event.target.value })}
                    />
                  </Field>
                  <Field label="Empresa">
                    <input
                      className="input"
                      placeholder="Ex.: Casa Aurora"
                      value={clientDraft.company}
                      onChange={(event) => setClientDraft({ ...clientDraft, company: event.target.value })}
                    />
                  </Field>
                  <Field label="E-mail">
                    <input
                      className="input"
                      type="email"
                      placeholder="contato@empresa.com"
                      value={clientDraft.email}
                      onChange={(event) => setClientDraft({ ...clientDraft, email: event.target.value })}
                    />
                  </Field>
                  <Field label="Telefone">
                    <input
                      className="input"
                      placeholder="(11) 99999-0000"
                      value={clientDraft.phone}
                      onChange={(event) => setClientDraft({ ...clientDraft, phone: event.target.value })}
                    />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Segmento">
                      <input
                        className="input"
                        placeholder="Ex.: Alimentação e bebidas"
                        value={clientDraft.segment}
                        onChange={(event) => setClientDraft({ ...clientDraft, segment: event.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <Field label="Observações">
                      <textarea
                        className="input min-h-20 resize-y"
                        placeholder="Preferências, histórico, particularidades do contrato..."
                        value={clientDraft.notes}
                        onChange={(event) => setClientDraft({ ...clientDraft, notes: event.target.value })}
                      />
                    </Field>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-primary" onClick={() => void saveClient()}>
                    {selectedClientId === -1 ? 'Criar cliente' : 'Salvar alterações'}
                  </button>
                  {selectedClient && (
                    <button type="button" className="btn" onClick={() => selectClient(selectedClient)}>
                      Descartar alterações
                    </button>
                  )}
                </div>
              </Panel>

              <Panel
                title="Projetos"
                description="Cada projeto pode ter um checklist e favoritos vinculados."
                action={
                  <button type="button" className="btn !px-2 !py-1.5" onClick={startNewProject}>
                    <Plus size={13} /> Novo projeto
                  </button>
                }
              >
                <div className="space-y-2">
                  {clientProjects.map((project) => {
                    const active = project.id === selectedProjectId;
                    const checklist = checklists?.find((entry) => entry.project === project.checklist);
                    const progress = checklistProgress(checklist);
                    const due = deadlineInfo(project.deadline);
                    return (
                      <div
                        key={project.id}
                        className={`group rounded-xl border transition ${
                          active ? 'border-accent/40 bg-sunken' : 'border-line bg-surface hover:border-accent/30'
                        }`}
                      >
                        <div className="flex items-center gap-2 p-3">
                          <button
                            type="button"
                            className="min-w-0 flex-1 text-left"
                            onClick={() => selectProject(project)}
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-xs font-medium text-ink">{project.name}</p>
                              <span className={`status-badge ${STATUS_CLASSES[project.status]}`}>
                                {STATUS_LABELS[project.status]}
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                              <span>{project.type}</span>
                              {project.budget && <span>{project.budget}</span>}
                              <span className={DEADLINE_CLASSES[due.tone]}>{due.label}</span>
                            </div>
                            {checklist && (
                              <div className="mt-2 flex items-center gap-2">
                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                                  <div
                                    className="h-full rounded-full"
                                    style={{ width: `${progress}%`, backgroundColor: 'var(--accent)' }}
                                  />
                                </div>
                                <span className="font-mono text-[10px] text-faint">{progress}%</span>
                              </div>
                            )}
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost !px-1.5 !py-1 opacity-40 hover:text-danger group-hover:opacity-100"
                            title="Excluir projeto"
                            onClick={() => void deleteProjectById(project)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {clientProjects.length === 0 && (
                    <p className="py-8 text-center text-xs text-faint">
                      Nenhum projeto para este cliente. Clique em “Novo projeto”.
                    </p>
                  )}
                </div>
              </Panel>

              {selectedProjectId !== null && (
                <Panel
                  title={selectedProjectId === -1 ? 'Novo projeto' : 'Editar projeto'}
                  description="Preencha os dados e vincule um checklist salvo, se quiser."
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Nome do projeto">
                      <input
                        className="input"
                        placeholder="Ex.: Identidade Aurora"
                        value={projectDraft.name}
                        onChange={(event) => setProjectDraft({ ...projectDraft, name: event.target.value })}
                      />
                    </Field>
                    <Field label="Tipo de entrega">
                      <input
                        className="input"
                        placeholder="Identidade visual, site, campanha..."
                        value={projectDraft.type}
                        onChange={(event) => setProjectDraft({ ...projectDraft, type: event.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Status">
                      <SegmentedControl
                        options={STATUS_OPTIONS}
                        value={projectDraft.status}
                        onChange={(status) => setProjectDraft({ ...projectDraft, status })}
                      />
                    </Field>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Orçamento">
                      <input
                        className="input"
                        placeholder="Ex.: R$ 8.000"
                        value={projectDraft.budget}
                        onChange={(event) => setProjectDraft({ ...projectDraft, budget: event.target.value })}
                      />
                    </Field>
                    <Field label="Prazo">
                      <input
                        className="input"
                        type="date"
                        value={projectDraft.deadline}
                        onChange={(event) => setProjectDraft({ ...projectDraft, deadline: event.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Descrição">
                      <textarea
                        className="input min-h-20 resize-y"
                        placeholder="Objetivo, escopo, observações..."
                        value={projectDraft.description}
                        onChange={(event) => setProjectDraft({ ...projectDraft, description: event.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field
                      label="Checklist vinculado"
                      hint="O progresso do checklist aparece no cartão do projeto."
                    >
                      <select
                        className="input"
                        value={projectDraft.checklist}
                        onChange={(event) => setProjectDraft({ ...projectDraft, checklist: event.target.value })}
                      >
                        <option value="">Nenhum</option>
                        {(checklists ?? []).map((entry) => (
                          <option key={entry.id} value={entry.project}>
                            {entry.project}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" className="btn btn-primary" onClick={() => void saveProject()}>
                      {selectedProjectId === -1 ? 'Criar projeto' : 'Salvar alterações'}
                    </button>
                    {selectedProject && (
                      <>
                        <button type="button" className="btn" onClick={() => selectProject(selectedProject)}>
                          Descartar alterações
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost text-danger"
                          onClick={() => void deleteProjectById(selectedProject)}
                        >
                          Excluir projeto
                        </button>
                      </>
                    )}
                  </div>
                </Panel>
              )}

              {selectedProject && (
                <Panel title="Integrações" description="Leve este projeto para as outras ferramentas.">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn"
                      onClick={openChecklist}
                      disabled={!projectDraft.checklist}
                    >
                      <ClipboardList size={13} /> Abrir checklist
                    </button>
                    <button type="button" className="btn" onClick={sendToBriefing}>
                      <FileText size={13} /> Abrir no briefing
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() =>
                        void copy(clientMarkdown(selectedClient!, clientProjects), 'Resumo do cliente copiado')
                      }
                    >
                      <Copy size={13} /> Copiar resumo do cliente
                    </button>
                  </div>
                  {linkedChecklist && (
                    <p className="mt-3 text-xs text-muted">
                      Checklist “{linkedChecklist.project}”: {checklistProgress(linkedChecklist)}% concluído.
                    </p>
                  )}
                </Panel>
              )}

              <Panel
                title="Favoritos do cliente"
                description="Anexe paletas, briefings e ideias salvas a este cliente."
              >
                {selectedClientId > 0 && (
                  <div className="flex gap-2">
                    <select
                      className="input"
                      value={favoriteToLink}
                      onChange={(event) => setFavoriteToLink(event.target.value)}
                    >
                      <option value="">Vincular favorito...</option>
                      {(favorites ?? [])
                        .filter((favorite) => favorite.clientId !== selectedClientId)
                        .map((favorite) => (
                          <option key={favorite.id} value={favorite.id}>
                            {favorite.title}
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      className="btn shrink-0"
                      disabled={!favoriteToLink}
                      onClick={() => void linkFavoriteToClient()}
                    >
                      <Link2 size={13} /> Vincular
                    </button>
                  </div>
                )}
                <div className="mt-3 space-y-2">
                  {clientFavorites.map((favorite) => {
                    const project = projects?.find((entry) => entry.id === favorite.projectId);
                    return (
                      <div
                        key={favorite.id}
                        className="flex items-center gap-3 rounded-xl border border-line bg-sunken/60 p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-wider text-muted">
                            {FAVORITE_LABELS[favorite.kind]}
                          </p>
                          <p className="truncate text-xs font-medium text-ink">{favorite.title}</p>
                          {project && (
                            <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted">
                              <ArrowRight size={11} /> {project.name}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost !px-1.5 !py-1 text-faint hover:text-danger"
                          title="Desvincular"
                          onClick={() =>
                            void linkFavorite(favorite.id!, { clientId: undefined, projectId: undefined })
                          }
                        >
                          <Unlink size={13} />
                        </button>
                      </div>
                    );
                  })}
                  {clientFavorites.length === 0 && (
                    <p className="py-4 text-center text-xs text-faint">Nenhum favorito vinculado.</p>
                  )}
                </div>
              </Panel>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
