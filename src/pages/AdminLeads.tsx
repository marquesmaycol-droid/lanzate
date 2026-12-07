import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Download, Lock, RefreshCw, Search, Users, Briefcase, ExternalLink, ArrowLeft } from 'lucide-react';

interface LeadsResponse {
  creators: any[];
  campaigns: any[];
  totals: {
    creators: number;
    campaigns: number;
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
  const [activeTab, setActiveTab] = useState<'campaigns' | 'creators'>('campaigns');
  const [search, setSearch] = useState('');
  const [data, setData] = useState<LeadsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeads = async (keyToUse: string) => {
    if (!keyToUse) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/leads', {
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
    } catch {
      setError('Error de conexión con el servidor.');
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

  if (adminKey && loading && !data) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] p-4 sm:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="h-24 rounded-3xl bg-gray-200/70 animate-pulse" />
          <div className="h-12 w-72 rounded-2xl bg-gray-200/60 animate-pulse" />
          <div className="h-72 rounded-3xl bg-gray-200/70 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!adminKey || !data) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#E5E7EB] p-8">
          <div className="w-12 h-12 rounded-2xl bg-[#F8F3FC] text-[#5C2483] flex items-center justify-center mb-4">
            <Lock size={22} />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1E1E24] mb-1">Panel de Leads</h1>
          <p className="text-sm text-gray-500 mb-6">
            Ingresa tu clave de administrador (`ADMIN_KEY`) para ver campañas y creadores registrados.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Clave de administrador"
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#5B21B6]/20 focus:border-[#5B21B6]"
            />
            {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading || !keyInput.trim()}
              className="w-full py-3 rounded-2xl bg-[#5B21B6] text-white font-bold text-sm hover:bg-[#4C1D95] disabled:opacity-50 transition-colors"
            >
              {loading ? 'Verificando...' : 'Entrar al panel'}
            </button>
          </form>
          <div className="mt-6 text-center">
            <Link to="/" className="text-xs font-semibold text-gray-500 hover:text-[#5B21B6]">
              Volver a la landing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#1E1B4B] p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div>
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#5B21B6] mb-2">
              <ArrowLeft size={14} /> Volver al inicio
            </Link>
            <h1 className="text-2xl font-extrabold">Leads Manuales — Lánzate</h1>
            <p className="text-sm text-gray-500">
              {data.totals.campaigns} campañas · {data.totals.creators} creadores registrados
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void fetchLeads(adminKey)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold hover:bg-gray-50"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Actualizar
            </button>
            <a
              href={`/api/admin/leads/export?type=${activeTab}&key=${encodeURIComponent(adminKey)}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl lanzate-gradient text-white text-sm font-semibold hover:opacity-95"
            >
              <Download size={15} /> Exportar CSV
            </a>
          </div>
        </header>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex bg-white p-1 rounded-2xl border border-[#E5E7EB] shadow-sm">
            <button
              onClick={() => setActiveTab('campaigns')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                activeTab === 'campaigns' ? 'bg-[#ED1E79] text-white' : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <Briefcase size={16} /> Campañas ({data.totals.campaigns})
            </button>
            <button
              onClick={() => setActiveTab('creators')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                activeTab === 'creators' ? 'bg-[#5C2483] text-white' : 'text-[#52525B] hover:text-[#1E1E24]'
              }`}
            >
              <Users size={16} /> Creadores ({data.totals.creators})
            </button>
          </div>

          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, ciudad, rubro..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#5B21B6]/20"
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-x-auto">
          {activeTab === 'campaigns' ? (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Emprendimiento</th>
                  <th className="px-5 py-3.5">Rubro / Región</th>
                  <th className="px-5 py-3.5">Presupuesto</th>
                  <th className="px-5 py-3.5">Plataformas</th>
                  <th className="px-5 py-3.5">Contacto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-gray-400">
                      No hay solicitudes de campaña registradas todavía.
                    </td>
                  </tr>
                ) : (
                  filteredCampaigns.map((c) => {
                    const waUrl = formatWhatsAppUrl(c.contact_whatsapp);
                    return (
                      <tr key={c.id} className="hover:bg-gray-50/60">
                        <td className="px-5 py-4">
                          <div className="font-bold">{c.brand_name || c.title}</div>
                          {c.brand_social && <div className="text-xs text-gray-500">{c.brand_social}</div>}
                        </td>
                        <td className="px-5 py-4">
                          <div>{c.product_service || c.category || '-'}</div>
                          <div className="text-xs text-gray-500">{c.region || '-'}</div>
                        </td>
                        <td className="px-5 py-4 font-semibold">S/ {c.estimated_budget ?? '-'}</td>
                        <td className="px-5 py-4 text-xs text-gray-600">
                          {Array.isArray(c.target_platforms) ? c.target_platforms.join(', ') : '-'}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1">
                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline"
                              >
                                {c.contact_whatsapp} <ExternalLink size={12} />
                              </a>
                            ) : (
                              <span>{c.contact_whatsapp || '-'}</span>
                            )}
                            {c.contact_email && <span className="text-xs text-gray-500">{c.contact_email}</span>}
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
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3.5">Creador</th>
                  <th className="px-5 py-3.5">Nicho / Región</th>
                  <th className="px-5 py-3.5">Seguidores</th>
                  <th className="px-5 py-3.5">Tarifa</th>
                  <th className="px-5 py-3.5">Contacto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCreators.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-gray-400">
                      No hay creadores registrados todavía.
                    </td>
                  </tr>
                ) : (
                  filteredCreators.map((cr) => {
                    const waUrl = formatWhatsAppUrl(cr.whatsapp);
                    return (
                      <tr key={cr.id} className="hover:bg-gray-50/60">
                        <td className="px-5 py-4">
                          <div className="font-bold">{cr.name}</div>
                          <div className="text-xs text-gray-500">@{cr.handle}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div>{cr.specialty || '-'}</div>
                          <div className="text-xs text-gray-500">{cr.location || '-'}</div>
                        </td>
                        <td className="px-5 py-4">{cr.followers || '-'}</td>
                        <td className="px-5 py-4 font-semibold">{cr.priceRange || '-'}</td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1">
                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline"
                              >
                                {cr.whatsapp} <ExternalLink size={12} />
                              </a>
                            ) : (
                              <span>{cr.whatsapp || '-'}</span>
                            )}
                            {cr.email && <span className="text-xs text-gray-500">{cr.email}</span>}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

