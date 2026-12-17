import { mulberry32, pick, pickMany } from '../utils/random';

export interface ServiceDefinition {
  name: string;
  goals: string[];
  deliverables: string[];
  requirement: string;
}

export interface ServiceGroup {
  id: string;
  label: string;
  services: ServiceDefinition[];
}

export interface ThemeDefinition {
  id: string;
  label: string;
  segment: string;
  contexts: string[];
  companyNames: string[];
  audiences: string[];
  requirements: string[];
  references: string[];
  constraint: string;
}

export interface FictionalClient {
  seed: number;
  name: string;
  company: string;
  segment: string;
  theme?: string;
  themeId?: string;
  themeContext?: string;
  location: string;
  size: string;
  temperament: string;
  budget: string;
  deadline: string;
  project: string;
  serviceCategory: string;
  goal: string;
  audience: string;
  tone: string;
  requirements: string[];
  deliverables: string[];
  constraint: string;
  references: string;
}

/** Catálogo de serviços que o usuário pode escolher para treinar. */
export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: 'marca',
    label: 'Marca & identidade',
    services: [
      {
        name: 'Logotipo',
        goals: [
          'Criar um logotipo simples e memorável para o lançamento',
          'Substituir um símbolo antigo que já não comunica a empresa',
        ],
        deliverables: [
          'Logotipo principal em vetor',
          'Versão secundária e símbolo isolado',
          'Versões monocromática e invertida',
        ],
        requirement: 'O símbolo precisa continuar legível quando reduzido a 16 px',
      },
      {
        name: 'Identidade visual',
        goals: [
          'Unificar a comunicação da marca em todos os canais',
          'Construir um sistema visual que funcione online e na impressão',
        ],
        deliverables: [
          'Logotipo e símbolo em vetor',
          'Paleta de cores e escala tipográfica',
          'Aplicações em cartão, site e redes sociais',
        ],
        requirement: 'O sistema precisa ter pelo menos duas direções de cor distintas',
      },
      {
        name: 'Rebranding',
        goals: [
          'Reposicionar a marca para um público mais jovem',
          'Modernizar a empresa sem perder a reconhecimento do nome',
        ],
        deliverables: [
          'Auditoria rápida da marca atual',
          'Nova identidade visual com justificativa',
          'Mapa de transição entre a marca antiga e a nova',
        ],
        requirement: 'Alguns elementos da marca atual devem ser preservados',
      },
      {
        name: 'Manual de marca',
        goals: [
          'Documentar as regras de uso para a equipe interna',
          'Padronizar aplicações feitas por fornecedores diferentes',
        ],
        deliverables: [
          'Manual em PDF de 12 a 20 páginas',
          'Regras de uso do logotipo, cores e tipografia',
          'Exemplos de aplicações corretas e incorretas',
        ],
        requirement: 'O manual precisa ser entendido por quem não é designer',
      },
    ],
  },
  {
    id: 'vetorizacao',
    label: 'Vetorização',
    services: [
      {
        name: 'Vetorizar logotipo',
        goals: [
          'Converter um logotipo em bitmap para arquivo escalável',
          'Preparar a marca para impressão em grande formato',
        ],
        deliverables: [
          'Arquivo SVG com curvas limpas',
          'Versão AI editável por camadas',
          'Comparativo antes/depois da vetorização',
        ],
        requirement: 'A forma original deve ser preservada, sem “melhorias” criativas',
      },
      {
        name: 'Vetorizar ilustração',
        goals: [
          'Recriar uma ilustração para uso em múltiplos tamanhos',
          'Transformar um rabisco em arte vetorial organizada',
        ],
        deliverables: [
          'Ilustração vetorizada em SVG',
          'Camadas nomeadas e agrupadas por elemento',
          'Versão simplificada para aplicações pequenas',
        ],
        requirement: 'Os traços devem ser fechados e prontos para recorte',
      },
      {
        name: 'Reconstrução vetorial',
        goals: [
          'Recuperar um arquivo antigo perdido ou corrompido',
          'Reconstruir uma arte a partir de uma referência de baixa qualidade',
        ],
        deliverables: [
          'Arte reconstruída em vetor',
          'Relatório com as decisões de reconstrução',
          'Versão em alta resolução para impressão',
        ],
        requirement: 'A referência original tem poucos detalhes e exige interpretação',
      },
    ],
  },
  {
    id: 'digital',
    label: 'Digital & redes sociais',
    services: [
      {
        name: 'Thumbnail',
        goals: [
          'Aumentar o clique nos vídeos do canal',
          'Criar capas reconhecíveis na grade do YouTube',
        ],
        deliverables: [
          'Thumbnail principal em 1280×720',
          'Variação de cor para testes A/B',
          'Arquivo editável com camadas',
        ],
        requirement: 'O título precisa ser lido mesmo em tamanho de celular',
      },
      {
        name: 'Arte para Instagram',
        goals: [
          'Criar uma identidade consistente para o perfil',
          'Aumentar o engajamento dos posts de lançamento',
        ],
        deliverables: [
          'Três artes para feed',
          'Modelo de destaque para stories',
          'Kit de elementos reutilizáveis',
        ],
        requirement: 'Todas as peças devem funcionar com texto em português e inglês',
      },
      {
        name: 'Banner web',
        goals: [
          'Destacar uma promoção na página inicial',
          'Melhorar a conversão da campanha de captação de leads',
        ],
        deliverables: [
          'Banner principal em três tamanhos',
          'Versões para desktop e mobile',
          'Arquivo editável para alterações rápidas',
        ],
        requirement: 'A chamada de ação precisa permanecer visível em todos os tamanhos',
      },
      {
        name: 'Landing page',
        goals: [
          'Transformar visitantes em contatos qualificados',
          'Apresentar um novo produto com clareza e pouco texto',
        ],
        deliverables: [
          'Layout de landing page em uma coluna',
          'Versão mobile do layout',
          'Especificação de cores, tipografia e espaçamentos',
        ],
        requirement: 'A página precisa carregar bem mesmo com conexão lenta',
      },
    ],
  },
  {
    id: 'editorial',
    label: 'Editorial & impresso',
    services: [
      {
        name: 'Poster',
        goals: [
          'Divulgar um evento com uma peça de impacto visual',
          'Criar uma série de pôsteres para campanha externa',
        ],
        deliverables: [
          'Poster principal em A2',
          'Versão reduzida em A3',
          'Arquivo para impressão com sangria',
        ],
        requirement: 'A informação principal deve ser lida a pelo menos 3 metros',
      },
      {
        name: 'Capa de catálogo',
        goals: [
          'Destacar o produto principal na capa',
          'Criar uma capa que funcione também como miniatura digital',
        ],
        deliverables: [
          'Capa em alta resolução',
          'Versão para marketplace em 1000 px',
          'Sistema de cor para as páginas internas',
        ],
        requirement: 'O nome da empresa não pode competir com o produto em destaque',
      },
      {
        name: 'Layout de revista',
        goals: [
          'Organizar entrevistas e ensaios em um layout consistente',
          'Modernizar o diagrama sem perder a identidade da publicação',
        ],
        deliverables: [
          'Grade de 12 colunas documentada',
          'Três páginas diagramadas como exemplo',
          'Estilos de título, legenda e corpo de texto',
        ],
        requirement: 'O layout precisa acomodar textos de tamanhos muito diferentes',
      },
    ],
  },
  {
    id: 'embalagem',
    label: 'Embalagem & produto',
    services: [
      {
        name: 'Embalagem de produto',
        goals: [
          'Criar uma embalagem que se destaque na prateleira',
          'Lançar um produto com identidade própria dentro da marca',
        ],
        deliverables: [
          'Arte da frente e do verso da embalagem',
          'Aplicação em mockup 3D',
          'Especificação de corte e sangria',
        ],
        requirement: 'Os elementos obrigatórios por lei precisam de espaço reservado',
      },
      {
        name: 'Etiqueta e rótulo',
        goals: [
          'Padronizar rótulos de uma linha de produtos',
          'Tornar a informação de ingredientes mais legível',
        ],
        deliverables: [
          'Rótulo principal em vetor',
          'Variações por sabor ou modelo',
          'Versão monocromática para impressão econômica',
        ],
        requirement: 'O rótulo precisa funcionar em fundo escuro e claro',
      },
    ],
  },
  {
    id: 'outros',
    label: 'Comunicação & outros',
    services: [
      {
        name: 'Apresentação comercial',
        goals: [
          'Convencer novos clientes em uma reunião de 20 minutos',
          'Substituir um deck desatualizado usado pela equipe de vendas',
        ],
        deliverables: [
          'Deck de 10 a 12 slides',
          'Modelo reutilizável para novas propostas',
          'Versão em PDF para envio',
        ],
        requirement: 'Cada slide deve sustentar uma única mensagem',
      },
      {
        name: 'Infográfico',
        goals: [
          'Explicar dados complexos em uma única imagem',
          'Tornar um relatório anual mais compartilhável',
        ],
        deliverables: [
          'Infográfico vertical para redes sociais',
          'Versão horizontal para apresentação',
          'Arquivo editável com os dados separados',
        ],
        requirement: 'Os números devem ser verificáveis na fonte original',
      },
      {
        name: 'Ilustração',
        goals: [
          'Criar uma linguagem ilustrada para a marca',
          'Acompanhar uma campanha com personagens próprios',
        ],
        deliverables: [
          'Ilustração principal em vetor',
          'Variações de pose ou expressão',
          'Paleta de cores da ilustração',
        ],
        requirement: 'A ilustração precisa funcionar sem texto de apoio',
      },
    ],
  },
];

