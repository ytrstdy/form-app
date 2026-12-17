/** Evento usado para trocar de ferramenta sem acoplar as features ao App. */
export const OPEN_TOOL_EVENT = 'frm:open-tool';

export function openTool(id: string): void {
  window.dispatchEvent(new CustomEvent(OPEN_TOOL_EVENT, { detail: { id } }));
}
