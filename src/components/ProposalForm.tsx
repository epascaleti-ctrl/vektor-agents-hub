import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import type {
  AgentSolution,
  CompanySize,
  PricingPreference,
} from '../types';

export interface ProposalPrefill {
  agentSlug?: string;
  companyName?: string;
  estimatedBudgetUsd?: number;
  projectedSavingsUsd?: number;
  pricingPreference?: PricingPreference;
  quoteId?: string;
  notes?: string;
}

interface ProposalFormProps {
  agents: AgentSolution[];
  defaultEmail: string;
  defaultName: string;
  prefill: ProposalPrefill | null;
  onSubmitProposal: (payload: {
    contactName: string;
    contactEmail: string;
    companyName: string;
    companySize: CompanySize;
    country: string;
    selectedAgentIds: string[];
    pricingPreference: PricingPreference;
    estimatedBudgetUsd: number;
    projectedSavingsUsd: number;
    notes: string;
    quoteId?: string;
  }) => Promise<string | null>;
  onGoToPortal: () => void;
}

const COUNTRIES = [
  'Uruguay',
  'Argentina',
  'Chile',
  'México',
  'Colombia',
  'Perú',
  'España',
  'Estados Unidos',
  'Otro (LATAM / Global)',
];

function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(val);
}

export function ProposalForm({
  agents,
  defaultEmail,
  defaultName,
  prefill,
  onSubmitProposal,
  onGoToPortal,
}: ProposalFormProps) {
  const [contactName, setContactName] = useState(defaultName);
  const [contactEmail, setContactEmail] = useState(defaultEmail);
  const [companyName, setCompanyName] = useState('');
  const [companySize, setCompanySize] = useState<CompanySize>('11-50');
  const [country, setCountry] = useState('Uruguay');
  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>(
    prefill?.agentSlug
      ? [prefill.agentSlug]
      : agents[0]
        ? [agents[0].slug]
        : []
  );
  const [pricingPreference, setPricingPreference] =
    useState<PricingPreference>('por_resultado');
  const [notes, setNotes] = useState(prefill?.notes || '');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (defaultName && !contactName) setContactName(defaultName);
    if (defaultEmail && !contactEmail) setContactEmail(defaultEmail);
  }, [defaultName, defaultEmail, contactName, contactEmail]);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.agentSlug) setSelectedAgentIds([prefill.agentSlug]);
    if (prefill.companyName) setCompanyName(prefill.companyName);
    if (prefill.pricingPreference)
      setPricingPreference(prefill.pricingPreference);
    if (prefill.notes) setNotes(prefill.notes);
    setSubmittedId(null);
  }, [prefill]);

  const bundleSummary = useMemo(() => {
    const picked = agents.filter((a) => selectedAgentIds.includes(a.slug));
    const rawMonthly = picked.reduce((acc, a) => acc + a.baseMonthlyUsd, 0);
    const discountPct =
      picked.length >= 4 ? 18 : picked.length >= 2 ? 10 : 0;
    const estimatedBudgetUsd =
      prefill?.estimatedBudgetUsd && picked.length === 1
        ? prefill.estimatedBudgetUsd
        : Math.round(rawMonthly * (1 - discountPct / 100));
    const projectedSavingsUsd =
      prefill?.projectedSavingsUsd && picked.length === 1
        ? prefill.projectedSavingsUsd
        : Math.round(estimatedBudgetUsd * 3.1);
    return {
      count: picked.length,
      discountPct,
      estimatedBudgetUsd,
      projectedSavingsUsd,
    };
  }, [agents, selectedAgentIds, prefill]);

  function toggleAgent(slug: string) {
    setSelectedAgentIds((prev) =>
      prev.includes(slug) ? prev.filter((id) => id !== slug) : [...prev, slug]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setValidationError('');

    if (selectedAgentIds.length === 0) {
      setValidationError('Selecciona al menos una solución del catálogo.');
      return;
    }
    if (!contactName.trim() || !contactEmail.trim() || !companyName.trim()) {
      setValidationError(
        'Completa nombre, correo corporativo y nombre de la empresa.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const id = await onSubmitProposal({
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        companyName: companyName.trim(),
        companySize,
        country,
        selectedAgentIds,
        pricingPreference,
        estimatedBudgetUsd: bundleSummary.estimatedBudgetUsd,
        projectedSavingsUsd: bundleSummary.projectedSavingsUsd,
        notes:
          notes.trim() ||
          'Solicitud de diagnóstico técnico y propuesta comercial a medida.',
        quoteId: prefill?.quoteId,
      });
      if (id) {
        setSubmittedId(id);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <section className="surface-card" style={{ maxWidth: 680, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <CheckCircle2 size={24} style={{ color: 'var(--accent-emerald)' }} />
          <h2 style={{ margin: 0, fontSize: 22 }}>
            Solicitud comercial registrada
          </h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>
          Recibimos la solicitud de <strong>{companyName}</strong> para{' '}
          <strong>{bundleSummary.count} vertical(es)</strong> con presupuesto
          estimado de{' '}
          <span className="mono">{formatUsd(bundleSummary.estimatedBudgetUsd)}/mes</span>.
          Puedes seguir su estado en tiempo real desde tu portal.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onGoToPortal}
          >
            Ver en Mi Portal
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSubmittedId(null)}
          >
            Enviar otra solicitud
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="proposal-heading">
      <div className="section-header">
        <div>
          <h2 id="proposal-heading" className="section-title">
            Solicitar Propuesta Comercial
          </h2>
          <p className="section-subtitle">
            Arma un despliegue individual o un paquete multi-agente con descuento
            por volumen y acuerdo de cobro ligado a KPIs medibles.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="split-panel">
        <div className="surface-card">
          <div className="form-group">
            <span className="form-label">
              1. Selecciona las verticales a implementar (1 a 10)
              <span className="mono form-hint">
                {selectedAgentIds.length} seleccionada(s)
              </span>
            </span>
            <div className="agent-checklist">
              {agents.map((a) => {
                const checked = selectedAgentIds.includes(a.slug);
                return (
                  <label
                    key={a.slug}
                    className={`check-tile ${checked ? 'selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAgent(a.slug)}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>
                        {String(a.order).padStart(2, '0')} · {a.name}
                      </div>
                      <div
                        className="mono"
                        style={{ fontSize: 11.5, color: 'var(--text-muted)' }}
                      >
                        Desde {formatUsd(a.baseMonthlyUsd)}/mes
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prop-name">
                Nombre y apellido
              </label>
              <input
                id="prop-name"
                type="text"
                className="input"
                required
                maxLength={120}
                placeholder="Ej. Carolina Méndez"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prop-email">
                Correo corporativo
              </label>
              <input
                id="prop-email"
                type="email"
                className="input"
                required
                maxLength={160}
                placeholder="nombre@empresa.com"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prop-company">
                Empresa / Organización
              </label>
              <input
                id="prop-company"
                type="text"
                className="input"
                required
                maxLength={120}
                placeholder="Ej. Grupo Río Plata"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prop-size">
                Tamaño del equipo
              </label>
              <select
                id="prop-size"
                className="select"
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value as CompanySize)}
              >
                <option value="1-10">1 a 10 personas</option>
                <option value="11-50">11 a 50 personas</option>
                <option value="51-250">51 a 250 personas</option>
                <option value="250+">Más de 250 personas</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prop-country">
                País / Mercado principal
              </label>
              <select
                id="prop-country"
                className="select"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prop-pricing">
                Esquema de cobro preferido
              </label>
              <select
                id="prop-pricing"
                className="select"
                value={pricingPreference}
                onChange={(e) =>
                  setPricingPreference(e.target.value as PricingPreference)
                }
              >
                <option value="por_resultado">
                  Pago por resultado / comisión verificada
                </option>
                <option value="suscripcion">Suscripción mensual fija</option>
                <option value="hibrido">
                  Híbrido (base reducida + bono por desempeño)
                </option>
                <option value="enterprise">
                  Licencia Enterprise anual dedicada
                </option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="prop-notes">
              Objetivos, sistemas actuales (ERP/CRM) o plazos
            </label>
            <textarea
              id="prop-notes"
              className="textarea"
              maxLength={2000}
              placeholder="Cuéntanos qué proceso quieres automatizar primero, volumen estimado o integraciones clave..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <aside className="roi-summary" aria-label="Resumen de paquete comercial">
          <span className="hero-panel-label">Resumen del Paquete</span>
          <h3 style={{ margin: '10px 0 6px', fontSize: 20, color: '#fff' }}>
            {bundleSummary.count === 0
              ? 'Selecciona verticales'
              : `${bundleSummary.count} Vertical${bundleSummary.count > 1 ? 'es' : ''} Seleccionada${bundleSummary.count > 1 ? 's' : ''}`}
          </h3>
          <p style={{ margin: '0 0 18px', fontSize: 13, color: '#a6b0bf' }}>
            {bundleSummary.discountPct > 0
              ? `Descuento multi-agente aplicado: ${bundleSummary.discountPct}% sobre tarifas base.`
              : 'Combina 2 o más verticales para desbloquear entre 10% y 18% de descuento por paquete.'}
          </p>

          <div className="roi-kpi-grid">
            <div className="roi-kpi">
              <span className="roi-kpi-label">Inversión estimada / mes</span>
              <span className="roi-kpi-value">
                {formatUsd(bundleSummary.estimatedBudgetUsd)}
              </span>
            </div>
            <div className="roi-kpi">
              <span className="roi-kpi-label">Valor neto proyectado / mes</span>
              <span className="roi-kpi-value emerald">
                +{formatUsd(bundleSummary.projectedSavingsUsd)}
              </span>
            </div>
          </div>

          <div
            style={{
              margin: '0 0 16px',
              padding: '12px 14px',
              borderRadius: 10,
              background: 'rgba(126, 226, 190, 0.08)',
              border: '1px solid rgba(126, 226, 190, 0.22)',
              fontSize: 12.5,
              color: '#d6dde8',
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: '#7ee2be', display: 'block', marginBottom: 4 }}>
              Piloto Acotado de 14 días (Vektor IA · Vortex IA)
            </strong>
            • <strong>Días 1 al 10:</strong> relevamiento, recolección de info,
            integraciones y entrenamiento a medida.
            <br />• <strong>Días 11 al 14:</strong> 4 días de prueba real en
            vivo midiendo 1 KPI garantizado + reporte de resultados.
          </div>

          {validationError && (
            <div className="banner banner-error" style={{ marginBottom: 14 }}>
              <span>{validationError}</span>
            </div>
          )}

          <button
            id="btn-submit-proposal"
            type="submit"
            className="btn btn-emerald"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            <Send size={15} />
            {submitting
              ? 'Enviando solicitud...'
              : 'Enviar solicitud comercial'}
          </button>

          <p
            style={{
              margin: '14px 0 0',
              fontSize: 12,
              color: '#9ca5b4',
              lineHeight: 1.5,
            }}
          >
            Al enviar se guardará en tu cuenta de cliente para seguimiento del
            estado comercial, cotizaciones y próximas entregas.
          </p>
        </aside>
      </form>
    </section>
  );
}
