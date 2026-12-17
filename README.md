# FRM — Design Toolkit

> Made by a designer, for designers.

Software desktop para designers que reúne, em um único app, ferramentas de cor, redes sociais, tipografia, organização e geração de inspiração. Assinatura: **madebyzkn**. Produzido com **OpenCode**.

## Stack

- **Desktop:** Tauri 2 (Rust + WebView2)
- **Frontend:** React 19 + TypeScript + Vite 7 + Tailwind CSS 4
- **Estado e dados locais:** Dexie/IndexedDB (sem login, funciona offline)
- **Testes:** Vitest

## Como executar

```bash
npm install
npm run tauri:dev      # app desktop em modo desenvolvimento
npm run dev            # apenas o frontend no navegador (http://localhost:5173)
```

Para gerar os instaladores:

```bash
npm run tauri:build
```

Os instaladores são gerados em `src-tauri/target/release/bundle/`.

Outros comandos úteis:

```bash
npm run build   # checagem de tipos + build do frontend
npm test        # testes unitários das funções puras
npm run icon    # regenera o ícone FRM (PNG + ICO)
```

## Ferramentas incluídas (MVP)

### Cores
- Roda de cores com seleção de matiz, saturação e luminosidade
- Gerador de paletas e harmonia (complementar, análoga, tríade, complementar dividida, tetrádica, monocromática)
- Verificador de contraste WCAG (AA/AAA) com sugestão de cor acessível
- Gerador de gradientes lineares e radiais
- Extrator de cores dominantes de imagem (median cut)
- Simulador de daltonismo com intensidade ajustável

### Redes sociais
- Tamanhos e safe area para 12 formatos (Instagram, YouTube, LinkedIn, X, Pinterest, TikTok, Facebook)
- Preview de posts com imagem, grade de terços e área segura sobreposta

### Tipografia
- Escala tipográfica modular com exportação CSS
- Preview de texto com fontes do Google Fonts
- Combinações de fontes curadas, com sugestões por estilo

### Organização
- Gerenciador de clientes e projetos reais (CRUD, status, prazos, orçamento, exportação Markdown) com vínculo a checklists e favoritos
- Biblioteca de favoritos (paletas, fontes, gradientes, inspirações, briefings e clientes fictícios) com exportação JSON
- Gerador de briefing em Markdown
- Gerador de cliente fictício (cliente + demanda com seed, com escolha de temática — jogos, roupa, cafeteria, tecnologia, pets etc. — e de serviço específico — logotipo, identidade visual, vetorização, thumbnail, poster etc. — enviável direto para o briefing)
- Checklist de entrega por projeto, com lista de projetos salvos e salvamento automático

### Inspiração
- Gerador de direção visual com paleta, estilo, tipografia, elementos gráficos e referência estética
- Modo prompt para uso com ferramentas de IA

## Arquitetura

```
src/
  app/                 # registro de categorias e ferramentas
  components/          # shell, controles reutilizáveis, toast
  core/
    color/             # conversões, harmonia, contraste, daltonismo, extração (funções puras)
    data/              # presets sociais, pares de fontes, direções de inspiração
    storage/           # Dexie/IndexedDB (favoritos, checklists, clientes, projetos, configurações)
    typography/        # carregamento sob demanda do Google Fonts
  features/            # uma pasta por ferramenta
src-tauri/             # configuração e código Rust do Tauri
```

A camada de persistência está isolada em `src/core/storage/db.ts`, o que permite adicionar sincronização em nuvem depois sem alterar as ferramentas.

## Roadmap

### Fase 2
- Color Picker do sistema via comando Tauri (Rust) com fallback de upload de imagem
- Identificação aproximada de fontes por métricas de renderização

### Fase 3
- Contas e sincronização em nuvem
- Exportação de paletas para formatos de ferramentas externas (ASE, JSON Design Tokens)
- Atalhos de teclado globais e paleta de comandos

## Identidade visual

**FRM** (de *form*) é assinado por **madebyzkn**, com a frase padrão **“Made by a designer, for designers.”** e produzido com **OpenCode**. A marca aparece no cabeçalho do app, no título da janela, nos instaladores e nos arquivos exportados.

