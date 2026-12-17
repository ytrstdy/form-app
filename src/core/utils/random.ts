/** Gerador pseudoaleatório determinístico (mulberry32), usado por conteúdo com seed. */
export function mulberry32(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(items: T[], random: () => number = Math.random): T {
  return items[Math.floor(random() * items.length)];
}

/** Retorna itens únicos, até a quantidade solicitada. */
export function pickMany<T>(items: T[], count: number, random: () => number = Math.random): T[] {
  const shuffled = [...items].sort(() => random() - 0.5);
  return Array.from(new Set(shuffled)).slice(0, count);
}