export const ALL_SERVICES = SERVICE_GROUPS.flatMap((group) =>
  group.services.map((service) => ({ ...service, category: group.label })),
);

export const SERVICE_NAMES = ALL_SERVICES.map((service) => service.name);

/** Nichos/temáticas que dão contexto ao cliente e à demanda. */
export const THEMES: ThemeDefinition[] = [
  {
    id: 'jogos',
    label: 'Jogos & e-sports',
    segment: 'Games & entretenimento',
    contexts: [
      'Estúdio indie prestes a lançar um novo título',
      'Equipe pequena preparando um jogo para celular',
      'Canal de jogos que quer profissionalizar sua identidade',
    ],
    companyNames: ['Pixel Forge', 'Estúdio Sidequest', 'Nerve Games', 'Tabuleiro Vivo', 'Arcade Moderno'],
    audiences: [
      'Jogadores de 18 a 34 anos que acompanham streams',
      'Comunidade gamer competitiva e ligas de e-sports',
      'Pais de crianças em busca de jogos seguros e educativos',
    ],
    requirements: [
      'A marca precisa funcionar como avatar e ícone de aplicativo',
      'O símbolo deve ser reconhecível em transmissões ao vivo',
    ],
    references: [
      'Interfaces de jogos indie com tipografia pixel',
      'Identidades de equipes de e-sports',
      'Capas de jogos retrô',
    ],
    constraint: 'A comunidade comenta cada mudança visual nas redes sociais',
  },
  {
    id: 'roupa',
    label: 'Roupa & moda',
    segment: 'Moda & vestuário',
    contexts: [
      'Marca de roupas com produção local e nova coleção',
      'Boutique reposicionando o público e o tom da comunicação',
      'Alfaiataria familiar ampliando a linha de produtos',
    ],
    companyNames: ['Ateliê Linha & Trama', 'Vestir Studio', 'Alfaiataria Norte', 'Casa Costura', 'Dobra Certa'],
    audiences: [
      'Mulheres de 25 a 40 anos que buscam peças duráveis',
      'Jovens que acompanham tendências de moda sustentável',
      'Clientes que valorizam alfaiataria sob medida',
    ],
    requirements: [
      'A etiqueta precisa funcionar tanto em tecido quanto em papel',
      'O sistema deve permitir variações por coleção sem perder a identidade',
    ],
    references: [
      'Editoriais de moda minimalistas',
      'Etiquetas de marcas sustentáveis',
      'Cartazes de semanas de moda',
    ],
    constraint: 'A próxima coleção entra em produção em três semanas',
  },
  {
    id: 'cafeteria',
    label: 'Cafeteria',
    segment: 'Alimentação & bebidas',
    contexts: [
      'Cafeteria de bairro com torra própria',
      'Café especial que vai abrir a segunda unidade',
      'Torrefação artesanal vendendo grãos para o varejo',
    ],
    companyNames: ['Café Lume', 'Grãos & Cia', 'Torra Aurora', 'Bica & Cia', 'Café do Ponto'],
    audiences: [
      'Estudantes e profissionais que trabalham fora de casa',
      'Apreciadores de café especial de 20 a 40 anos',
      'Moradores do bairro em busca de um ponto de encontro',
    ],
    requirements: [
      'A arte precisa funcionar em copo, saco de grãos e cardápio',
      'O nome da bebida deve ser lido de longe no letreiro',
    ],
    references: [
      'Marcas de cafeteria especial',
      'Embalagens de grãos artesanais',
      'Cardápios de cafés de bairro',
    ],
    constraint: 'O fundador quer algo que combine com a decoração atual da loja',
  },
  {
    id: 'beleza',
    label: 'Beleza & cosméticos',
    segment: 'Beleza & cuidados',
    contexts: [
      'Linha de cosméticos naturais em lançamento',
      'Salão de beleza reformulando sua comunicação',
      'Marca de skincare que quer chegar às farmácias',
    ],
    companyNames: ['Pele Nova', 'Studio Brilho', 'Essência Botânica', 'Barba & Tesoura', 'Ritual Beleza'],
    audiences: [
      'Mulheres de 30 a 50 anos que buscam ingredientes naturais',
      'Jovens que acompanham rotinas de skincare',
      'Profissionais de beleza que indicam produtos',
    ],
    requirements: [
      'O rótulo precisa deixar os ingredientes legíveis',
      'A embalagem deve funcionar em tons neutros e vibrantes',
    ],
    references: [
      'Embalagens de cosméticos coreanos',
      'Marcas de skincare minimalistas',
      'Frascos de perfumaria independente',
    ],
    constraint: 'É preciso evitar promessas de efeito milagroso na comunicação',
  },
  {
    id: 'tecnologia',
    label: 'Tecnologia & startups',
    segment: 'Tecnologia / SaaS',
    contexts: [
      'Startup de software em busca da primeira identidade',
      'Produto digital passando por uma rodada de investimento',
      'Empresa de tecnologia unificando marcas após uma fusão',
    ],
    companyNames: ['Lume Tecnologia', 'Nuvem & Cia', 'Código Aberto', 'Dados Vivos', 'App Nômade'],
    audiences: [
      'Gestores de equipes de tecnologia',
      'Profissionais que trabalham remotamente',
      'Empresas pequenas em processo de digitalização',
    ],
    requirements: [
      'O ícone precisa ser nítido em favicon e avatar',
      'A identidade deve funcionar em tema claro e escuro',
    ],
    references: [
      'Interfaces de produtos financeiros minimalistas',
      'Identidades de startups de SaaS',
      'Documentação técnica bem diagramada',
    ],
    constraint: 'O produto pode mudar de nome antes do lançamento',
  },
  {
    id: 'educacao',
    label: 'Educação & cursos',
    segment: 'Educação',
    contexts: [
      'Escola ou curso online com uma nova turma',
      'Plataforma de cursos querendo aumentar as matrículas',
      'Instituto de ensino reformulando seus materiais',
    ],
    companyNames: ['Escola Horizonte', 'Aula Viva', 'Instituto Prisma', 'Lab do Saber', 'Caderno Novo'],
    audiences: [
      'Estudantes e professores de escolas particulares',
      'Profissionais adultos em busca de requalificação',
      'Pais que acompanham o aprendizado dos filhos',
    ],
    requirements: [
      'Os materiais precisam ser lidos em impressora comum',
      'A identidade deve transmitir confiança sem parecer rígida',
    ],
    references: [
      'Cadernos escolares bem organizados',
      'Identidades de universidades',
      'Ilustrações de livros didáticos',
    ],
    constraint: 'A equipe pedagógica prefere cores calmas e poucos elementos',
  },
  {
    id: 'saude',
    label: 'Saúde & bem-estar',
    segment: 'Saúde e bem-estar',
    contexts: [
      'Clínica ou estúdio de bem-estar em expansão',
      'Consultório querendo transmitir mais confiança aos pacientes',
      'Rede de clínicas padronizando a comunicação entre unidades',
    ],
    companyNames: ['Clínica Equilíbrio', 'Vida Plena', 'Studio Movimento', 'Cuidado & Cia', 'Mente Saudável'],
    audiences: [
      'Profissionais de saúde e gestores de clínicas',
      'Pacientes em busca de atendimento humanizado',
      'Pessoas que praticam atividades físicas regularmente',
    ],
    requirements: [
      'A comunicação precisa seguir princípios de acessibilidade',
      'O visual deve transmitir calma sem cair no óbvio',
    ],
    references: [
      'Sinalização de hospitais e clínicas',
      'Cartazes de campanhas de saúde',
      'Identidades de estúdios de yoga',
    ],
    constraint: 'É preciso evitar linguagem que pareça promessa terapêutica',
  },
  {
    id: 'gastronomia',
    label: 'Restaurante & gastronomia',
    segment: 'Alimentação & bebidas',
    contexts: [
      'Restaurante de bairro com cardápio sazonal',
      'Serviço de entrega querendo se destacar no aplicativo',
      'Cozinha autoral que vai participar de uma feira',
    ],
    companyNames: ['Mesa Brava', 'Sabor de Rua', 'Cozinha Aurora', 'Forno & Fogo', 'Tempero Certo'],
    audiences: [
      'Moradores que buscam refeições caseiras',
      'Pessoas que acompanham novidades gastronômicas',
      'Famílias em busca de opções para compartilhar',
    ],
    requirements: [
      'O cardápio precisa ser lido rapidamente',
      'A identidade deve funcionar em fachada, talheres e redes sociais',
    ],
    references: [
      'Cardápios de bistrôs contemporâneos',
      'Embalagens de comida artesanal',
      'Cartazes de feiras gastronômicas',
    ],
    constraint: 'O cardápio muda a cada estação e precisa de versões flexíveis',
  },
  {
    id: 'cultura',
    label: 'Cultura & eventos',
    segment: 'Cultura e entretenimento',
    contexts: [
      'Festival, museu ou espaço cultural',
      'Programação anual de eventos precisa de identidade comum',
      'Espaço independente reformulando sua comunicação',
    ],
    companyNames: ['Casa Cultural', 'Festival Aberto', 'Palco Vivo', 'Museu Singular', 'Cine Clube'],
    audiences: [
      'Público jovem que busca programação cultural',
      'Famílias que frequentam museus e festivais',
      'Produtores e parceiros de eventos',
    ],
    requirements: [
      'A peça precisa chamar atenção em meio a outras divulgações',
      'A programação deve ser escaneável em cartazes e redes',
    ],
    references: [
      'Cartazes de festivais de design',
      'Capas de álbuns independentes dos anos 70',
      'Sinalização de museus',
    ],
    constraint: 'A identidade precisa sobreviver a diferentes formatos de divulgação',
  },
  {
    id: 'pets',
    label: 'Pets & animais',
    segment: 'Serviços para animais',
    contexts: [
      'Pet shop ou serviço de cuidado animal',
      'Clínica veterinária ampliando os serviços',
      'Marca de acessórios para pets entrando no varejo',
    ],
    companyNames: ['Pata & Cia', 'Casa do Cachorro', 'Pet Aurora', 'Miau Studio', 'Vida Animal'],
    audiences: [
      'Tutores de cães e gatos de 25 a 45 anos',
      'Pessoas que buscam serviços de banho e tosa',
      'Famílias que adotaram animais recentemente',
    ],
    requirements: [
      'A arte deve funcionar em etiquetas e sacolas',
      'O visual precisa agradar tutores sem infantilizar',
    ],
    references: [
      'Ilustrações de animais em estilo editorial',
      'Embalagens de ração premium',
      'Identidades de clínicas veterinárias',
    ],
    constraint: 'O nome do serviço precisa ser entendido rapidamente',
  },
  {
    id: 'imoveis',
    label: 'Imóveis & arquitetura',
    segment: 'Imóveis & construção',
    contexts: [
      'Imobiliária ou estúdio de arquitetura',
      'Construtora lançando um empreendimento residencial',
      'Corretor independente querendo parecer mais profissional',
    ],
    companyNames: ['Imobiliária Bússola', 'Casa & Chave', 'Estúdio Habitar', 'Tijolo Vivo', 'Planta Certa'],
    audiences: [
      'Casais em busca do primeiro imóvel',
      'Investidores de imóveis',
      'Clientes que valorizam arquitetura contemporânea',
    ],
    requirements: [
      'Os anúncios precisam funcionar em portais e placas',
      'A identidade deve transmitir confiança e solidez',
    ],
    references: [
      'Portfólios de estúdios de arquitetura',
      'Placas de imobiliárias bem diagramadas',
      'Revistas de decoração',
    ],
    constraint: 'Fotos dos imóveis têm prioridade sobre elementos gráficos',
  },
  {
    id: 'artesanato',
    label: 'Artesanato & papelaria',
    segment: 'Artesanato & papelaria',
    contexts: [
      'Ateliê de produtos feitos à mão',
      'Marcenaria ou cerâmica vendendo em feiras',
      'Loja de papelaria artesanal abrindo uma loja online',
    ],
    companyNames: ['Papel & Linho', 'Feito à Mão', 'Casa Artesanal', 'Ponto & Trama', 'Objeto Simples'],
    audiences: [
      'Pessoas que buscam presentes únicos',
      'Clientes que valorizam produtos feitos à mão',
      'Lojas que revendem artesanato local',
    ],
    requirements: [
      'A embalagem precisa ser econômica de produzir',
      'A identidade deve valorizar o processo manual',
    ],
    references: [
      'Papelaria editorial minimalista',
      'Etiquetas de produtos artesanais',
      'Feiras de design e artesanato',
    ],
    constraint: 'Cada peça é única, mas a marca precisa ser reconhecível',
  },
  {
    id: 'viagem',
    label: 'Turismo & viagens',
    segment: 'Turismo e hospitalidade',
    contexts: [
      'Agência de viagens personalizadas',
      'Serviço de intercâmbio querendo atrair jovens',
      'Guia local organizando experiências para turistas',
    ],
    companyNames: ['Rota Livre', 'Viagem Leve', 'Destino Certo', 'Mochila & Cia', 'Horizonte Viagens'],
    audiences: [
      'Viajantes de 25 a 45 anos que planejam suas viagens',
      'Famílias em busca de destinos acessíveis',
      'Viajantes que buscam experiências locais',
    ],
    requirements: [
      'A identidade deve funcionar em mala, passaporte e aplicativo',
      'Os destinos precisam ser apresentados com clareza',
    ],
    references: [
      'Cartazes de companhias aéreas clássicas',
      'Guias de viagem bem diagramados',
      'Sinalização de aeroportos',
    ],
    constraint: 'A marca precisa parecer confiável sem ser genérica',
  },
  {
    id: 'financas',
    label: 'Finanças & investimentos',
    segment: 'Serviços financeiros',
    contexts: [
      'Fintech ou consultoria financeira',
      'Escritório contábil querendo atrair pequenos negócios',
      'Plataforma de investimentos simplificando sua comunicação',
    ],
    companyNames: ['Número Certo', 'Carteira Viva', 'Ponto Financeiro', 'Renda Clara', 'Cálculo Simples'],
    audiences: [
      'Pessoas que estão começando a investir',
      'Pequenos empresários que organizam as finanças',
      'Profissionais em busca de planejamento de longo prazo',
    ],
    requirements: [
      'Números e gráficos precisam ser legíveis em telas pequenas',
      'A identidade deve transmitir segurança sem parecer tradicional',
    ],
    references: [
      'Interfaces de produtos financeiros minimalistas',
      'Relatórios anuais bem diagramados',
      'Infográficos de dados econômicos',
    ],
    constraint: 'A comunicação precisa evitar termos técnicos sem explicação',
  },
];