A direção visual é **cyberpunk**: roxo `#5e24e5` como cor de marca e verde-neon `#14e614` como destaque, sobre uma base lilás bem clara no tema claro e roxo profundo no tema escuro. Para manter legibilidade, o verde usado em texto no tema claro é escurecido para `#0b7a0b`; o neon integral fica reservado ao ponto da logo, aos elementos sobre fundo escuro e ao tema escuro. As categorias usam variações neon — cores (magenta), redes sociais (ciano), tipografia (âmbar), organização (verde) e inspiração (violeta) — e o acento da categoria ativa também define cor de botões primários, abas ativas e ícones de cabeçalho. O ícone do monograma é gerado pelo script `scripts/generate-icon.mjs` (`npm run icon`). No rodapé da barra lateral é possível alternar entre **claro**, **escuro** e **seguir o sistema**; a preferência fica salva em `localStorage` (`frm.theme`).

## Observações

- A simulação de daltonismo é uma aproximação (matrizes de Machado et al.) e não substitui testes de acessibilidade reais.
- Fontes do Google Fonts exigem conexão com a internet para serem carregadas; todo o restante funciona offline.

## Checklist

### Aplicativo (Geral e UI/UX)

[ ] Janela do CMD em segundo plano: Impedir que o terminal (CMD) permaneça aberto em segundo plano ao inicializar o aplicativo.

[ ] Salto de layout (Scrollbar): Corrigir o alinhamento das telas para evitar que o surgimento ou desaparecimento da barra de rolagem desloque o conteúdo (ex.: utilizando scrollbar-gutter: stable).

[ ] Padronização de interface: Uniformizar a responsividade geral, estados de hover, feedback visual de clique nos botões, tamanhos de fonte e demais elementos de UI.

Sugestões de Melhoria Geral

[ ] Formato do seletor de cores: Permitir que o usuário alterne entre os formatos de seletor quadrado e triangular.

[ ] Card de cor selecionada: Remover a repetição redundante do código hexadecimal no campo "Código da cor" e aproveitar o espaço para exibir simultaneamente múltiplos formatos (ex.: HEX, RGB, ARGB).

[ ] Contraste dinâmico no exemplo de uso: Calcular automaticamente a cor de texto com o melhor contraste (preto ou branco) sobre a cor selecionada no card de visualização de uso.

[ ] Ícones de harmonia na paleta: Adicionar uma representação visual rápida (como um mini ícone da roda de cores) ao lado do nome de cada tipo de harmonia para facilitar a identificação imediata.

### Funcionalidades

#### Roda de Cores

[ ] Suporte a clique e arrasto: Permitir que o color picker responda continuamente ao clicar e arrastar o mouse.

[ ] Comportamento ao arrastar fora dos limites: Corrigir o bug em que arrastar a seleção/matriz para fora da área da barra faz o valor resetar para 0 (o problema persiste na parte inferior).

[ ] Persistência de estado: Manter a cor selecionada salva ao alternar entre diferentes ferramentas e retornar para a roda de cores.

#### Contraste WCAG

[ ] Clareza nos resultados: Tornar a exibição do resultado do teste de contraste mais explícita e visualmente intuitiva.

Extrator de Cores de Imagem

[ ] Novas formas de importação: Adicionar suporte para colar imagens diretamente da área de transferência (Ctrl + V) e arrastar arquivos (drag and drop) para dentro do aplicativo.

#### Preview de Texto & Combinação de Fontes

[ ] Atalho de navegação: Adicionar um botão ao lado de "Usar no preview" para redirecionar o usuário automaticamente à tela de preview.

[ ] Hierarquia e clareza das recomendações: Dar maior destaque visual às sugestões de fontes recomendadas (foco principal da ferramenta). Avaliar a movimentação das combinações curadas para baixo dos cards iniciais, unificando-as em uma lista única para melhorar a usabilidade.

#### Biblioteca de Favoritos

[ ] Visualização das cores: Exibir uma amostra visual da cor correspondente junto ao texto, em vez de listar apenas o código HEX.

#### Clientes e Projetos

[ ] Separação de telas (CRUD): Avaliar a divisão de "Clientes" e "Projetos" em telas independentes para facilitar o gerenciamento de cada entidade.

[ ] Tratamento e validação de inputs: Implementar máscaras, formatação e validação adequada nos campos de texto.

[ ] Uso de modais para criação/edição: Substituir a exibição dinâmica de formulários em lista por modais (pop-ups) dedicados para criar ou editar registros, deixando mais claro qual item está sendo manipulado.

#### Briefing

[ ] Seletor de entidades: Aproveitar que clientes e projetos são entidades distintas para adicionar um seletor que permita carregar rapidamente os dados vinculados no briefing.

#### Cliente Fictício

[ ] Reorganização de categoria: Mover a funcionalidade "Cliente fictício" para a categoria de "Inspiração".