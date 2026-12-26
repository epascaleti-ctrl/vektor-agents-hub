import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  AgentSolution,
  CommercialProposal,
  DemoRun,
  RoiQuote,
} from '../types';

interface ClientPortalProps {
  user: User | null;
  agents: AgentSolution[];
  quotes: RoiQuote[];
  proposals: CommercialProposal[];
  demoRuns: DemoRun[];
  onSignIn: () => void;
  onDeleteQuote: (id: string) => Promise<void>;
  onDeleteProposal: (id: string) => Promise<void>;
  onUpdateProposalNotes: (id: string, notes: string) => Promise<void>;
  onDeleteDemoRun: (id: string) => Promise<void>;
  onConvertQuoteToProposal: (quote: RoiQuote) => void;
}

const STATUS_LABELS: Record<string, string> = {
  nuevo: 'Nuevo',
  calificado: 'Calificado',
  propuesta_enviada: 'Propuesta enviada',
  negociacion: 'En negociación',
  ganado: 'Aprobado / Ganado',
  archivado: 'Archivado',
  borrador: 'Borrador',
  enviada: 'Enviada',
  aprobada: 'Aprobada',
};

function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(val);
}

export function ClientPortal({
  user,
  agents,
  quotes,
  proposals,
  demoRuns,
  onSignIn,
  onDeleteQuote,
  onDeleteProposal,
  onUpdateProposalNotes,
  onDeleteDemoRun,
  onConvertQuoteToProposal,
}: ClientPortalProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState('');

  if (!user) {
    return (
      <section className="empty-state">
        <h3>Accede a tu Portal de Cliente</h3>
        <p style={{ maxWidth: 480, margin: '0 auto 20px' }}>
          Inicia sesión con Google para consultar tus cotizaciones ROI guardadas,
          hacer seguimiento a tus propuestas comerciales y revisar tus pruebas de
          laboratorio.
        </p>
        <button type="button" className="btn btn-primary" onClick={onSignIn}>
          Iniciar sesión con Google
        </button>
      </section>
    );
  }

  const agentNameBySlug = new Map(agents.map((a) => [a.slug, a.name]));

  return (
    <section aria-labelledby="portal-heading">
      <div className="section-header">
        <div>
          <h2 id="portal-heading" className="section-title">
            Mi Portal Comercial
          </h2>
          <p className="section-subtitle">
            Historial personal de solicitudes comerciales, cotizaciones ROI y
            simulaciones guardadas para {user.email}.
          </p>
        </div>
      </div>

      <div className="kpi-strip">
        <div className="kpi-card">
          <span className="kpi-card-label">Propuestas enviadas</span>
          <span className="kpi-card-value">{proposals.length}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">Cotizaciones ROI</span>
          <span className="kpi-card-value">{quotes.length}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">Demos guardadas</span>
          <span className="kpi-card-value">{demoRuns.length}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">Ahorro mensual proyectado</span>
          <span className="kpi-card-value" style={{ color: 'var(--accent-emerald)' }}>
            {formatUsd(
              quotes.reduce((sum, q) => sum + q.projectedMonthlySavingsUsd, 0)
            )}
          </span>
        </div>
      </div>

      <h3 style={{ margin: '24px 0 12px', fontSize: 18 }}>
        Mis Solicitudes Comerciales
      </h3>
      {proposals.length === 0 ? (
        <div className="empty-state" style={{ marginBottom: 24 }}>
          <p style={{ margin: 0 }}>
            Aún no has enviado ninguna solicitud comercial.
          </p>
        </div>
      ) : (
        <div className="table-wrap" style={{ marginBottom: 28 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Empresa</th>
                <th>Verticales</th>
                <th>Presupuesto / mes</th>
                <th>Estado</th>
                <th>Notas</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.companyName}</strong>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {p.country} · {p.companySize} personas
                    </div>
                  </td>
                  <td>
                    {p.selectedAgentIds.map((slug) => (
                      <div key={slug} style={{ fontSize: 12.5 }}>
                        • {agentNameBySlug.get(slug) || slug}
                      </div>
                    ))}
                  </td>
                  <td className="mono">{formatUsd(p.estimatedBudgetUsd)}</td>
                  <td>
                    <span className={`status-badge status-${p.status}`}>
                      {STATUS_LABELS[p.status] || p.status}
                    </span>
                  </td>
                  <td style={{ maxWidth: 280 }}>
                    {editingId === p.id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <textarea
                          className="textarea"
                          style={{ minHeight: 68 }}
                          value={draftNotes}
                          onChange={(e) => setDraftNotes(e.target.value)}
                        />
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-emerald btn-sm"
                            onClick={async () => {
                              await onUpdateProposalNotes(p.id, draftNotes);
                              setEditingId(null);
                            }}
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setEditingId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {p.notes}
                      </span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {p.status === 'nuevo' && editingId !== p.id && (
                        <>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setEditingId(p.id);
                              setDraftNotes(p.notes);
                            }}
                          >
                            Editar notas
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            aria-label="Eliminar solicitud"
                            onClick={() => onDeleteProposal(p.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3 style={{ margin: '24px 0 12px', fontSize: 18 }}>
        Mis Cotizaciones ROI
      </h3>
      {quotes.length === 0 ? (
        <div className="empty-state" style={{ marginBottom: 24 }}>
          <p style={{ margin: 0 }}>
            Todavía no guardaste simulaciones desde la Calculadora ROI.
          </p>
        </div>
      ) : (
        <div className="table-wrap" style={{ marginBottom: 28 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Vertical</th>
                <th>Empresa</th>
                <th>Inversión / mes</th>
                <th>Beneficio neto / mes</th>
                <th>ROI Anual</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q.id}>
                  <td>
                    <strong>{q.agentName}</strong>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Modalidad: {q.pricingTier}
                    </div>
                  </td>
                  <td>{q.companyName}</td>
                  <td className="mono">{formatUsd(q.estimatedMonthlyPriceUsd)}</td>
                  <td className="mono" style={{ color: 'var(--accent-emerald)' }}>
                    +{formatUsd(q.projectedMonthlySavingsUsd)}
                  </td>
                  <td className="mono">{q.projectedAnnualRoiPct}%</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onConvertQuoteToProposal(q)}
                      >
                        Solicitar
                        <ArrowRight size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        aria-label="Eliminar cotización"
                        onClick={() => onDeleteQuote(q.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3 style={{ margin: '24px 0 12px', fontSize: 18 }}>
        Historial de Simulaciones Guardadas
      </h3>
      {demoRuns.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0 }}>
            Ejecuta y guarda una prueba en el Laboratorio de Demos para verla aquí.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vertical</th>
                <th>Escenario probado</th>
                <th>Veredicto</th>
                <th>Impacto est.</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {demoRuns.map((run) => (
                <tr key={run.id}>
                  <td>
                    <strong>{run.agentName}</strong>
                    <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {run.latencyMs} ms · {run.confidencePct}%
                    </div>
                  </td>
                  <td style={{ maxWidth: 240, fontSize: 13 }}>{run.inputScenario}</td>
                  <td style={{ maxWidth: 320, fontSize: 13, color: 'var(--text-secondary)' }}>
                    {run.outputSummary}
                  </td>
                  <td className="mono" style={{ color: 'var(--accent-emerald)' }}>
                    {formatUsd(run.estimatedImpactUsd)}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      aria-label="Eliminar simulación"
                      onClick={() => onDeleteDemoRun(run.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
