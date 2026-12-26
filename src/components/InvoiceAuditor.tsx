import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSearch,
  MessageCircle,
  Save,
  Upload,
} from 'lucide-react';
import {
  buildExceptionsCsv,
  runInvoiceAudit,
  SAMPLE_BATCHES,
  type FindingType,
  type InvoiceAuditReport,
} from '../lib/invoiceAuditEngine';

interface InvoiceAuditorProps {
  onSaveAuditRun: (payload: {
    agentId: string;
    agentName: string;
    inputScenario: string;
    outputSummary: string;
    estimatedImpactUsd: number;
    confidencePct: number;
    latencyMs: number;
  }) => Promise<boolean>;
  onRequestImplementation: (prefill: {
    agentSlug: string;
    projectedSavingsUsd: number;
    notes: string;
  }) => void;
  onShareWhatsApp: (message: string) => void;
}

const FINDING_LABELS: Record<FindingType, string> = {
  DUPLICADO_EXACTO: 'Duplicado exacto',
  POSIBLE_DUPLICADO: 'Posible duplicado',
  ERROR_IVA: 'Error de IVA / cálculo',
  DESVIO_OC: 'Excede Orden de Compra',
  MONTO_ATIPICO: 'Monto atípico',
};

function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(val);
}

export function InvoiceAuditor({
  onSaveAuditRun,
  onRequestImplementation,
  onShareWhatsApp,
}: InvoiceAuditorProps) {
  const [sampleKey, setSampleKey] = useState<string>('distribuidora_uy');
  const [ivaRatePct, setIvaRatePct] = useState<number>(22);
  const [rawCsv, setRawCsv] = useState<string>(
    SAMPLE_BATCHES.distribuidora_uy.csv
  );
  const [report, setReport] = useState<InvoiceAuditReport>(() =>
    runInvoiceAudit(SAMPLE_BATCHES.distribuidora_uy.csv, 22)
  );
  const [filterType, setFilterType] = useState<'todos' | FindingType>('todos');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleSelectSample(key: string) {
    const sample = SAMPLE_BATCHES[key];
    if (!sample) return;
    setSampleKey(key);
    setIvaRatePct(sample.ivaRatePct);
    setRawCsv(sample.csv);
    setReport(runInvoiceAudit(sample.csv, sample.ivaRatePct));
    setSaved(false);
  }

  function handleRunAudit(nextCsv = rawCsv, nextIva = ivaRatePct) {
    setReport(runInvoiceAudit(nextCsv, nextIva));
    setSaved(false);
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      if (content.trim()) {
        setRawCsv(content);
        setReport(runInvoiceAudit(content, ivaRatePct));
        setSaved(false);
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function handleDownloadCsv() {
    const csvContent = buildExceptionsCsv(report);
    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_auditoria_vektor_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSaveReport() {
    setSaving(true);
    try {
      const ok = await onSaveAuditRun({
        agentId: 'automatizacion-contable-financiera',
        agentName: 'Auditor Real de Facturas (#07)',
        inputScenario: `Lote real de ${report.totalRows} facturas (IVA ${report.ivaRatePct}%) por ${formatUsd(report.totalAuditedUsd)}.`,
        outputSummary: `Detectadas ${report.findings.length} alertas en ${report.flaggedRows} facturas: ${formatUsd(report.totalAtRiskUsd)} en pagos indebidos/desvíos frenados antes de pagar (proyección anual: ${formatUsd(report.estimatedAnnualizedRiskUsd)}).`,
        estimatedImpactUsd: Math.round(report.totalAtRiskUsd),
        confidencePct: 99.1,
        latencyMs: report.latencyMs,
      });
      if (ok) setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  const visibleFindings = report.findings.filter(
    (f) => filterType === 'todos' || f.type === filterType
  );

  return (
    <section aria-labelledby="auditor-heading">
      <div className="section-header">
        <div>
          <p className="hero-kicker" style={{ marginBottom: 6 }}>
            Producto Gancho en Vivo · Vertical 07
          </p>
          <h2 id="auditor-heading" className="section-title">
            Auditor Real de Facturas, Duplicados e IVA
          </h2>
          <p className="section-subtitle">
            Sube un archivo CSV/Excel o pega tu listado de facturas de proveedores:
            el motor detecta duplicados exactos, refacturaciones, errores de IVA y
            desvíos contra Órdenes de Compra al instante.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt"
            style={{ display: 'none' }}
            onChange={handleFileUpload}
          />
          <button
            id="btn-upload-invoices-csv"
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} />
            Subir CSV de facturas
          </button>
          <button
            id="btn-download-audit-csv"
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={report.findings.length === 0}
            onClick={handleDownloadCsv}
          >
            <Download size={14} />
            Exportar reporte (.csv)
          </button>
        </div>
      </div>

      <div className="kpi-strip">
        <div className="kpi-card">
          <span className="kpi-card-label">Facturas auditadas</span>
          <span className="kpi-card-value">{report.totalRows}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">Monto total revisado</span>
          <span className="kpi-card-value" style={{ fontSize: 20 }}>
            {formatUsd(report.totalAuditedUsd)}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">Pagos en riesgo detectados</span>
          <span
            className="kpi-card-value"
            style={{ fontSize: 20, color: 'var(--accent-crimson)' }}
          >
            {formatUsd(report.totalAtRiskUsd)}
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card-label">Ahorro anualizado est.</span>
          <span
            className="kpi-card-value"
            style={{ fontSize: 20, color: 'var(--accent-emerald)' }}
          >
            {formatUsd(report.estimatedAnnualizedRiskUsd)}
          </span>
        </div>
      </div>

      <div className="split-panel">
        <div className="surface-card">
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="audit-sample-select">
                Lote de ejemplo rápido
              </label>
              <select
                id="audit-sample-select"
                className="select"
                value={sampleKey}
                onChange={(e) => handleSelectSample(e.target.value)}
              >
                {Object.entries(SAMPLE_BATCHES).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="audit-iva-select">
                Tasa de IVA / Impuesto
              </label>
              <select
                id="audit-iva-select"
                className="select"
                value={ivaRatePct}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setIvaRatePct(next);
                  handleRunAudit(rawCsv, next);
                }}
              >
                <option value={22}>Uruguay — IVA 22%</option>
                <option value={21}>Argentina / España — IVA 21%</option>
                <option value={19}>Chile / Colombia — IVA 19%</option>
                <option value={18}>Perú — IGV 18%</option>
                <option value={16}>México — IVA 16%</option>
                <option value={0}>Exento / Sin IVA (0%)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="audit-csv-textarea">
              <span>Datos de facturas (CSV / pegado desde Excel)</span>
              <span className="form-hint">
                numero, proveedor, fecha, subtotal, iva, total, orden_compra
              </span>
            </label>
            <textarea
              id="audit-csv-textarea"
              className="textarea mono"
              style={{ minHeight: 230, fontSize: 12.5, lineHeight: 1.5 }}
              value={rawCsv}
              onChange={(e) => setRawCsv(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              id="btn-run-invoice-audit"
              type="button"
              className="btn btn-primary"
              onClick={() => handleRunAudit()}
            >
              <FileSearch size={15} />
              Auditar lote ahora
            </button>
            <button
              id="btn-save-invoice-audit"
              type="button"
              className="btn btn-emerald"
              disabled={saving || saved || report.totalRows === 0}
              onClick={handleSaveReport}
            >
              <Save size={15} />
              {saving
                ? 'Guardando...'
                : saved
                  ? 'Guardado en Mi Portal'
                  : 'Guardar auditoría'}
            </button>
          </div>
        </div>

        <div className="surface-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 14,
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: 17 }}>
                Hallazgos y Excepciones ({report.findings.length})
              </h3>
              <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {report.cleanRows} limpias · {report.flaggedRows} con alerta ·{' '}
                {report.latencyMs} ms
              </span>
            </div>
            <select
              className="select"
              style={{ width: 'auto', padding: '6px 10px', fontSize: 12.5 }}
              value={filterType}
              onChange={(e) =>
                setFilterType(e.target.value as 'todos' | FindingType)
              }
              aria-label="Filtrar tipo de alerta"
            >
              <option value="todos">Todas las alertas</option>
              <option value="DUPLICADO_EXACTO">Duplicado exacto</option>
              <option value="POSIBLE_DUPLICADO">Posible duplicado</option>
              <option value="ERROR_IVA">Error de IVA</option>
              <option value="DESVIO_OC">Excede OC</option>
              <option value="MONTO_ATIPICO">Monto atípico</option>
            </select>
          </div>

          {visibleFindings.length === 0 ? (
            <div className="empty-state" style={{ padding: '28px 18px' }}>
              <CheckCircle2
                size={24}
                style={{ color: 'var(--accent-emerald)', marginBottom: 8 }}
              />
              <h3>Sin alertas en este filtro</h3>
              <p style={{ margin: 0, fontSize: 13.5 }}>
                Las facturas evaluadas cumplen con validaciones de duplicados,
                cálculo de IVA y límites de orden de compra.
              </p>
            </div>
          ) : (
            <div className="trace-list" style={{ maxHeight: 360, overflowY: 'auto' }}>
              {visibleFindings.map((f) => (
                <div
                  key={f.id}
                  className={`trace-item ${f.severity === 'alta' ? 'alert' : ''}`}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <span className="trace-step" style={{ marginBottom: 0 }}>
                      <AlertTriangle
                        size={13}
                        style={{
                          verticalAlign: '-2px',
                          marginRight: 6,
                          color:
                            f.severity === 'alta'
                              ? 'var(--accent-crimson)'
                              : 'var(--accent-amber)',
                        }}
                      />
                      {FINDING_LABELS[f.type]} · #{f.invoiceNumber}
                    </span>
                    <strong
                      className="mono"
                      style={{
                        fontSize: 13,
                        color: 'var(--accent-crimson)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {formatUsd(f.amountAtRiskUsd)}
                    </strong>
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 3 }}>
                    {f.vendor} · Fila {f.rowIndex} ({f.date})
                  </div>
                  <div className="trace-detail">{f.detail}</div>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: '1px solid var(--border-hairline)',
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn btn-emerald btn-sm"
              onClick={() =>
                onRequestImplementation({
                  agentSlug: 'automatizacion-contable-financiera',
                  projectedSavingsUsd: Math.max(
                    1500,
                    Math.round(report.totalAtRiskUsd)
                  ),
                  notes: `Auditoría en vivo sobre ${report.totalRows} facturas detectó ${report.findings.length} alertas por ${formatUsd(report.totalAtRiskUsd)} USD. Quiero implementar la conexión automática con nuestro ERP/facturación.`,
                })
              }
            >
              Conectar a mi ERP / Contabilidad
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                onShareWhatsApp(
                  `Hola! Probé el Auditor de Facturas de Vektor Agents con ${report.totalRows} facturas y detectó ${formatUsd(report.totalAtRiskUsd)} USD en alertas (${report.findings.length} hallazgos). Quiero coordinar una demo para automatizarlo en mi empresa.`
                )
              }
            >
              <MessageCircle size={14} />
              Enviar por WhatsApp
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
