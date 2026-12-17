import { describe, expect, it } from 'vitest';
import type { ChecklistState, Client, Project } from '../storage/db';
import {
  checklistProgress,
  clientMarkdown,
  deadlineInfo,
  initials,
  portfolioMarkdown,
} from './projectManager';

describe('gerenciador de clientes e projetos', () => {
  it('gera iniciais a partir do nome', () => {
    expect(initials('Marina Alves')).toBe('MA');
    expect(initials('  casa  aurora ')).toBe('CA');
    expect(initials('')).toBe('?');
  });

  it('calcula o progresso do checklist', () => {
    const checklist = {
      project: 'Acme',
      items: [
        { id: '1', label: 'a', done: true },
        { id: '2', label: 'b', done: false },
        { id: '3', label: 'c', done: true },
      ],
      updatedAt: 0,
    } satisfies ChecklistState;
    expect(checklistProgress(checklist)).toBe(67);
    expect(checklistProgress(undefined)).toBe(0);
  });

  it('classifica prazos em atrasado, próximo e normal', () => {
    const now = new Date(2026, 4, 10);
    expect(deadlineInfo('2026-05-08', now).tone).toBe('overdue');
    expect(deadlineInfo('2026-05-12', now).tone).toBe('soon');
    expect(deadlineInfo('2026-06-30', now).tone).toBe('normal');
    expect(deadlineInfo('', now).tone).toBe('none');
  });

  it('inclui os projetos do cliente no Markdown', () => {
    const client: Client = {
      company: 'Casa Aurora',
      name: 'Marina Alves',
      email: 'marina@aurora.com',
      phone: '',
      segment: 'Alimentação',
      notes: '',
      createdAt: 0,
      updatedAt: 0,
    };
    const project: Project = {
      clientId: 1,
      name: 'Identidade Aurora',
      type: 'Identidade visual',
      status: 'em-andamento',
      budget: '',
      deadline: '2026-06-30',
      description: '',
      checklist: '',
      createdAt: 0,
      updatedAt: 0,
    };
    const markdown = clientMarkdown(client, [project]);
    expect(markdown).toContain('# Cliente — Casa Aurora');
    expect(markdown).toContain('- Identidade Aurora · Em andamento');
    expect(portfolioMarkdown([client], [project])).toContain('1 cliente(s) · 1 projeto(s)');
  });
});