export const THEME_IDS = THEMES.map((theme) => theme.id);

export const CLIENT_NAMES = [
  'Marina Alves', 'Rafael Prado', 'Camila Ferraz', 'Bruno Tavares', 'Juliana Reis',
  'Pedro Henrique Lima', 'Ana Beatriz Souza', 'Lucas Menezes', 'Fernanda Costa',
  'Diego Nogueira', 'Patrícia Gomes', 'Thiago Barbosa', 'Larissa Montes', 'Gustavo Ribeiro',
];

export const COMPANY_NAMES = [
  'Casa Aurora', 'Estúdio Bússola', 'Verde Rio', 'Nuvem & Cia', 'Ateliê Marmoraria',
  'Café do Ponto', 'Lume Tecnologia', 'Oficina Linear', 'Flor & Fogo', 'Rota Livre',
  'Mesa Brava', 'Sopro Estúdio', 'Duna Cosméticos', 'Pequeno Horizonte', 'Tinta Fresca',
];

export const SEGMENTS = [
  'Alimentação e bebidas', 'Moda e beleza', 'Tecnologia / SaaS', 'Educação',
  'Cultura e entretenimento', 'Saúde e bem-estar', 'Varejo criativo',
  'Serviços profissionais', 'Turismo e hospitalidade', 'Sustentabilidade',
];

