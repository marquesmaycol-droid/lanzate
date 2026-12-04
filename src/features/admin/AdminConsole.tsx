import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Search, 
  Download, 
  Trash2, 
  ExternalLink, 
  Lock, 
  Unlock, 
  Users, 
  Briefcase, 
  DollarSign, 
  TrendingUp, 
  Smartphone, 
  Mail, 
  RefreshCw,
  Sparkles,
  MapPin,
  Filter
} from 'lucide-react';
import Button from '@shared/ui/Button';

interface AdminConsoleProps {
  isOpen: boolean;
  onClose: () =>void;
  onRegisterCreator?: () =>void;
  onRegisterPyme?: () =>void;
  setRole: (role: 'entrepreneur' | 'influencer') =>void;
}

export default function AdminConsole({ isOpen, onClose, onRegisterCreator, onRegisterPyme, setRole }: AdminConsoleProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loggedInType, setLoggedInType] = useState<'pyme' | 'creador' | 'admin' | null>(null);
  const [loginTab, setLoginTab] = useState<'pyme' | 'creador' | 'admin'>('pyme');
  
  // Login input fields
  const [pymeWhatsapp, setPymeWhatsapp] = useState('');
  const [creatorHandle, setCreatorHandle] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Session details if logged in as Creador / PYME
  const [currentSessionUser, setCurrentSessionUser] = useState<any>(null);
  
  // Real database states
  const [dbCreators, setDbCreators] = useState<any[]>([]);
  const [dbCampaigns, setDbCampaigns] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'creators' | 'campaigns'>('creators');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [selectedCampaignMetadata, setSelectedCampaignMetadata] = useState<any>(null);
  
  // Toast notifications state
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() =>setToast(null), 3000);
  };

  // Fetch data from real backend database
  const fetchDatabase = async () => {
    setLoading(true);
    try {
      const creRes = await fetch('/api/creators');
      const camRes = await fetch('/api/campaigns');
      
      if (creRes.ok && camRes.ok) {
        const creData = await creRes.json();
        const camData = await camRes.json();
        
        setDbCreators(creData.creators || []);
        setDbCampaigns(camData.campaigns || []);
      }
    } catch (e) {
      console.error('Error fetching database:', e);
      showToast('Error al conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDatabase();
    }
  }, [isOpen]);

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    setLoggedInType(null);
    setCurrentSessionUser(null);
    setPymeWhatsapp('');
    setCreatorHandle('');
    setPassword('');
    setErrorMsg('');
    showToast('Sesión cerrada correctamente.');
  };

  // Handle PYME Login submission
  const handlePymeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    const inputDigits = pymeWhatsapp.trim().replace(/\D/g, '');
    if (!inputDigits) {
      setErrorMsg('Por favor ingresa un número de WhatsApp válido.');
      return;
    }

    // Try finding in campaigns database
    const foundCampaign = dbCampaigns.find(c => {
      const campDigits = (c.whatsapp || '').replace(/\D/g, '');
      return campDigits.includes(inputDigits) || inputDigits.includes(campDigits);
    });

    if (foundCampaign) {
      setCurrentSessionUser(foundCampaign);
      setLoggedInType('pyme');
      setIsAuthenticated(true);
      showToast('¡Bienvenido! Campaña cargada con éxito. ');
    } else {
      setErrorMsg('No encontramos ninguna campaña activa registrada bajo este número.');
    }
  };

  // Handle Creator Login submission
  const handleCreatorLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const targetHandle = creatorHandle.trim().toLowerCase().replace('@', '');
    if (!targetHandle) {
      setErrorMsg('Por favor ingresa tu usuario o handle de red social.');
      return;
    }

    // Search in DB creators
    let foundCreator = dbCreators.find(c => (c.handle || '').toLowerCase().replace('@', '') === targetHandle);

    // Fallback: search in [] list
    if (!foundCreator) {
      foundCreator = [].find(c => (c.handle || '').toLowerCase().replace('@', '') === targetHandle);
    }

    if (foundCreator) {
      setCurrentSessionUser(foundCreator);
      setLoggedInType('creador');
      setIsAuthenticated(true);
      showToast(`¡Hola! Perfil de Creador cargado con éxito. `);
    } else {
      setErrorMsg('El usuario especificado no está registrado en el marketplace.');
    }
  };

  // Handle Master Admin Login submission
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (password.trim() === 'admin' || password.trim() === 'lanzate2026') {
      setLoggedInType('admin');
      setIsAuthenticated(true);
      setErrorMsg('');
      showToast('Sesión administrativa iniciada.');
    } else {
      setErrorMsg('Contraseña incorrecta. Pista: lanzate2026');
    }
  };

  // Delete creator
  const handleDeleteCreator = async (id: string, name: string) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar permanentemente a ${name} de la base de datos?`)) {
      return;
    }
    try {
      const res = await fetch('/api/delete-creator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        setDbCreators(prev =>prev.filter(c =>c.id !== id));
        // Remove from local storage fallback as well
        try {
          const lLocal = localStorage.getItem('lanzate_registered_influencers');
          if (lLocal) {
            const listObj = JSON.parse(lLocal);
            const listFiltered = listObj.filter((c: any) =>c.id !== id);
            localStorage.setItem('lanzate_registered_influencers', JSON.stringify(listFiltered));
          }
        } catch (err) {}
        showToast(` ${name} ha sido eliminado con éxito.`);
      }
    } catch (err) {
      showToast('No se pudo completar la solicitud.');
    }
  };

  // Delete campaign
  const handleDeleteCampaign = async (id: string, category: string) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar la propuesta de campaña para ${category}?`)) {
      return;
    }
    try {
      const res = await fetch('/api/delete-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        setDbCampaigns(prev =>prev.filter(c =>c.id !== id));
        showToast('Campaña eliminada con éxito.');
      }
    } catch (err) {
      showToast('No se pudo eliminar.');
    }
  };

  // Export to CSV Function
  const handleExportCSV = (type: 'creators' | 'campaigns') => {
    let headers: string[] = [];
    let rows: any[] = [];
    let filename = '';

    if (type === 'creators') {
      headers = ['ID', 'Nombre', 'Usuario', 'Ubicación', 'Especialidad', 'Seguidores', 'Tarifa (S/.)', 'Plataformas', 'Timestamp'];
      rows = dbCreators.map(c => [
        c.id,
        c.name,
        `@${c.handle}`,
        c.location,
        c.specialty,
        c.followersNum || c.followers,
        c.priceMin,
        c.platforms?.join(', '),
        new Date(parseInt(c.id.split('-')[1]) || Date.now()).toLocaleString()
      ]);
      filename = 'creadores_registrados_lanzate.csv';
    } else {
      headers = ['ID', 'Categoría', 'Ubicación', 'Presupuesto Enves', 'WhatsApp Contacto', 'Público Objetivo', 'Creadores Elegidos', 'Fecha'];
      rows = dbCampaigns.map(c => [
        c.id,
        c.category,
        c.location,
        `S/. ${c.budget}`,
        c.whatsapp || 'No especificado',
        c.targetAudience,
        c.selectedCreatorIds?.join(', ') || 'N/A',
        new Date(c.date || Date.now()).toLocaleString()
      ]);
      filename = 'campanas_pymes_lanzate.csv';
    }

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(','), ...rows.map(e =>e.map((val: any) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Descarga de base de datos completada.');
  };

  // Stats computation
  const stats = useMemo(() => {
    // Escrow calculation: sum of budgets
    const totalCampaignBudget = dbCampaigns.reduce((sum, item) =>sum + (Number(item.budget) || 0), 0);
    const avgBudget = dbCampaigns.length >0 ? Math.round(totalCampaignBudget / dbCampaigns.length) : 0;
    
    // Followers sum of newly registered creators
    const totalReachedFollowers = dbCreators.reduce((sum, item) =>sum + (Number(item.followersNum) || 0), 0) + [].reduce((s, i) =>s + i.followersNum, 0);

    return {
      totalCreators: dbCreators.length + [].length,
      newCreators: dbCreators.length,
      totalCampaigns: dbCampaigns.length,
      totalEscrow: totalCampaignBudget,
      avgBudget,
      totalReachedFollowers: totalReachedFollowers >= 1000000 
        ? `${(totalReachedFollowers / 1000000).toFixed(1)}M` 
        : `${(totalReachedFollowers / 1000).toFixed(0)}K`
    };
  }, [dbCreators, dbCampaigns]);

  // Filtering Logic
  const filteredCreators = useMemo(() => {
    return dbCreators.filter(creator => {
      const matchSearch = 
        creator.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        creator.handle.toLowerCase().includes(searchTerm.toLowerCase()) || 
        creator.specialty.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchCategory = categoryFilter === 'Todas' || creator.specialty === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [dbCreators, searchTerm, categoryFilter]);

  const filteredCampaigns = useMemo(() => {
    return dbCampaigns.filter(camp => {
      const matchSearch = 
        camp.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
        camp.location.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (camp.whatsapp && camp.whatsapp.includes(searchTerm));
      
      const matchCategory = categoryFilter === 'Todas' || camp.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [dbCampaigns, searchTerm, categoryFilter]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[150] bg-[#1a052e]/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      {/* Toast alert */}
      {toast && (
        <div className="fixed top-8 left-1/2 transform -translate-x-1/2 z-[200] bg-airbnb-dark text-white text-xs font-bold px-4 py-3 rounded-full shadow-2xl border border-white/10 flex items-center gap-2 animate-bounce">
          <span>{toast}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="bg-[#FFFDF9] w-full max-w-6xl rounded-[32px] border border-[#EDEAE0] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-left relative animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 md:p-8 bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#F43F5E] text-white flex justify-between items-center shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 rounded-full text-[10px] font-black uppercase tracking-wider mb-2">
              {loggedInType === 'admin' ? 'Consola de Asesor Lánzate.pe' : loggedInType === 'pyme' ? 'Portal de Campaña PYME' : loggedInType === 'creador' ? 'Portal de Creador de Contenido' : 'Acceso Seguro Lánzate'}
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight leading-none flex items-center gap-2">
              {loggedInType === 'admin' ? 'Consola de Control Lánzate.pe' : loggedInType === 'pyme' ? `Campaña: ${currentSessionUser?.category || 'Cusco PYME'}` : loggedInType === 'creador' ? `Hola, ${currentSessionUser?.name || 'Creador'}` : 'Iniciar Sesión'}
            </h2>
            <p className="text-purple-100 text-[11px] md:text-xs font-semibold mt-1">
              {loggedInType === 'admin' ? 'Administras los registros de creadores de Cusco/Perú y campañas de emprendimientos.' : loggedInType === 'pyme' ? 'Sigue la validación de tu presupuesto y conexión con creadores de Cusco.' : loggedInType === 'creador' ? 'Aquí puedes ver el estado verificado de tu portafolio y ver ofertas de marcas.' : 'Empieza a gestionar tus campañas o perfiles de creadores en Cusco.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <button 
                type="button"
                onClick={handleLogout} 
                className="text-white hover:text-rose-100 bg-white/15 hover:bg-white/25 transition-all font-black text-[11px] uppercase tracking-wider px-4 py-2 rounded-xl cursor-pointer"
              >
                Cerrar sesión
              </button>
            )}
            <button 
              type="button" 
              onClick={onClose} 
              className="p-2 md:p-3 bg-white/10 hover:bg-white/20 transition-all rounded-full hover:scale-105"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Auth Gateway Screen if NOT logged in */}
        {!isAuthenticated ? (
          <div className="p-8 md:p-14 w-full max-w-lg mx-auto flex flex-col items-center space-y-6 overflow-y-auto">
            
            {/* Tab selector */}
            <div className="w-full flex bg-[#F5F3FF]/80 p-1.5 rounded-2xl border border-purple-100/50 gap-1 mb-2">
              <button 
                type="button"
                onClick={() => { setLoginTab('pyme'); setErrorMsg(''); }}
                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${loginTab === 'pyme' ? 'bg-gradient-to-r from-[#F43F5E] to-[#E11D48] text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
              >
                <span>Soy PYME</span>
                <span className="text-[9px] font-semibold opacity-80">(Tengo Campaña)</span>
              </button>
              <button 
                type="button"
                onClick={() => { setLoginTab('creador'); setErrorMsg(''); }}
                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${loginTab === 'creador' ? 'bg-gradient-to-r from-[#7C3AED] to-[#5B21B6] text-white shadow-md' : 'text-gray-555 hover:text-gray-700 hover:bg-gray-50'}`}
              >
                <span>Soy Creador</span>
                <span className="text-[9px] font-semibold opacity-80">(Marketplace)</span>
              </button>
              <button 
                type="button"
                onClick={() => { setLoginTab('admin'); setErrorMsg(''); }}
                className={`px-4 py-3 text-xs font-black rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${loginTab === 'admin' ? 'bg-purple-800 text-white shadow-md' : 'text-gray-400 hover:text-gray-650'}`}
              >
                <span>Asesor</span>
                <span className="text-[9px] font-semibold opacity-80">(Maestro)</span>
              </button>
            </div>

            {/* TAB CONTENT: PYME */}
            {loginTab === 'pyme' && (
              <form onSubmit={handlePymeLogin} className="w-full space-y-5 text-center">
                <div className="w-14 h-14 bg-rose-50 text-[#F43F5E] rounded-2xl flex items-center justify-center shadow-xs mx-auto mb-2">
                   <Briefcase size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-airbnb-dark leading-none">Buscar mi campaña PYME</h3>
                  <p className="text-xs text-gray-400 font-semibold mt-1.5 max-w-sm mx-auto leading-relaxed">
                    Ingresa el número de WhatsApp que utilizaste al lanzar tu propuesta para ver el estado en tiempo real.
                  </p>
                </div>
                <div className="space-y-3">
                  <input 
                    type="tel" 
                    required 
                    placeholder="Ej. 984123456" 
                    className="w-full h-14 px-5 rounded-2xl bg-[#FAF8F4] border border-[#EDEAE0] outline-none text-center font-bold text-airbnb-dark text-lg focus:border-rose-500 transition-colors"
                    value={pymeWhatsapp}
                    onChange={(e) =>setPymeWhatsapp(e.target.value)}
                  />
                  {errorMsg && (
                    <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-[11.5px] font-bold text-[#F43F5E] leading-relaxed">
                      {errorMsg}
                    </div>
                  )}
                  <Button type="submit"className="w-full h-14 bg-[#F43F5E] hover:bg-[#E11D48] text-white font-black rounded-2xl uppercase text-xs tracking-wider">
                     Buscar campaña activa
                  </Button>
                </div>

                <div className="pt-4 border-t border-[#EDEAE0]">
                  <p className="text-xs text-gray-500 font-semibold">¿Aún no has creado tu campaña en Cusco?</p>
                  <button
                    type="button"
                    onClick={() => {
                        onClose();
                        if (onRegisterPyme) onRegisterPyme();
                    }}
                    className="mt-2 text-xs font-black text-[#7C3AED] hover:underline cursor-pointer"
                  >
                     Lanzar mi campaña ahora (Crear Mi Cuenta)
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: CREADOR */}
            {loginTab === 'creador' && (
              <form onSubmit={handleCreatorLogin} className="w-full space-y-5 text-center">
                <div className="w-14 h-14 bg-violet-50 text-[#7C3AED] rounded-2xl flex items-center justify-center shadow-xs mx-auto mb-2">
                   <Users size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-airbnb-dark leading-none">Ingresar como Creador</h3>
                  <p className="text-xs text-gray-400 font-semibold mt-1.5 max-w-sm mx-auto leading-relaxed">
                    Ingresa tu usuario de Instagram o TikTok (handle) con el que te registraste en Lánzate.pe
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="relative">
                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-450 font-black text-lg">@</span>
                    <input 
                      type="text" 
                      required 
                      placeholder="usuario_cusco" 
                      className="w-full h-14 pl-11 pr-5 rounded-2xl bg-[#FAF8F4] border border-[#EDEAE0] outline-none text-left font-bold text-airbnb-dark text-lg focus:border-purple-600 transition-colors"
                      value={creatorHandle}
                      onChange={(e) =>setCreatorHandle(e.target.value)}
                    />
                  </div>
                  {errorMsg && (
                    <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-[11.5px] font-bold text-[#F43F5E] leading-relaxed">
                      {errorMsg}
                    </div>
                  )}
                  <Button type="submit"className="w-full h-14 bg-[#7C3AED] hover:bg-[#5B21B6] text-white font-black rounded-2xl uppercase text-xs tracking-wider">
                     Acceder a mi Portafolio
                  </Button>
                </div>

                <div className="pt-4 border-t border-[#EDEAE0]">
                  <p className="text-xs text-gray-500 font-semibold">¿Quieres unirte como creador de Cusco?</p>
                  <button
                    type="button"
                    onClick={() => {
                        onClose();
                        if (onRegisterCreator) onRegisterCreator();
                    }}
                    className="mt-2 text-xs font-black text-[#5B21B6] hover:underline cursor-pointer"
                  >
                     Postular como creador (Crear Mi Cuenta Creador)
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: ADMIN */}
            {loginTab === 'admin' && (
              <form onSubmit={handleAdminLogin} className="w-full space-y-5 text-center">
                <div className="w-14 h-14 bg-purple-50 text-purple-700 rounded-2xl flex items-center justify-center shadow-xs mx-auto mb-2">
                   <Lock size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-airbnb-dark leading-none">Consola de Asesor Gated</h3>
                  <p className="text-xs text-gray-400 font-semibold mt-1.5 max-w-sm mx-auto leading-relaxed">
                    Área reservada para auditores y asesores comerciales de Cusco. Clave maestra: <code className="font-mono bg-purple-50 px-1 py-0.5 rounded text-purple-700 font-bold">lanzate2026</code>
                  </p>
                </div>
                <div className="space-y-3">
                  <input 
                    type="password" 
                    required 
                    placeholder="Escribe la clave (lanzate2026)" 
                    className="w-full h-14 px-5 rounded-2xl bg-[#FAF8F4] border border-[#EDEAE0] outline-none text-center font-bold text-airbnb-dark text-lg focus:border-purple-600 transition-colors"
                    value={password}
                    onChange={(e) =>setPassword(e.target.value)}
                  />
                  {errorMsg && (
                    <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-[11.5px] font-bold text-[#F43F5E] leading-relaxed">
                      {errorMsg}
                    </div>
                  )}
                  <Button type="submit"className="w-full h-14 bg-purple-850 hover:bg-purple-950 text-white font-black rounded-2xl uppercase text-xs tracking-wider">
                     Acceso Maestro
                  </Button>
                </div>
              </form>
            )}

          </div>
        ) : (
          /* AUTHENTICATED ADMIN CONSOLE PANEL OR CUSTOM USER PANELS */
          <div className="flex-1 flex flex-col min-h-0 bg-[#FAF8F5] overflow-y-auto">
            
            {/* CASE A: PYME LOGGED IN DASHBOARD */}
            {loggedInType === 'pyme' && (
              <div className="p-6 md:p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Campaign Summary Card */}
                  <div className="md:col-span-2 bg-white rounded-3xl p-6 border border-[#EDEAE0] shadow-sm space-y-6">
                    <div className="flex justify-between items-start border-b border-gray-100 pb-4">
                      <div>
                        <span className="text-[10px] bg-rose-50 font-black uppercase text-[#F43F5E] px-2.5 py-1 rounded-full border border-rose-100">
                          Cusco, {currentSessionUser?.location || 'General'}
                        </span>
                        <h4 className="text-xl font-black text-airbnb-dark mt-2.5">
                          Presupuesto de Campaña: S/. {currentSessionUser?.budget || '1,500'}
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-400 block font-bold">Fecha de Registro</span>
                        <span className="text-xs font-black text-airbnb-dark mt-1 block">
                          {currentSessionUser?.timestamp ? new Date(currentSessionUser.timestamp).toLocaleDateString() : 'Mayo 2026'}
                        </span>
                      </div>
                    </div>

                    {/* Stepper progress */}
                    <div>
                      <h5 className="text-xs font-black text-airbnb-dark uppercase tracking-wider mb-5">Estado de la Validación</h5>
                      <div className="relative pl-8 space-y-8 border-l border-gray-200 ml-3">
                        
                        {/* Step 1 */}
                        <div className="relative">
                          <span className="absolute -left-10 top-0.5 w-[18px] h-[18px] rounded-full bg-emerald-500 border-4 border-white shadow-sm flex items-center justify-center"></span>
                          <div>
                            <h6 className="text-[13px] font-black text-airbnb-dark">Propuesta recibida en el sistema</h6>
                            <p className="text-[11px] text-gray-400 font-semibold mt-0.5">Analizamos la segmentación de la marca para sugerir creadores de Cusco.</p>
                          </div>
                        </div>

                        {/* Step 2 */}
                        <div className="relative">
                          <span className="absolute -left-10 top-0.5 w-[18px] h-[18px] rounded-full bg-amber-500 border-4 border-white shadow-sm flex items-center justify-center animate-pulse"></span>
                          <div>
                            <h6 className="text-[13px] font-black text-airbnb-dark">Consolidación de tarifas de creadores (En Proceso)</h6>
                            <p className="text-[11px] text-gray-550 font-semibold mt-1 font-sans leading-relaxed">
                              Un asesor comercial está calculando los costos de video únicos basados en tu presupuesto de <span className="text-rose-600 font-black">S/. {currentSessionUser?.budget || '1,500'}</span>.
                              Te contactará de inmediato por WhatsApp al número <span className="text-purple-700 font-black">+{currentSessionUser?.whatsapp || 'verificado'}</span>para guiarte en el lanzamiento oficial de los videos.
                            </p>
                          </div>
                        </div>

                        {/* Step 3 */}
                        <div className="relative opacity-50">
                          <span className="absolute -left-10 top-0.5 w-[18px] h-[18px] rounded-full bg-gray-300 border-4 border-white shadow-sm flex items-center justify-center"></span>
                          <div>
                            <h6 className="text-[13px] font-black text-airbnb-dark">Lanzamiento oficial & Enlaces de Pago Escrow</h6>
                            <p className="text-[11px] text-gray-450 font-semibold mt-0.5">Firma de contrato digital y retención de fondos segura.</p>
                          </div>
                        </div>

                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-6 border-t border-gray-100">
                      <Button 
                        onClick={() => {
                          onClose();
                          if (onRegisterPyme) onRegisterPyme();
                        }}
                        variant="primary" 
                        className="text-xs font-black px-5 py-3 rounded-xl flex items-center gap-1.5"
                      >
                        <span></span>Ajustar filtros de mi campaña
                      </Button>
                      <a 
                        href={`https://wa.me/51984123456?text=Hola! Quiero consultar por mi campaña de Cusco de rubro ${encodeURIComponent(currentSessionUser?.category || '')} registrada en Lanzate`}
                        target="_blank" 
                        referrerPolicy="no-referrer"
                        className="inline-flex items-center justify-center gap-1.5 px-5 py-3 border border-[#EDEAE0] bg-[#FFFDF9] hover:bg-[#FAF8F5] font-black rounded-xl text-xs text-airbnb-dark transition-all shadow-3xs cursor-pointer"
                      >
                        <span className="text-emerald-500"></span>Chat Directo Comercial
                      </a>
                    </div>
                  </div>

                  {/* Right Side Info */}
                  <div className="space-y-6">
                    <div className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#EDEAE0] shadow-sm space-y-4">
                      <h5 className="text-xs font-black text-airbnb-dark uppercase tracking-wider">Creadores Seleccionados</h5>
                      <p className="text-xs text-gray-400 font-semibold leading-relaxed">
                        Evaluamos la afinidad de tu campaña de rubro <span className="font-bold text-airbnb-dark">{currentSessionUser?.category}</span>con los siguientes perfiles elegidos:
                      </p>
                      <div className="space-y-3 pt-2">
                        {currentSessionUser?.selectedCreatorIds && currentSessionUser.selectedCreatorIds.length >0 ? (
                          currentSessionUser.selectedCreatorIds.map((id: string) => {
                            const found = [].find(i =>i.id === id);
                            const name = found?.name || `Creador ${id}`;
                            const handle = found?.handle || `@creador_${id}`;
                            return (
                              <div key={id} className="p-3 bg-red-50/50 rounded-xl flex items-center justify-between border border-rose-50/80">
                                <span className="text-xs font-black text-airbnb-dark flex items-center gap-1.5">
                                  <span></span> {name}
                                </span>
                                <span className="text-[10px] font-mono text-[#F43F5E] font-extrabold">{handle}</span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-xs font-semibold text-gray-400 p-4 border border-dashed border-gray-200 rounded-xl text-center">
                            Analizando todo el grupo de creadores recomendados para Cusco.
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-gradient-to-tr from-[#7C3AED] to-[#5B21B6] rounded-3xl p-6 text-white space-y-4 shadow-sm">
                      <h5 className="text-xs font-black uppercase tracking-wider leading-none">Garantía Lánzate Escrow</h5>
                      <p className="text-[11px] text-purple-100 font-semibold leading-relaxed">
                        Tu dinero está protegido. Retenemos y resguardamos tu presupuesto de publicidad en Cusco de manera segura. Solo desembolsamos al creador de contenido una vez que publique el video pactado y este sea validado.
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* CASE B: CREADOR LOGGED IN DASHBOARD */}
            {loggedInType === 'creador' && (
              <div className="p-6 md:p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Creator Profile Detail Card */}
                  <div className="md:col-span-2 bg-white rounded-3xl p-6 border border-[#EDEAE0] shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-5 gap-3">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-tr from-[#7C3AED] to-[#F43F5E] rounded-full flex items-center justify-center text-white text-xl font-black shadow-md">
                          {currentSessionUser?.name?.charAt(0) || 'C'}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-lg font-black text-airbnb-dark">{currentSessionUser?.name || 'Creador de Cusco'}</h4>
                            <span className="text-[9px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full">VERIFICADO LÁNZATE </span>
                          </div>
                          <span className="text-xs font-mono text-[#7C3AED] font-bold">@{currentSessionUser?.handle || 'creador'}</span>
                        </div>
                      </div>
                      <div className="sm:text-right">
                        <span className="text-[10px] bg-purple-100 font-black uppercase text-[#7C3AED] px-3 py-1 rounded-full">
                          {currentSessionUser?.category || currentSessionUser?.specialty || 'General'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3">
                      <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100">
                        <span className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">Alojado en</span>
                        <span className="text-sm font-black text-airbnb-dark">{currentSessionUser?.location || 'Cusco, Perú'}</span>
                      </div>
                      
                      <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100">
                        <span className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">Audiencia</span>
                        <span className="text-sm font-black text-airbnb-dark">{currentSessionUser?.followers || 'Generales'}</span>
                      </div>

                      <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 col-span-2 sm:col-span-1">
                        <span className="text-[10px] text-gray-400 font-bold block mb-1 uppercase tracking-wider">Tarifa de video único</span>
                        <span className="text-sm font-black text-emerald-700">S/. {currentSessionUser?.rate || currentSessionUser?.priceMin || '250'}</span>
                      </div>
                    </div>

                    {/* Step guidance for creators */}
                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      <h5 className="text-xs font-black text-airbnb-dark uppercase tracking-wider">Próximos pasos en el Marketplace</h5>
                      
                      <div className="space-y-4 text-xs font-semibold text-gray-550 leading-relaxed">
                        <div className="flex gap-3">
                          <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 font-bold text-[10px]">1</span>
                          <p>
                            <strong className="text-airbnb-dark font-black">Tu catálogo de creador de Cusco está online</strong>. Aparecerás en las listas recomendadas que generamos al instante para marcas hoteleras, restaurantes, agencias y guías turísticos de Cusco/Perú.
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <span className="w-5 h-5 rounded-full bg-rose-100 text-[#F43F5E] flex items-center justify-center shrink-0 font-bold text-[10px]">2</span>
                          <p>
                            <strong className="text-airbnb-dark font-black">Propuestas de patrocinio</strong>: Si una marca te contrata a través de los coordinadores de Lánzate.pe, te enviaremos la propuesta formal junto con el guión pactado directamente por correo o WhatsApp.
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold text-[10px]">3</span>
                          <p>
                            <strong className="text-airbnb-dark font-black">Cobro Garantizado con Escrow</strong>: El dinero de tu tarifa de video ya estará reservado antes de que grabes. Al subir tu video a redes y ser validado por la plataforma, la transferencia a tu cuenta de banco se aplica en menos de 24 horas.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-6 border-t border-gray-100">
                      <Button 
                        onClick={() => {
                          onClose();
                          if (onRegisterCreator) onRegisterCreator();
                        }}
                        variant="primary" 
                        className="text-xs font-black px-5 py-3 rounded-xl flex items-center gap-1.5"
                      >
                        <span></span>Repostular / Actualizar Portafolio
                      </Button>
                      <a 
                        href={`https://wa.me/51984123456?text=Hola! Soy el creador verificado @${encodeURIComponent(currentSessionUser?.handle || '')} de Cusco, quiero revisar mis propuestas`}
                        target="_blank" 
                        referrerPolicy="no-referrer"
                        className="inline-flex items-center justify-center gap-1.5 px-5 py-3 border border-[#EDEAE0] bg-[#FFFDF9] hover:bg-[#FAF8F5] font-black rounded-xl text-xs text-airbnb-dark transition-all shadow-3xs cursor-pointer"
                      >
                        <span className="text-emerald-500"></span>Chat Soporte Creadores
                      </a>
                    </div>
                  </div>

                  {/* Right side metric projections */}
                  <div className="space-y-6">
                    <div className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#EDEAE0] shadow-sm space-y-4">
                      <h5 className="text-xs font-black text-airbnb-dark uppercase tracking-wider">Engagement Proyectado</h5>
                      <p className="text-xs text-gray-400 font-semibold mb-2">Desempeño promedio según la categoría en Cusco:</p>
                      <div className="space-y-4">
                        
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="text-gray-450">Tasa de Intercambio / Engagement</span>
                            <span className="text-purple-700">8.4%</span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-600 rounded-full"style={{ width: '84%' }}></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="text-gray-450">Tasa de Clicks / CTR</span>
                            <span className="text-rose-600">3.2%</span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-rose-500 rounded-full"style={{ width: '32%' }}></div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100 text-center font-mono text-[10px] text-gray-400 font-semibold leading-relaxed">
                          Público recomendado para Cusco, Lima y provincias. 🇵🇪
                        </div>

                      </div>
                    </div>

                    <div className="bg-gradient-to-tr from-[#7C3AED] to-[#5B21B6] rounded-3xl p-6 text-white text-center space-y-3 shadow-md">
                       <h5 className="text-xs font-black uppercase tracking-wider">Visibilidad Inteligente</h5>
                       <p className="text-[11px] text-purple-100 font-semibold leading-relaxed">
                         Presentamos tu portafolio de manera automatizada a todas las marcas afines del rubro gastronómico, de aventura, hotelería y cultura que se inscriben en Lánzate.pe.
                       </p>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* CASE C: MASTER ADMIN PANEL LOGGED IN (original admin dashboard with stats & tables) */}
            {loggedInType === 'admin' && (
              <>
                {/* KPI STATS BAR */}
                <div className="p-5 md:p-6 grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#FFFDF9] border-b border-[#EDEAE0] shrink-0">
                  
                  <div className="p-4 bg-[#F5F3FF] rounded-2xl border border-purple-100 flex items-center gap-3.5">
                    <div className="p-2.5 bg-white text-purple-700 rounded-xl shadow-xs">
                       <Users size={18} />
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 font-bold block leading-none mb-1">Creadores Activos</span>
                      <span className="text-xl font-black text-airbnb-dark">{stats.totalCreators} <span className="text-[10px] text-purple-600">({stats.newCreators} nuevos)</span></span>
                    </div>
                  </div>

                  <div className="p-4 bg-[#F0FDF4] rounded-2xl border border-emerald-100 flex items-center gap-3.5">
                    <div className="p-2.5 bg-white text-emerald-600 rounded-xl shadow-xs">
                       <Briefcase size={18} />
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 font-bold block leading-none mb-1">Solicitudes Pymes</span>
                      <span className="text-xl font-black text-airbnb-dark">{stats.totalCampaigns}</span>
                    </div>
                  </div>

                  <div className="p-4 bg-[#EFF6FF] rounded-2xl border border-blue-100 flex items-center gap-3.5">
                    <div className="p-2.5 bg-white text-blue-600 rounded-xl shadow-xs">
                       <DollarSign size={18} />
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 font-bold block leading-none mb-1">Volumen Escrow</span>
                      <span className="text-xl font-black text-emerald-700">S/. {stats.totalEscrow.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="p-4 bg-[#FFFBEB] rounded-2xl border border-amber-100 flex items-center gap-3.5">
                    <div className="p-2.5 bg-white text-amber-500 rounded-xl shadow-xs">
                       <TrendingUp size={18} />
                    </div>
                    <div>
                      <span className="text-xs text-gray-400 font-bold block leading-none mb-1">Audiencia Total</span>
                      <span className="text-xl font-black text-[#5B21B6]">{stats.totalReachedFollowers}</span>
                    </div>
                  </div>

                </div>

                {/* ACTION & SEARCH CONTROLS */}
                <div className="p-5 md:p-6 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-[#FFFDF9] border-b border-[#EDEAE0] shrink-0 animate-fade-in">
                  
                  {/* Left Segment Toggles */}
                  <div className="flex bg-gray-100 rounded-xl p-1 gap-1 border border-gray-200/50 self-start">
                    <button 
                      type="button"
                      onClick={() => { setActiveTab('creators'); setSearchTerm(''); }}
                      className={`px-4 py-2 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === 'creators' ? 'bg-[#FFFDF9] text-[#7C3AED] shadow-sm' : 'text-gray-550 hover:text-gray-700'}`}
                    >
                        Creadores Registrados ({dbCreators.length})
                    </button>
                    <button 
                      type="button"
                      onClick={() => { setActiveTab('campaigns'); setSearchTerm(''); }}
                      className={`px-4 py-2 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === 'campaigns' ? 'bg-[#FFFDF9] text-[#7C3AED] shadow-sm' : 'text-gray-550 hover:text-gray-700'}`}
                    >
                        Campañas & Marcas ({dbCampaigns.length})
                    </button>
                  </div>

                  {/* Filtering Fields */}
                  <div className="flex flex-1 md:max-w-2xl gap-3.5 justify-end">
                    {/* Search Term */}
                    <div className="flex-1 bg-[#FAF8F4] border border-[#EDEAE0] rounded-xl px-3.5 flex items-center gap-2 focus-within:border-purple-600 max-w-sm">
                       <Search size={14} className="text-gray-400" />
                       <input 
                         type="text" 
                         placeholder={activeTab === 'creators' ? 'Buscar creador por nombre...' : 'Buscar campaña por rubro o WhatsApp...'}
                         className="bg-transparent border-none outline-none font-bold text-xs text-airbnb-dark w-full"
                         value={searchTerm}
                         onChange={(e) =>setSearchTerm(e.target.value)}
                       />
                    </div>

                    {/* Database Actions */}
                    <button 
                      type="button"
                      onClick={() =>handleExportCSV(activeTab)}
                      className="px-4 py-2.5 bg-airbnb-dark text-white rounded-xl text-xs font-black flex items-center gap-2 hover:bg-black transition-colors cursor-pointer"
                      title="Exportar base de datos a CSV para Excel"
                    >
                       <Download size={13} />
                       <span className="hidden sm:inline">Exportar CSV</span>
                    </button>

                    <button 
                      type="button"
                      onClick={fetchDatabase}
                      className="p-2.5 bg-[#FAF8F4] border border-[#EDEAE0] text-gray-500 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                      title="Actualizar Datos"
                    >
                       <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    </button>
                  </div>

                </div>

                {/* DATA VIEWPORT CONTAINER */}
                <div className="flex-1 overflow-auto p-5 md:p-6">
                  
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3 text-sm text-gray-400 font-bold">
                       <RefreshCw size={28} className="animate-spin text-purple-600" />
                       <span>Sincronizando información en vivo...</span>
                    </div>
                  ) : activeTab === 'creators' ? (
                    /* CREATORS DATABASE VIEW */
                    filteredCreators.length === 0 ? (
                      <div className="text-center py-16 bg-[#FFFDF9] rounded-2xl border border-dashed border-[#EDEAE0]">
                         <div className="text-3xl mb-2"></div>
                         <h4 className="font-bold text-airbnb-dark">Base de datos de creadores registrados aún vacía</h4>
                         <p className="text-xs font-semibold text-gray-400 mt-1">Los creadores se registrarán mediante el formulario interactivo o de postulación.</p>
                      </div>
                    ) : (
                      <div className="bg-[#FFFDF9] rounded-2xl border border-[#EDEAE0] overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#FAF8F4] border-b border-[#EDEAE0] text-[10.5px] font-black uppercase text-gray-400">
                              <th className="p-4 pl-6">Creador</th>
                              <th className="p-4">Especialidad</th>
                              <th className="p-4">Ubicación</th>
                              <th className="p-4">Seguidores</th>
                              <th className="p-4">Tarifa Base</th>
                              <th className="p-4">WhatsApp / Correo</th>
                              <th className="p-4 text-right pr-6">Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredCreators.map((c: any) => (
                              <tr key={c.id} className="border-b border-[#EDEAE0] last:border-0 hover:bg-[#FAF8F5]/80 transition-colors text-xs font-semibold text-airbnb-dark animate-fade-in">
                                <td className="p-4 pl-6 flex items-center gap-3">
                                  <img src={c.image} referrerPolicy="no-referrer"className="w-10 h-10 rounded-xl object-cover border border-gray-100" />
                                  <div>
                                    <span className="font-extrabold text-airbnb-dark block">{c.name}</span>
                                    <span className="text-[10px] text-purple-600 font-bold block">@{c.handle}</span>
                                  </div>
                                </td>
                                <td className="p-4">
                                  <span className="px-2 py-1 bg-purple-50 text-[#7C3AED] rounded-md text-[10px] font-bold inline-block border border-purple-100">{c.specialty}</span>
                                </td>
                                <td className="p-4">
                                  <div className="flex items-center gap-1.5">
                                    <MapPin size={11} className="text-gray-400" />
                                    <span>{c.location}</span>
                                  </div>
                                </td>
                                <td className="p-4 font-mono font-bold text-gray-500">{c.followers}</td>
                                <td className="p-4 text-[#10B981] font-black">S/. {c.priceMin}</td>
                                <td className="p-4 space-y-1">
                                  {c.id.startsWith('new-') ? (
                                    <>
                                      <a 
                                        href={`https://wa.me/51984123456`} // Default simulated
                                        target="_blank" 
                                        referrerPolicy="no-referrer"
                                        className="flex items-center gap-1.5 text-emerald-600 hover:underline font-extrabold"
                                      >
                                        <Smartphone size={12} />Contacto WhatsApp
                                      </a>
                                      <span className="text-[10px] text-gray-400 block font-normal flex items-center gap-1"><Mail size={10} />Registrador: {c.handle}@lanzate.pe</span>
                                    </>
                                  ) : (
                                    <span className="text-gray-400 text-[10.5px]">Creador Verificado Lánzate</span>
                                  )}
                                </td>
                                <td className="p-4 text-right pr-6 space-x-2">
                                  <button 
                                    type="button"
                                    onClick={() =>handleDeleteCreator(c.id, c.name)}
                                    className="p-1.5 hover:bg-[#F43F5E]/10 hover:text-[#F43F5E] text-gray-400 rounded-lg transition-colors inline-block cursor-pointer"
                                    title="Eliminar Creador"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )
                  ) : (
                    /* CAMPAIGNS DATABASE VIEW */
                    filteredCampaigns.length === 0 ? (
                      <div className="text-center py-16 bg-[#FFFDF9] rounded-2xl border border-dashed border-[#EDEAE0]">
                         <div className="text-3xl mb-2"></div>
                         <h4 className="font-bold text-airbnb-dark">No hay campañas enviadas registradas aún</h4>
                         <p className="text-xs font-semibold text-gray-400 mt-1">Cuando los emprendedores seleccionen sus creadores de contenido y envíen su propuesta por WhatsApp, las verás listadas aquí inmediatamente.</p>
                      </div>
                    ) : (
                      <div className="bg-[#FFFDF9] rounded-2xl border border-[#EDEAE0] overflow-hidden shadow-sm">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#FAF8F4] border-b border-[#EDEAE0] text-[10.5px] font-black uppercase text-gray-400">
                              <th className="p-4 pl-6">Rubro & Ubicación</th>
                              <th className="p-4">Presupuesto</th>
                              <th className="p-4">Contacto Negocio</th>
                              <th className="p-4">Público de Campaña</th>
                              <th className="p-4">Creadores Elegidos</th>
                              <th className="p-4">Fecha</th>
                              <th className="p-4 text-right pr-6">Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredCampaigns.map((camp: any) => (
                              <tr key={camp.id} className="border-b border-[#EDEAE0] last:border-0 hover:bg-[#FAF8F5]/80 transition-colors text-xs font-semibold text-airbnb-dark animate-fade-in">
                                <td className="p-4 pl-6">
                                  <span className="font-extrabold text-airbnb-dark block">{camp.category}</span>
                                  <span className="text-[10px] text-gray-450 font-bold block flex items-center gap-1 mt-0.5"><MapPin size={9} />Cusco, {camp.location}</span>
                                </td>
                                <td className="p-4 text-emerald-600 font-bold">S/. {camp.budget}</td>
                                <td className="p-4">
                                  {camp.whatsapp ? (
                                    <a 
                                      href={`https://wa.me/51${camp.whatsapp.replace(/\D/g, '')}?text=Hola,%20te%20escribo%20de%20Lánzate.pe%20sobre%2520tu%20campaña%20de%20${encodeURIComponent(camp.category)}%20en%20Cusco`}
                                      target="_blank" 
                                      referrerPolicy="no-referrer"
                                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-55 text-emerald-600 hover:bg-emerald-100 rounded-lg font-black transition-colors"
                                    >
                                      <Smartphone size={11} />+51 {camp.whatsapp}
                                    </a>
                                  ) : (
                                    <span className="text-gray-400 font-normal">No ingresó WhatsApp</span>
                                  )}
                                </td>
                                <td className="p-4 max-w-[200px]">
                                  <p className="truncate text-[11px] text-gray-500 font-normal leading-tight"title={camp.targetAudience}>
                                    {camp.targetAudience || 'Por defecto'}
                                  </p>
                                  {(camp.targetAudienceSystemRefined || camp.idealInfluencerSystemRefined || camp.contentDescriptionSystemRefined) && (
                                    <button
                                      type="button"
                                      onClick={() =>setSelectedCampaignMetadata(camp)}
                                      className="mt-1 inline-flex items-center gap-1 text-[9px] text-[#D97706] bg-[#FEF3C7] hover:bg-[#FDE68A] px-1.5 py-0.5 rounded font-black cursor-pointer transition-colors"
                                    >
                                       Flujo para nosotros
                                    </button>
                                  )}
                                </td>
                                <td className="p-4 max-w-[150px]">
                                  <span className="px-2 py-0.5 bg-purple-50 text-[#7C3AED] rounded-md text-[10px] font-black inline-block">
                                      {camp.selectedCreatorIds?.length || 0} creadores
                                  </span>
                                  <p className="text-[9px] text-gray-444 font-bold truncate mt-0.5">IDs: {camp.selectedCreatorIds?.join(', ') || 'Demo'}</p>
                                </td>
                                <td className="p-4 text-gray-400 text-[10px]">{camp.date ? new Date(camp.date).toLocaleDateString() : 'Borrador'}</td>
                                <td className="p-4 text-right pr-6">
                                  <button 
                                    type="button"
                                    onClick={() =>handleDeleteCampaign(camp.id, camp.category)}
                                    className="p-1.5 hover:bg-[#F43F5E]/10 hover:text-[#F43F5E] text-gray-400 rounded-lg transition-colors inline-block cursor-pointer"
                                    title="Eliminar registro de propuesta"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )
                  )}

                </div>
              </>
            )}

          </div>
        )}

      </div>
    </div>

    {/* System parameters overlay modal for administrator audience (visible to "nosotros") */}
    {selectedCampaignMetadata && (
      <div id="system-metadata-overlay"className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs select-none">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-[#EDEAE0] overflow-hidden flex flex-col max-h-[85vh] animate-scale-up">
          <div className="p-5 border-b border-[#EDEAE0] bg-[#FAF8F5] flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-[#7C3AED] text-sm tracking-tight flex items-center gap-1.5">
                 PARÁMETROS DEL SISTEMA (Vista interna "Nosotros")
              </h3>
              <p className="text-[10px] text-gray-500 font-bold mt-1">
                Categoría: {selectedCampaignMetadata.category} | Presupuesto: S/. {selectedCampaignMetadata.budget}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>setSelectedCampaignMetadata(null)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
              title="Cerrar panel"
            >
              <X size={16} />
            </button>
          </div>
          
          <div className="p-6 overflow-y-auto space-y-5 text-gray-700">
            {selectedCampaignMetadata.targetAudienceSystemRefined ? (
              <div className="bg-blue-50/50 p-4 border border-blue-100 rounded-xl">
                <h4 className="font-extrabold text-[11px] text-blue-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                   Segmentación de Público (Análisis Completo)
                </h4>
                <pre className="text-[10px] font-mono whitespace-pre-wrap text-blue-900 leading-normal font-medium max-h-[140px] overflow-y-auto">
                  {selectedCampaignMetadata.targetAudienceSystemRefined}
                </pre>
              </div>
            ) : (
              <div className="bg-gray-50 p-4 border border-gray-100 rounded-xl">
                <h4 className="font-extrabold text-[11px] text-gray-500 uppercase tracking-wider mb-1">
                   Segmentación de Público (Original)
                </h4>
                <p className="text-[11px] font-medium leading-relaxed italic text-gray-500">
                  "{selectedCampaignMetadata.targetAudience}"
                </p>
              </div>
            )}

            {selectedCampaignMetadata.idealInfluencerSystemRefined ? (
              <div className="bg-purple-50/50 p-4 border border-purple-100 rounded-xl">
                <h4 className="font-extrabold text-[11px] text-[#7C3AED] uppercase tracking-wider mb-2 flex items-center gap-1">
                   Creadores Idóneos (Análisis Completo)
                </h4>
                <pre className="text-[10px] font-mono whitespace-pre-wrap text-[#6B21A8] leading-normal font-medium max-h-[140px] overflow-y-auto">
                  {selectedCampaignMetadata.idealInfluencerSystemRefined}
                </pre>
              </div>
            ) : (
              <div className="bg-gray-50 p-4 border border-gray-100 rounded-xl">
                <h4 className="font-extrabold text-[11px] text-gray-500 uppercase tracking-wider mb-1">
                   Creador Recomendado (Original)
                </h4>
                <p className="text-[11px] font-medium leading-relaxed italic text-gray-500">
                  "{selectedCampaignMetadata.idealInfluencer}"
                </p>
              </div>
            )}

            {selectedCampaignMetadata.contentDescriptionSystemRefined ? (
              <div className="bg-emerald-50/50 p-4 border border-emerald-100 rounded-xl">
                <h4 className="font-extrabold text-[11px] text-emerald-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                   Planificación de Contenido / Guiones (Análisis Completo)
                </h4>
                <pre className="text-[10px] font-mono whitespace-pre-wrap text-emerald-900 leading-normal font-medium max-h-[140px] overflow-y-auto">
                  {selectedCampaignMetadata.contentDescriptionSystemRefined}
                </pre>
              </div>
            ) : (
              <div className="bg-gray-50 p-4 border border-gray-100 rounded-xl">
                <h4 className="font-extrabold text-[11px] text-gray-500 uppercase tracking-wider mb-1">
                   Idea de Contenido (Original)
                </h4>
                <p className="text-[11px] font-medium leading-relaxed italic text-gray-500">
                  "{selectedCampaignMetadata.contentDescription}"
                </p>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-[#EDEAE0] bg-[#FAF8F5] flex justify-end gap-2">
            <button
              type="button"
              onClick={() =>setSelectedCampaignMetadata(null)}
              className="px-4 py-2 bg-[#7C3AED] hover:bg-[#6B21A8] active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
