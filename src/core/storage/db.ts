import Dexie, { type EntityTable } from 'dexie';

export type FavoriteKind = 'palette' | 'font' | 'gradient' | 'inspiration' | 'brief' | 'client';

export interface Favorite {
  id?: number;
  kind: FavoriteKind;
  title: string;
  data: unknown;
  tags: string[];
  clientId?: number;
  projectId?: number;
  createdAt: number;
}

export interface ChecklistState {
  id?: number;
  project: string;
  items: { id: string; label: string; done: boolean }[];
  updatedAt: number;
}

export type ProjectStatus =
  | 'planejamento'
  | 'em-andamento'
  | 'em-revisao'
  | 'concluido'
  | 'arquivado';

export interface Client {
  id?: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  segment: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface Project {
  id?: number;
  clientId: number;
  name: string;
  type: string;
  status: ProjectStatus;
  budget: string;
  deadline: string;
  description: string;
  checklist: string;
  createdAt: number;
  updatedAt: number;
}

export type ClientInput = Omit<Client, 'id' | 'createdAt' | 'updatedAt'>;
export type ProjectInput = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;

export interface Setting {
  key: string;
  value: unknown;
}

class FrmDatabase extends Dexie {
  favorites!: EntityTable<Favorite, 'id'>;
  checklists!: EntityTable<ChecklistState, 'id'>;
  settings!: EntityTable<Setting, 'key'>;
  clients!: EntityTable<Client, 'id'>;
  projects!: EntityTable<Project, 'id'>;

  constructor() {
    super('frm-design-toolkit');
    this.version(1).stores({
      favorites: '++id, kind, title, createdAt, *tags',
      checklists: '++id, project, updatedAt',
      settings: 'key',
    });
    this.version(2).stores({
      favorites: '++id, kind, title, createdAt, *tags, clientId, projectId',
      checklists: '++id, project, updatedAt',
      settings: 'key',
      clients: '++id, name, company, createdAt, updatedAt',
      projects: '++id, clientId, name, status, deadline, updatedAt',
    });
  }
}

export const db = new FrmDatabase();

export async function addFavorite(
  favorite: Omit<Favorite, 'id' | 'createdAt'>,
): Promise<number> {
  const key = await db.favorites.add({ ...favorite, createdAt: Date.now() });
  return Number(key);
}

export async function removeFavorite(id: number): Promise<void> {
  await db.favorites.delete(id);
}

export async function listFavorites(kind?: FavoriteKind): Promise<Favorite[]> {
  const all = await db.favorites.orderBy('createdAt').reverse().toArray();
  return kind ? all.filter((favorite) => favorite.kind === kind) : all;
}

/** Vincula ou desvincula um favorito a um cliente/projeto. */
export async function linkFavorite(
  id: number,
  links: { clientId?: number; projectId?: number },
): Promise<void> {
  await db.favorites.update(id, links);
}

export async function saveChecklist(state: Omit<ChecklistState, 'id' | 'updatedAt'>): Promise<void> {
  const existing = await db.checklists.where('project').equals(state.project).first();
  const record: ChecklistState = { ...state, updatedAt: Date.now() };
  if (existing?.id !== undefined) record.id = existing.id;
  await db.checklists.put(record);
}

export async function loadChecklist(project: string): Promise<ChecklistState | undefined> {
  return db.checklists.where('project').equals(project).first();
}

export async function removeChecklist(id: number): Promise<void> {
  await db.checklists.delete(id);
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const setting = await db.settings.get(key);
  return (setting?.value as T | undefined) ?? fallback;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await db.settings.put({ key, value });
}

export async function addClient(input: ClientInput): Promise<number> {
  const now = Date.now();
  return Number(await db.clients.add({ ...input, createdAt: now, updatedAt: now }));
}

export async function updateClient(id: number, patch: Partial<ClientInput>): Promise<void> {
  await db.clients.update(id, { ...patch, updatedAt: Date.now() });
}

/** Exclui o cliente, seus projetos e desvincula os favoritos relacionados. */
export async function removeClient(id: number): Promise<void> {
  await db.transaction('rw', db.clients, db.projects, db.favorites, async () => {
    const projectIds = (await db.projects.where('clientId').equals(id).primaryKeys()).map(Number);
    const linked = await db.favorites.toArray();
    for (const favorite of linked) {
      const relatesToProject =
        favorite.projectId !== undefined && projectIds.includes(favorite.projectId);
      if (favorite.clientId === id || relatesToProject) {
        await db.favorites.update(favorite.id!, { clientId: undefined, projectId: undefined });
      }
    }
    await db.projects.where('clientId').equals(id).delete();
    await db.clients.delete(id);
  });
}

export async function addProject(input: ProjectInput): Promise<number> {
  const now = Date.now();
  return Number(await db.projects.add({ ...input, createdAt: now, updatedAt: now }));
}

export async function updateProject(id: number, patch: Partial<ProjectInput>): Promise<void> {
  await db.projects.update(id, { ...patch, updatedAt: Date.now() });
}

export async function removeProject(id: number): Promise<void> {
  await db.transaction('rw', db.projects, db.favorites, async () => {
    await db.favorites.where('projectId').equals(id).modify({ projectId: undefined });
    await db.projects.delete(id);
  });
}