export const LOCATIONS = [
  'São Paulo, SP', 'Belo Horizonte, MG', 'Curitiba, PR', 'Recife, PE',
  'Porto Alegre, RS', 'Florianópolis, SC', 'Salvador, BA', 'Campinas, SP',
  'Remoto, Brasil', 'Lisboa, Portugal',
];

export const COMPANY_SIZES = ['Startup (1–10 pessoas)', 'Pequeno negócio', 'Média empresa', 'Grande empresa'];

export const TEMPERAMENTS = [
  'Direto e objetivo', 'Colaborativo e aberto', 'Perfectionista com muitas revisões',
  'Criativo e espontâneo', 'Conservador, mas curioso', 'Apressado e decisivo',
];

export const BUDGETS = [
  'R$ 3.000 – R$ 6.000', 'R$ 6.000 – R$ 12.000', 'R$ 12.000 – R$ 25.000',
  'R$ 25.000 – R$ 50.000', 'A combinar por escopo',
];

export const DEADLINES = ['1 semana', '2 semanas', '30 dias', '45 dias', '2 meses', 'Entrega faseada'];

export const AUDIENCES = [
  'Jovens adultos de 20 a 35 anos, urbanos e conectados',
  'Famílias de classe média que valorizam praticidade',
  'Profissionais de saúde e gestores de clínicas',
  'Pequenos empreendedores criativos',
  'Clientes de alto padrão que buscam exclusividade',
  'Estudantes e professores de escolas particulares',
  'Público regional que já conhece a marca',
];

