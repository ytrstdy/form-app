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