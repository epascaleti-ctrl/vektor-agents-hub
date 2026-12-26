export type AgentCategory =
  | 'Finanzas y Banca'
  | 'Comercial y Crecimiento'
  | 'Operaciones y Compras'
  | 'Infraestructura y Seguridad';

export type AgentStatus = 'active' | 'featured' | 'paused';

export interface AgentSolution {
  slug: string;
  order: number;
  name: string;
  category: AgentCategory;
  tagline: string;
  description: string;
  marketSignal: string;
  pricingModel: string;
  pricingLabel: string;
  baseMonthlyUsd: number;
  unitMetricLabel: string;
  unitPriceUsd: number;
  avgRoiMultiplier: number;
  implementationWeeks: number;
  deliverables: string[];
  status: AgentStatus;
  updatedAt: string;
}

export type QuoteTier = 'resultado' | 'suscripcion' | 'enterprise';
export type QuoteStatus = 'borrador' | 'enviada' | 'aprobada';

export interface RoiQuote {
  id: string;
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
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
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
}

export type ProposalStatus =
  | 'nuevo'
  | 'calificado'
  | 'propuesta_enviada'
  | 'negociacion'
  | 'ganado'
  | 'archivado';

export type PricingPreference =
  | 'por_resultado'
  | 'suscripcion'
  | 'hibrido'
  | 'enterprise';

export type CompanySize = '1-10' | '11-50' | '51-250' | '250+';

export interface CommercialProposal {
  id: string;
  ownerId: string;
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
  status: ProposalStatus;
  adminNotes: string;
  quoteId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DemoRun {
  id: string;
  ownerId: string;
  agentId: string;
  agentName: string;
  inputScenario: string;
  outputSummary: string;
  estimatedImpactUsd: number;
  confidencePct: number;
  latencyMs: number;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'client' | 'admin';
  createdAt: string;
  lastLoginAt: string;
}

export type ActiveTab =
  | 'catalogo'
  | 'auditor'
  | 'calculadora'
  | 'demos'
  | 'propuesta'
  | 'portal'
  | 'admin';
