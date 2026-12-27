import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Play,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { AgentCategory, AgentSolution } from '../types';

interface CatalogSectionProps {
  agents: AgentSolution[];
  onOpenAuditor: () => void;
  onOpenCalculator: (agentSlug: string) => void;
  onOpenDemo: (agentSlug: string) => void;
  onRequestProposal: (agentSlug: string) => void;
}

const CATEGORIES: Array<'Todas' | AgentCategory> = [
  'Todas',
  'Finanzas y Banca',
  'Comercial y Crecimiento',
  'Operaciones y Compras',
  'Infraestructura y Seguridad',
];

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function CatalogSection({
  agents,
  onOpenAuditor,
  onOpenCalculator,
  onOpenDemo,
  onRequestProposal,
}: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'Todas' | AgentCategory
  >('Todas');
  const [queryText, setQueryText] = useState('');
  const [activeAgent, setActiveAgent] = useState<AgentSolution | null>(null);

  const visibleAgents = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return agents.filter((a) => {
      if (a.status === 'paused') return false;
      const matchesCat =
        selectedCategory === 'Todas' || a.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.tagline.toLowerCase().includes(q) ||
        a.pricingLabel.toLowerCase().includes(q) ||
        a.marketSignal.toLowerCase().includes(q)
      );
    });
  }, [agents, selectedCategory, queryText]);

  return (
    <>
      <section className="hero-grid" aria-label="Propuesta de valor">
        <div>
          <p className="hero-kicker">
            Vektor IA · Desarrollado por Vortex IA · Agentes B2B
          </p>
          <h1 className="hero-title">
            Agentes de IA que cobran por{' '}
            <span className="serif-accent">resultados medibles.</span>
          </h1>
          <p className="hero-lead">
            En <strong>Vektor IA</strong> (creado por <strong>Vortex IA</strong>)
            comercializamos e implementamos las 10 verticales de mayor retorno en
            economía agéntica: desde pagos autónomos y pauta digital hasta
            auditoría contable, ventas por WhatsApp 24/7 y seguridad continua.
          </p>
          <div className="hero-actions">
            <button
              id="hero-cta-auditor"
              type="button"
              className="btn btn-emerald"
              onClick={onOpenAuditor}
            >
              Auditar facturas gratis (#07)
              <ArrowRight size={15} />
            </button>
            <button
              id="hero-cta-calculator"
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenCalculator(agents[0]?.slug || '')}
            >
              <Calculator size={16} />
              Calcular ROI y precio
            </button>
            <button
              id="hero-cta-demos"
              type="button"
              className="btn btn-secondary"
              onClick={() => onOpenDemo(agents[0]?.slug || '')}
            >
              <Play size={15} />
              Probar demos interactivas
            </button>
          </div>
          <div className="hero-thesis" aria-label="Estructura del Piloto de 14 días">
            <strong>Piloto Acotado de 14 días (estructura en 2 etapas):</strong>{' '}
            <strong>Días 1 al 10</strong> relevamos tu negocio, juntamos toda tu
            información, reglas e integraciones y entrenamos el agente a medida;{' '}
            <strong>Días 11 al 14</strong> realizamos <strong>4 días de prueba real en vivo</strong>{' '}
            midiendo 1 KPI garantizado antes de pasar al plan mensual.
          </div>
          <div className="hero-social-strip" aria-label="Canales oficiales de Vortex IA">
            <span className="hero-social-label">Canales oficiales:</span>
            <a
              href="https://www.instagram.com/vortexiauy4/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill social-pill-ig"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              Instagram @vortexiauy4
            </a>
            <a
              href="https://www.facebook.com/1167221399818795"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill social-pill-fb"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
              Facebook Vortex AI
            </a>
            <a
              href="https://wa.me/59897973221?text=Hola%2C%20vengo%20desde%20la%20web%20de%20Vektor%20IA"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill social-pill-wa"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              WhatsApp +598 97 973 221
            </a>
            <a
              href="mailto:vortexiauy@gmail.com"
              className="social-pill social-pill-mail"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              vortexiauy@gmail.com
            </a>
          </div>
        </div>

        <aside className="hero-panel" aria-label="Indicadores de mercado 2027">
          <div>
            <div className="hero-panel-header">
              <span className="hero-panel-label">Señales de Mercado 2027</span>
              <span className="mono" style={{ fontSize: 12, color: '#9ca5b4' }}>
                10 Verticales Activas
              </span>
            </div>
            <div className="benchmark-list">
              <div className="benchmark-row">
                <div className="benchmark-desc">
                  Ahorro potencial anual en bancos internacionales con agentes de
                  investigación de fraude y AML.
                  <span className="benchmark-source">Estimación Oracle</span>
                </div>
                <span className="benchmark-metric">$180M</span>
              </div>
              <div className="benchmark-row">
                <div className="benchmark-desc">
                  Mercado global de identidad, permisos y auditoría de acceso para
                  agentes de IA en empresas.
                  <span className="benchmark-source">
                    Escenario base Morgan Stanley
                  </span>
                </div>
                <span className="benchmark-metric">$33B</span>
              </div>
              <div className="benchmark-row">
                <div className="benchmark-desc">
                  Participación del gasto global en publicidad digital (&gt;$1T)
                  influenciada por agentes IA.
                  <span className="benchmark-source">
                    Deloitte / eMarketer
                  </span>
                </div>
                <span className="benchmark-metric">20%</span>
              </div>
              <div className="benchmark-row">
                <div className="benchmark-desc">
                  Pagos autónomos diarios entre agentes vía protocolos x402 y MPP
                  en stablecoins.
                  <span className="benchmark-source">First Citizens</span>
                </div>
                <span className="benchmark-metric">500K/día</span>
              </div>
            </div>
          </div>

          <div className="hero-panel-footer">
            <span>Piloto 14 días: 10 días armado + 4 días prueba real</span>
            <strong className="mono" style={{ color: '#7ee2be' }}>
              10 + 4 d
            </strong>
          </div>
        </aside>
      </section>

      <section aria-labelledby="catalog-heading">
        <div className="section-header">
          <div>
            <h2 id="catalog-heading" className="section-title">
              Catálogo de las 10 Soluciones Comerciales
            </h2>
            <p className="section-subtitle">
              Cada vertical incluye implementación, métricas de retorno auditables
              y esquema flexible de cobro por resultado o suscripción.
            </p>
          </div>
          <span
            className="mono"
            style={{ fontSize: 13, color: 'var(--text-muted)' }}
          >
            Mostrando {visibleAgents.length} de {agents.length} soluciones
          </span>
        </div>

        <div className="filter-controls">
          <div className="pill-tabs" role="tablist" aria-label="Filtrar por categoría">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`pill-tab ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <input
            id="catalog-search-input"
            type="search"
            className="search-input"
            placeholder="Buscar vertical, protocolo o modelo de cobro..."
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            aria-label="Buscar soluciones en el catálogo"
          />
        </div>

        <div className="catalog-grid">
          {visibleAgents.map((agent) => (
            <article key={agent.slug} className="agent-card">
              <div>
                <div className="agent-card-top">
                  <span className="agent-index">
                    {String(agent.order).padStart(2, '0')}
                  </span>
                  <span className="agent-category">{agent.category}</span>
                </div>
                <h3 className="agent-name">{agent.name}</h3>
                <p className="agent-tagline">{agent.tagline}</p>
                <div className="agent-signal">{agent.marketSignal}</div>
              </div>

              <div>
                <div className="agent-pricing-row">
                  <div>
                    <span className="price-label">{agent.pricingLabel}</span>
                    <span className="price-sub">
                      ROI promedio{' '}
                      <strong className="mono">{agent.avgRoiMultiplier}x</strong>{' '}
                      · Implementación {agent.implementationWeeks} sem.
                    </span>
                  </div>
                  <div className="price-figure">
                    <span className="price-usd">
                      {formatUsd(agent.baseMonthlyUsd)}
                    </span>
                    <span className="price-period">desde / mes USD</span>
                  </div>
                </div>

                <div className="agent-actions" style={{ marginTop: 16 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onOpenCalculator(agent.slug)}
                  >
                    <Calculator size={14} />
                    Calcular ROI
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onOpenDemo(agent.slug)}
                  >
                    <Play size={14} />
                    Probar demo
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setActiveAgent(agent)}
                  >
                    <SlidersHorizontal size={14} />
                    Ver ficha
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {activeAgent && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-agent-title"
          onClick={() => setActiveAgent(null)}
        >
          <div
            className="modal-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div>
                <span className="agent-index">
                  Vertical {String(activeAgent.order).padStart(2, '0')} ·{' '}
                  {activeAgent.category}
                </span>
                <h2
                  id="drawer-agent-title"
                  style={{ margin: '10px 0 6px', fontSize: 22 }}
                >
                  {activeAgent.name}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-label="Cerrar detalle"
                onClick={() => setActiveAgent(null)}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              {activeAgent.description}
            </p>

            <div className="agent-signal" style={{ marginBottom: 0 }}>
              <strong>Respaldo de industria:</strong> {activeAgent.marketSignal}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 10,
              }}
            >
              <div className="kpi-card">
                <span className="kpi-card-label">Base mensual</span>
                <span className="kpi-card-value" style={{ fontSize: 18 }}>
                  {formatUsd(activeAgent.baseMonthlyUsd)}
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-card-label">Tarifa variable</span>
                <span className="kpi-card-value" style={{ fontSize: 18 }}>
                  ${activeAgent.unitPriceUsd}
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-card-label">Despliegue</span>
                <span className="kpi-card-value" style={{ fontSize: 18 }}>
                  {activeAgent.implementationWeeks} sem
                </span>
              </div>
            </div>

            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>
                Entregables incluidos
              </h3>
              <ul className="deliverables-list">
                {activeAgent.deliverables.map((item) => (
                  <li key={item} style={{ display: 'flex', gap: 8 }}>
                    <CheckCircle2
                      size={16}
                      style={{
                        flexShrink: 0,
                        marginTop: 3,
                        color: 'var(--accent-emerald)',
                      }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{
                marginTop: 'auto',
                display: 'flex',
                gap: 10,
                flexWrap: 'wrap',
                paddingTop: 14,
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <button
                type="button"
                className="btn btn-emerald"
                onClick={() => {
                  const slug = activeAgent.slug;
                  setActiveAgent(null);
                  onRequestProposal(slug);
                }}
              >
                Solicitar propuesta
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const slug = activeAgent.slug;
                  setActiveAgent(null);
                  onOpenCalculator(slug);
                }}
              >
                Cotizar ROI
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const slug = activeAgent.slug;
                  setActiveAgent(null);
                  onOpenDemo(slug);
                }}
              >
                Abrir demo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
