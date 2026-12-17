import { generatePalette } from '../color/harmony';
import { mulberry32, pick } from '../utils/random';

export interface Inspiration {
  seed: number;
  palette: string[];
  style: string;
  typography: string;
  elements: string[];
  aesthetic: string;
  prompt: string;
}

export const VISUAL_STYLES = [
  'Minimalismo editorial',
  'Brutismo suave',
  'Retrô futurista',
  'Organic moderno',
  'Swiss grid',
  'Maximalismo colorido',
  'Tecnológico limpo',
  'Artesanal analógico',
  'Surrealismo sutil',
  'Flat geométrico',
];

export const TYPOGRAPHY_DIRECTIONS = [
  'Serif editorial + sans geométrica',
  'Display expressiva + corpo mono',
  'Sans grotesca com contraste de peso',
  'Tipografia condensada e densa',
  'Serif clássica com muito espaço em branco',
  'Variáveis com animação sutil',
  'Mono técnico + títulos arredondados',
];

export const GRAPHIC_ELEMENTS = [
  'Formas orgânicas recortadas',
  'Linhas finas e grids evidentes',
  'Texturas de grão e papel',
  'Blur suave e gradientes atmosféricos',
  'Ilustração 3D simplificada',
  'Tipografia como imagem',
  'Ícones lineares consistentes',
  'Colagens com tons de papel',
  'Sombras duras e deslocadas',
];

export const AESTHETIC_REFERENCES = [
  'Editorial de revista independente',
  'Interface de produto calma',
  'Cartazes de festival de design',
  'Identidade de cafeteria especial',
  'Dashboard de dados acessível',
  'Lookbook de moda minimalista',
  'Capa de álbum experimental',
  'Sinalização urbana e wayfinding',
];

export function generateInspiration(seed = Math.floor(Math.random() * 1_000_000)): Inspiration {
  const random = mulberry32(seed);
  const palette = generatePalette(5, seed);
  const style = pick(VISUAL_STYLES, random);
  const typography = pick(TYPOGRAPHY_DIRECTIONS, random);
  const aesthetic = pick(AESTHETIC_REFERENCES, random);
  const elements = [pick(GRAPHIC_ELEMENTS, random), pick(GRAPHIC_ELEMENTS, random)].filter(
    (element, index, array) => array.indexOf(element) === index,
  );

  return {
    seed,
    palette,
    style,
    typography,
    elements,
    aesthetic,
    prompt: `Crie uma direção visual ${style.toLowerCase()} para ${aesthetic.toLowerCase()}, usando paleta ${palette.join(', ')}, tipografia ${typography.toLowerCase()} e elementos como ${elements.join(' e ').toLowerCase()}.`,
  };
}
