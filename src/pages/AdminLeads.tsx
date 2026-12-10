import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Download, Lock, RefreshCw, Search, Users, Briefcase, ExternalLink, ArrowLeft, ShieldCheck, CheckCircle2 } from 'lucide-react';
import AuthLoadingOverlay from '@shared/ui/AuthLoadingOverlay';
import { fetchWithTimeout } from '@shared/lib/fetchWithTimeout';

interface LeadsResponse {
  creators: any[];
  campaigns: any[];
  collaborations?: any[];
  totals: {
    creators: number;
    campaigns: number;
    collaborations?: number;
  };
}

function formatWhatsAppUrl(raw?: string): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 6) return null;
  return `https://wa.me/${digits}`;
}

export default function AdminLeads() {
  const [adminKey, setAdminKey] = useState<string>(() => sessionStorage.getItem('lanzate_admin_key') || '');
  const [keyInput, setKeyInput] = useState('');
  const [activeTab, setActiveTab] = useState<'campaigns' | 'creators' | 'escrow'>('campaigns');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [data, setData] = useState<LeadsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeads = async (keyToUse: string) => {
    if (!keyToUse) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchWithTimeout('/api/admin/leads', {
        headers: { 'x-admin-key': keyToUse },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'No se pudo autenticar.');
        if (res.status === 401) {
          sessionStorage.removeItem('lanzate_admin_key');
          setAdminKey('');
        }
        return;
      }
      sessionStorage.setItem('lanzate_admin_key', keyToUse);
      setAdminKey(keyToUse);
      setData(json.data);
    } catch (err: any) {
      setError(
        err?.name === 'AbortError'
          ? 'La conexión tardó demasiado. Intenta nuevamente.'
          : 'Error de conexión con el servidor.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminKey) {
      void fetchLeads(adminKey);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchLeads(keyInput.trim());
  };

  const handleExportCsv = async () => {
    if (!adminKey || exporting) return;
    setExporting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/leads/export?type=${encodeURIComponent(activeTab)}`, {
        headers: { 'x-admin-key': adminKey },
      });
      if (!res.ok) {
        setError('No se pudo exportar el archivo CSV.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lanzate-${activeTab}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError('Error de conexión al exportar CSV.');
    } finally {
      setExporting(false);
    }
  };

  const handleVerifyEscrow = async (collabId: string) => {
    if (!adminKey || verifyingId) return;
    setVerifyingId(collabId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/collaborations/${encodeURIComponent(collabId)}/verify-escrow`, {
        method: 'POST',
        headers: { 'x-admin-key': adminKey },
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.error || 'No se pudo validar el pago.');
        return;
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              collaborations: (prev.collaborations || []).map((c) =>
                c.id === collabId ? json.data : c
              ),
            }
          : prev
      );
    } catch {
      setError('Error de conexión al validar el pago Escrow.');
    } finally {
      setVerifyingId(null);
    }
  };

  const filteredCollaborations = useMemo(() => {
    const list = data?.collaborations || [];
    const q = search.trim().toLowerCase();
    const filtered = q
      ? list.filter((c) =>
          [c.brandName, c.creatorName, c.creatorHandle, c.paymentReference, c.escrowStatus]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q))
        )
      : list;
    return [...filtered].sort((a, b) => {
      const score = (s: string) => (s === 'pending_payment' ? 0 : s === 'verified' ? 1 : 2);
      return score(a.escrowStatus) - score(b.escrowStatus);
    });
  }, [data, search]);

  const filteredCampaigns = useMemo(() => {
    const list = data?.campaigns || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) =>
      [c.brand_name, c.product_service, c.region, c.contact_whatsapp, c.contact_email]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [data, search]);

  const filteredCreators = useMemo(() => {
    const list = data?.creators || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) =>
      [c.name, c.handle, c.location, c.specialty, c.whatsapp, c.email]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [data, search]);

  if (!adminKey || !data) {
    return (
      <>
        <AuthLoadingOverlay visible={loading && !data} role="influencer" />
        <div className="min-h-screen bg-[#FAFBFD] flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#E5E7EB] p-8">
          <div className="w-12 h-12 rounded-2xl bg-[#F5EFFA] text-[#5C2483] flex items-center justify-center mb-4">
            <Lock size={22} />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1E1E24] mb-1">Panel de Leads</h1>
          <p className="text-sm text-[#52525B] mb-6">
            Ingresa tu clave de acceso de equipo para ver campañas y creadores registrados.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-key-input" className="block text-xs font-bold text-[#1E1E24] mb-1.5">
                Clave de acceso
              </label>
              <input
                id="admin-key-input"
                name="adminKey"
                type="password"
                autoComplete="current-password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Ingresa la clave del equipo"
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F9] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
              />
            </div>
            {error && <p role="alert" className="text-sm text-rose-600 font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading || !keyInput.trim()}
              className="w-full min-h-[44px] py-3 rounded-2xl bg-[#5C2483] text-white font-bold text-sm hover:bg-[#4A1C6B] disabled:bg-[#E5E7EB] disabled:text-[#52525B] disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {loading ? 'Verificando...' : 'Entrar al panel'}
            </button>
          </form>
          <div className="mt-6 text-center">
            <Link to="/" className="inline-flex items-center min-h-[44px] px-3 text-xs font-semibold text-[#52525B] hover:text-[#5C2483]">
              Volver a la landing
            </Link>
          </div>
        </div>
      </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#1E1E24] p-4 sm:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E5E7EB] shadow-sm">
          <div>
            <Link to="/" className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 text-xs font-semibold text-[#52525B] hover:text-[#5C2483] mb-1">
              <ArrowLeft size={14} /> Volver al inicio
            </Link>
            <h1 className="text-2xl font-extrabold text-[#1E1E24]">Leads Manuales — Lánzate</h1>
            <p className="text-sm text-[#52525B]">
              {data.totals.campaigns} campañas · {data.totals.creators} creadores registrados
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchLeads(adminKey)}
              className="inline-flex items-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2.5 rounded-xl border border-[#E5E7EB] text-sm font-semibold text-[#1E1E24] hover:bg-[#F7F7F9] cursor-pointer"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Actualizar
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExportCsv()}
              className="inline-flex items-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2.5 rounded-xl lanzate-gradient text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              <Download size={15} /> {exporting ? 'Exportando...' : 'Exportar CSV'}
            </button>
          </div>
        </header>

        {error && (
          <p role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-2.5">
            {error}
          </p>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex bg-white p-1 rounded-2xl border border-[#E5E7EB] shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('campaigns')}
              className={`inline-flex items-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'campaigns' ? 'bg-[#ED1E79] text-white' : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <Briefcase size={16} /> Campañas ({data.totals.campaigns})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('creators')}
              className={`inline-flex items-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'creators' ? 'bg-[#5C2483] text-white' : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <Users size={16} /> Creadores ({data.totals.creators})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('escrow')}
              className={`inline-flex items-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'escrow' ? 'bg-emerald-600 text-white' : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <ShieldCheck size={16} /> Pagos Escrow ({(data.collaborations || []).length})
            </button>
          </div>

          <div className="relative w-full sm:w-80">
            <label htmlFor="admin-leads-search" className="sr-only">
              Buscar leads
            </label>
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52525B]" />
            <input
              id="admin-leads-search"
              name="search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, ciudad, rubro..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#E5E7EB] text-sm text-[#1E1E24] focus:outline-none focus:ring-2 focus:ring-[#5C2483]/20 focus:border-[#5C2483]"
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm overflow-x-auto">
          {activeTab === 'campaigns' ? (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F7F9] text-xs uppercase text-[#52525B]">
                <tr>
                  <th className="px-5 py-3.5">Emprendimiento</th>
                  <th className="px-5 py-3.5">Rubro / Región</th>
                  <th className="px-5 py-3.5">Presupuesto</th>
                  <th className="px-5 py-3.5">Plataformas</th>
                  <th className="px-5 py-3.5">Contacto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]/60">
                {filteredCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-[#52525B] font-medium">
                      No hay solicitudes de campaña registradas todavía.
                    </td>
                  </tr>
                ) : (
                  filteredCampaigns.map((c) => {
                    const waUrl = formatWhatsAppUrl(c.contact_whatsapp);
                    return (
                      <tr key={c.id} className="hover:bg-[#FAFBFD]">
                        <td className="px-5 py-4">
                          <div className="font-bold text-[#1E1E24]">{c.brand_name || c.title}</div>
                          {c.brand_social && <div className="text-xs text-[#52525B]">{c.brand_social}</div>}
                        </td>
                        <td className="px-5 py-4">
                          <div>{c.product_service || c.category || '-'}</div>
                          <div className="text-xs text-[#52525B]">{c.region || '-'}</div>
                        </td>
                        <td className="px-5 py-4 font-semibold tabular-nums">S/ {c.estimated_budget ?? '-'}</td>
                        <td className="px-5 py-4 text-xs text-[#52525B]">
                          {Array.isArray(c.target_platforms) ? c.target_platforms.join(', ') : '-'}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1">
                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[#047857] font-semibold hover:underline"
                              >
                                {c.contact_whatsapp} <ExternalLink size={12} />
                              </a>
                            ) : (
                              <span>{c.contact_whatsapp || '-'}</span>
                            )}
                            {c.contact_email && <span className="text-xs text-[#52525B]">{c.contact_email}</span>}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : activeTab === 'creators' ? (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F7F9] text-xs uppercase text-[#52525B]">
                <tr>
                  <th className="px-5 py-3.5">Creador / Red privada</th>
                  <th className="px-5 py-3.5">Nicho / Región</th>
                  <th className="px-5 py-3.5">Seguidores / Videos</th>
                  <th className="px-5 py-3.5">Tarifa / Cobro</th>
                  <th className="px-5 py-3.5">Contacto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]/60">
                {filteredCreators.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-[#52525B] font-medium">
                      No hay creadores registrados todavía.
                    </td>
                  </tr>
                ) : (
                  filteredCreators.map((cr) => {
                    const waUrl = formatWhatsAppUrl(cr.whatsapp);
                    return (
                      <tr key={cr.id} className="hover:bg-[#FAFBFD]">
                        <td className="px-5 py-4">
                          <div className="font-bold text-[#1E1E24]">{cr.name}</div>
                          <div className="text-xs text-[#5C2483] font-semibold">@{cr.handle}</div>
                          {cr.socialUrl && (
                            <a
                              href={cr.socialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#047857] hover:underline mt-0.5"
                            >
                              Ver red social <ExternalLink size={11} />
                            </a>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div>{cr.specialty || '-'}</div>
                          <div className="text-xs text-[#52525B]">{cr.location || '-'}</div>
                        </td>
                        <td className="px-5 py-4 tabular-nums">
                          <div>{cr.followers || '-'}</div>
                          <div className="text-xs text-[#52525B]">
                            {Array.isArray(cr.portfolioVideos) ? cr.portfolioVideos.length : 0} video(s) MP4
                          </div>
                        </td>
                        <td className="px-5 py-4 font-semibold tabular-nums">
                          <div>{cr.priceRange || '-'}</div>
                          {cr.payoutMethod && cr.payoutAccount && (
                            <div className="text-xs text-[#5C2483]">
                              {cr.payoutMethod}: {cr.payoutAccount}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1">
                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[#047857] font-semibold hover:underline"
                              >
                                {cr.whatsapp} <ExternalLink size={12} />
                              </a>
                            ) : (
                              <span>{cr.whatsapp || '-'}</span>
                            )}
                            {cr.email && <span className="text-xs text-[#52525B]">{cr.email}</span>}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F7F9] text-xs uppercase text-[#52525B]">
                <tr>
                  <th className="px-5 py-3.5">Marca / Campaña</th>
                  <th className="px-5 py-3.5">Creador</th>
                  <th className="px-5 py-3.5">Monto</th>
                  <th className="px-5 py-3.5">Comprobante / Referencia</th>
                  <th className="px-5 py-3.5">Estado Escrow</th>
                  <th className="px-5 py-3.5">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]/60">
                {filteredCollaborations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#52525B] font-medium">
                      No hay colaboraciones ni pagos Escrow registrados todavía.
                    </td>
                  </tr>
                ) : (
                  filteredCollaborations.map((col) => (
                    <tr key={col.id} className="hover:bg-[#FAFBFD]">
                      <td className="px-5 py-4 font-bold text-[#1E1E24]">{col.brandName}</td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-[#1E1E24]">{col.creatorName}</div>
                        <div className="text-xs text-[#5C2483] font-semibold">@{col.creatorHandle}</div>
                      </td>
                      <td className="px-5 py-4 font-bold tabular-nums">
                        S/ {Number(col.agreedPrice || 0).toLocaleString('es-PE')}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#52525B]">
                        {col.paymentReference ? (
                          <span className="font-mono font-bold text-[#1E1E24] bg-[#F7F7F9] px-2 py-1 rounded">
                            {col.paymentReference}
                          </span>
                        ) : (
                          <span>Sin comprobante aún</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            col.escrowStatus === 'verified' || col.escrowStatus === 'released'
                              ? 'bg-emerald-50 text-emerald-700'
                              : col.escrowStatus === 'pending_payment'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-[#F7F7F9] text-[#52525B]'
                          }`}
                        >
                          {col.escrowStatus === 'pending_payment' && 'Pendiente de validar'}
                          {col.escrowStatus === 'verified' && 'Verificado · Identidad abierta'}
                          {col.escrowStatus === 'released' && 'Pago liberado'}
                          {(col.escrowStatus === 'pending' || col.escrowStatus === 'reserved') && col.escrowStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {col.escrowStatus === 'pending_payment' ? (
                          <button
                            type="button"
                            disabled={verifyingId === col.id}
                            onClick={() => void handleVerifyEscrow(col.id)}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 size={13} />
                            <span>{verifyingId === col.id ? 'Validando...' : 'Validar pago'}</span>
                          </button>
                        ) : (
                          <span className="text-xs text-[#71717A] font-medium">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
