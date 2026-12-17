const loaded = new Set<string>();
const pending = new Map<string, Promise<void>>();

function fontHref(family: string): string {
  return `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@400;500;600;700&display=swap`;
}

/** Carrega uma família do Google Fonts sob demanda (uma única vez por família). */
export function loadGoogleFont(family: string): void {
  void loadGoogleFontAsync(family).catch(() => {
    // Falha silenciosa: o app continua com fallback local.
  });
}

export async function loadGoogleFontAsync(family: string): Promise<void> {
  if (loaded.has(family)) return;
  const existing = pending.get(family);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = fontHref(family);
    link.onload = () => {
      loaded.add(family);
      pending.delete(family);
      resolve();
    };
    link.onerror = () => {
      pending.delete(family);
      link.remove();
      reject(new Error(`Não foi possível carregar a fonte "${family}".`));
    };
    document.head.appendChild(link);
  });

  pending.set(family, promise);
  return promise;
}

export interface FontSelection {
  heading: string;
  body: string;
}

const SELECTION_KEY = 'frm.font-selection';
const DEFAULT_SELECTION: FontSelection = { heading: 'Playfair Display', body: 'Inter' };

export function saveFontSelection(selection: FontSelection): void {
  try {
    localStorage.setItem(SELECTION_KEY, JSON.stringify(selection));
  } catch {
    // Ignora falhas de armazenamento (modo privado/quota).
  }
}

export function readFontSelection(): FontSelection {
  try {
    const raw = localStorage.getItem(SELECTION_KEY);
    if (!raw) return DEFAULT_SELECTION;
    const parsed = JSON.parse(raw) as Partial<FontSelection>;
    return parsed.heading && parsed.body ? { heading: parsed.heading, body: parsed.body } : DEFAULT_SELECTION;
  } catch {
    return DEFAULT_SELECTION;
  }
}
