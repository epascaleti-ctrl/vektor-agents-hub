import { useMemo, useState } from 'react';
import { RefreshCw, Save, ShieldAlert } from 'lucide-react';
import type { User } from 'firebase/auth';
import { WhatsAppAgentConsole } from './WhatsAppAgentConsole';
import { InstagramMarketing } from './InstagramMarketing';
import type {
  AgentSolution,
  AgentStatus,
  CommercialProposal,
  ProposalStatus,
  RoiQuote,
} from '../types';

interface AdminCrmProps {
  user: User | null;
  isAdmin: boolean;
  agents: AgentSolution[];
  proposals: CommercialProposal[];
  quotes: RoiQuote[];
  onSignIn: () => void;
  onUpdateProposal: (
    proposalId: string,
    status: ProposalStatus,
    adminNotes: string
  ) => Promise<void>;
  onUpdateAgent: (
    slug: string,
    updates: {
      baseMonthlyUsd: number;
      unitPriceUsd: number;
      pricingLabel: string;
      status: AgentStatus;
    }
  ) => Promise<void>;
  onSeedCatalog: () => Promise<void>;
}

const PIPELINE_STAGES: ProposalStatus[] = [
  'nuevo',
  'calificado',
  'propuesta_enviada',
  'negociacion',
  'ganado',
  'archivado',
];

function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(val);
}

