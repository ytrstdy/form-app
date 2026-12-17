import {
  Baseline,
  Blend,
  Bookmark,
  Briefcase,
  Contrast,
  Eye,
  FileText,
  Image as ImageIcon,
  ListChecks,
  Palette,
  Ruler,
  ScanLine,
  ScanSearch,
  Shapes,
  Smartphone,
  Sparkles,
  Type,
  UserRound,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { ColorWheelTool } from '../features/colors/ColorWheelTool';
import { PaletteTool } from '../features/colors/PaletteTool';
import { ContrastTool } from '../features/colors/ContrastTool';
import { GradientTool } from '../features/colors/GradientTool';
import { ImageExtractorTool } from '../features/colors/ImageExtractorTool';
import { ColorBlindnessTool } from '../features/colors/ColorBlindnessTool';
import { SocialSizesTool } from '../features/social/SocialSizesTool';
import { PostPreviewTool } from '../features/social/PostPreviewTool';
import { TypeScaleTool } from '../features/typography/TypeScaleTool';
import { TextPreviewTool } from '../features/typography/TextPreviewTool';
import { FontPairingTool } from '../features/typography/FontPairingTool';
import { FontIdentifierTool } from '../features/typography/FontIdentifierTool';
import { FavoritesTool } from '../features/organization/FavoritesTool';
import { ClientProjectsTool } from '../features/organization/ClientProjectsTool';
import { BriefTool } from '../features/organization/BriefTool';
import { FictionalClientTool } from '../features/organization/FictionalClientTool';
import { ChecklistTool } from '../features/organization/ChecklistTool';
import { InspirationTool } from '../features/inspiration/InspirationTool';

export interface Category {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

/** Cores por categoria — usadas em rótulos, ícones e estado ativo. */
export const CATEGORY_COLORS: Record<string, string> = {
  cores: '#c026d3',
  redes: '#0891b2',
  tipografia: '#a16207',
  organizacao: '#0b7a0b',
  inspiracao: '#5e24e5',
};

/** Versões mais claras para manter contraste sobre fundos escuros. */
export const CATEGORY_COLORS_DARK: Record<string, string> = {
  cores: '#ff47d1',
  redes: '#22d3ee',
  tipografia: '#fde047',
  organizacao: '#14e614',
  inspiracao: '#a78bfa',
};

export interface ToolDefinition {
  id: string;
  category: string;
  name: string;
  description: string;
  icon: LucideIcon;
  component: ComponentType;
  badge?: string;
}

export const CATEGORIES: Category[] = [
  { id: 'cores', label: 'Cores', icon: Palette, color: CATEGORY_COLORS.cores },
  { id: 'redes', label: 'Redes sociais', icon: Smartphone, color: CATEGORY_COLORS.redes },
  { id: 'tipografia', label: 'Tipografia', icon: Type, color: CATEGORY_COLORS.tipografia },
  { id: 'organizacao', label: 'Organização', icon: Bookmark, color: CATEGORY_COLORS.organizacao },
  { id: 'inspiracao', label: 'Inspiração', icon: Sparkles, color: CATEGORY_COLORS.inspiracao },
];

export const TOOLS: ToolDefinition[] = [
  { id: 'color-wheel', category: 'cores', name: 'Roda de cores', description: 'Explore matiz, saturação e luminosidade.', icon: Palette, component: ColorWheelTool },
  { id: 'palette', category: 'cores', name: 'Paleta & harmonia', description: 'Gere combinações a partir de uma cor base.', icon: Shapes, component: PaletteTool },
  { id: 'contrast', category: 'cores', name: 'Contraste WCAG', description: 'Valide acessibilidade de texto e fundo.', icon: Contrast, component: ContrastTool },
  { id: 'gradient', category: 'cores', name: 'Gradientes', description: 'Crie gradientes lineares e radiais com CSS.', icon: Blend, component: GradientTool },
  { id: 'image-colors', category: 'cores', name: 'Extrator de imagem', description: 'Retire as cores dominantes de uma imagem.', icon: ImageIcon, component: ImageExtractorTool },
  { id: 'blindness', category: 'cores', name: 'Simulador de daltonismo', description: 'Veja sua paleta sob diferentes visões.', icon: Eye, component: ColorBlindnessTool },
  { id: 'social-sizes', category: 'redes', name: 'Tamanhos & safe area', description: 'Dimensões e margens seguras por plataforma.', icon: ScanLine, component: SocialSizesTool },
  { id: 'post-preview', category: 'redes', name: 'Preview de post', description: 'Simule posts e thumbnails com grade de segurança.', icon: Smartphone, component: PostPreviewTool },
  { id: 'type-scale', category: 'tipografia', name: 'Escala tipográfica', description: 'Calcule uma escala modular consistente.', icon: Ruler, component: TypeScaleTool },
  { id: 'text-preview', category: 'tipografia', name: 'Preview de texto', description: 'Teste fontes do Google Fonts em contexto.', icon: Baseline, component: TextPreviewTool },
  { id: 'font-pairing', category: 'tipografia', name: 'Combinação de fontes', description: 'Descubra pares compatíveis por estilo.', icon: Type, component: FontPairingTool },
  { id: 'font-identifier', category: 'tipografia', name: 'Identificação de fonte', description: 'Estimativa aproximada por métricas de renderização.', icon: ScanSearch, component: FontIdentifierTool, badge: 'novo' },
  { id: 'inspiration', category: 'inspiracao', name: 'Gerador de inspiração', description: 'Direções visuais aleatórias para destravar ideias.', icon: WandSparkles, component: InspirationTool, badge: 'novo' },
  { id: 'clientes-projetos', category: 'organizacao', name: 'Clientes & projetos', description: 'Cadastre clientes e acompanhe seus projetos e entregas.', icon: Briefcase, component: ClientProjectsTool, badge: 'novo' },
  { id: 'favorites', category: 'organizacao', name: 'Biblioteca de favoritos', description: 'Paletas, fontes e ideias salvas localmente.', icon: Bookmark, component: FavoritesTool },
  { id: 'brief', category: 'organizacao', name: 'Gerador de briefing', description: 'Transforme respostas em um briefing estruturado.', icon: FileText, component: BriefTool },
  { id: 'cliente-ficticio', category: 'inspiracao', name: 'Cliente fictício', description: 'Crie um cliente e uma demanda aleatórios para praticar.', icon: UserRound, component: FictionalClientTool, badge: 'novo' },
  { id: 'checklist', category: 'organizacao', name: 'Checklist de entrega', description: 'Não esqueça nada antes de entregar o projeto.', icon: ListChecks, component: ChecklistTool },
];
