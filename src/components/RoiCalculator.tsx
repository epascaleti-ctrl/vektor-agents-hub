import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  Calculator,
  MessageCircle,
  Printer,
} from 'lucide-react';
import type { AgentSolution, QuoteTier } from '../types';

interface RoiCalculatorProps {
  agents: AgentSolution[];
  initialAgentSlug: string;
  onSaveQuote: (payload: {
    agentId: string;
    agentName: string;
    companyName: string;
    monthlyVolume: number;
    currentMonthlyCostUsd: number;
    pricingTier: QuoteTier;
    estimatedMonthlyPriceUsd: number;
    projectedMonthlySavingsUsd: number;
    projectedAnnualRoiPct: number;
    paybackWeeks: number;
  }) => Promise<string | null>;
  onConvertToProposal: (prefill: {
    agentSlug: string;
    companyName: string;
    estimatedBudgetUsd: number;
    projectedSavingsUsd: number;
    pricingTier: QuoteTier;
    quoteId?: string;
  }) => void;
  onShareWhatsApp: (message: string) => void;
}

function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(val);
}

export function RoiCalculator({
  agents,
  initialAgentSlug,
  onSaveQuote,
  onConvertToProposal,
  onShareWhatsApp,
}: RoiCalculatorProps) {
  const [selectedSlug, setSelectedSlug] = useState(
    initialAgentSlug || agents[0]?.slug || ''
  );
  const [companyName, setCompanyName] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState(25);
  const [currentMonthlyCostUsd, setCurrentMonthlyCostUsd] = useState(12500);
  const [pricingTier, setPricingTier] = useState<QuoteTier>('resultado');
  const [saving, setSaving] = useState(false);
  const [savedQuoteId, setSavedQuoteId] = useState<string | null>(null);

  const agent = useMemo(
    () => agents.find((a) => a.slug === selectedSlug) || agents[0],
    [agents, selectedSlug]
  );

  const calc = useMemo(() => {
    if (!agent) {
      return {
        estimatedMonthlyPriceUsd: 0,
        projectedMonthlySavingsUsd: 0,
        projectedAnnualRoiPct: 0,
        paybackWeeks: 4,
      };
    }

    const variableCost = monthlyVolume * agent.unitPriceUsd;
    let estimatedMonthlyPriceUsd = agent.baseMonthlyUsd;
    if (pricingTier === 'resultado') {
      estimatedMonthlyPriceUsd = Math.round(
        agent.baseMonthlyUsd * 0.55 + variableCost * 0.85
      );
    } else if (pricingTier === 'suscripcion') {
      estimatedMonthlyPriceUsd = Math.round(
        agent.baseMonthlyUsd + variableCost * 0.45
      );
    } else {
      estimatedMonthlyPriceUsd = Math.round(
        agent.baseMonthlyUsd * 1.45 + variableCost * 0.35
      );
    }

    const efficiencySavings = Math.round(currentMonthlyCostUsd * 0.42);
    const valueGenerated = Math.round(
      estimatedMonthlyPriceUsd * Math.min(agent.avgRoiMultiplier, 6) * 0.55
    );
    const grossMonthlyBenefit = Math.max(efficiencySavings, valueGenerated);
    const projectedMonthlySavingsUsd = Math.max(
      500,
      grossMonthlyBenefit - estimatedMonthlyPriceUsd
    );
    const annualNet = projectedMonthlySavingsUsd * 12;
    const annualSpend = Math.max(1, estimatedMonthlyPriceUsd * 12);
    const projectedAnnualRoiPct = Math.round((annualNet / annualSpend) * 100);
    const paybackWeeks = Math.max(
      2,
      Math.round(
        (estimatedMonthlyPriceUsd * 1.5) /
          Math.max(250, projectedMonthlySavingsUsd / 4)
      )
    );

    return {
      estimatedMonthlyPriceUsd,
      projectedMonthlySavingsUsd,
      projectedAnnualRoiPct,
      paybackWeeks,
    };
  }, [agent, monthlyVolume, currentMonthlyCostUsd, pricingTier]);

  if (!agent) return null;

  const currentBarPct = 100;
  const vektorBarPct = Math.min(
    95,
    Math.max(
      14,
      Math.round(
        (calc.estimatedMonthlyPriceUsd /
          Math.max(currentMonthlyCostUsd, calc.estimatedMonthlyPriceUsd)) *
          100
      )
    )
  );

  async function handleSave() {
    setSaving(true);
    try {
      const id = await onSaveQuote({
        agentId: agent.slug,
        agentName: agent.name,
        companyName: companyName.trim() || 'Mi Empresa',
        monthlyVolume,
        currentMonthlyCostUsd,
        pricingTier,
        ...calc,
      });
      if (id) setSavedQuoteId(id);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="roi-heading">
      <div className="section-header">
        <div>
          <h2 id="roi-heading" className="section-title">
            Calculadora de ROI y Precios por Resultado
          </h2>
          <p className="section-subtitle">
            Estima el retorno financiero anual, el periodo de recuperación y la
            modalidad comercial óptima en USD para cada vertical.
          </p>
        </div>
      </div>

      <div className="split-panel">
        <div className="surface-card">
          <div className="form-group">
            <label className="form-label" htmlFor="roi-agent-select">
              Vertical de Agente IA
            </label>
            <select
              id="roi-agent-select"
              className="select"
              value={agent.slug}
              onChange={(e) => {
                setSelectedSlug(e.target.value);
                setSavedQuoteId(null);
              }}
            >
              {agents.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {String(a.order).padStart(2, '0')} · {a.name}
                </option>
              ))}
            </select>
            <p className="form-hint" style={{ marginTop: 6 }}>
              Modelo sugerido: {agent.pricingLabel}
            </p>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="roi-company-input">
              Nombre de tu empresa
              <span className="form-hint">Opcional para personalizar cotización</span>
            </label>
            <input
              id="roi-company-input"
              type="text"
              className="input"
              placeholder="Ej. FinTech Sur S.A."
              maxLength={120}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="roi-tier-select">
              Modalidad de cobro
            </label>
            <select
              id="roi-tier-select"
              className="select"
              value={pricingTier}
              onChange={(e) => setPricingTier(e.target.value as QuoteTier)}
            >
              <option value="resultado">
                Pago por resultado / uso verificado (menor cuota fija)
              </option>
              <option value="suscripcion">
                Suscripción mensual fija + variable reducido
              </option>
              <option value="enterprise">
                Licencia Enterprise dedicada (SLA prioritario y auditoría)
              </option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="roi-volume-range">
              <span>Volumen mensual ({agent.unitMetricLabel})</span>
              <strong className="mono">{monthlyVolume}</strong>
            </label>
            <input
              id="roi-volume-range"
              type="range"
              min={5}
              max={250}
              step={5}
              className="range-input"
              value={monthlyVolume}
              onChange={(e) => setMonthlyVolume(Number(e.target.value))}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 11.5,
                color: 'var(--text-muted)',
              }}
            >
              <span>5 unidades</span>
              <span>Tarifa ref.: ${agent.unitPriceUsd} USD / unidad</span>
              <span>250 unidades</span>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="roi-cost-range">
              <span>Costo operativo o pérdida actual mensual (USD)</span>
              <strong className="mono">{formatUsd(currentMonthlyCostUsd)}</strong>
            </label>
            <input
              id="roi-cost-range"
              type="range"
              min={2000}
              max={80000}
              step={500}
              className="range-input"
              value={currentMonthlyCostUsd}
              onChange={(e) => setCurrentMonthlyCostUsd(Number(e.target.value))}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 11.5,
                color: 'var(--text-muted)',
              }}
            >
              <span>$2,000</span>
              <span>Horas equipo, software o fugas actuales</span>
              <span>$80,000</span>
            </div>
          </div>
        </div>

        <aside className="roi-summary" aria-label="Resumen de proyección ROI">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span className="hero-panel-label">Proyección Financiera USD</span>
            <span className="mono" style={{ fontSize: 12, color: '#7ee2be' }}>
              Implementación {agent.implementationWeeks} sem.
            </span>
          </div>

          <h3 style={{ margin: '10px 0 4px', fontSize: 20, color: '#fff' }}>
            {agent.name}
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: '#a6b0bf' }}>
            {agent.marketSignal}
          </p>

          <div className="roi-kpi-grid">
            <div className="roi-kpi">
              <span className="roi-kpi-label">Inversión mensual estimada</span>
              <span className="roi-kpi-value">
                {formatUsd(calc.estimatedMonthlyPriceUsd)}
              </span>
            </div>
            <div className="roi-kpi">
              <span className="roi-kpi-label">Beneficio neto mensual</span>
              <span className="roi-kpi-value emerald">
                +{formatUsd(calc.projectedMonthlySavingsUsd)}
              </span>
            </div>
            <div className="roi-kpi">
              <span className="roi-kpi-label">ROI anual proyectado</span>
              <span className="roi-kpi-value emerald">
                {calc.projectedAnnualRoiPct}%
              </span>
            </div>
            <div className="roi-kpi">
              <span className="roi-kpi-label">Retorno de inversión</span>
              <span className="roi-kpi-value">
                {calc.paybackWeeks} sem
              </span>
            </div>
          </div>

          <div className="comparison-bar">
            <div className="bar-row">
              <div className="bar-meta">
                <span>Costo operativo actual</span>
                <strong className="mono">{formatUsd(currentMonthlyCostUsd)}</strong>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill-current"
                  style={{ width: `${currentBarPct}%` }}
                />
              </div>
            </div>
            <div className="bar-row" style={{ marginBottom: 0 }}>
              <div className="bar-meta">
                <span>Inversión estimada con Vektor Agent</span>
                <strong className="mono">
                  {formatUsd(calc.estimatedMonthlyPriceUsd)}
                </strong>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill-vektor"
                  style={{ width: `${vektorBarPct}%` }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              id="btn-save-quote"
              type="button"
              className="btn btn-emerald"
              disabled={saving}
              onClick={handleSave}
            >
              <BookmarkCheck size={16} />
              {saving
                ? 'Guardando...'
                : savedQuoteId
                  ? 'Cotización guardada'
                  : 'Guardar cotización'}
            </button>
            <button
              id="btn-quote-to-proposal"
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                onConvertToProposal({
                  agentSlug: agent.slug,
                  companyName: companyName.trim(),
                  estimatedBudgetUsd: calc.estimatedMonthlyPriceUsd,
                  projectedSavingsUsd: calc.projectedMonthlySavingsUsd,
                  pricingTier,
                  quoteId: savedQuoteId || undefined,
                })
              }
            >
              <Calculator size={15} />
              Convertir en propuesta
              <ArrowRight size={15} />
            </button>
            <button
              id="btn-quote-whatsapp"
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                onShareWhatsApp(
                  `Hola! Simulé ${agent.name} en Vektor Agents${companyName.trim() ? ` para ${companyName.trim()}` : ''}: inversión estimada ${formatUsd(calc.estimatedMonthlyPriceUsd)}/mes, ahorro neto +${formatUsd(calc.projectedMonthlySavingsUsd)}/mes (ROI anual ${calc.projectedAnnualRoiPct}%). Quiero coordinar una demo.`
                )
              }
            >
              <MessageCircle size={15} />
              Enviar por WhatsApp
            </button>
            <button
              id="btn-quote-print"
              type="button"
              className="btn btn-secondary"
              onClick={() => window.print()}
            >
              <Printer size={15} />
              PDF / Imprimir
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
