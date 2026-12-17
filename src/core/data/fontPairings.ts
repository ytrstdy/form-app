export type FontMood = 'moderno' | 'editorial' | 'amigável' | 'elegante' | 'técnico' | 'criativo';

export interface FontPairing {
  id: string;
  heading: string;
  body: string;
  mood: FontMood;
  description: string;
  category: 'serif' | 'sans' | 'display' | 'mono';
}

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'inter-playfair',
    heading: 'Playfair Display',
    body: 'Inter',
    mood: 'editorial',
    description: 'Clássico e legível, ótimo para portfólios e blogs.',
    category: 'serif',
  },
  {
    id: 'dm-sans-dm-serif',
    heading: 'DM Serif Display',
    body: 'DM Sans',
    mood: 'elegante',
    description: 'Contraste suave entre títulos expressivos e texto neutro.',
    category: 'serif',
  },
  {
    id: 'space-grotesk-inter',
    heading: 'Space Grotesk',
    body: 'Inter',
    mood: 'técnico',
    description: 'Vibe tech com excelente legibilidade em interfaces.',
    category: 'display',
  },
  {
    id: 'poppins-rubik',
    heading: 'Poppins',
    body: 'Rubik',
    mood: 'amigável',
    description: 'Geométrico e acolhedor para produtos e marcas jovens.',
    category: 'sans',
  },
  {
    id: 'fraunces-manrope',
    heading: 'Fraunces',
    body: 'Manrope',
    mood: 'criativo',
    description: 'Serif contemporânea com corpo moderno e arejado.',
    category: 'serif',
  },
  {
    id: 'sora-inter',
    heading: 'Sora',
    body: 'Inter',
    mood: 'moderno',
    description: 'Combinação limpa para dashboards e produtos SaaS.',
    category: 'sans',
  },
  {
    id: 'syne-dm-sans',
    heading: 'Syne',
    body: 'DM Sans',
    mood: 'criativo',
    description: 'Títulos com personalidade e texto secundário discreto.',
    category: 'display',
  },
  {
    id: 'eb-garamond-lato',
    heading: 'EB Garamond',
    body: 'Lato',
    mood: 'editorial',
    description: 'Tipografia de livro com acompanhamento versátil.',
    category: 'serif',
  },
  {
    id: 'jetbrains-mono-inter',
    heading: 'JetBrains Mono',
    body: 'Inter',
    mood: 'técnico',
    description: 'Mono para código e dados com leitura confortável.',
    category: 'mono',
  },
  {
    id: 'outfit-nunito',
    heading: 'Outfit',
    body: 'Nunito',
    mood: 'amigável',
    description: 'Arredondado e simpático, ideal para educação e apps.',
    category: 'sans',
  },
  {
    id: 'cormorant-montserrat',
    heading: 'Cormorant Garamond',
    body: 'Montserrat',
    mood: 'elegante',
    description: 'Sofisticação para moda, beleza e hospitalidade.',
    category: 'serif',
  },
  {
    id: 'archivo-ibm-plex-sans',
    heading: 'Archivo',
    body: 'IBM Plex Sans',
    mood: 'moderno',
    description: 'Direta e confiável, boa para identidades e sites.',
    category: 'sans',
  },
];

export const GOOGLE_FONTS = Array.from(
  new Set(FONT_PAIRINGS.flatMap((pairing) => [pairing.heading, pairing.body])),
).sort();

export const FONT_MOODS: FontMood[] = [
  'moderno',
  'editorial',
  'amigável',
  'elegante',
  'técnico',
  'criativo',
];
