export interface ParsedInvoice {
  rowIndex: number;
  invoiceNumber: string;
  vendor: string;
  date: string;
  subtotal: number;
  tax: number;
  total: number;
  poAmount?: number;
  currency: string;
}

export type FindingType =
  | 'DUPLICADO_EXACTO'
  | 'POSIBLE_DUPLICADO'
  | 'ERROR_IVA'
  | 'DESVIO_OC'
  | 'MONTO_ATIPICO';

export type FindingSeverity = 'alta' | 'media';

export interface AuditFinding {
  id: string;
  type: FindingType;
  severity: FindingSeverity;
  rowIndex: number;
  invoiceNumber: string;
  vendor: string;
  date: string;
  amountAtRiskUsd: number;
  detail: string;
}

export interface InvoiceAuditReport {
  totalRows: number;
  cleanRows: number;
  flaggedRows: number;
  totalAuditedUsd: number;
  totalAtRiskUsd: number;
  estimatedAnnualizedRiskUsd: number;
  latencyMs: number;
  ivaRatePct: number;
  invoices: ParsedInvoice[];
  findings: AuditFinding[];
}

export const SAMPLE_BATCHES: Record<
  string,
  { label: string; ivaRatePct: number; csv: string }
> = {
  distribuidora_uy: {
    label: 'Distribuidora Uruguay (IVA 22% · 12 facturas con duplicados y desvíos)',
    ivaRatePct: 22,
    csv: `numero_factura,proveedor,fecha,subtotal,iva,total,orden_compra,moneda
A-8841,Logística del Sur S.A.,2026-12-02,2400,528,2928,2928,USD
A-8842,Envases Industriales UY,2026-12-03,3100,682,3782,3782,USD
A-8841,Logística del Sur S.A.,2026-12-05,2400,528,2928,2928,USD
B-1029,TechCloud Latam,2026-12-06,1500,330,1830,1830,USD
A-8849,Papelería Central,2026-12-07,420,92.40,512.40,512.40,USD
B-1029-R,TechCloud Latam,2026-12-09,1500,330,1830,1830,USD
C-4410,Importadora Río Plata,2026-12-10,5000,1450,6450,6100,USD
A-8855,Envases Industriales UY,2026-12-12,3050,671,3721,3721,USD
A-8860,Fletes Montevideo,2026-12-14,1100,242,1342,1342,USD
A-8864,Fletes Montevideo,2026-12-16,1150,253,1403,1403,USD
A-8871,Fletes Montevideo,2026-12-19,3900,858,4758,1500,USD
C-4418,Servicios Eléctricos Sur,2026-12-21,880,193.60,1073.60,1073.60,USD`,
  },
  estudio_contable: {
    label: 'Estudio Contable / Servicios (IVA 21% · pagos repetidos y errores de cálculo)',
    ivaRatePct: 21,
    csv: `numero_factura,proveedor,fecha,subtotal,iva,total,orden_compra,moneda
F-3001,Consultora Norte SRL,2026-12-01,1800,378,2178,2178,USD
F-3002,DataCenter Regional,2026-12-03,950,199.50,1149.50,1149.50,USD
F-3003,Agencia Medios Digital,2026-12-04,2600,546,3146,3146,USD
F-3003,Agencia Medios Digital,2026-12-06,2600,546,3146,3146,USD
F-3008,Seguros Corporativos,2026-12-08,1400,294,1894,1694,USD
F-3012,Software ERP Global,2026-12-11,2200,462,2662,2662,USD
F-3012B,Software ERP Global,2026-12-14,2200,462,2662,2662,USD
F-3019,Mantenimiento Edificio,2026-12-18,600,126,726,726,USD`,
  },
  ecommerce_regional: {
    label: 'E-Commerce Regional (IVA 16% · sobrecargos de proveedores y OC)',
    ivaRatePct: 16,
    csv: `numero_factura,proveedor,fecha,subtotal,iva,total,orden_compra,moneda
EC-901,Courier Express LATAM,2026-12-02,1650,264,1914,1914,USD
EC-902,Packaging Eco SA,2026-12-04,1200,192,1392,1392,USD
EC-904,Courier Express LATAM,2026-12-08,1700,272,1972,1972,USD
EC-905,Fulfillment Centro,2026-12-10,4200,672,4872,3900,USD
EC-902,Packaging Eco SA,2026-12-11,1200,192,1392,1392,USD
EC-911,Estudio Fotográfico Pro,2026-12-15,900,216,1116,1044,USD`,
  },
};

function parseNum(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[$€£\s]/g, '').replace(/,/g, '');
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : 0;
}