export const TONES = [
  'Acolhedor e próximo', 'Moderno e direto', 'Elegante e discreto',
  'Brincalhão, mas profissional', 'Confiável e técnico', 'Inspirador e poético',
];

export const REQUIREMENTS = [
  'Precisa funcionar bem em redes sociais e impressão',
  'Deve incluir versões para tema claro e escuro',
  'O logotipo precisa ser legível em tamanho pequeno',
  'Preferência por elementos orgânicos, sem ilustrações complexas',
  'Precisa de aplicação em embalagem e etiqueta',
  'Deve seguir as diretrizes de acessibilidade WCAG AA',
  'Precisa agradar também ao sócio fundador, que é mais conservador',
  'Queremos algo atemporal, sem tendências muito óbvias',
];

export const DELIVERABLES = [
  'Paleta de cores com justificativa',
  'Escala tipográfica e fontes licenciadas',
  'Mockups de aplicação',
  'Arquivos editáveis (Figma, AI ou SVG)',
  'Templates para Instagram e LinkedIn',
  'Versão para impressão com sangria',
  'Apresentação de 10 slides para o cliente',
];

export const CONSTRAINTS = [
  'Sem uso de fotografias de banco de imagens',
  'O orçamento não cobra revisões ilimitadas',
  'A marca atual tem grande valor emocional para o fundador',
  'Prazo apertado por causa de uma feira',
  'A equipe interna tem pouca familiaridade com design',
  'É preciso evitar cores que remetam a concorrentes diretos',
];

