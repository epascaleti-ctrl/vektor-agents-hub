import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Play, Save } from 'lucide-react';
import { DEMO_PRESETS } from '../lib/demoEngine';
import type { AgentSolution } from '../types';

interface DemoLabProps {
  agents: AgentSolution[];
  initialAgentSlug: string;
  onSaveDemoRun: (payload: {
    agentId: string;
    agentName: string;
    inputScenario: string;
    outputSummary: string;
    estimatedImpactUsd: number;
    confidencePct: number;
    latencyMs: number;
  }) => Promise<boolean>;
  onRequestProposal: (agentSlug: string) => void;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function DemoLab({
  agents,
  initialAgentSlug,
  onSaveDemoRun,
  onRequestProposal,
}: DemoLabProps) {
  const [selectedSlug, setSelectedSlug] = useState(
    initialAgentSlug || agents[0]?.slug || 'pagos-cripto-autonomos'
  );
  const preset = DEMO_PRESETS[selectedSlug] || DEMO_PRESETS['pagos-cripto-autonomos'];
  const [scenarioInput, setScenarioInput] = useState(preset.defaultInput);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof preset.steps> | null>(
    null
  );

  const agent = useMemo(
    () => agents.find((a) => a.slug === selectedSlug) || agents[0],
    [agents, selectedSlug]
  );

  useEffect(() => {
    const nextPreset = DEMO_PRESETS[selectedSlug];
    if (nextPreset) {
      setScenarioInput(nextPreset.defaultInput);
      setResult(null);
      setSaved(false);
    }
  }, [selectedSlug]);

  function handleRunSimulation() {
    if (!preset) return;
    setRunning(true);
    setSaved(false);
    window.setTimeout(() => {
      const output = preset.steps(scenarioInput.trim() || preset.defaultInput);
      setResult(output);
      setRunning(false);
    }, 450);
  }

  async function handleSaveRun() {
    if (!result || !agent) return;
    setSaving(true);
    try {
      const ok = await onSaveDemoRun({
        agentId: agent.slug,
        agentName: agent.name,
        inputScenario: scenarioInput.trim() || preset.defaultInput,
        outputSummary: result.verdict,
        estimatedImpactUsd: result.estimatedImpactUsd,
        confidencePct: result.confidencePct,
        latencyMs: result.latencyMs,
      });
      if (ok) setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  if (!agent || !preset) return null;

  return (
    <section aria-labelledby="demo-heading">
      <div className="section-header">
        <div>
          <h2 id="demo-heading" className="section-title">
            Laboratorio de Demos Interactivas
          </h2>
          <p className="section-subtitle">
            Prueba el flujo de decisión y el impacto económico estimado de cada
            uno de los 10 agentes sobre un escenario de negocio editable.
          </p>
        </div>
      </div>

      <div className="split-panel">
        <div className="surface-card">
          <div className="form-group">
            <label className="form-label" htmlFor="demo-agent-select">
              Selecciona el agente a simular
              <span className="mono form-hint">{preset.protocolTag}</span>
            </label>
            <select
              id="demo-agent-select"
              className="select"
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
            >
              {agents.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {String(a.order).padStart(2, '0')} · {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="demo-scenario-textarea">
              {preset.promptLabel}
            </label>
            <textarea
              id="demo-scenario-textarea"
              className="textarea"
              maxLength={600}
              value={scenarioInput}
              onChange={(e) => setScenarioInput(e.target.value)}
            />
          </div>

          <div className="agent-signal">
            <strong>Esquema de monetización:</strong> {agent.pricingLabel} (base
            desde {formatUsd(agent.baseMonthlyUsd)}/mes).
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              id="btn-run-demo"
              type="button"
              className="btn btn-primary"
              disabled={running}
              onClick={handleRunSimulation}
            >
              <Play size={15} />
              {running ? 'Ejecutando flujo...' : 'Ejecutar simulación'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setScenarioInput(preset.defaultInput)}
            >
              Restaurar caso base
            </button>
          </div>
        </div>

        <div className="surface-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 17 }}>
              Traza de Ejecución y Veredicto
            </h3>
            {result && (
              <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {result.latencyMs} ms · Confianza {result.confidencePct}%
              </span>
            )}
          </div>

          {!result ? (
            <div className="empty-state" style={{ padding: '32px 18px' }}>
              <h3>Listo para simular</h3>
              <p style={{ margin: 0, fontSize: 13.5 }}>
                Ajusta el escenario de negocio a la izquierda y presiona{' '}
                <strong>Ejecutar simulación</strong> para inspeccionar las
                decisiones del agente y su impacto financiero estimado.
              </p>
            </div>
          ) : (
            <>
              <div className="trace-list">
                {result.trace.map((item) => (
                  <div
                    key={item.step}
                    className={`trace-item ${item.status === 'alert' ? 'alert' : ''}`}
                  >
                    <div className="trace-step">{item.step}</div>
                    <div className="trace-detail">{item.detail}</div>
                  </div>
                ))}
              </div>

              <div className="verdict-box">
                <div className="verdict-title">
                  Impacto económico estimado: {formatUsd(result.estimatedImpactUsd)}
                </div>
                <p className="verdict-text">{result.verdict}</p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  id="btn-save-demo-run"
                  type="button"
                  className="btn btn-emerald"
                  disabled={saving || saved}
                  onClick={handleSaveRun}
                >
                  <Save size={15} />
                  {saving
                    ? 'Guardando...'
                    : saved
                      ? 'Guardado en Mi Portal'
                      : 'Guardar ejecución'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onRequestProposal(agent.slug)}
                >
                  Implementar este agente
                  <ArrowRight size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
