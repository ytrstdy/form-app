import type { ChecklistState, Client, Project, ProjectStatus } from '../storage/db';

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  planejamento: 'Planejamento',
  'em-andamento': 'Em andamento',
  'em-revisao': 'Em revisão',
  concluido: 'Concluído',
  arquivado: 'Arquivado',
};

export const STATUS_CLASSES: Record<ProjectStatus, string> = {
  planejamento: 'status-planejamento',
  'em-andamento': 'status-andamento',
  'em-revisao': 'status-revisao',
  concluido: 'status-concluido',
  arquivado: 'status-arquivado',
};

export const STATUS_OPTIONS = (Object.keys(STATUS_LABELS) as ProjectStatus[]).map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

export function initials(label: string): string {
  const words = label.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((word) => word[0].toUpperCase()).join('') || '?';
}

export function checklistProgress(checklist?: ChecklistState): number {
  if (!checklist || checklist.items.length === 0) return 0;
  const done = checklist.items.filter((item) => item.done).length;
  return Math.round((done / checklist.items.length) * 100);
}

export interface DeadlineInfo {
  label: string;
  tone: 'none' | 'overdue' | 'soon' | 'normal';
}

/** Dias são contados a partir da data local, sem fuso horário. */
export function deadlineInfo(deadline: string, now = new Date()): DeadlineInfo {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return { label: 'Sem prazo', tone: 'none' };

  const [year, month, day] = deadline.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((target.getTime() - today.getTime()) / 86_400_000);

  if (Number.isNaN(days)) return { label: 'Sem prazo', tone: 'none' };
  if (days < 0) return { label: `Atrasado ${Math.abs(days)}d`, tone: 'overdue' };
  if (days === 0) return { label: 'Vence hoje', tone: 'soon' };
  if (days <= 7) return { label: `Em ${days}d`, tone: 'soon' };
  return { label: target.toLocaleDateString('pt-BR'), tone: 'normal' };
}

const line = (label: string, value: string): string | null =>
  value.trim() ? `**${label}:** ${value.trim()}` : null;

export function clientMarkdown(client: Client, projects: Project[]): string {
  return [
    `# Cliente — ${client.company.trim() || client.name.trim() || 'Sem nome'}`,
    line('Contato', client.name),
    line('E-mail', client.email),
    line('Telefone', client.phone),
    line('Segmento', client.segment),
    client.notes.trim() ? `\n${client.notes.trim()}` : null,
    projects.length > 0
      ? `\n## Projetos (${projects.length})\n${projects
          .map(
            (project) =>
              `- ${project.name} · ${STATUS_LABELS[project.status]} · ${project.type}${
                project.deadline ? ` · prazo: ${deadlineInfo(project.deadline).label}` : ''
              }`,
          )
          .join('\n')}`
      : null,
  ]
    .filter((item): item is string => item !== null)
    .join('\n');
}

export function portfolioMarkdown(clients: Client[], projects: Project[]): string {
  const sections = clients.map((client) =>
    clientMarkdown(
      client,
      projects.filter((project) => project.clientId === client.id),
    ),
  );
  return [
    '# Clientes & projetos — FRM',
    '> Made by a designer, for designers.',
    'by madebyzkn · built with OpenCode',
    `Exportado em ${new Date().toLocaleDateString('pt-BR')}`,
    `**${clients.length} cliente(s) · ${projects.length} projeto(s)**`,
    sections.length > 0 ? `\n${sections.join('\n\n---\n\n')}` : '\nNenhum cliente cadastrado.',
  ].join('\n');
}