export const REFERENCES = [
  'Identidades editoriais escandinavas',
  'Marcas de cafeteria especial',
  'Interfaces de produtos financeiros minimalistas',
  'Cartazes de festivais de design',
  'Embalagens de cosméticos coreanos',
  'Sinalização de aeroportos e museus',
  'Capa de álbuns independentes dos anos 70',
];

/** Gera um cliente e uma demanda fictícios, com seed reproduzível. */
export function generateFictionalClient(
  seed = Math.floor(Math.random() * 1_000_000),
  serviceName?: string,
  themeId?: string,
): FictionalClient {
  const random = mulberry32(seed);
  const service =
    (serviceName && ALL_SERVICES.find((item) => item.name === serviceName)) ||
    pick(ALL_SERVICES, random);
  const theme =
    (themeId && THEMES.find((item) => item.id === themeId)) || pick(THEMES, random);
  const client = {
    name: pick(CLIENT_NAMES, random),
    company: pick(theme.companyNames, random),
    segment: theme.segment,
    location: pick(LOCATIONS, random),
    size: pick(COMPANY_SIZES, random),
    temperament: pick(TEMPERAMENTS, random),
    budget: pick(BUDGETS, random),
    deadline: pick(DEADLINES, random),
  };

  return {
    seed,
    ...client,
    theme: theme.label,
    themeId: theme.id,
    themeContext: pick(theme.contexts, random),
    project: service.name,
    serviceCategory: service.category,
    goal: pick(service.goals, random),
    audience: pick([...theme.audiences, ...AUDIENCES], random),
    tone: pick(TONES, random),
    requirements: [
      service.requirement,
      ...pickMany(theme.requirements, 1, random),
      ...pickMany(REQUIREMENTS, 1, random),
    ],
    deliverables: Array.from(
      new Set([...service.deliverables, ...pickMany(DELIVERABLES, 2, random)]),
    ),
    constraint: pick([theme.constraint, ...CONSTRAINTS], random),
    references: pick([...theme.references, ...REFERENCES], random),
  };
}

export function fictionalClientToMarkdown(client: FictionalClient): string {
  return [
    `# Desafio fictício — ${client.company}`,
    `**Cliente:** ${client.name} · ${client.segment} · ${client.location}`,
    `**Porte:** ${client.size} · **Orçamento:** ${client.budget} · **Prazo:** ${client.deadline}`,
    `**Perfil:** ${client.temperament}`,
    `**Temática:** ${client.theme || 'Variada'}${client.themeContext ? ` · ${client.themeContext}` : ''}`,
    '',
    `## Demanda: ${client.project}`,
    `**Categoria:** ${client.serviceCategory || 'Serviço variado'}`,
    `**Objetivo:** ${client.goal}`,
    `**Público:** ${client.audience}`,
    `**Tom:** ${client.tone}`,
    '',
    '## Requisitos',
    ...client.requirements.map((item) => `- ${item}`),
    '',
    '## Entregáveis',
    ...client.deliverables.map((item) => `- ${item}`),
    '',
    `**Restrição:** ${client.constraint}`,
    `**Referências:** ${client.references}`,
  ].join('\n');
}
