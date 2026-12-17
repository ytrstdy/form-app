import { describe, expect, it } from 'vitest';
import {
  fictionalClientToMarkdown,
  generateFictionalClient,
  SERVICE_NAMES,
  THEMES,
  THEME_IDS,
} from './fictionalClients';

describe('gerador de cliente fictício', () => {
  it('reproduz o mesmo desafio com a mesma seed', () => {
    expect(generateFictionalClient(1234)).toEqual(generateFictionalClient(1234));
  });

  it('gera desafios diferentes para seeds diferentes', () => {
    expect(generateFictionalClient(1)).not.toEqual(generateFictionalClient(2));
  });

  it('inclui cliente e demanda no Markdown', () => {
    const client = generateFictionalClient(42);
    const markdown = fictionalClientToMarkdown(client);
    expect(markdown).toContain(`# Desafio fictício — ${client.company}`);
    expect(markdown).toContain(`## Demanda: ${client.project}`);
    expect(markdown).toContain(`**Categoria:** ${client.serviceCategory}`);
    expect(markdown).toContain('## Entregáveis');
  });

  it('oferece serviços como logotipo, vetorização, thumbnail e poster', () => {
    expect(SERVICE_NAMES).toEqual(
      expect.arrayContaining([
        'Logotipo',
        'Identidade visual',
        'Vetorizar logotipo',
        'Thumbnail',
        'Poster',
      ]),
    );
  });

  it('usa o serviço escolhido e adapta entregáveis e requisitos', () => {
    const client = generateFictionalClient(10, 'Thumbnail');
    expect(client.project).toBe('Thumbnail');
    expect(client.serviceCategory).toBe('Digital & redes sociais');
    expect(client.deliverables.some((item) => /thumbnail/i.test(item))).toBe(true);
    expect(client.requirements.some((item) => /celular/i.test(item))).toBe(true);
  });

  it('mantém o cliente ao trocar apenas o serviço com a mesma seed', () => {
    const logo = generateFictionalClient(77, 'Logotipo');
    const poster = generateFictionalClient(77, 'Poster');
    expect(poster.name).toBe(logo.name);
    expect(poster.company).toBe(logo.company);
    expect(poster.project).toBe('Poster');
    expect(poster.project).not.toBe(logo.project);
  });

  it('oferece temáticas como jogos, roupa e cafeteria', () => {
    expect(THEME_IDS).toEqual(expect.arrayContaining(['jogos', 'roupa', 'cafeteria']));
    expect(THEMES.length).toBeGreaterThanOrEqual(10);
  });

  it('adapta empresa, público e requisitos à temática escolhida', () => {
    const client = generateFictionalClient(10, 'Logotipo', 'cafeteria');
    expect(client.theme).toBe('Cafeteria');
    expect(client.themeId).toBe('cafeteria');
    expect(client.segment).toBe('Alimentação & bebidas');
    expect(
      THEMES.find((theme) => theme.id === 'cafeteria')!.companyNames,
    ).toContain(client.company);
    expect(client.requirements.some((item) => /grãos|letreiro/i.test(item))).toBe(true);
  });

  it('mantém o cliente ao trocar apenas a temática com a mesma seed', () => {
    const games = generateFictionalClient(77, 'Poster', 'jogos');
    const fashion = generateFictionalClient(77, 'Poster', 'roupa');
    expect(fashion.name).toBe(games.name);
    expect(fashion.project).toBe(games.project);
    expect(fashion.theme).toBe('Roupa & moda');
    expect(fashion.theme).not.toBe(games.theme);
  });

  it('varia o contexto dentro da mesma temática conforme a seed', () => {
    const cafeteria = THEMES.find((theme) => theme.id === 'cafeteria')!;
    const contexts = new Set(
      Array.from({ length: 12 }, (_, seed) =>
        generateFictionalClient(seed, 'Logotipo', 'cafeteria').themeContext,
      ),
    );
    expect(contexts.size).toBeGreaterThan(1);
    contexts.forEach((context) => expect(cafeteria.contexts).toContain(context));
  });

  it('reproduz o mesmo contexto com a mesma seed', () => {
    expect(generateFictionalClient(1234, 'Poster', 'jogos')).toEqual(
      generateFictionalClient(1234, 'Poster', 'jogos'),
    );
  });

  it('inclui a temática no Markdown', () => {
    const client = generateFictionalClient(42, 'Thumbnail', 'jogos');
    const markdown = fictionalClientToMarkdown(client);
    expect(markdown).toContain('**Temática:** Jogos & e-sports');
  });
});