export function AdminCrm({
  user,
  isAdmin,
  agents,
  proposals,
  quotes,
  onSignIn,
  onUpdateProposal,
  onUpdateAgent,
  onSeedCatalog,
}: AdminCrmProps) {
  const [subTab, setSubTab] = useState<
    'pipeline' | 'cotizaciones' | 'catalogo' | 'whatsapp' | 'instagram'
  >('pipeline');
  const [statusFilter, setStatusFilter] = useState<'todos' | ProposalStatus>(
    'todos'
  );
  const [proposalDrafts, setProposalDrafts] = useState<
    Record<string, { status: ProposalStatus; adminNotes: string }>
  >({});
  const [agentDrafts, setAgentDrafts] = useState<
    Record<
      string,
      {
        baseMonthlyUsd: number;
        unitPriceUsd: number;
        pricingLabel: string;
        status: AgentStatus;
      }
    >
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const metrics = useMemo(() => {
    const activeProposals = proposals.filter((p) => p.status !== 'archivado');
    const pipelineUsd = activeProposals.reduce(
      (sum, p) => sum + p.estimatedBudgetUsd,
      0
    );
    const wonUsd = proposals
      .filter((p) => p.status === 'ganado')
      .reduce((sum, p) => sum + p.estimatedBudgetUsd, 0);
    return {
      totalLeads: proposals.length,
      pipelineUsd,
      wonUsd,
      totalQuotes: quotes.length,
    };
  }, [proposals, quotes]);

  if (!user) {
    return (
      <section className="empty-state">
        <h3>Acceso al Panel Comercial (CRM)</h3>
        <p style={{ maxWidth: 460, margin: '0 auto 20px' }}>
          Inicia sesión con tu cuenta administradora autorizada para gestionar
          leads, propuestas, cotizaciones y tarifas del catálogo.
        </p>
        <button type="button" className="btn btn-primary" onClick={onSignIn}>
          Iniciar sesión con Google
        </button>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="empty-state">
        <ShieldAlert
          size={28}
          style={{ color: 'var(--accent-amber)', marginBottom: 10 }}
        />
        <h3>Acceso exclusivo para equipo comercial</h3>
        <p style={{ maxWidth: 480, margin: '0 auto' }}>
          Tu sesión actual ({user.email}) tiene perfil de cliente. Puedes seguir
          tus propias solicitudes y cotizaciones desde <strong>Mi Portal</strong>.
        </p>
      </section>
    );
  }

  const filteredProposals = proposals.filter(
    (p) => statusFilter === 'todos' || p.status === statusFilter
  );

  return (
    <section aria-labelledby="admin-heading">
      <div className="section-header">
        <div>
          <h2 id="admin-heading" className="section-title">
            Panel Administrativo y CRM Comercial
          </h2>
          <p className="section-subtitle">
            Control centralizado del pipeline de clientes, cotizaciones ROI y
            tarifas de las 10 verticales de agentes IA.
          </p>
        </div>
        <button
          id="btn-admin-sync-catalog"
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={seeding}
          onClick={async () => {
            setSeeding(true);
            try {
              await onSeedCatalog();
            } finally {
              setSeeding(false);
            }
          }}
        >
          <RefreshCw size={14} />
          {seeding ? 'Sincronizando...' : 'Sincronizar catálogo base (10)'}
        </button>
      </div>

      <div className="kpi-strip">
        <div className="kpi-card">
          <span className="kpi-card-label">Pipeline mensual activo</span>
          <span className="kpi-card-value">{formatUsd(metrics.pipelineUsd)}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">MRR ganado</span>
          <span
            className="kpi-card-value"
            style={{ color: 'var(--accent-emerald)' }}
          >
            {formatUsd(metrics.wonUsd)}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">Propuestas registradas</span>
          <span className="kpi-card-value">{metrics.totalLeads}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">Cotizaciones ROI generadas</span>
          <span className="kpi-card-value">{metrics.totalQuotes}</span>
        </div>
      </div>

      <div className="filter-controls">
        <div className="pill-tabs">
          <button
            type="button"
            className={`pill-tab ${subTab === 'pipeline' ? 'active' : ''}`}
            onClick={() => setSubTab('pipeline')}
          >
            Pipeline de Leads ({proposals.length})
          </button>
          <button
            type="button"
            className={`pill-tab ${subTab === 'cotizaciones' ? 'active' : ''}`}
            onClick={() => setSubTab('cotizaciones')}
          >
            Cotizaciones ROI ({quotes.length})
          </button>
          <button
            type="button"
            className={`pill-tab ${subTab === 'catalogo' ? 'active' : ''}`}
            onClick={() => setSubTab('catalogo')}
          >
            Tarifas del Catálogo ({agents.length})
          </button>
          <button
            id="admin-tab-whatsapp"
            type="button"
            className={`pill-tab ${subTab === 'whatsapp' ? 'active' : ''}`}
            onClick={() => setSubTab('whatsapp')}
          >
            Agente WhatsApp
          </button>
          <button
            id="admin-tab-instagram"
            type="button"
            className={`pill-tab ${subTab === 'instagram' ? 'active' : ''}`}
            onClick={() => setSubTab('instagram')}
          >
            Marketing IG (@vortexiauy4)
          </button>
        </div>

        {subTab === 'pipeline' && (
          <select
            className="select"
            style={{ width: 'auto', marginLeft: 'auto' }}
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'todos' | ProposalStatus)
            }
            aria-label="Filtrar pipeline por estado"
          >
            <option value="todos">Todos los estados</option>
            {PIPELINE_STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        )}
      </div>

      {subTab === 'pipeline' && (
        <div className="table-wrap">
          {filteredProposals.length === 0 ? (
            <div className="empty-state" style={{ border: 'none' }}>
              <p style={{ margin: 0 }}>
                No hay propuestas en este estado todavía.
              </p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cliente / Empresa</th>
                  <th>Verticales</th>
                  <th>Presupuesto / mes</th>
                  <th>Etapa</th>
                  <th>Notas internas CRM</th>
                  <th>Guardar</th>
                </tr>
              </thead>
              <tbody>
                {filteredProposals.map((p) => {
                  const draft = proposalDrafts[p.id] || {
                    status: p.status,
                    adminNotes: p.adminNotes || '',
                  };
                  return (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.companyName}</strong>
                        <div style={{ fontSize: 12.5 }}>
                          {p.contactName} · {p.contactEmail}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {p.country} · {p.companySize} · {p.pricingPreference}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                            marginTop: 6,
                          }}
                        >
                          “{p.notes}”
                        </div>
                      </td>
                      <td>
                        <span className="mono" style={{ fontSize: 12 }}>
                          {p.selectedAgentIds.length} vertical(es)
                        </span>
                        {p.selectedAgentIds.map((slug) => (
                          <div key={slug} style={{ fontSize: 12 }}>
                            • {slug}
                          </div>
                        ))}
                      </td>
                      <td className="mono">{formatUsd(p.estimatedBudgetUsd)}</td>
                      <td>
                        <select
                          className="select"
                          style={{ minWidth: 155, padding: '7px 9px' }}
                          value={draft.status}
                          onChange={(e) =>
                            setProposalDrafts((prev) => ({
                              ...prev,
                              [p.id]: {
                                ...draft,
                                status: e.target.value as ProposalStatus,
                              },
                            }))
                          }
                        >
                          {PIPELINE_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <textarea
                          className="textarea"
                          style={{ minHeight: 62, minWidth: 210 }}
                          placeholder="Próximo paso, responsable o descuento..."
                          value={draft.adminNotes}
                          onChange={(e) =>
                            setProposalDrafts((prev) => ({
                              ...prev,
                              [p.id]: { ...draft, adminNotes: e.target.value },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-emerald btn-sm"
                          disabled={savingId === p.id}
                          onClick={async () => {
                            setSavingId(p.id);
                            try {
                              await onUpdateProposal(
                                p.id,
                                draft.status,
                                draft.adminNotes
                              );
                            } finally {
                              setSavingId(null);
                            }
                          }}
                        >
                          <Save size={14} />
                          {savingId === p.id ? '...' : 'Guardar'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {subTab === 'cotizaciones' && (
        <div className="table-wrap">
          {quotes.length === 0 ? (
            <div className="empty-state" style={{ border: 'none' }}>
              <p style={{ margin: 0 }}>
                Aún no hay cotizaciones ROI guardadas por clientes.
              </p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Vertical</th>
                  <th>Modalidad</th>
                  <th>Precio est. / mes</th>
                  <th>Beneficio neto / mes</th>
                  <th>ROI anual</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((q) => (
                  <tr key={q.id}>
                    <td>
                      <strong>{q.companyName}</strong>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {q.ownerName} ({q.ownerEmail})
                      </div>
                    </td>
                    <td>{q.agentName}</td>
                    <td>{q.pricingTier}</td>
                    <td className="mono">{formatUsd(q.estimatedMonthlyPriceUsd)}</td>
                    <td className="mono" style={{ color: 'var(--accent-emerald)' }}>
                      +{formatUsd(q.projectedMonthlySavingsUsd)}
                    </td>
                    <td className="mono">{q.projectedAnnualRoiPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {subTab === 'catalogo' && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vertical</th>
                <th>Base USD / mes</th>
                <th>Unitario USD</th>
                <th>Etiqueta de monetización</th>
                <th>Estado</th>
                <th>Guardar</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((a) => {
                const draft = agentDrafts[a.slug] || {
                  baseMonthlyUsd: a.baseMonthlyUsd,
                  unitPriceUsd: a.unitPriceUsd,
                  pricingLabel: a.pricingLabel,
                  status: a.status,
                };
                return (
                  <tr key={a.slug}>
                    <td>
                      <strong>
                        {String(a.order).padStart(2, '0')} · {a.name}
                      </strong>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {a.category}
                      </div>
                    </td>
                    <td>
                      <input
                        type="number"
                        className="input mono"
                        style={{ width: 108 }}
                        min={0}
                        value={draft.baseMonthlyUsd}
                        onChange={(e) =>
                          setAgentDrafts((prev) => ({
                            ...prev,
                            [a.slug]: {
                              ...draft,
                              baseMonthlyUsd: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        className="input mono"
                        style={{ width: 92 }}
                        min={0}
                        value={draft.unitPriceUsd}
                        onChange={(e) =>
                          setAgentDrafts((prev) => ({
                            ...prev,
                            [a.slug]: {
                              ...draft,
                              unitPriceUsd: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="input"
                        style={{ minWidth: 230 }}
                        maxLength={140}
                        value={draft.pricingLabel}
                        onChange={(e) =>
                          setAgentDrafts((prev) => ({
                            ...prev,
                            [a.slug]: {
                              ...draft,
                              pricingLabel: e.target.value,
                            },
                          }))
                        }
                      />
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 118 }}
                        value={draft.status}
                        onChange={(e) =>
                          setAgentDrafts((prev) => ({
                            ...prev,
                            [a.slug]: {
                              ...draft,
                              status: e.target.value as AgentStatus,
                            },
                          }))
                        }
                      >
                        <option value="featured">Destacada</option>
                        <option value="active">Activa</option>
                        <option value="paused">Pausada</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={savingId === a.slug}
                        onClick={async () => {
                          setSavingId(a.slug);
                          try {
                            await onUpdateAgent(a.slug, draft);
                          } finally {
                            setSavingId(null);
                          }
                        }}
                      >
                        <Save size={14} />
                        {savingId === a.slug ? '...' : 'Aplicar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'whatsapp' && <WhatsAppAgentConsole user={user} />}
      {subTab === 'instagram' && <InstagramMarketing user={user} />}
    </section>
  );
}
