import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Save,
  Send,
  Sparkles,
} from 'lucide-react';
import type { User } from 'firebase/auth';

interface InstagramStatus {
  targetHandle: string;
  tokenConfigured: boolean;
  accountIdConfigured: boolean;
  connected: boolean;
  error: string | null;
  cronConfigured: boolean;
  account: {
    id: string;
    username?: string;
    name?: string;
    followers_count?: number;
    media_count?: number;
    pageName?: string;
  } | null;
}

interface InstagramQueueItem {
  id: string;
  title: string;
  mediaType: 'REELS' | 'IMAGE';
  mediaUrl: string;
  caption: string;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  scheduledAt: string;
  publishedAt: string | null;
  igMediaId: string | null;
  permalink: string | null;
  lastError: string | null;
}

interface InstagramMarketingProps {
  user: User;
}

export function InstagramMarketing({ user }: InstagramMarketingProps) {
  const [status, setStatus] = useState<InstagramStatus | null>(null);
  const [posts, setPosts] = useState<InstagramQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );
  const [drafts, setDrafts] = useState<
    Record<string, { caption: string; scheduledAt: string }>
  >({});

  // New item form
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'REELS' | 'IMAGE'>('REELS');
  const [newUrl, setNewUrl] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newSchedule, setNewSchedule] = useState(
    new Date(Date.now() + 86_400_000).toISOString().slice(0, 16)
  );
  const [creating, setCreating] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const headers = { Authorization: `Bearer ${token}` };
      const [statusRes, queueRes] = await Promise.all([
        fetch('/api/instagram/status', { headers }),
        fetch('/api/instagram/queue', { headers }),
      ]);
      if (statusRes.ok) {
        setStatus((await statusRes.json()) as InstagramStatus);
      }
      if (queueRes.ok) {
        const data = (await queueRes.json()) as { posts: InstagramQueueItem[] };
        setPosts(data.posts || []);
      }
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Error cargando Marketing IG.',
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleSave(post: InstagramQueueItem) {
    const draft = drafts[post.id];
    if (!draft) return;
    setBusyId(post.id);
    setFeedback(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/instagram/queue/${encodeURIComponent(post.id)}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          caption: draft.caption,
          scheduledAt: draft.scheduledAt,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar.');
      setFeedback({ kind: 'success', text: `Cambios guardados en "${post.title}".` });
      await loadAll();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Error al guardar.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handlePublishNow(post: InstagramQueueItem) {
    setBusyId(post.id);
    setFeedback(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/instagram/publish/${encodeURIComponent(post.id)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error publicando en Instagram.');
      setFeedback({
        kind: 'success',
        text: `¡Publicado en @${data.username || 'vortexiauy4'}! ${data.permalink ? data.permalink : ''}`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'No se pudo publicar.',
      });
      await loadAll();
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;
    setCreating(true);
    setFeedback(null);
    try {
      const token = await user.getIdToken();
      const isoSchedule = newSchedule.includes('T')
        ? `${newSchedule}:00-03:00`
        : new Date(Date.now() + 86_400_000).toISOString();
      const res = await fetch('/api/instagram/queue', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newTitle.trim(),
          mediaType: newType,
          mediaUrl: newUrl.trim(),
          caption: newCaption.trim(),
          scheduledAt: isoSchedule,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error agregando a la cola.');
      setNewTitle('');
      setNewUrl('');
      setNewCaption('');
      setFeedback({ kind: 'success', text: 'Contenido agregado a la cola de Instagram.' });
      await loadAll();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'No se pudo crear.',
      });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card" style={{ padding: 20 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} style={{ color: '#0d6e52' }} />
              <h3 style={{ margin: 0, fontSize: 18 }}>
                Publicador Automático de Instagram ({status?.targetHandle || '@vortexiauy4'})
              </h3>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: '#525b6a' }}>
              Reels verticales (.mp4 9:16) y posts de Vektor IA (Vortex IA) listos para
              publicarse en 1 clic o en piloto automático vía Instagram Graph API.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => void loadAll()}
            disabled={loading}
          >
            <RefreshCw size={14} />
            {loading ? 'Actualizando...' : 'Actualizar estado'}
          </button>
        </div>

        <div
          style={{
            marginTop: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 12,
          }}
        >
          <div className="metric-card">
            <span className="metric-label">Conexión Instagram API</span>
            <strong
              className="metric-value"
              style={{
                fontSize: 16,
                color: status?.connected ? '#0d6e52' : '#b45309',
              }}
            >
              {status?.connected
                ? `Conectado (@${status.account?.username || 'vortexiauy4'})`
                : status?.tokenConfigured
                  ? 'Revisar permisos'
                  : 'Falta Token IG'}
            </strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Piezas en Cola</span>
            <strong className="metric-value" style={{ fontSize: 16 }}>
              {posts.length} ({posts.filter((p) => p.mediaType === 'REELS').length} Reels ·{' '}
              {posts.filter((p) => p.mediaType === 'IMAGE').length} Posts)
            </strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Publicadas en Vivo</span>
            <strong className="metric-value" style={{ fontSize: 16, color: '#0d6e52' }}>
              {posts.filter((p) => p.status === 'published').length}
            </strong>
          </div>
        </div>

        {status?.error && (
          <div className="banner banner-error" style={{ marginTop: 14 }}>
            <span>Meta Instagram API: {status.error}</span>
          </div>
        )}
        {feedback && (
          <div
            className={`banner ${feedback.kind === 'error' ? 'banner-error' : 'banner-success'}`}
            style={{ marginTop: 14 }}
          >
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: 16,
        }}
      >
        {posts.map((post) => {
          const draft = drafts[post.id] || {
            caption: post.caption,
            scheduledAt: post.scheduledAt,
          };
          const isBusy = busyId === post.id;
          return (
            <article
              key={post.id}
              className="card"
              style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  className="badge"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  {post.mediaType === 'REELS' ? (
                    <Film size={13} />
                  ) : (
                    <ImageIcon size={13} />
                  )}
                  {post.mediaType === 'REELS' ? 'REEL 9:16' : 'POST'}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: 11,
                    padding: '3px 8px',
                    borderRadius: 999,
                    background:
                      post.status === 'published'
                        ? '#dcfce7'
                        : post.status === 'failed'
                          ? '#fee2e2'
                          : '#eef2f6',
                    color:
                      post.status === 'published'
                        ? '#166534'
                        : post.status === 'failed'
                          ? '#991b1b'
                          : '#334155',
                  }}
                >
                  {post.status}
                </span>
              </div>

              <strong style={{ fontSize: 15 }}>{post.title}</strong>

              <div
                style={{
                  borderRadius: 10,
                  overflow: 'hidden',
                  background: '#0b1019',
                  aspectRatio: post.mediaType === 'REELS' ? '9 / 12' : '4 / 3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {post.mediaType === 'REELS' ? (
                  <video
                    src={post.mediaUrl}
                    controls
                    muted
                    playsInline
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <img
                    src={post.mediaUrl}
                    alt={post.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: 12 }}>
                  Programado (hora Uruguay)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CalendarClock size={14} style={{ color: '#64748b' }} />
                  <input
                    type="text"
                    className="input"
                    style={{ fontSize: 12 }}
                    value={draft.scheduledAt}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [post.id]: { ...draft, scheduledAt: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: 12 }}>
                  Copy + Hashtags
                </label>
                <textarea
                  className="textarea"
                  rows={4}
                  style={{ fontSize: 12 }}
                  value={draft.caption}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [post.id]: { ...draft, caption: e.target.value },
                    }))
                  }
                />
              </div>

              {post.lastError && (
                <p style={{ margin: 0, fontSize: 12, color: '#b91c1c' }}>
                  Último error: {post.lastError}
                </p>
              )}

              {post.permalink && (
                <a
                  href={post.permalink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'center' }}
                >
                  <CheckCircle2 size={14} />
                  Ver publicado en Instagram
                  <ExternalLink size={13} />
                </a>
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                  disabled={isBusy}
                  onClick={() => void handleSave(post)}
                >
                  <Save size={14} />
                  Guardar
                </button>
                <button
                  type="button"
                  className="btn btn-emerald btn-sm"
                  style={{ flex: 1 }}
                  disabled={isBusy || !status?.connected}
                  title={
                    status?.connected
                      ? 'Publicar ahora mismo en @vortexiauy4'
                      : 'Conecta primero el token de Instagram para publicar'
                  }
                  onClick={() => void handlePublishNow(post)}
                >
                  <Send size={14} />
                  {isBusy ? 'Publicando...' : 'Publicar ahora'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <form className="card" style={{ padding: 20 }} onSubmit={(e) => void handleCreate(e)}>
        <h4 style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Plus size={16} />
          Agregar nuevo Reel o Post a la cola de @vortexiauy4
        </h4>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Título interno</label>
            <input
              type="text"
              className="input"
              placeholder="Ej. Reel #04 — Caso real de ahorro en facturas"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Formato</label>
            <select
              className="select"
              value={newType}
              onChange={(e) => setNewType(e.target.value as 'REELS' | 'IMAGE')}
            >
              <option value="REELS">Reel vertical (.mp4)</option>
              <option value="IMAGE">Post de imagen (.jpg / .png)</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">URL pública HTTPS del video o imagen</label>
            <input
              type="url"
              className="input"
              placeholder="https://..."
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Fecha y hora programada (Uruguay)</label>
            <input
              type="datetime-local"
              className="input"
              value={newSchedule}
              onChange={(e) => setNewSchedule(e.target.value)}
            />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Texto del post + hashtags</label>
          <textarea
            className="textarea"
            rows={3}
            placeholder="Escribí el copy con CTA al WhatsApp +598 97 973 221..."
            value={newCaption}
            onChange={(e) => setNewCaption(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={creating}>
          <Plus size={15} />
          {creating ? 'Guardando...' : 'Agregar a la cola programada'}
        </button>
      </form>
    </div>
  );
}
