import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, X, ChevronRight, CheckCircle2, ShieldCheck, Heart, Sparkles, MessageCircle } from 'lucide-react';
import Button from '@shared/ui/Button';

interface PromoVideoModalProps {
  isOpen: boolean;
  onClose: () =>void;
  role: 'entrepreneur' | 'influencer';
}

interface Scene {
  timeStart: number;
  timeEnd: number;
  title: string;
  sub: string;
  visualType: 'problem' | 'solution' | 'steps' | 'success'; 
  badge: string;
}

export default function PromoVideoModal({ isOpen, onClose, role }: PromoVideoModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0); // 0 to 30 seconds
  const [activeVoice, setActiveVoice] = useState<'peru' | 'cusco' | 'narrador'>('narrador');
  const [isAudioSimulated, setIsAudioSimulated] = useState(true);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const totalDuration = 30; // 30 seconds promo video duration

  // Dynamic sound wave bar values (just cosmetic/fun bounce speed)
  const [waveHeights, setWaveHeights] = useState<number[]>([12, 24, 8, 48, 16, 32, 24, 12, 16, 40, 20]);

  // Audio wave visual effects simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && isAudioSimulated) {
      interval = setInterval(() => {
        setWaveHeights(prev =>prev.map(() =>Math.floor(Math.random() * 40) + 10));
      }, 150);
    } else {
      setWaveHeights(prev =>prev.map(() =>6));
    }
    return () =>clearInterval(interval);
  }, [isPlaying, isAudioSimulated]);

  // Handle dynamic main promo progression timeline in seconds
  useEffect(() => {
    if (isOpen) {
      setCurrentTime(0);
      setIsPlaying(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isPlaying && isOpen) {
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= totalDuration) {
            setIsPlaying(false);
            return totalDuration;
          }
          return Number((prev + 0.1).toFixed(1));
        });
      }, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, isOpen]);

  if (!isOpen) return null;

  // Scene structure of our cinematic video representing actual navigation and usage
  const scenes: Scene[] = role === 'entrepreneur' ? [
    {
      timeStart: 0,
      timeEnd: 8,
      badge: "1. CONFIGURACIÓN",
      title: "Configuras tu campaña en segundos",
      sub: "Entras a Lánzate.pe, indicas tu presupuesto en soles, tu público objetivo (Cusco o Lima), y el rubro o categoría de tu negocio.",
      visualType: 'problem' // reused as scene-identifier
    },
    {
      timeStart: 8,
      timeEnd: 16,
      badge: "2. MATCH & EXPLORACIÓN",
      title: "Exploras y comparas perfiles 100% reales",
      sub: "El buscador inteligente filtra microcreadores locales. Analizas su alcance real en Cusco, especialidad (comida, viajes) y match de afinidad.",
      visualType: 'solution'
    },
    {
      timeStart: 16,
      timeEnd: 24,
      badge: "3. CHAT & CUSTODIA SEGURA",
      title: "Coordinas los detalles con chat protegido",
      sub: "Llegas a un acuerdo directo con la creadora. Realizas el depósito seguro de Lánzate.pe en custodia que la protege de estafas.",
      visualType: 'steps'
    },
    {
      timeStart: 24,
      timeEnd: 30,
      badge: "4. PUBLICACIÓN Y PAGO",
      title: "Abonas al aprobar el video final publicando",
      sub: "El video se cuelga, el dinero en custodia se libera al creador de inmediato y mides las visitas, likes y conversiones en Cusco.",
      visualType: 'success'
    }
  ] : [
    {
      timeStart: 0,
      timeEnd: 8,
      badge: "1. PERFIL AUDITADO",
      title: "Registras tu perfil con tus estadísticas",
      sub: "Ingresas tu handle de Instagram o TikTok. El sistema genera tu ficha con seguidores reales, engagement y nichos sin falsificaciones.",
      visualType: 'problem'
    },
    {
      timeStart: 8,
      timeEnd: 16,
      badge: "2. SOLICITUD DE CAMPAÑAS",
      title: "Recibes propuestas directas de marcas",
      sub: "Restaurantes, hoteles y marcas locales de Cusco o Lima buscan creadores afines y te hacen ofertas de patrocinios asegurados.",
      visualType: 'solution'
    },
    {
      timeStart: 16,
      timeEnd: 24,
      badge: "3. ACUERDOS Y RESERVA DE SALARIO",
      title: "Tu dinero se congela antes de grabar",
      sub: "Chateas con el auspiciador en Lánzate. El pago se resguarda en custodia antes de que prendas tu cámara para trabajar 100% protegido.",
      visualType: 'steps'
    },
    {
      timeStart: 24,
      timeEnd: 30,
      badge: "4. COBRO INMEDIATO",
      title: "Entregas el video y cobras al instante",
      sub: "Subes la pieza, la marca la aprueba en su panel Lánzate, y cobras de inmediato por Yape, Plin o cuenta bancaria sin retrasos.",
      visualType: 'success'
    }
  ];

  // Detect current scene base of timer
  const currentSceneIndex = scenes.findIndex(s =>currentTime >= s.timeStart && currentTime < s.timeEnd);
  const activeScene = currentSceneIndex !== -1 ? scenes[currentSceneIndex] : scenes[scenes.length - 1];

  // Specific voice lines for the narration subtitles reflecting step-by-step navigation
  const getNarrationLine = () => {
    if (role === 'entrepreneur') {
      if (activeVoice === 'narrador') {
        if (currentTime < 8) return " 'Paso 1: Ingreso a Lánzate.pe, elijo la categoría Gastronomía y ajusto mi presupuesto de S/. 1,200...'";
        if (currentTime < 16) return " 'Paso 2: El sistema me arroja perfiles recomendados en Cusco. Selecciono a Alessia Cusco Gourmet con 98% de afinidad...'";
        if (currentTime < 24) return " 'Paso 3: Chateamos de inmediato sobre el guión de mi cafetería y reservo el pago respaldado por la garantía Lánzate...'";
        return " 'Paso 4: Alessia publica el video, mi local se llena de clientes, y mis métricas de Cusco suben en tiempo real. ¡Fácil y seguro!'";
      } else if (activeVoice === 'cusco') {
        if (currentTime < 8) return " 'Para empezar Cusco campañero... pones cuánto vas a gastar, eliges locales de San Blas o el centro y dejas que el sistema trabaje...'";
        if (currentTime < 16) return " 'Miramos las fichas: vemos cuántas vistas orgánicas reales saca de verdad la causita Alessia...'";
        if (currentTime < 24) return " 'Chateas seguro. Nada de depósitos a cuentas fantasma de Instagram. Aquí el dinero se guarda en la alcancía segura de Lánzate...'";
        return " 'El video ya se subió y la gente empieza a llegar a comer. Al toque liberas las lucas y todos ganamos feliz en Cusco.'";
      } else {
        if (currentTime < 8) return " 'Hola chicas! Les muestro cómo configuro la campaña. Pongo que quiero comida arequipeña, presupuesto moderado...'";
        if (currentTime < 16) return " '¡Miren! Me encantan las sugerencias en Cusco. Puedo comparar el costo estimado de video de cada creador...'";
        if (currentTime < 24) return " 'Le escribo por el chat de custodia peruana. Acordamos grabarlo este sábado con nuestro café de especialidad...'";
        return " 'Aprobamos el reel listo dede nuestro celular, y Lánzate le deposita automáticamente en el acto. ¡Amo!'";
      }
    } else {
      if (activeVoice === 'narrador') {
        if (currentTime < 8) return " 'Paso 1: Entro a Lánzate como creador, ingreso mi Instagram handle, y Lánzate importa mi audiencia e interacciones...'";
        if (currentTime < 16) return " 'Paso 2: Una cafetería cusqueña en San Blas me encuentra en el mapa de lanzamientos y me manda una propuesta formal...'";
        if (currentTime < 24) return " 'Paso 3: Chateo con la marca, acepto el trato y veo en mi portal que el dinero ya está guardado en garantía segura...'";
        return " 'Paso 4: Subo el video final, se publica, y recibo mi dinero consolidado al instante por Yape o Plin. ¡Sin bicicleteadas!'";
      } else if (activeVoice === 'cusco') {
        if (currentTime < 8) return " 'Registras tu cuenta en un toque. Lánzate saca tus datos verdaderos para que las marcas te localicen...'";
        if (currentTime < 16) return " 'Te proponen tratos para promocionar platos típicos, agencias de viajes o cafés cusqueños...'";
        if (currentTime < 24) return " 'Chateas en una. No grabas nada de videos gratis por canjes. Primero aseguras el pago en soles en la plataforma...'";
        return " 'Subes el reel aprobado, se publica en Cusco, y ¡pum! cobras al toque tu plata bien ganada.'";
      } else {
        if (currentTime < 8) return " 'Hola chicas! Registro mi usuario y mi portafolio online de Lánzate queda listo en 10 segundos, miren...'";
        if (currentTime < 16) return " 'Me llegó una propuesta de un restobar cusqueño súper top! Quieren un Reels de 30 segundos...'";
        if (currentTime < 24) return " 'Hacemos el guión seguro por chat. El presupuesto ya está asegurado en la cuenta custodia, así que grabo feliz...'";
        return " 'Se aprueba mi video, se cuelga en redes y mi sueldo se transfiere directo a mi Yape. ¡Súper práctico!'";
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      {/* Background shadow click close */}
      <div className="absolute inset-0 cursor-pointer"onClick={onClose} />

      {/* Main Glassmorphic Video Box */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 40 }}
        className="relative bg-gradient-to-b from-[#1E2235] to-[#0F111A] text-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-white/10 z-10 font-sans flex flex-col md:flex-row shadow-[#7C3AED]/20"
      >
        {/* Left Column: Authentic Interactive Video Simulation Render Screen (65%) */}
        <div className="relative flex-1 bg-black/90 aspect-video md:aspect-auto md:min-h-[460px] flex flex-col justify-between overflow-hidden group">
          {/* Top Video overlay info */}
          <div className="absolute top-4 inset-x-4 flex justify-between items-center z-20">
            <span className="px-3 py-1 bg-[#F43F5E] text-white rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm animate-pulse">
              {activeScene.badge}
            </span>
            <div className="flex items-center gap-2 text-[10px] text-gray-300 font-bold bg-black/55 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5">
              <span>● PROMO HD</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>
          </div>

          {/* SIMULATED DYNAMIC CINEMATIC RENDER LAYER BASE representing actual web usage walkthrough */}
          <div className="absolute inset-0 flex items-center justify-center bg-[#070913] select-none pointer-events-none relative overflow-hidden">
            {/* Grid background matching our dark premium layout theme */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:14px_24px] opacity-25" />
            
            <AnimatePresence mode="wait">
              {/* Scene 1 GUI Simulation: SETTING UP FILTERS */}
              {activeScene.visualType === 'problem' && (
                <motion.div
                  key="sim_filter"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="w-full max-w-sm bg-[#161B2E] border border-white/10 rounded-2xl p-4.5 space-y-3 shadow-2xl relative"
                >
                  {/* Window Bar Header */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    </div>
                    <span className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest">lanzate.pe/buscar</span>
                  </div>

                  {/* Title & Setup */}
                  <div className="text-[10px] uppercase font-black tracking-wide text-[#7C3AED]">Paso 1: Parámetros del Negocio</div>
                  
                  {/* Prompt Text Simulator Box */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-gray-400">¿Qué busca tu marca?</span>
                    <div className="bg-[#0D101D] border border-white/5 p-2 rounded-xl text-[10.5px] font-black text-white flex items-center gap-1">
                      <span>{currentTime < 3 ? 'Quiero p' : currentTime < 6 ? 'Quiero promocionar mi cafetería' : 'Quiero promocionar mi cafetería en Cusco San Blas'}</span>
                      <span className="w-1.5 h-3.5 bg-[#7C3AED] animate-pulse shrink-0" />
                    </div>
                  </div>

                  {/* Range Sliders Indicator GUI */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[#0D101D] p-2 rounded-xl border border-white/5 space-y-1">
                      <span className="text-[8px] font-bold text-gray-400 block uppercase">Presupuesto</span>
                      <div className="flex justify-between items-center text-[10.5px] font-black text-amber-400">
                        <span>S/. {currentTime < 4 ? '200' : '1,200'}</span>
                        <span className="text-[8px] text-gray-500 font-bold">Rango medio</span>
                      </div>
                      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full transition-all duration-1000"style={{ width: currentTime < 4 ? '20%' : '75%' }} />
                      </div>
                    </div>

                    <div className="bg-[#0D101D] p-2 rounded-xl border border-white/5 space-y-0.5">
                      <span className="text-[8px] font-bold text-gray-400 block uppercase">Público Cusco</span>
                      <span className="text-[10.5px] font-black text-emerald-400 block">✓ Locales 100%</span>
                      <span className="text-[7.5px] text-gray-500 font-bold block leading-none">Filtro de bots activado</span>
                    </div>
                  </div>

                  {/* Floating Action Cursor simulation clicking */}
                  <div className="pt-1.5 flex justify-end relative">
                    <div className="w-full bg-gradient-to-r from-[#7C3AED] to-[#F43F5E] text-center text-[10.5px] font-black py-2.5 rounded-xl uppercase tracking-wider relative shadow-lg">
                       Búsqueda Inteligente Lánzate
                    </div>
                    {/* Simulated vector cursor arrow */}
                    <motion.div 
                      className="absolute -bottom-2 right-6 z-30"
                      animate={{ x: [20, -35], y: [15, -15] }}
                      transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse' }}
                    >
                      <span className="text-xl"></span>
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* Scene 2 GUI Simulation: MATCH RESULTS GRID & PROFILE COMPARISON */}
              {activeScene.visualType === 'solution' && (
                <motion.div
                  key="sim_match"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="w-full max-w-sm bg-[#161B2E] border border-white/10 rounded-2xl p-4.5 space-y-3 shadow-2xl relative text-left"
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-[9.5px] text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400 font-black uppercase">● 2 CREADORES RECOMENDADOS</span>
                    <span className="text-[8px] text-gray-500 font-mono font-bold">CUSCO MATCH</span>
                  </div>

                  {/* Recommended list miniature items */}
                  <div className="space-y-2">
                    {/* Item 1 - Highlighted */}
                    <div className="bg-gradient-to-r from-[#7C3AED]/20 to-transparent border border-[#7C3AED]/35 p-2 rounded-xl relative overflow-hidden">
                      <div className="absolute top-1.5 right-1.5 bg-[#7C3AED] text-white text-[7.5px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                        98% Match
                      </div>

                      <div className="flex gap-2 items-center">
                        <div className="w-8 h-8 rounded-full border border-purple-500 overflow-hidden shrink-0">
                          <img src="https://i.pravatar.cc/100?u=cusco1"className="w-full h-full object-cover"alt="Sim" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-black text-white truncate">Alessia Cusco Gourmet</div>
                          <div className="flex items-center gap-1.5 text-[8px] text-gray-400">
                            <span>Gastronomía</span>
                            <span>•</span>
                            <span className="text-pink-400 font-bold">15.2K seg</span>
                          </div>
                        </div>
                      </div>

                      {/* Mini engagement rate visual dials */}
                      <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-white/5 text-[8px] text-gray-300">
                        <span>Audiencia: Cusco Locales 84%</span>
                        <span className="font-bold text-purple-400">CTR Estimado: 4.8%</span>
                      </div>
                    </div>

                    {/* Item 2 */}
                    <div className="bg-[#090D1C] border border-white/5 p-2 rounded-xl text-left opacity-60">
                      <div className="flex gap-2 items-center">
                        <div className="w-8 h-8 rounded-full border border-gray-700 overflow-hidden shrink-0">
                          <img src="https://i.pravatar.cc/100?u=cusco3"className="w-full h-full object-cover"alt="Sim" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-black text-gray-300">Mateo Cusco Aventura</div>
                          <div className="text-[8px] text-gray-500">Aventura y Viajes • 24.5K seguidores</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Active navigation hover check */}
                  <div className="flex justify-between items-center bg-[#070913] p-1.5 rounded-xl border border-white/5">
                    <span className="text-[8.5px] text-gray-400 font-bold">Seleccionando perfil de Alessia...</span>
                    <span className="text-[9px] text-[#7C3AED] font-black uppercase tracking-wider animate-pulse flex items-center gap-1">
                      ➔ Chatear protegidamente
                    </span>
                  </div>

                  {/* Pointer cursor clicking match profile */}
                  <motion.div 
                    className="absolute bottom-8 right-14 z-30"
                    animate={{ x: [10, -45], y: [10, -25] }}
                    transition={{ duration: 2.5, repeat: Infinity, repeatType: 'reverse' }}
                  >
                    <span className="text-xl"></span>
                  </motion.div>
                </motion.div>
              )}

              {/* Scene 3 GUI Simulation: CHAT NEGOTIATION & SECURITY ESCROW SYSTEM */}
              {activeScene.visualType === 'steps' && (
                <motion.div
                  key="sim_chat"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="w-full max-w-sm bg-[#161B2E] border border-white/10 rounded-2xl p-4.5 space-y-3 shadow-2xl relative text-left"
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-full bg-[#7C3AED] flex items-center justify-center text-[9px] font-bold">A</div>
                      <span className="text-[9.5px] font-black text-white leading-none">Canal Seguro Alessia G.</span>
                    </div>
                    <span className="text-[8px] bg-purple-500/15 border border-purple-500/25 text-purple-400 font-bold px-1.5 py-0.5 rounded-full">ESCROW ACTIVO</span>
                  </div>

                  {/* Dialog bubbles */}
                  <div className="space-y-2 max-h-[140px] overflow-hidden">
                    {/* Message 1 */}
                    <div className="bg-[#090D1C] p-2 rounded-xl text-[9px] font-bold text-gray-300 max-w-[85%] self-start leading-snug">
                      <span className="block text-[7px] text-purple-400 font-extrabold uppercase mb-0.5">Tú (Emprendedor)</span>
                      Hola Alessia! Vi tu match del 98%. ¿Hacemos el Reels de nuestro café este sábado?
                    </div>

                    {/* Message 2 */}
                    <div className="bg-[#7C3AED]/15 border border-[#7C3AED]/25 p-2 rounded-xl text-[9px] font-bold text-white max-w-[85%] ml-auto leading-snug text-left">
                      <span className="block text-[7px] text-pink-400 font-extrabold uppercase mb-0.5">Alessia Cusco Gourmet</span>
                      ¡Me encanta la propuesta! Sí, reservamos el sábado para grabar en tu local de San Blas. 
                    </div>

                    {/* Safety Badge custody notification info */}
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-xl text-center text-[8.5px] font-bold text-emerald-400 flex items-center justify-center gap-1.5">
                      <span>Pago de S/. 350 en Custodia ConGelada</span>
                    </div>
                  </div>

                  {/* Final Call to Action lock button simulation */}
                  <div className="bg-emerald-500 text-black text-center text-[9.5px] font-black py-2 rounded-xl uppercase tracking-wider flex items-center justify-center gap-1 shadow-md">
                    <span>Aprobar y Congelar Fondos (Yape/Plin)</span>
                  </div>

                  {/* Click motion cursor */}
                  <motion.div 
                    className="absolute bottom-3 right-22 z-30"
                    animate={{ scale: [1, 0.9, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  >
                    <span className="text-xl"></span>
                  </motion.div>
                </motion.div>
              )}

              {/* Scene 4 GUI Simulation: REAL CAMPAIGN RUNNING & ANALYTICS DATA INSIGHTS */}
              {activeScene.visualType === 'success' && (
                <motion.div
                  key="sim_dashboard"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="w-full max-w-sm bg-[#161B2E] border border-white/10 rounded-2xl p-4.5 space-y-3 shadow-2xl relative text-left"
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-[9.5px] font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                      ● CAMPAÑA COMPLETADA EXITOSAMENTE
                    </span>
                    <span className="text-[8px] text-gray-500 font-bold font-mono">DASHBOARD CLIENTE</span>
                  </div>

                  {/* Performance stats mini row graph counters */}
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-[#090D1C] p-2.5 rounded-xl border border-white/5">
                      <span className="text-[8.5px] font-black uppercase text-gray-400">Vistas Obtenidas</span>
                      <span className="block text-lg font-black text-white mt-0.5 animate-pulse">48,250</span>
                      <span className="text-[7.5px] text-emerald-400 font-bold block mt-0.5">Cusco Orgánico 100%</span>
                    </div>

                    <div className="bg-[#090D1C] p-2.5 rounded-xl border border-white/5">
                      <span className="text-[8.5px] font-black uppercase text-gray-400">Conversión Estimada</span>
                      <span className="block text-lg font-black text-amber-400 mt-0.5">+154%</span>
                      <span className="text-[7.5px] text-gray-500 font-bold block mt-0.5">Tráfico físico en tienda</span>
                    </div>
                  </div>

                  {/* Campaign Release Custody Proof Box */}
                  <div className="bg-[#070913] border border-white/5 rounded-xl p-2.5 space-y-1">
                    <div className="flex items-center justify-between text-[8px] text-gray-400 font-bold">
                      <span>Video: Publicado en Cusco Gourmet</span>
                      <span className="text-emerald-400 font-extrabold uppercase">Liberado</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-[9px] font-black text-white">
                      <span>Transferencia de Custodia</span>
                      <span className="text-emerald-400">S/. 350.00 Yape ✓</span>
                    </div>
                  </div>

                  <div className="text-center text-[8px] font-mono text-gray-500 uppercase tracking-widest mt-1">
                    Lánzate.pe • Conectando Cusco con Confianza
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* KINETIC FLOATING CAPTION BAR / SUBTITLES BAR */}
          <div className="absolute bottom-16 inset-x-4 z-20 text-center">
            <div className="inline-block bg-black/85 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 max-w-lg shadow-xl">
              <p className="text-xs font-black md:text-[13px] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-100 to-amber-100 leading-relaxed font-sans tracking-tight">
                {getNarrationLine()}
              </p>
            </div>
          </div>

          {/* DYNAMIC PROGRESS TIMELINE SLIDER BAR BAR */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black to-transparent p-4 pt-10 z-20">
            {/* Timeline track info */}
            <div className="flex items-center justify-between text-[10.5px] text-gray-400 font-bold mb-1.5 px-0.5">
              <span>{Math.floor(currentTime).toString().padStart(2, '0')}:{(Math.round((currentTime % 1) * 10)).toString()} / 0:30 s</span>
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#F43F5E] to-[#7C3AED]">Promo Video • Lanzate.pe</span>
            </div>

            {/* Main Interactive Seek Bar Track */}
            <div 
              className="h-2 w-full bg-white/10 rounded-full overflow-hidden cursor-pointer relative group/timeline"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const percent = clickX / rect.width;
                const targetTime = Number((percent * totalDuration).toFixed(1));
                setCurrentTime(targetTime);
              }}
            >
              <div 
                className="h-full bg-gradient-to-r from-[#F43F5E] via-[#7C3AED] to-blue-500 rounded-full transition-all duration-75"
                style={{ width: `${(currentTime / totalDuration) * 100}%` }}
              />
              {/* Nodes representing scenes */}
              {scenes.map((s, idx) => (
                <div 
                  key={idx}
                  className="absolute w-2 h-2 rounded-full bg-white/40 -translate-y-1/2 top-1/2 hover:scale-150 transition-transform"
                  style={{ left: `${(s.timeStart / totalDuration) * 100}%` }}
                  title={s.title}
                />
              ))}
            </div>

            {/* MINI PLAY CONTROLS OVERLAY BAR */}
            <div className="flex items-center justify-between mt-3 px-1">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>setIsPlaying(!isPlaying)}
                  className="w-8 h-8 rounded-full bg-white hover:bg-gray-150 text-black flex items-center justify-center transition cursor-pointer"
                >
                  {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} className="ml-0.5"fill="currentColor" />}
                </button>

                <button
                  type="button"
                  onClick={() =>setCurrentTime(0)}
                  className="text-gray-400 hover:text-white transition cursor-pointer"
                  title="Reiniciar video"
                >
                  <RotateCcw size={15} />
                </button>

                {/* Simulated Audio beats equalizer bars */}
                <div className="flex items-end gap-0.5 h-6 px-2">
                  {waveHeights.map((h, i) => (
                    <span 
                      key={i} 
                      className="w-0.75 bg-gradient-to-t from-purple-500 to-rose-400 rounded-t-sm transition-all duration-150"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>setIsAudioSimulated(!isAudioSimulated)}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition cursor-pointer bg-white/5 px-2.5 py-1 rounded-full border border-white/5"
                >
                  {isAudioSimulated ? (
                    <>
                      <Volume2 size={13} className="text-[#F43F5E]" />
                      <span className="text-[9px] uppercase font-black">Audio: ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX size={13} />
                      <span className="text-[9px] uppercase font-black">Mudo</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Video Settings, Pitch selector & Call-to-action (35%) */}
        <div className="w-full md:w-[320px] bg-[#141724] p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/5 text-left font-sans">
          <div className="space-y-5">
            {/* Header close option */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#7C3AED] animate-ping" />
                <span className="text-[10px] uppercase font-black text-gray-400 tracking-wider">Lánzate Studio </span>
              </div>
              <button 
                type="button"
                onClick={onClose} 
                className="p-1 px-3 text-xs bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-full transition cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            {/* Video Pitch Info */}
            <div className="space-y-1.5">
              <h3 className="text-base font-black tracking-tight text-white">{activeScene.title}</h3>
              <p className="text-[11.5px] text-gray-400 font-medium leading-relaxed">{activeScene.sub}</p>
            </div>

            {/* Scene Node Indicators List */}
            <div className="space-y-2.5 pt-3 border-t border-white/5">
              <span className="text-[9.5px] font-black uppercase text-[#7C3AED] tracking-widest block">Índice del video</span>
              <div className="space-y-2">
                {scenes.map((s, idx) => {
                  const isActive = currentSceneIndex === idx;
                  const isPassed = currentSceneIndex >idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCurrentTime(s.timeStart);
                        setIsPlaying(true);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-xl border text-left transition text-xs font-bold cursor-pointer ${
                        isActive 
                          ? 'bg-[#7C3AED]/20 border-[#7C3AED]/40 text-white' 
                          : 'bg-white/2 border-transparent text-gray-400 hover:bg-white/5 hover:text-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 font-black">0:{s.timeStart.toString().padStart(2, '0')}</span>
                        <span className="truncate max-w-[140px]">{s.title}</span>
                      </div>
                      <span>
                        {isPassed ? "" : isActive ? "" : "•"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Narrator Voice Tone Selection */}
            <div className="space-y-2 pt-3 border-t border-white/5">
              <span className="text-[9.5px] font-black uppercase text-amber-400 tracking-wide block">Seleccionar Voz del Video:</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'narrador', label: 'Estándar ' },
                  { id: 'cusco', label: 'Cusqueño ' },
                  { id: 'peru', label: 'Friendly ' }
                ].map(v => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() =>setActiveVoice(v.id as any)}
                    className={`p-2 rounded-xl text-[9px] font-black uppercase text-center border transition-all cursor-pointer truncate ${
                      activeVoice === v.id
                        ? 'bg-amber-400 border-amber-500 text-black shadow-md'
                        : 'bg-white/5 border-transparent text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick interactive call to action inside the promo video */}
          <div className="mt-8 pt-4 border-t border-white/5 space-y-3">
            <div className="bg-white/4 p-3 rounded-2xl border border-white/5 text-center">
              <p className="text-[10px] text-gray-300 font-bold leading-relaxed">¿Te convenció el video? ¡Busca creadores reales en Cusco o Lima hoy mismo!</p>
            </div>
            
            <button
              type="button"
              onClick={() => {
                onClose();
              }}
              className="w-full bg-gradient-to-r from-[#FF4E00] to-[#FF1B6B] text-white font-black text-xs uppercase tracking-wide py-3.5 px-4 rounded-xl flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-all text-center cursor-pointer"
            >
              <span>Empezar mi Búsqueda</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