function normalizeVendor(v: string): string {
  return v
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function daysBetween(d1: string, d2: string): number {
  const t1 = Date.parse(d1);
  const t2 = Date.parse(d2);
  if (!Number.isFinite(t1) || !Number.isFinite(t2)) return 999;
  return Math.abs(t1 - t2) / (1000 * 60 * 60 * 24);
}

export function parseCsvInvoices(rawText: string): ParsedInvoice[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const delimiter = lines[0].includes('\t')
    ? '\t'
    : lines[0].includes(';')
      ? ';'
      : ',';

  const firstCells = lines[0].split(delimiter).map((c) => c.trim().toLowerCase());
  const hasHeader =
    firstCells.some((c) => c.includes('factura') || c.includes('invoice')) ||
    firstCells.some((c) => c.includes('proveedor') || c.includes('vendor')) ||
    firstCells.some((c) => c.includes('total'));

  const startIdx = hasHeader ? 1 : 0;
  const invoices: ParsedInvoice[] = [];

  for (let i = startIdx; i < lines.length; i += 1) {
    const cols = lines[i].split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 4) continue;
    const invoiceNumber = cols[0] || `FILA-${i + 1}`;
    const vendor = cols[1] || 'Proveedor sin nombre';
    const date = cols[2] || new Date().toISOString().slice(0, 10);
    const subtotal = parseNum(cols[3]);
    const tax = cols.length >= 6 ? parseNum(cols[4]) : 0;
    const total = cols.length >= 6 ? parseNum(cols[5]) : parseNum(cols[4]) || subtotal;
    const poRaw = cols.length >= 7 ? parseNum(cols[6]) : 0;
    const currency = cols[7] || 'USD';

    invoices.push({
      rowIndex: i + 1,
      invoiceNumber,
      vendor,
      date,
      subtotal,
      tax,
      total,
      poAmount: poRaw > 0 ? poRaw : undefined,
      currency,
    });
  }

  return invoices;
}

