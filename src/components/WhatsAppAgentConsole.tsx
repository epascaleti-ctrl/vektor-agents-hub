import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  CheckCircle2,
  Copy,
  MessageCircle,
  Send,
  AlertCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';

function renderFormattedText(text: string): ReactNode[] {
  const parts = text.split(/(\*[^*\n]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <strong key={i}>{part.slice(1, -1)}</strong>;
    }
    return part;
  });
}

interface WhatsAppStatus {
  webhookUrl: string;
  verifyTokenConfigured: boolean;
  accessTokenConfigured: boolean;
  phoneNumberIdConfigured: boolean;
  appSecretConfigured: boolean;
  geminiConfigured: boolean;
  readyForMetaLive: boolean;
}

interface ChatTurn {
  role: 'user' | 'agent';
  text: string;
  meta?: string;
}

interface WhatsAppAgentConsoleProps {
  user: User;
}

const QUICK_PROMPTS = [
  'Hola, quiero saber precios de agentes IA',
  'Me interesa #07 para detectar facturas duplicadas e IVA',
  'Somos Distribuidora del Plata y queremos coordinar un piloto de 14 días',
];

export function WhatsAppAgentConsole({ user }: WhatsAppAgentConsoleProps) {
  const [status, setStatus] = useState<WhatsAppStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [copied, setCopied] = useState(false);

  const [simPhone, setSimPhone] = useState('59899123456');
  const [simName, setSimName] = useState('Martín Silva');
  const [persistToCrm, setPersistToCrm] = useState(true);
  const [inputMsg, setInputMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      role: 'agent',
      text: 'Simulador listo. Escribe como si fueras un prospecto escribiendo a +598 97 973 221 para probar la calificación automática y el registro en tu CRM.',
    },
  ]);
  const chatBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingStatus(true);
      try {
        const token = await user.getIdToken();
        const res = await fetch('/api/whatsapp/status', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok && active) {
          setStatus((await res.json()) as WhatsAppStatus);
        }
      } catch {
        // Silent fallback in local dev without backend
      } finally {
        if (active) setLoadingStatus(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  async function sendSimulatedMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed) return;
    setErrorMsg('');
    setSending(true);
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInputMsg('');
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/whatsapp/simulate', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: simPhone,
          contactName: simName,
          text: trimmed,
          persistToCrm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error ejecutando el agente.');
      }
      const metaBits = [
        `Motor: ${data.engine}`,
        data.verticalSlug ? `Vertical: ${data.verticalSlug}` : null,
        data.isQualified ? 'Lead Calificado' : 'En calificación',
        data.crmProposalId ? `Guardado en CRM (${data.crmProposalId})` : null,
      ].filter(Boolean);
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          text: data.reply,
          meta: metaBits.join(' · '),
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo contactar al simulador.'
      );
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendSimulatedMessage(inputMsg);
  }

  const webhookUrl =
    status?.webhookUrl || 'https://vektor-agents.cloud.run/api/whatsapp/webhook';

  return (
    <div className="split-panel">
      <div className="surface-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 17 }}>
            Conexión WhatsApp Cloud API (Meta)
          </h3>
          <span
            className={`status-badge ${status?.readyForMetaLive ? 'status-ganado' : 'status-calificado'}`}
          >
            {status?.readyForMetaLive ? 'Conectado en vivo' : 'Pendiente credenciales Meta'}
          </span>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="wa-webhook-url">
            URL del Webhook Oficial (pegar en Meta Developers)
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              id="wa-webhook-url"
              type="text"
              readOnly
              className="input mono"
              style={{ fontSize: 12.5 }}
              value={webhookUrl}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                navigator.clipboard?.writeText(webhookUrl);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
              }}
            >
              <Copy size={14} />
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {[
            {
              label: 'WHATSAPP_VERIFY_TOKEN (verificación de webhook)',
              ok: status?.verifyTokenConfigured,
            },
            {
              label: 'WHATSAPP_ACCESS_TOKEN (envío de respuestas Meta)',
              ok: status?.accessTokenConfigured,
            },
            {
              label: 'WHATSAPP_PHONE_NUMBER_ID (ID del número +598 97 973 221)',
              ok: status?.phoneNumberIdConfigured,
            },
            {
              label: 'WHATSAPP_APP_SECRET (firma criptográfica SHA-256)',
              ok: status?.appSecretConfigured,
            },
            {
              label: 'GEMINI_API_KEY (IA generativa — opcional, usa motor B2B si falta)',
              ok: status?.geminiConfigured,
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                padding: '9px 12px',
                borderRadius: 8,
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-hairline)',
                fontSize: 12.5,
              }}
            >
              <span className="mono">{item.label}</span>
              {loadingStatus ? (
                <span style={{ color: 'var(--text-muted)' }}>...</span>
              ) : item.ok ? (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    color: 'var(--accent-emerald)',
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={14} /> Activo
                </span>
              ) : (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    color: 'var(--accent-amber)',
                    fontWeight: 600,
                  }}
                >
                  <AlertCircle size={14} /> Pendiente
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="agent-signal" style={{ marginBottom: 0 }}>
          Cada mensaje entrante al webhook califica al prospecto en español sobre
          las 10 verticales y crea o actualiza su ficha automáticamente en la
          pestaña <strong>Pipeline de Leads</strong>.
        </div>
      </div>

      <div className="surface-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 17 }}>
            <MessageCircle
              size={16}
              style={{ verticalAlign: '-2px', marginRight: 6, color: 'var(--accent-emerald)' }}
            />
            Simulador en Vivo del Agente WhatsApp
          </h3>
        </div>

        <div className="form-grid-2" style={{ marginBottom: 12 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="sim-phone">
              Teléfono simulado
            </label>
            <input
              id="sim-phone"
              type="text"
              className="input mono"
              value={simPhone}
              onChange={(e) => setSimPhone(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="sim-name">
              Nombre del prospecto
            </label>
            <input
              id="sim-name"
              type="text"
              className="input"
              value={simName}
              onChange={(e) => setSimName(e.target.value)}
            />
          </div>
        </div>

        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            color: 'var(--text-secondary)',
            marginBottom: 12,
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={persistToCrm}
            onChange={(e) => setPersistToCrm(e.target.checked)}
          />
          Guardar lead calificado automáticamente en el Pipeline CRM
        </label>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 6,
            marginBottom: 12,
          }}
        >
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="pill-tab"
              style={{ fontSize: 12 }}
              disabled={sending}
              onClick={() => sendSimulatedMessage(prompt)}
            >
              “{prompt.slice(0, 42)}...”
            </button>
          ))}
        </div>

        <div
          ref={chatBoxRef}
          style={{
            border: '1px solid var(--border-hairline)',
            borderRadius: 10,
            background: 'var(--bg-canvas)',
            padding: 14,
            minHeight: 280,
            maxHeight: 420,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            marginBottom: 12,
          }}
        >
          {messages.map((m, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '90%',
                padding: '10px 13px',
                borderRadius: 10,
                background:
                  m.role === 'user'
                    ? 'var(--bg-ink)'
                    : 'var(--bg-surface)',
                color:
                  m.role === 'user'
                    ? 'var(--text-on-ink)'
                    : 'var(--text-primary)',
                border:
                  m.role === 'user'
                    ? 'none'
                    : '1px solid var(--border-hairline)',
                fontSize: 13.5,
                whiteSpace: 'pre-wrap',
                lineHeight: 1.5,
              }}
            >
              <div>{renderFormattedText(m.text)}</div>
              {m.meta && (
                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    marginTop: 6,
                    color: 'var(--accent-emerald)',
                  }}
                >
                  {m.meta}
                </div>
              )}
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="banner banner-error" style={{ marginBottom: 10 }}>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
          <input
            id="sim-message-input"
            type="text"
            className="input"
            placeholder="Escribe un mensaje como si fueras un cliente..."
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            disabled={sending}
          />
          <button
            id="btn-sim-send"
            type="submit"
            className="btn btn-emerald"
            disabled={sending || !inputMsg.trim()}
          >
            <Send size={15} />
            {sending ? '...' : 'Probar'}
          </button>
        </form>
      </div>
    </div>
  );
}
