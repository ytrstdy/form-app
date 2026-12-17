import { ArrowRight, Copy, Dices, Sparkles, UserRound } from 'lucide-react';
import { useState } from 'react';
import { FavoriteButton } from '../../components/FavoriteButton';
import { useCopy, useToast } from '../../components/Toast';
import { Field, Panel, ToolHeader } from '../../components/ui';
import {
  fictionalClientToMarkdown,
  generateFictionalClient,
  SERVICE_GROUPS,
  THEMES,
  type FictionalClient,
} from '../../core/data/fictionalClients';

const BRIEF_DRAFT_KEY = 'frm.brief-draft';

export function FictionalClientTool() {
  const [service, setService] = useState('');
  const [themeId, setThemeId] = useState('');
  const [client, setClient] = useState<FictionalClient>(() => generateFictionalClient());
  const { notify } = useToast();
  const copy = useCopy();
  const markdown = fictionalClientToMarkdown(client);

  const makeClient = (seed?: number, serviceName = service, theme = themeId) =>
    generateFictionalClient(seed, serviceName || undefined, theme || undefined);

  const rerollClient = () => {
    setClient((current) => {
      const next = makeClient();
      return {
        ...current,
        seed: next.seed,
        name: next.name,
        company: next.company,
        segment: next.segment,
        theme: next.theme,
        themeId: next.themeId,
        themeContext: next.themeContext,
        location: next.location,
        size: next.size,
        temperament: next.temperament,
        budget: next.budget,
        deadline: next.deadline,
      };
    });
  };

  const rerollDemand = () => {
    setClient((current) => {
      const next = makeClient();
      return {
        ...current,
        seed: next.seed,
        project: next.project,
        goal: next.goal,
        audience: next.audience,
        tone: next.tone,
        requirements: next.requirements,
        deliverables: next.deliverables,
        constraint: next.constraint,
        references: next.references,
      };
    });
  };

  const sendToBriefing = () => {
    localStorage.setItem(
      BRIEF_DRAFT_KEY,
      JSON.stringify({
        client: `${client.name} · ${client.company}`,
        project: client.project,
        goal: client.goal,
        audience: client.audience,
        tone: client.tone,
        deliverables: client.deliverables.join(', '),
        deadline: client.deadline,
        references: client.references,
        notes: `Temática: ${client.theme || 'Variada'} · Segmento: ${client.segment} · Porte: ${client.size} · Orçamento: ${client.budget}\nPerfil: ${client.temperament}\nRestrição: ${client.constraint}\nRequisitos: ${client.requirements.join('; ')}`,
      }),
    );
    notify('Demanda enviada para o gerador de briefing');
  };

  const clientFields = [
    ['Cliente', client.name],
    ['Empresa', client.company],
    ['Segmento', client.segment],
    ['Temática', client.theme || 'Aleatória'],
    ['Localização', client.location],
    ['Porte', client.size],
    ['Perfil', client.temperament],
    ['Orçamento', client.budget],
    ['Prazo', client.deadline],
  ];

  return (
    <div>
      <ToolHeader
        icon={UserRound}
        title="Cliente fictício"
        description="Escolha a temática e o serviço para treinar com demandas mais próximas da prática."
        action={
          <FavoriteButton
            kind="client"
            title={`Cliente fictício · ${client.project} · ${client.company}`}
            data={client}
            tags={[
              'cliente fictício',
              client.theme || client.segment,
              client.project,
              client.serviceCategory,
            ]}
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel
            title="Gerar desafio"
            description="Escolha uma temática e um serviço — ou deixe ambos aleatórios."
          >
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => setClient(makeClient())}
            >
              <Sparkles size={14} /> Novo desafio
            </button>
            <div className="mt-4">
              <Field
                label="Temática"
                hint="Define o nicho do cliente: empresa, público, referências e requisitos."
              >
                <select
                  className="input"
                  value={themeId}
                  onChange={(event) => {
                    const nextTheme = event.target.value;
                    setThemeId(nextTheme);
                    setClient((current) => makeClient(current.seed, service, nextTheme));
                  }}
                >
                  <option value="">Temática aleatória</option>
                  {THEMES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Serviço" hint="Ao trocar, a demanda é recriada com a mesma seed.">
                <select
                  className="input"
                  value={service}
                  onChange={(event) => {
                    const nextService = event.target.value;
                    setService(nextService);
                    setClient((current) => makeClient(current.seed, nextService));
                  }}
                >
                  <option value="">Serviço aleatório</option>
                  {SERVICE_GROUPS.map((group) => (
                    <optgroup key={group.id} label={group.label}>
                      {group.services.map((item) => (
                        <option key={item.name} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Seed" hint="Use a mesma seed para reproduzir o desafio.">
                <input
                  className="input font-mono text-xs"
                  type="number"
                  value={client.seed}
                  onChange={(event) => {
                    const seed = Number(event.target.value);
                    if (Number.isFinite(seed)) setClient(makeClient(seed));
                  }}
                />
              </Field>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" className="btn" onClick={rerollClient}>
                <Dices size={13} /> Cliente
              </button>
              <button type="button" className="btn" onClick={rerollDemand}>
                <Dices size={13} /> Demanda
              </button>
            </div>
          </Panel>

          <Panel title="Próximo passo" description="Use o desafio como se fosse um briefing real.">
            <button type="button" className="btn w-full" onClick={sendToBriefing}>
              <ArrowRight size={14} /> Abrir no gerador de briefing
            </button>
            <button
              type="button"
              className="btn mt-2 w-full"
              onClick={() => void copy(markdown, 'Desafio copiado')}
            >
              <Copy size={14} /> Copiar desafio
            </button>
          </Panel>

          <Panel title="Sugestão de uso">
            <ul className="space-y-2 text-xs text-muted">
              {[
                'Responda como se fosse um cliente real',
                'Limite o tempo de execução para simular um prazo',
                'Salve os melhores resultados na biblioteca',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  {item}
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Cliente" description={`Desafio #${client.seed}`}>
            <div className="grid gap-2 sm:grid-cols-2">
              {clientFields.map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line bg-sunken/60 p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted">{label}</p>
                  <p className="mt-1 text-sm font-medium text-ink">{value}</p>
                </div>
              ))}
            </div>
            {client.themeContext && (
              <div className="mt-4 rounded-xl border border-line bg-sunken/60 p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted">Contexto</p>
                <p className="mt-1 text-xs leading-relaxed text-ink">{client.themeContext}</p>
              </div>
            )}
          </Panel>

          <Panel title="Demanda">
            <div className="space-y-4">
              <div>
                <p className="label">Projeto</p>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-lg font-semibold text-ink">{client.project}</p>
                  {client.serviceCategory && <span className="chip">{client.serviceCategory}</span>}
                  {client.theme && <span className="chip">{client.theme}</span>}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ['Objetivo', client.goal],
                  ['Público-alvo', client.audience],
                  ['Tom de voz', client.tone],
                  ['Referências', client.references],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-line bg-sunken/60 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted">{label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink">{value}</p>
                  </div>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="label">Requisitos</p>
                  <ul className="space-y-1.5">
                    {client.requirements.map((item, index) => (
                      <li key={index} className="flex gap-2 text-xs text-ink">
                        <span className="text-muted">•</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="label">Entregáveis</p>
                  <ul className="space-y-1.5">
                    {client.deliverables.map((item, index) => (
                      <li key={index} className="flex gap-2 text-xs text-ink">
                        <span className="text-muted">•</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="notice-warning">
                <p className="text-[10px] uppercase tracking-wider opacity-80">Restrição</p>
                <p className="mt-1 text-xs">{client.constraint}</p>
              </div>
            </div>
          </Panel>

          <Panel
            title="Resumo em Markdown"
            action={
              <button type="button" className="btn" onClick={() => void copy(markdown, 'Markdown copiado')}>
                <Copy size={13} /> Copiar
              </button>
            }
          >
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-sunken p-4 font-mono text-[11px] leading-relaxed text-ink">
              {markdown}
            </pre>
          </Panel>
        </div>
      </div>
    </div>
  );
}