export function runInvoiceAudit(
  rawText: string,
  ivaRatePct: number
): InvoiceAuditReport {
  const started = performance.now();
  const invoices = parseCsvInvoices(rawText);
  const findings: AuditFinding[] = [];
  const flaggedRowsSet = new Set<number>();

  // 1. Track vendor stats for outlier detection
  const vendorTotals = new Map<string, number[]>();
  for (const inv of invoices) {
    const key = normalizeVendor(inv.vendor);
    const arr = vendorTotals.get(key) || [];
    arr.push(inv.total);
    vendorTotals.set(key, arr);
  }

  // 2. Duplicate & near-duplicate checks
  const seenExact = new Map<string, ParsedInvoice>();
  const seenByVendorAmount = new Map<string, ParsedInvoice[]>();

  for (const inv of invoices) {
    const vKey = normalizeVendor(inv.vendor);
    const exactKey = `${vKey}::${inv.invoiceNumber.toLowerCase().trim()}`;

    if (seenExact.has(exactKey)) {
      const prev = seenExact.get(exactKey)!;
      flaggedRowsSet.add(inv.rowIndex);
      findings.push({
        id: `dup-exact-${inv.rowIndex}`,
        type: 'DUPLICADO_EXACTO',
        severity: 'alta',
        rowIndex: inv.rowIndex,
        invoiceNumber: inv.invoiceNumber,
        vendor: inv.vendor,
        date: inv.date,
        amountAtRiskUsd: inv.total,
        detail: `Factura duplicada exacta: coincide en proveedor y número (#${inv.invoiceNumber}) con la fila ${prev.rowIndex} (${prev.date}).`,
      });
    } else {
      seenExact.set(exactKey, inv);

      const amtKey = `${vKey}::${inv.total.toFixed(2)}`;
      const previousSameAmt = seenByVendorAmount.get(amtKey) || [];
      const nearMatch = previousSameAmt.find(
        (prev) =>
          prev.invoiceNumber.toLowerCase() !== inv.invoiceNumber.toLowerCase() &&
          daysBetween(prev.date, inv.date) <= 10
      );
      if (nearMatch) {
        flaggedRowsSet.add(inv.rowIndex);
        findings.push({
          id: `dup-near-${inv.rowIndex}`,
          type: 'POSIBLE_DUPLICADO',
          severity: 'alta',
          rowIndex: inv.rowIndex,
          invoiceNumber: inv.invoiceNumber,
          vendor: inv.vendor,
          date: inv.date,
          amountAtRiskUsd: inv.total,
          detail: `Posible factura refacturada o duplicada: mismo proveedor y monto exacto ($${inv.total.toFixed(2)}) a ${Math.round(daysBetween(nearMatch.date, inv.date))} días de #${nearMatch.invoiceNumber}.`,
        });
      }
      previousSameAmt.push(inv);
      seenByVendorAmount.set(amtKey, previousSameAmt);
    }

    // 3. IVA & arithmetic validation
    if (inv.subtotal > 0 && inv.total > 0) {
      const expectedTax = Number(((inv.subtotal * ivaRatePct) / 100).toFixed(2));
      const expectedTotal = Number((inv.subtotal + expectedTax).toFixed(2));
      const sumMismatch = Math.abs(inv.subtotal + inv.tax - inv.total);
      const ivaMismatch = Math.abs(expectedTotal - inv.total);

      if (sumMismatch > 1.5 || ivaMismatch > 1.5) {
        const diff = Math.max(sumMismatch, ivaMismatch);
        flaggedRowsSet.add(inv.rowIndex);
        findings.push({
          id: `iva-${inv.rowIndex}`,
          type: 'ERROR_IVA',
          severity: diff > 100 ? 'alta' : 'media',
          rowIndex: inv.rowIndex,
          invoiceNumber: inv.invoiceNumber,
          vendor: inv.vendor,
          date: inv.date,
          amountAtRiskUsd: Number(diff.toFixed(2)),
          detail: `Desvío de IVA/cálculo (tasa ${ivaRatePct}%): total facturado $${inv.total.toFixed(2)} vs. esperado $${expectedTotal.toFixed(2)} (diferencia $${diff.toFixed(2)}).`,
        });
      }
    }

    // 4. 3-Way Match / Purchase Order ceiling check
    if (inv.poAmount && inv.total > inv.poAmount + 1) {
      const overage = Number((inv.total - inv.poAmount).toFixed(2));
      flaggedRowsSet.add(inv.rowIndex);
      findings.push({
        id: `po-${inv.rowIndex}`,
        type: 'DESVIO_OC',
        severity: overage > 300 ? 'alta' : 'media',
        rowIndex: inv.rowIndex,
        invoiceNumber: inv.invoiceNumber,
        vendor: inv.vendor,
        date: inv.date,
        amountAtRiskUsd: overage,
        detail: `Excede la Orden de Compra autorizada ($${inv.poAmount.toFixed(2)}) en $${overage.toFixed(2)} USD.`,
      });
    }

    // 5. Vendor amount outlier (>2.2x average of other invoices from same vendor)
    const allForVendor = vendorTotals.get(vKey) || [];
    if (allForVendor.length >= 3) {
      const others = allForVendor.filter((x) => x !== inv.total);
      if (others.length >= 2) {
        const avg = others.reduce((a, b) => a + b, 0) / others.length;
        if (avg > 0 && inv.total > avg * 2.2) {
          flaggedRowsSet.add(inv.rowIndex);
          findings.push({
            id: `outlier-${inv.rowIndex}`,
            type: 'MONTO_ATIPICO',
            severity: 'media',
            rowIndex: inv.rowIndex,
            invoiceNumber: inv.invoiceNumber,
            vendor: inv.vendor,
            date: inv.date,
            amountAtRiskUsd: Number((inv.total - avg).toFixed(2)),
            detail: `Monto atípico: $${inv.total.toFixed(2)} supera en ${(inv.total / avg).toFixed(1)}x el promedio histórico del proveedor ($${avg.toFixed(2)}).`,
          });
        }
      }
    }
  }

  // Deduplicate risk per row so we don't double-count an invoice that failed two rules
  const maxRiskByRow = new Map<number, number>();
  for (const f of findings) {
    const prev = maxRiskByRow.get(f.rowIndex) || 0;
    if (f.amountAtRiskUsd > prev) {
      maxRiskByRow.set(f.rowIndex, f.amountAtRiskUsd);
    }
  }
  const totalAtRiskUsd = Number(
    Array.from(maxRiskByRow.values())
      .reduce((acc, v) => acc + v, 0)
      .toFixed(2)
  );
  const totalAuditedUsd = Number(
    invoices.reduce((acc, inv) => acc + inv.total, 0).toFixed(2)
  );
  const latencyMs = Math.max(12, Math.round(performance.now() - started));

  return {
    totalRows: invoices.length,
    cleanRows: Math.max(0, invoices.length - flaggedRowsSet.size),
    flaggedRows: flaggedRowsSet.size,
    totalAuditedUsd,
    totalAtRiskUsd,
    estimatedAnnualizedRiskUsd: Math.round(totalAtRiskUsd * 12),
    latencyMs,
    ivaRatePct,
    invoices,
    findings,
  };
}

export function buildExceptionsCsv(report: InvoiceAuditReport): string {
  const header = [
    'Fila',
    'Tipo_Alerta',
    'Severidad',
    'Numero_Factura',
    'Proveedor',
    'Fecha',
    'Monto_En_Riesgo_USD',
    'Detalle',
  ];
  const rows = report.findings.map((f) => [
    String(f.rowIndex),
    f.type,
    f.severity,
    `"${f.invoiceNumber.replace(/"/g, '""')}"`,
    `"${f.vendor.replace(/"/g, '""')}"`,
    f.date,
    f.amountAtRiskUsd.toFixed(2),
    `"${f.detail.replace(/"/g, '""')}"`,
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
