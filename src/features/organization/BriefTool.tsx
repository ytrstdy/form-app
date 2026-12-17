import { Copy, FileText, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy, useToast } from '../../components/Toast';
import { Field, Panel, ToolHeader } from '../../components/ui';
import { db } from '../../core/storage/db';

interface BriefForm {
  client: string;
  project: string;
  goal: string;
  audience: string;
  tone: string;
  deliverables: string;
  deadline: string;
  references: string;
  notes: string;
}

const BRIEF_DRAFT_KEY = 'frm.brief-draft';

const EMPTY_FORM: BriefForm = {
  client: '',
  project: '',
  goal: '',
  audience: '',
  tone: '',
  deliverables: 'Identidade visual, manual de marca, artes para redes sociais',
  deadline: '',
  references: '',
  notes: '',
};

function buildBrief(form: BriefForm): string {
  const section = (title: string, value: string) => `## ${title}\n${value.trim() || 'Não informado.'}`;
  return [
    `# Briefing — ${form.project.trim() || 'Projeto sem nome'}`,
    `**Cliente:** ${form.client.trim() || 'Não informado'}`,
    section('Objetivo', form.goal),
    section('Público-alvo', form.audience),
    section('Tom e personalidade', form.tone),
    section('Entregáveis', form.deliverables.split(',').map((item) => `- ${item.trim()}`).join('\n')),
    section('Prazo', form.deadline),
    section('Referências', form.references),
    section('Observações', form.notes),
  ].join('\n\n');
}

export function BriefTool() {
  const [form, setForm] = useState<BriefForm>(EMPTY_FORM);
  const [generated, setGenerated] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const copy = useCopy();
  const { notify } = useToast();
  const clients = useLiveQuery(() => db.clients.orderBy('name').toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.orderBy('updatedAt').reverse().toArray(), []) ?? [];

  useEffect(() => {
    const raw = localStorage.getItem(BRIEF_DRAFT_KEY);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw) as Partial<BriefForm>;
      const nextForm = { ...EMPTY_FORM, ...draft };
      setForm(nextForm);
      setGenerated(buildBrief(nextForm));
      notify('Demanda fictícia carregada no briefing');
    } catch {
      notify('Não foi possível carregar a demanda');
    }
    localStorage.removeItem(BRIEF_DRAFT_KEY);
  }, [notify]);

  const update = (key: keyof BriefForm, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <div>
      <ToolHeader
        icon={FileText}
        title="Gerador de briefing"
        description="Responda às perguntas essenciais e receba um briefing estruturado em Markdown."
        action={
          <FavoriteButton
            kind="brief"
            title={`Briefing · ${form.project || 'sem nome'}`}
            data={{ form, markdown: generated }}
            tags={['briefing']}
            disabled={!generated}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        <Panel title="Informações do projeto">
          <div className="space-y-4">
            {(clients.length > 0 || projects.length > 0) && (
              <Field label="Carregar de cliente/projeto" hint="Preenche os campos com dados já cadastrados.">
                <select
                  className="input"
                  value={selectedProjectId}
                  onChange={(event) => {
                    const value = event.target.value;
                    setSelectedProjectId(value);
                    if (!value) return;
                    const [kind, idStr] = value.split(':');
                    const id = Number(idStr);
                    if (kind === 'project') {
                      const project = projects.find((item) => item.id === id);
                      const client = clients.find((item) => item.id === project?.clientId);
                      if (project) {
                        setForm((current) => ({
                          ...current,
                          client: client?.name ?? current.client,
                          project: project.name,
                          goal: project.description || current.goal,
                          deliverables: current.deliverables,
                          deadline: project.deadline || current.deadline,
                          notes: project.checklist || current.notes,
                        }));
                        notify('Projeto carregado no briefing');
                      }
                    } else if (kind === 'client') {
                      const client = clients.find((item) => item.id === id);
                      if (client) {
                        setForm((current) => ({ ...current, client: client.name }));
                        notify('Cliente carregado no briefing');
                      }
                    }
                  }}
                >
                  <option value="">Selecionar...</option>
                  {projects.length > 0 && (
                    <optgroup label="Projetos">
                      {projects.map((project) => {
                        const client = clients.find((item) => item.id === project.clientId);
                        return (
                          <option key={`project-${project.id}`} value={`project:${project.id}`}>
                            {project.name}{client ? ` · ${client.name}` : ''}
                          </option>
                        );
                      })}
                    </optgroup>
                  )}
                  {clients.length > 0 && (
                    <optgroup label="Clientes">
                      {clients.map((client) => (
                        <option key={`client-${client.id}`} value={`client:${client.id}`}>
                          {client.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </Field>
            )}
            <Field label="Cliente"><input className="input" value={form.client} onChange={(event) => update('client', event.target.value)} /></Field>
            <Field label="Projeto"><input className="input" value={form.project} onChange={(event) => update('project', event.target.value)} /></Field>
            <Field label="Objetivo"><textarea className="input min-h-[72px] resize-y" value={form.goal} onChange={(event) => update('goal', event.target.value)} /></Field>
            <Field label="Público-alvo"><textarea className="input min-h-[72px] resize-y" value={form.audience} onChange={(event) => update('audience', event.target.value)} /></Field>
            <Field label="Tom e personalidade"><input className="input" placeholder="Ex.: moderno, próximo, confiável" value={form.tone} onChange={(event) => update('tone', event.target.value)} /></Field>
            <Field label="Entregáveis" hint="Separe por vírgula."><textarea className="input min-h-[72px] resize-y" value={form.deliverables} onChange={(event) => update('deliverables', event.target.value)} /></Field>
            <Field label="Prazo"><input className="input" placeholder="Ex.: 15/12/2026" value={form.deadline} onChange={(event) => update('deadline', event.target.value)} /></Field>
            <Field label="Referências"><textarea className="input min-h-[72px] resize-y" value={form.references} onChange={(event) => update('references', event.target.value)} /></Field>
            <Field label="Observações"><textarea className="input min-h-[72px] resize-y" value={form.notes} onChange={(event) => update('notes', event.target.value)} /></Field>
            <button type="button" className="btn btn-primary w-full" onClick={() => setGenerated(buildBrief(form))}>
              <Sparkles size={14} /> Gerar briefing
            </button>
          </div>
        </Panel>

        <Panel
          title="Resultado"
          action={
            <button type="button" className="btn" onClick={() => void copy(generated ?? '', 'Briefing copiado')} disabled={!generated}>
              <Copy size={13} /> Copiar Markdown
            </button>
          }
        >
          {generated ? (
            <pre className="max-h-[720px] overflow-auto whitespace-pre-wrap rounded-xl bg-sunken p-5 text-xs leading-relaxed text-ink">
              {generated}
            </pre>
          ) : (
            <div className="py-24 text-center">
              <FileText className="mx-auto mb-3 text-faint" size={30} />
              <p className="text-sm text-muted">Preencha as informações e gere o briefing.</p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
