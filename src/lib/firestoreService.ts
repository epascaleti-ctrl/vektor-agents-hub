import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import type {
  AgentSolution,
  AgentStatus,
  CommercialProposal,
  CompanySize,
  DemoRun,
  PricingPreference,
  ProposalStatus,
  QuoteTier,
  RoiQuote,
  UserProfile,
} from '../types';

export function isBootstrapAdmin(user: User | null): boolean {
  return Boolean(
    user && user.email === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified
  );
}

export async function syncUserProfile(user: User): Promise<UserProfile> {
  const ref = doc(db, 'users', user.uid);
  const now = new Date().toISOString();
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const role: 'admin' | 'client' = isBootstrapAdmin(user)
        ? 'admin'
        : 'client';
      const profile: UserProfile = {
        uid: user.uid,
        email: (user.email || '').slice(0, 160),
        displayName: (user.displayName || user.email || 'Usuario').slice(0, 120),
        role,
        createdAt: now,
        lastLoginAt: now,
      };
      await setDoc(ref, profile);
      return profile;
    }
    const existing = snap.data() as UserProfile;
    const updated: Partial<UserProfile> = {
      displayName: (user.displayName || existing.displayName || 'Usuario').slice(
        0,
        120
      ),
      lastLoginAt: now,
    };
    await updateDoc(ref, updated);
    return {
      ...existing,
      ...updated,
      role: isBootstrapAdmin(user) ? 'admin' : existing.role,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
  }
}

export function subscribeAgents(
  onData: (agents: AgentSolution[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'agents'), orderBy('order', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => d.data() as AgentSolution);
      onData(rows);
    },
    (err) => {
      onError(err);
    }
  );
}

export function subscribeMyQuotes(
  uid: string,
  onData: (quotes: RoiQuote[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'quotes'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RoiQuote, 'id'>) }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(rows);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'quotes');
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export function subscribeAllQuotes(
  onData: (quotes: RoiQuote[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'quotes'));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RoiQuote, 'id'>) }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(rows);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'quotes');
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export function subscribeMyProposals(
  uid: string,
  onData: (proposals: CommercialProposal[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'proposals'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommercialProposal, 'id'>),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(rows);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'proposals');
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export function subscribeAllProposals(
  onData: (proposals: CommercialProposal[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'proposals'));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommercialProposal, 'id'>),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(rows);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'proposals');
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export function subscribeMyDemoRuns(
  uid: string,
  onData: (runs: DemoRun[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'demoRuns'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<DemoRun, 'id'>) }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(rows);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'demoRuns');
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function saveRoiQuote(
  user: User,
  input: {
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
  }
): Promise<string> {
  const now = new Date().toISOString();
  try {
    const docRef = await addDoc(collection(db, 'quotes'), {
      ownerId: user.uid,
      ownerEmail: (user.email || '').slice(0, 160),
      ownerName: (user.displayName || user.email || 'Cliente').slice(0, 120),
      agentId: input.agentId.slice(0, 64),
      agentName: input.agentName.slice(0, 120),
      companyName: (input.companyName.trim() || 'Mi Empresa').slice(0, 120),
      monthlyVolume: Math.max(1, Math.round(input.monthlyVolume)),
      currentMonthlyCostUsd: Math.max(0, Math.round(input.currentMonthlyCostUsd)),
      pricingTier: input.pricingTier,
      estimatedMonthlyPriceUsd: Math.max(
        0,
        Math.round(input.estimatedMonthlyPriceUsd)
      ),
      projectedMonthlySavingsUsd: Math.max(
        0,
        Math.round(input.projectedMonthlySavingsUsd)
      ),
      projectedAnnualRoiPct: Math.max(
        0,
        Math.round(input.projectedAnnualRoiPct)
      ),
      paybackWeeks: Math.max(1, Math.round(input.paybackWeeks)),
      status: 'borrador',
      createdAt: now,
      updatedAt: now,
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'quotes');
  }
}

export async function deleteRoiQuote(quoteId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'quotes', quoteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `quotes/${quoteId}`);
  }
}

export async function createCommercialProposal(
  user: User,
  input: {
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
  }
): Promise<string> {
  const now = new Date().toISOString();
  const payload: Record<string, unknown> = {
    ownerId: user.uid,
    contactName: input.contactName.trim().slice(0, 120),
    contactEmail: input.contactEmail.trim().slice(0, 160),
    companyName: input.companyName.trim().slice(0, 120),
    companySize: input.companySize,
    country: input.country.trim().slice(0, 80),
    selectedAgentIds: input.selectedAgentIds.slice(0, 10),
    pricingPreference: input.pricingPreference,
    estimatedBudgetUsd: Math.max(0, Math.round(input.estimatedBudgetUsd)),
    projectedSavingsUsd: Math.max(0, Math.round(input.projectedSavingsUsd)),
    notes: input.notes.trim().slice(0, 2000),
    status: 'nuevo',
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  };
  if (input.quoteId) {
    payload.quoteId = input.quoteId.slice(0, 128);
  }
  try {
    const docRef = await addDoc(collection(db, 'proposals'), payload);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'proposals');
  }
}

export async function updateClientProposalNotes(
  proposalId: string,
  notes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'proposals', proposalId), {
      notes: notes.trim().slice(0, 2000),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `proposals/${proposalId}`);
  }
}

export async function deleteCommercialProposal(
  proposalId: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'proposals', proposalId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `proposals/${proposalId}`);
  }
}

export async function adminUpdateProposal(
  proposalId: string,
  status: ProposalStatus,
  adminNotes: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'proposals', proposalId), {
      status,
      adminNotes: adminNotes.trim().slice(0, 2000),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `proposals/${proposalId}`);
  }
}

export async function adminUpdateAgent(
  slug: string,
  updates: {
    baseMonthlyUsd: number;
    unitPriceUsd: number;
    pricingLabel: string;
    status: AgentStatus;
  }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'agents', slug), {
      baseMonthlyUsd: Math.max(0, Math.round(updates.baseMonthlyUsd)),
      unitPriceUsd: Math.max(0, Number(updates.unitPriceUsd)),
      pricingLabel: updates.pricingLabel.trim().slice(0, 140),
      status: updates.status,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `agents/${slug}`);
  }
}

export async function adminSeedCatalogClient(
  agents: AgentSolution[]
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = new Date().toISOString();
    for (const item of agents) {
      batch.set(doc(db, 'agents', item.slug), {
        ...item,
        updatedAt: now,
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'agents');
  }
}

export async function saveDemoRun(
  user: User,
  input: {
    agentId: string;
    agentName: string;
    inputScenario: string;
    outputSummary: string;
    estimatedImpactUsd: number;
    confidencePct: number;
    latencyMs: number;
  }
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'demoRuns'), {
      ownerId: user.uid,
      agentId: input.agentId.slice(0, 64),
      agentName: input.agentName.slice(0, 120),
      inputScenario: input.inputScenario.trim().slice(0, 600),
      outputSummary: input.outputSummary.trim().slice(0, 1500),
      estimatedImpactUsd: Math.max(0, Math.round(input.estimatedImpactUsd)),
      confidencePct: Math.min(100, Math.max(0, Number(input.confidencePct))),
      latencyMs: Math.max(1, Math.round(input.latencyMs)),
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'demoRuns');
  }
}

export async function deleteDemoRun(runId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'demoRuns', runId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `demoRuns/${runId}`);
  }
}
