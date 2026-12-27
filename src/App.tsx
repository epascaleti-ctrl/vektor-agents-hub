import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BriefcaseBusiness,
  Calculator,
  FileSearch,
  FileSpreadsheet,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageCircle,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { CATALOG_SEED } from '../shared/catalogData.js';
import {
  auth,
  getStandaloneUrl,
  isEmbeddedPreview,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import {
  adminSeedCatalogClient,
  adminUpdateAgent,
  adminUpdateProposal,
  createCommercialProposal,
  deleteCommercialProposal,
  deleteDemoRun,
  deleteRoiQuote,
  isBootstrapAdmin,
  saveDemoRun,
  saveRoiQuote,
  subscribeAgents,
  subscribeAllProposals,
  subscribeAllQuotes,
  subscribeMyDemoRuns,
  subscribeMyProposals,
  subscribeMyQuotes,
  syncUserProfile,
  updateClientProposalNotes,
} from './lib/firestoreService';
import { CatalogSection } from './components/CatalogSection';
import { InvoiceAuditor } from './components/InvoiceAuditor';
import { RoiCalculator } from './components/RoiCalculator';
import { DemoLab } from './components/DemoLab';
import {
  ProposalForm,
  type ProposalPrefill,
} from './components/ProposalForm';
import { ClientPortal } from './components/ClientPortal';
import { AdminCrm } from './components/AdminCrm';
import type {
  ActiveTab,
  AgentSolution,
  AgentStatus,
  CommercialProposal,
  DemoRun,
  ProposalStatus,
  QuoteTier,
  RoiQuote,
} from './types';

const WHATSAPP_BUSINESS_NUMBER = '59897973221';

interface BannerNotice {
  kind: 'success' | 'warning' | 'error';
  text: string;
  standaloneUrl?: string;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type AdminSectionKey =
  | 'pipeline'
  | 'cotizaciones'
  | 'catalogo'
  | 'whatsapp'
  | 'instagram';

function detectInitialTab(): ActiveTab {
  if (typeof window === 'undefined') return 'catalogo';
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (
    path === '/crm' ||
    path.startsWith('/crm/') ||
    params.get('app') === 'crm' ||
    params.get('source') === 'pwa' ||
    isStandalone
  ) {
    return 'admin';
  }
  return 'catalogo';
}

function detectInitialAdminSection(): AdminSectionKey {
  if (typeof window === 'undefined') return 'pipeline';
  const sec = new URLSearchParams(window.location.search).get('section');
  if (
    sec === 'pipeline' ||
    sec === 'cotizaciones' ||
    sec === 'catalogo' ||
    sec === 'whatsapp' ||
    sec === 'instagram'
  ) {
    return sec;
  }
  return 'pipeline';
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(detectInitialTab);
  const [initialAdminSection] = useState<AdminSectionKey>(
    detectInitialAdminSection
  );
  const [isStandaloneApp, setIsStandaloneApp] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [agents, setAgents] = useState<AgentSolution[]>(
    CATALOG_SEED as AgentSolution[]
  );
  const [myQuotes, setMyQuotes] = useState<RoiQuote[]>([]);
  const [myProposals, setMyProposals] = useState<CommercialProposal[]>([]);
  const [myDemoRuns, setMyDemoRuns] = useState<DemoRun[]>([]);

  const [allProposals, setAllProposals] = useState<CommercialProposal[]>([]);
  const [allQuotes, setAllQuotes] = useState<RoiQuote[]>([]);

  const [calcAgentSlug, setCalcAgentSlug] = useState(CATALOG_SEED[0].slug);
  const [demoAgentSlug, setDemoAgentSlug] = useState(CATALOG_SEED[0].slug);
  const [proposalPrefill, setProposalPrefill] =
    useState<ProposalPrefill | null>(null);
  const [banner, setBanner] = useState<BannerNotice | null>(null);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallPromptEvent(null);
      setIsStandaloneApp(true);
      setBanner({
        kind: 'success',
        text: '¡Vektor CRM instalado en tu celular! Abrilo desde el ícono en tu pantalla de inicio.',
      });
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function handleInstallAndroidApp() {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    const choice = await installPromptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPromptEvent(null);
    }
  }

  function openWhatsApp(message: string) {
    const base = WHATSAPP_BUSINESS_NUMBER
      ? `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}`
      : 'https://wa.me/';
    const url = `${base}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // Public catalog listener
  useEffect(() => {
    const unsub = subscribeAgents(
      (rows) => {
        if (rows.length > 0) {
          setAgents(rows);
        }
      },
      (err) => {
        console.warn('Catalog listener notice:', err);
      }
    );
    return () => unsub();
  }, []);

  // Auth-gated private & admin listeners
  useEffect(() => {
    let unsubQuotes: (() => void) | null = null;
    let unsubProposals: (() => void) | null = null;
    let unsubDemos: (() => void) | null = null;
    let unsubAdminProposals: (() => void) | null = null;
    let unsubAdminQuotes: (() => void) | null = null;

    const cleanup = () => {
      unsubQuotes?.();
      unsubProposals?.();
      unsubDemos?.();
      unsubAdminProposals?.();
      unsubAdminQuotes?.();
      unsubQuotes = null;
      unsubProposals = null;
      unsubDemos = null;
      unsubAdminProposals = null;
      unsubAdminQuotes = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      cleanup();
      setUser(nextUser);

      if (!nextUser) {
        setIsAdmin(false);
        setMyQuotes([]);
        setMyProposals([]);
        setMyDemoRuns([]);
        setAllProposals([]);
        setAllQuotes([]);
        return;
      }

      let adminFlag = isBootstrapAdmin(nextUser);
      try {
        const profile = await syncUserProfile(nextUser);
        adminFlag = adminFlag || profile.role === 'admin';
      } catch (err) {
        console.warn('Profile sync error:', err);
      }
      setIsAdmin(adminFlag);

      unsubQuotes = subscribeMyQuotes(nextUser.uid, setMyQuotes, (err) =>
        setBanner({
          kind: 'error',
          text:
            err instanceof Error
              ? err.message
              : 'No se pudieron cargar tus cotizaciones.',
        })
      );
      unsubProposals = subscribeMyProposals(
        nextUser.uid,
        setMyProposals,
        (err) =>
          setBanner({
            kind: 'error',
            text:
              err instanceof Error
                ? err.message
                : 'No se pudieron cargar tus propuestas.',
          })
      );
      unsubDemos = subscribeMyDemoRuns(nextUser.uid, setMyDemoRuns, (err) =>
        setBanner({
          kind: 'error',
          text:
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el historial de demos.',
        })
      );

      if (adminFlag) {
        unsubAdminProposals = subscribeAllProposals(setAllProposals, (err) =>
          console.warn('Admin proposals listener:', err)
        );
        unsubAdminQuotes = subscribeAllQuotes(setAllQuotes, (err) =>
          console.warn('Admin quotes listener:', err)
        );
      }
    });

    return () => {
      cleanup();
      unsubAuth();
    };
  }, []);

  async function ensureSignedIn(): Promise<User | null> {
    if (auth.currentUser) return auth.currentUser;
    const outcome = await signInWithGoogle();
    if (outcome.user) {
      setBanner({
        kind: 'success',
        text: `Sesión iniciada como ${outcome.user.email}.`,
      });
      return outcome.user;
    }
    if (outcome.needsStandaloneWindow) {
      setBanner({
        kind: 'warning',
        text: 'El inicio de sesión con Google requiere abrir la ventana completa del navegador.',
        standaloneUrl: outcome.standaloneUrl || getStandaloneUrl(),
      });
    } else if (outcome.errorCode) {
      setBanner({
        kind: 'error',
        text: `No se pudo completar el inicio de sesión (${outcome.errorCode}).`,
      });
    }
    return null;
  }

  async function handleSignInClick() {
    await ensureSignedIn();
  }

  async function handleSignOutClick() {
    await signOutUser();
    setBanner({ kind: 'success', text: 'Sesión cerrada correctamente.' });
  }

  async function handleSaveQuote(payload: {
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
  }): Promise<string | null> {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return null;
    try {
      const id = await saveRoiQuote(activeUser, payload);
      setBanner({
        kind: 'success',
        text: `Cotización guardada para ${payload.agentName}. Puedes revisarla en Mi Portal.`,
      });
      return id;
    } catch (err) {
      setBanner({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo guardar la cotización.',
      });
      return null;
    }
  }

  async function handleSaveDemoRun(payload: {
    agentId: string;
    agentName: string;
    inputScenario: string;
    outputSummary: string;
    estimatedImpactUsd: number;
    confidencePct: number;
    latencyMs: number;
  }): Promise<boolean> {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return false;
    try {
      await saveDemoRun(activeUser, payload);
      setBanner({
        kind: 'success',
        text: `Resultado de ${payload.agentName} guardado en tu portal.`,
      });
      return true;
    } catch (err) {
      setBanner({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo guardar la ejecución.',
      });
      return false;
    }
  }

  async function handleSubmitProposal(payload: {
    contactName: string;
    contactEmail: string;
    companyName: string;
    companySize: '1-10' | '11-50' | '51-250' | '250+';
    country: string;
    selectedAgentIds: string[];
    pricingPreference: 'por_resultado' | 'suscripcion' | 'hibrido' | 'enterprise';
    estimatedBudgetUsd: number;
    projectedSavingsUsd: number;
    notes: string;
    quoteId?: string;
  }): Promise<string | null> {
    const activeUser = await ensureSignedIn();
    if (!activeUser) return null;
    try {
      const id = await createCommercialProposal(activeUser, payload);
      setBanner({
        kind: 'success',
        text: `Propuesta comercial registrada para ${payload.companyName}.`,
      });
      return id;
    } catch (err) {
      setBanner({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo registrar la solicitud.',
      });
      return null;
    }
  }

  async function handleAdminUpdateProposal(
    id: string,
    status: ProposalStatus,
    adminNotes: string
  ) {
    try {
      await adminUpdateProposal(id, status, adminNotes);
      setBanner({ kind: 'success', text: 'Estado de propuesta actualizado.' });
    } catch (err) {
      setBanner({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Error al actualizar la propuesta.',
      });
    }
  }

  async function handleAdminDeleteProposal(id: string) {
    try {
      await deleteCommercialProposal(id);
      setBanner({
        kind: 'success',
        text: 'Consulta eliminada del Pipeline CRM.',
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo eliminar la consulta.',
      });
    }
  }

  async function handleAdminUpdateAgent(
    slug: string,
    updates: {
      baseMonthlyUsd: number;
      unitPriceUsd: number;
      pricingLabel: string;
      status: AgentStatus;
    }
  ) {
    try {
      await adminUpdateAgent(slug, updates);
      setBanner({
        kind: 'success',
        text: 'Tarifa y estado actualizados en el catálogo comercial.',
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Error al actualizar el catálogo.',
      });
    }
  }

  async function handleAdminSeedCatalog() {
    try {
      await adminSeedCatalogClient(CATALOG_SEED as AgentSolution[]);
      setBanner({
        kind: 'success',
        text: 'Catálogo base de las 10 verticales sincronizado correctamente.',
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo sincronizar el catálogo.',
      });
    }
  }

  const standaloneFallbackHref = getStandaloneUrl();

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setActiveTab('catalogo')}
          >
            <span className="brand-mark">VK</span>
            <span>
              <span className="brand-name">Vektor IA</span>
              <span className="brand-sub">Por Vortex IA · Agentes B2B</span>
            </span>
          </button>

          <nav className="nav-links" aria-label="Navegación principal">
            <button
              id="nav-catalogo"
              type="button"
              className={`nav-btn ${activeTab === 'catalogo' ? 'active' : ''}`}
              onClick={() => setActiveTab('catalogo')}
            >
              <LayoutGrid size={15} />
              Catálogo
              <span className="nav-count">{agents.length}</span>
            </button>
            <button
              id="nav-auditor"
              type="button"
              className={`nav-btn ${activeTab === 'auditor' ? 'active' : ''}`}
              onClick={() => setActiveTab('auditor')}
            >
              <FileSearch size={15} />
              Auditor Facturas
            </button>
            <button
              id="nav-calculadora"
              type="button"
              className={`nav-btn ${activeTab === 'calculadora' ? 'active' : ''}`}
              onClick={() => setActiveTab('calculadora')}
            >
              <Calculator size={15} />
              Calculadora ROI
            </button>
            <button
              id="nav-demos"
              type="button"
              className={`nav-btn ${activeTab === 'demos' ? 'active' : ''}`}
              onClick={() => setActiveTab('demos')}
            >
              <Play size={15} />
              Demos
            </button>
            <button
              id="nav-propuesta"
              type="button"
              className={`nav-btn ${activeTab === 'propuesta' ? 'active' : ''}`}
              onClick={() => setActiveTab('propuesta')}
            >
              <FileSpreadsheet size={15} />
              Propuesta
            </button>
            <button
              id="nav-portal"
              type="button"
              className={`nav-btn ${activeTab === 'portal' ? 'active' : ''}`}
              onClick={() => setActiveTab('portal')}
            >
              <BriefcaseBusiness size={15} />
              Mi Portal
              {user && myProposals.length + myQuotes.length > 0 && (
                <span className="nav-count">
                  {myProposals.length + myQuotes.length}
                </span>
              )}
            </button>
            <button
              id="nav-admin"
              type="button"
              className={`nav-btn ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => setActiveTab('admin')}
            >
              <ShieldCheck size={15} />
              CRM Admin
            </button>
          </nav>

          <div className="auth-area">
            <div className="header-social-links" aria-label="Redes sociales oficiales de Vortex IA">
              <a
                href="https://www.instagram.com/vortexiauy4/"
                target="_blank"
                rel="noopener noreferrer"
                className="header-social-btn header-social-ig"
                title="Instagram oficial @vortexiauy4"
                aria-label="Seguir en Instagram @vortexiauy4"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/1167221399818795"
                target="_blank"
                rel="noopener noreferrer"
                className="header-social-btn header-social-fb"
                title="Facebook oficial Vortex AI"
                aria-label="Seguir en Facebook Vortex AI"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </div>
            {user ? (
              <>
                <div className="user-chip">
                  <span className="user-avatar">
                    {(user.displayName || user.email || 'U')
                      .slice(0, 1)
                      .toUpperCase()}
                  </span>
                  <span
                    style={{
                      maxWidth: 130,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {user.displayName || user.email}
                  </span>
                  <span className="role-tag">
                    {isAdmin ? 'Admin' : 'Cliente'}
                  </span>
                </div>
                <button
                  id="btn-sign-out"
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleSignOutClick}
                  title="Cerrar sesión"
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <button
                id="btn-sign-in"
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSignInClick}
              >
                <LogIn size={14} />
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-shell">
        {isEmbeddedPreview() && !user && (
          <div className="banner banner-warning" role="status">
            <span>
              Vista previa embebida detectada. Para iniciar sesión con Google y
              guardar cotizaciones o propuestas, abre la plataforma en una
              pestaña independiente.
            </span>
            <a
              href={standaloneFallbackHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Browser to Sign In
            </a>
          </div>
        )}

        {banner && (
          <div
            className={`banner banner-${banner.kind}`}
            role={banner.kind === 'error' ? 'alert' : 'status'}
          >
            <span>
              {banner.text}{' '}
              {banner.standaloneUrl && (
                <a
                  href={banner.standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Browser to Sign In
                </a>
              )}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setBanner(null)}
            >
              Cerrar
            </button>
          </div>
        )}

        {activeTab === 'catalogo' && (
          <CatalogSection
            agents={agents}
            onOpenAuditor={() => {
              setActiveTab('auditor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCalculator={(slug) => {
              setCalcAgentSlug(slug);
              setActiveTab('calculadora');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenDemo={(slug) => {
              setDemoAgentSlug(slug);
              setActiveTab('demos');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRequestProposal={(slug) => {
              setProposalPrefill({ agentSlug: slug });
              setActiveTab('propuesta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'auditor' && (
          <InvoiceAuditor
            onSaveAuditRun={handleSaveDemoRun}
            onRequestImplementation={(prefill) => {
              setProposalPrefill({
                agentSlug: prefill.agentSlug,
                projectedSavingsUsd: prefill.projectedSavingsUsd,
                pricingPreference: 'por_resultado',
                notes: prefill.notes,
              });
              setActiveTab('propuesta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onShareWhatsApp={openWhatsApp}
          />
        )}

        {activeTab === 'calculadora' && (
          <RoiCalculator
            agents={agents}
            initialAgentSlug={calcAgentSlug}
            onSaveQuote={handleSaveQuote}
            onConvertToProposal={(prefill) => {
              setProposalPrefill({
                agentSlug: prefill.agentSlug,
                companyName: prefill.companyName,
                estimatedBudgetUsd: prefill.estimatedBudgetUsd,
                projectedSavingsUsd: prefill.projectedSavingsUsd,
                pricingPreference:
                  prefill.pricingTier === 'resultado'
                    ? 'por_resultado'
                    : prefill.pricingTier === 'suscripcion'
                      ? 'suscripcion'
                      : 'enterprise',
                quoteId: prefill.quoteId,
              });
              setActiveTab('propuesta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onShareWhatsApp={openWhatsApp}
          />
        )}

        {activeTab === 'demos' && (
          <DemoLab
            agents={agents}
            initialAgentSlug={demoAgentSlug}
            onSaveDemoRun={handleSaveDemoRun}
            onRequestProposal={(slug) => {
              setProposalPrefill({ agentSlug: slug });
              setActiveTab('propuesta');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'propuesta' && (
          <ProposalForm
            agents={agents}
            defaultEmail={user?.email || ''}
            defaultName={user?.displayName || ''}
            prefill={proposalPrefill}
            onSubmitProposal={handleSubmitProposal}
            onGoToPortal={() => setActiveTab('portal')}
          />
        )}

        {activeTab === 'portal' && (
          <ClientPortal
            user={user}
            agents={agents}
            quotes={myQuotes}
            proposals={myProposals}
            demoRuns={myDemoRuns}
            onSignIn={handleSignInClick}
            onDeleteQuote={async (id) => {
              await deleteRoiQuote(id);
              setBanner({ kind: 'success', text: 'Cotización eliminada.' });
            }}
            onDeleteProposal={async (id) => {
              await deleteCommercialProposal(id);
              setBanner({ kind: 'success', text: 'Solicitud eliminada.' });
            }}
            onUpdateProposalNotes={async (id, nextNotes) => {
              await updateClientProposalNotes(id, nextNotes);
              setBanner({ kind: 'success', text: 'Notas actualizadas.' });
            }}
            onDeleteDemoRun={async (id) => {
              await deleteDemoRun(id);
              setBanner({ kind: 'success', text: 'Simulación eliminada.' });
            }}
            onConvertQuoteToProposal={(q) => {
              setProposalPrefill({
                agentSlug: q.agentId,
                companyName: q.companyName,
                estimatedBudgetUsd: q.estimatedMonthlyPriceUsd,
                projectedSavingsUsd: q.projectedMonthlySavingsUsd,
                pricingPreference:
                  q.pricingTier === 'resultado'
                    ? 'por_resultado'
                    : q.pricingTier === 'suscripcion'
                      ? 'suscripcion'
                      : 'enterprise',
                quoteId: q.id,
              });
              setActiveTab('propuesta');
            }}
          />
        )}

        {activeTab === 'admin' && (
          <AdminCrm
            user={user}
            isAdmin={isAdmin}
            agents={agents}
            proposals={allProposals}
            quotes={allQuotes}
            initialSubTab={initialAdminSection}
            isStandaloneApp={isStandaloneApp}
            canInstallApp={Boolean(installPromptEvent)}
            onInstallApp={handleInstallAndroidApp}
            onSignIn={handleSignInClick}
            onUpdateProposal={handleAdminUpdateProposal}
            onDeleteProposal={handleAdminDeleteProposal}
            onUpdateAgent={handleAdminUpdateAgent}
            onSeedCatalog={handleAdminSeedCatalog}
          />
        )}
      </main>

      {!(activeTab === 'admin' && isStandaloneApp) && (
        <button
          id="floating-whatsapp-cta"
          type="button"
          className="floating-wa-btn"
          onClick={() =>
            openWhatsApp(
              'Hola! Estoy visitando Vektor IA (https://vektor-agents.cloud.run) y quiero consultar por el piloto de 14 días para mi empresa.'
            )
          }
        >
          <MessageCircle size={17} />
          WhatsApp Comercial
        </button>
      )}

      {!(activeTab === 'admin' && isStandaloneApp) && (
        <footer className="site-footer">
          <div className="footer-inner">
            <span>
              <strong>Vektor IA</strong> (desarrollado por <strong>Vortex IA</strong>) ·
              Plataforma comercial B2B de agentes autónomos · Piloto 14 días (10 + 4).
            </span>
            <span className="mono" style={{ fontSize: 12, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <a href="mailto:vortexiauy@gmail.com" style={{ color: 'inherit', textDecoration: 'underline' }}>
                vortexiauy@gmail.com
              </a>
              <span>·</span>
              <a
                href="https://wa.me/59897973221?text=Hola%2C%20vengo%20desde%20la%20web%20de%20Vektor%20IA"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit', textDecoration: 'underline' }}
              >
                WhatsApp +598 97 973 221
              </a>
              <span>·</span>
              <a
                href="https://www.instagram.com/vortexiauy4/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#0d6e52', fontWeight: 700, textDecoration: 'underline' }}
              >
                Instagram @vortexiauy4
              </a>
              <span>·</span>
              <a
                href="https://www.facebook.com/1167221399818795"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#0d6e52', fontWeight: 700, textDecoration: 'underline' }}
              >
                Facebook Vortex AI
              </a>
            </span>
          </div>
        </footer>
      )}
    </>
  );
}

export default App;
