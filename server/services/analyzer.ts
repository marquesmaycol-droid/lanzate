function calculateCampaignLocally(input: string) {
  const clean = input.trim().toLowerCase();
  
  let key = "restaurante"; // default
  if (clean.includes("café") || clean.includes("cafe") || clean.includes("cafeteria") || clean.includes("postre") || clean.includes("dulce") || clean.includes("grano")) {
    key = "cafeteria";
  } else if (clean.includes("ropa") || clean.includes("moda") || clean.includes("vestido") || clean.includes("polo") || clean.includes("casaca") || clean.includes("cartera") || clean.includes("prenda")) {
    key = "ropa";
  } else if (clean.includes("maquillaje") || clean.includes("belleza") || clean.includes("cosmetico") || clean.includes("skin") || clean.includes("spa") || clean.includes("uñas")) {
    key = "belleza";
  } else if (clean.includes("artesania") || clean.includes("manualidad") || clean.includes("ceramica") || clean.includes("tejido") || clean.includes("hecho a mano")) {
    key = "artesania";
  } else if (clean.includes("viaje") || clean.includes("turismo") || clean.includes("hotel") || clean.includes("aventura") || clean.includes("machu") || clean.includes("colca") || clean.includes("vuelo")) {
    key = "turismo";
  } else if (clean.includes("natural") || clean.includes("salud") || clean.includes("organico") || clean.includes("miel") || clean.includes("fit") || clean.includes("nutri")) {
    key = "salud";
  } else if (clean.includes("servicio") || clean.includes("asesor") || clean.includes("abogado") || clean.includes("curso") || clean.includes("contador")) {
    key = "servicios";
  }

  const categoryConfigs: { [key: string]: any } = {
    cafeteria: {
      industry: "Gastronomía",
      category: "Cafetería y postres",
      suggestedAudience: "Jóvenes y adultos de 18 a 40 años amantes del buen café, ambientes acogedores y entusiastas del brunch de especialidad.",
      suggestedInfluencer: "Creadores de contenido visualmente estético (Lifestyle/Vlog/Foodie) con enfoque en la calidad de imagen y dinamismo.",
      suggestedContent: "Vlog súper acogedor 'Un día conmigo en tu cafetería' mostrando la preparación del arte latte, el aroma y el postre estrella.",
      socialPlatforms: ["Instagram", "TikTok"]
    },
    ropa: {
      industry: "Moda",
      category: "Moda y ropa",
      suggestedAudience: "Público juvenil-adulto de 18 a 35 años que sigue las últimas tendencias locales, outfits del día y marcas peruanas.",
      suggestedInfluencer: "Fashion bloggers y creadores de outfits versátiles con un estilo fresco, excelente carisma y soltura ante la cámara.",
      suggestedContent: "Video dinámico tipo 'Get Ready With Me' mostrando cómo armar 3 looks estéticos con las prendas de tu nueva colección.",
      socialPlatforms: ["Instagram", "TikTok"]
    },
    belleza: {
      industry: "Belleza",
      category: "Belleza y cosméticos",
      suggestedAudience: "Entusiastas del cuidado personal, maquillaje honesto, rutinas express, spa y belleza consciente.",
      suggestedInfluencer: "Beauty creators y entusiastas del skincare que compartan tips prácticos con un tono amigable, cercano y transparente.",
      suggestedContent: "Tutorial en primer plano 'Rutina de 3 pasos para un brillo radiante' mostrando texturas reales y aplicación en cámara.",
      socialPlatforms: ["Instagram", "TikTok"]
    },
    artesania: {
      industry: "Artesanías",
      category: "Artesanías y manualidades",
      suggestedAudience: "Personas interesadas en la decoración de interiores, la cultura andina, el arte local y el valor del trabajo hecho a mano.",
      suggestedInfluencer: "Creadores enfocados en diseño de interiores, arte regional, u promotores culturales con alto aprecio de identidad.",
      suggestedContent: "Video cortometraje del proceso productivo ('Behind the scenes') destacando la herencia andina y manos del artesano.",
      socialPlatforms: ["Instagram", "Facebook"]
    },
    turismo: {
      industry: "Turismo",
      category: "Turismo y viajes",
      suggestedAudience: "Turistas nacionales e internacionales buscando hospedajes mágicos, rutas seguras y senderos inolvidables.",
      suggestedInfluencer: "Travel bloggers mochileros, vloggers de viajes o aventureros locales que transmitan espontaneidad y confianza.",
      suggestedContent: "Video cinemático de viaje recopilando los 3 mejores consejos y tomas aéreas de la ruta más exclusiva.",
      socialPlatforms: ["TikTok", "Instagram", "YouTube"]
    },
    salud: {
      industry: "Salud y Bienestar",
      category: "Productos naturales / Salud",
      suggestedAudience: "Personas comprometidas con un estilo de vida saludable, productos andinos premium y bienestar orgánico.",
      suggestedInfluencer: "Creadores wellness, nutricionistas o deportistas que compartan hábitos saludables de manera natural y responsable.",
      suggestedContent: "Video preparando un desayuno energético con superalimentos, resaltando los beneficios en su día a día.",
      socialPlatforms: ["Instagram", "TikTok"]
    },
    servicios: {
      industry: "Servicios",
      category: "Servicios profesionales",
      suggestedAudience: "Emprendedores, administradores y pymes peruanas que buscan asesoría contable, legal o branding confiable.",
      suggestedInfluencer: "Creadores de contenido educativo sobre finanzas, mentores de negocio y profesionales independientes con credibilidad.",
      suggestedContent: "Cápsula de 45 segundos aportando un consejo directo para evitar multas o acelerar la productividad de su negocio.",
      socialPlatforms: ["LinkedIn", "TikTok", "Instagram"]
    },
    restaurante: {
      industry: "Gastronomía",
      category: "Gastronomía / Comida",
      suggestedAudience: "Amantes del buen sabor, familias locales, amigos y comensales en busca de excelentes platos criollos y comida peruana.",
      suggestedInfluencer: "Foodies entusiastas conocidos por visitar restaurantes locales, probar platos contundentes y transmitir antojo contagioso.",
      suggestedContent: "Reacción espontánea en video probando los platos estrella con primerísimos planos y reseña de sabores.",
      socialPlatforms: ["Instagram", "TikTok", "Facebook"]
    }
  };

  return categoryConfigs[key];
}

// Deterministic voice/prompt query analyzer running locally
function calculateVoiceQueryLocally(transcript: string) {
  const clean = transcript.toLowerCase();
  
  // Predict City
  let location = "Cusco";
  if (clean.includes("lima") || clean.includes("miraflores") || clean.includes("san isidro") || clean.includes("surco") || clean.includes("barranco")) {
    location = "Lima";
  } else if (clean.includes("arequipa") || clean.includes("misti") || clean.includes("cañon") || clean.includes("colca")) {
    location = "Arequipa";
  } else if (clean.includes("trujillo") || clean.includes("chimu")) {
    location = "Trujillo";
  } else if (clean.includes("chiclayo")) {
    location = "Chiclayo";
  } else if (clean.includes("piura")) {
    location = "Piura";
  }

  // Predict Category
  let category = "Gastronomía / Comida"; // default
  let key = "restaurante";
  if (clean.includes("café") || clean.includes("cafe") || clean.includes("cafeteria") || clean.includes("postre") || clean.includes("dulce")) {
    category = "Cafetería y postres";
    key = "cafeteria";
  } else if (clean.includes("ropa") || clean.includes("moda") || clean.includes("vestido") || clean.includes("polo") || clean.includes("casaca") || clean.includes("cartera") || clean.includes("prenda")) {
    category = "Moda y ropa";
    key = "ropa";
  } else if (clean.includes("maquillaje") || clean.includes("belleza") || clean.includes("cosmetico") || clean.includes("skin") || clean.includes("spa") || clean.includes("uñas")) {
    category = "Belleza y cosméticos";
    key = "belleza";
  } else if (clean.includes("artesania") || clean.includes("manualidad") || clean.includes("ceramica") || clean.includes("tejido")) {
    category = "Artesanías y manualidades";
    key = "artesania";
  } else if (clean.includes("viaje") || clean.includes("turismo") || clean.includes("hotel") || clean.includes("aventura") || clean.includes("machu") || clean.includes("colca")) {
    category = "Turismo y viajes";
    key = "turismo";
  } else if (clean.includes("natural") || clean.includes("salud") || clean.includes("organico") || clean.includes("miel") || clean.includes("fit")) {
    category = "Productos naturales / Salud";
    key = "salud";
  } else if (clean.includes("servicio") || clean.includes("asesor") || clean.includes("abogado") || clean.includes("curso") || clean.includes("contador")) {
    category = "Servicios profesionales";
    key = "servicios";
  }

  // Predict Goals
  const goals = ["Visitas al Local", "Reconocimiento"];
  if (clean.includes("venta") || clean.includes("vender") || clean.includes("reserva") || clean.includes("comprar") || clean.includes("clientes")) {
    goals[0] = "Impulsar Ventas";
  }
  if (clean.includes("foto") || clean.includes("video") || clean.includes("sesion") || clean.includes("contenido") || clean.includes("estetico")) {
    goals[1] = "Material Visual";
  }

  const detailSuggestions: { [key: string]: any } = {
    cafeteria: {
      targetAudience: `Vecinos y profesionales de ${location} amantes del brunch, café de alta especialidad y ambientes estéticos.`,
      idealInfluencer: "Microcreador con feed altamente visual y armónico enfocado en estilo de vida y recomendaciones locales.",
      contentDescription: "Hacer un reel cautivador probando una taza de café y un postre, invitando al público a conocer el rincón estético.",
      extractedConcept: `Cafetería de Especialidad en ${location}`
    },
    ropa: {
      targetAudience: `Jóvenes y adultos con gran afinidad al diseño peruano, outfits versátiles y tendencias en ${location}.`,
      idealInfluencer: "Fashion Blogger auténtica, con excelente desenvoltura, actitud carismática y gran interacción diaria.",
      contentDescription: "Grabar un video de auto-combinaciones ('Outfit Check') enseñando la versatilidad de prendas de tu nuevo stock.",
      extractedConcept: `Marca de Moda en ${location}`
    },
    belleza: {
      targetAudience: `Personas que busquen simplificar su autocuidado y tratamientos estéticos de calidad en ${location}.`,
      idealInfluencer: "Creador especializado en cosmetología o cuidado estético con tono de voz didáctico y transparente.",
      contentDescription: "Un tutorial mostrando la textura fresca del producto estético y enseñando cómo incorporarlo rápidamente.",
      extractedConcept: `Bienestar e Imagen Personal en ${location}`
    },
    artesania: {
      targetAudience: `Amantes del buen gusto, el diseño tradicional andino, el arte textil de Cusco y el valor patrimonial en ${location}.`,
      idealInfluencer: "Promotor artesanal o creador apasionado con narrativa elocuente y alta identidad artística peruana.",
      contentDescription: "Un recorrido visual por el taller revelando las técnicas centenarias que sustentan cada producto.",
      extractedConcept: `Tradición de Arte y Manualidades en ${location}`
    },
    turismo: {
      targetAudience: `Líderes de familia y mochileros ansiosos de explorar paisajes, recorridos guiados y hospedajes idílicos en ${location}.`,
      idealInfluencer: "Travel blogger carismático, con espíritu enérgico, de comentarios confiables y gran fluidez para contar secretos.",
      contentDescription: "Una recopilación dinámica de los paisajes más deslumbrantes aconsejando cómo reservar la mejor experiencia.",
      extractedConcept: `Destino Turístico y Aventura en ${location}`
    },
    salud: {
      targetAudience: `Entusiastas de rutinas saludables, nutrición a base de granos andinos y entrenamiento físico en ${location}.`,
      idealInfluencer: "Influencer deportivo o promotor de hábitos activos con trayectoria creíble y honestidad natural.",
      contentDescription: "Un post/video preparando un bowl saludable integrando los superalimentos para rendir 100% en las mañanas.",
      extractedConcept: `Alimentación Orgánica Saludable en ${location}`
    },
    servicios: {
      targetAudience: `Pequeñas marcas y pymes en ${location} que necesiten servicios confiables, optimizar impuestos o branding.`,
      idealInfluencer: "Consultor de negocios o creador con lenguaje claro enfocado en educar y dar soluciones efectivas a la comunidad.",
      contentDescription: "Una cápsula breve compartiendo un tip indispensable para potenciar el flujo de caja o el diseño de tu marca.",
      extractedConcept: `Soporte Profesional para Pymes en ${location}`
    },
    restaurante: {
      targetAudience: `Comensales y amantes del buen sabor en ${location} buscando descubrir recetas deliciosas y porciones generosas.`,
      idealInfluencer: "Foodie cercano y divertido que exprese verdadero entusiasmo por los sabores andinos e ingredientes criollos.",
      contentDescription: "Una espectacular reseña gastronómica probando la porción abundante y compartiendo su calificación honesta de sabor.",
      extractedConcept: `Huarique de Gastronomía en ${location}`
    }
  };

  const selected = detailSuggestions[key] || detailSuggestions["restaurante"];
  return {
    category,
    location,
    goals,
    targetAudience: selected.targetAudience,
    idealInfluencer: selected.idealInfluencer,
    contentDescription: selected.contentDescription,
    extractedConcept: selected.extractedConcept,
    rawTranscript: transcript
  };
}


// Helper function to clean text for matching (converts to lowercase, strips accents/tildes, keeping ñ)
function cleanTextForMatching(text: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[áäâà]/g, "a")
    .replace(/[éëêè]/g, "e")
    .replace(/[íïîì]/g, "i")
    .replace(/[óöôò]/g, "o")
    .replace(/[úüûù]/g, "u")
    .trim();
}

// Helper function to optimize and refine copywriting dynamically based on category, type and custom vocabulary keywords
function refineTextLocally(text: string, type: string, category: string): { clientText: string; refinedText: string } {
  const clean = cleanTextForMatching(text);
  const cat = (category || "tu negocio").trim();

  // --- HYPER-EXPANDED 33-VARIABLE MATRIX DICTIONARY DETECTIONS ---

  // I. Variables de Edad
  const isInfantil = ["niños", "bebes", "infantil", "chiquitos", "peques", "wawas", "escolar", "nido", "guarderia", "juguetes", "kinder", "menores", "chibolos", "criatura", "chiquitines", "niñez", "hijos", "bebito", "nino", "ninez"].some(w => clean.includes(cleanTextForMatching(w)));
  const isGenZ = ["adolescente", "jovenes", "secundaria", "gen z", "tiktokers", "pubertos", "muchachada", "chavos", "pulpines", "menores de edad", "promo", "quinceañeros", "chibolas", "chibolo", "colegiales", "juventud", "quinceanero"].some(w => clean.includes(cleanTextForMatching(w)));
  const isMillennial = ["universitario", "estudiante", "veintiañero", "treintañero", "millennial", "joven adulto", "practicante", "egresado", "independizado", "soltero", "patas", "amigas", "chicos", "chicas", "juventud", "profesional joven", "veintianero", "treintanero"].some(w => clean.includes(cleanTextForMatching(w)));
  const isAdulto = ["adultos", "señores", "papas", "mamas", "padres de familia", "maduro", "señor", "señora", "cuarenton", "familia", "esposos", "casados", "mayores", "madres", "paternidad", "maternidad", "senor", "senora", "senores"].some(w => clean.includes(cleanTextForMatching(w)));
  const isAdultoMayor = ["abuelos", "tercera edad", "ancianos", "mayor", "jubilado", "abuelito", "abuelita", "veterano", "mayores", "viejito", "adulto mayor", "abuelitos", "longevidad", "senectud"].some(w => clean.includes(cleanTextForMatching(w)));

  // II. Variables de Género y Preferencia
  const isFemenino = ["chica", "mujer", "femenina", "creadora", "ella", "chicas", "girls", "señoras", "mamas", "señorita", "doña", "flaca", "amigas", "reinas", "chava", "tia", "mujercita", "nenas", "dama", "damas", "senora", "senoras", "dona"].some(w => clean.includes(cleanTextForMatching(w)));
  const isMasculino = ["chico", "varon", "masculino", "creador", "el", "chicos", "boys", "señores", "papas", "caballero", "don", "flaco", "amigos", "patas", "chavo", "tio", "hombre", "muchacho", "varones", "hombres", "senor", "senores"].some(w => clean.includes(cleanTextForMatching(w)));
  const isParejas = ["pareja", "novios", "enamorados", "esposos", "ambos", "mixto", "duo", "marido y mujer", "juntos", "relacion", "flacos", "chicos y chicas", "parejita"].some(w => clean.includes(cleanTextForMatching(w)));

  // III. Variables de Segmentación de Audiencia
  const isPremium = ["premium", "lujo", "exclusiv", "caro", "elegant", "fino", "top", "vip", "alta gama", "boutique", "a1", "estatus", "clase", "sofisticad", "exclusividad", "pituco", "high class", "suntuoso", "de primera", "selecto", "refinado", "majestuoso", "ostentoso", "lujoso", "elite", "prestigio", "costoso", "calidad a1"].some(w => clean.includes(cleanTextForMatching(w)));
  const isSaludable = ["salud", "fit", "natural", "vegan", "organic", "diet", "sano", "bienestar", "nutricion", "gym", "entrenamiento", "ligero", "cuidarse", "fitness", "protein", "saludable", "balanceado", "integral", "sin azucar", "keto", "vegetariano", "rutinas", "deporte", "ejercicio", "vitalidad", "detox", "sin azucar"].some(w => clean.includes(cleanTextForMatching(w)));
  const isSostenible = ["eco", "sostenibl", "recicl", "verde", "ambient", "reutiliz", "planeta", "biodegradabl", "zero waste", "tierra", "bolsa", "ecologico", "renovable", "compostable", "conservacion", "naturaleza", "cuidado ambiental", "sin plastico", "organico", "ecofriendly", "sustentable", "limpio"].some(w => clean.includes(cleanTextForMatching(w)));
  const isCultural = ["tradici", "artes", "cultur", "cusco", "andin", "historia", "origen", "costumbre", "herencia", "antiguo", "clasico", "de siempre", "artesanal", "hecho a mano", "mistic", "pachamama", "nativ", "pueblo", "ruinas", "tour", "inca", "imperio", "sagrado", "valle", "artesania", "folklore", "identidad", "chullo", "ancestral", "patrimonio", "huaca", "mitologia"].some(w => clean.includes(cleanTextForMatching(w)));
  const isProfesional = ["profesional", "pyme", "empresa", "negocio", "serio", "asesor", "contabl", "legal", "oficina", "ejecutivo", "gerente", "inversion", "rentabl", "formal", "b2b", "corporativ", "consultoria", "finanzas", "emprendedor", "corporacion", "administrativo", "empresario", "industrial", "despacho", "agencia", "comercial"].some(w => clean.includes(cleanTextForMatching(w)));
  const isFamiliar = ["familia", "niños", "padres", "hogar", "casa", "mama", "papa", "hijos", "abuelos", "domestico", "mascota", "infantil", "familiar", "parientes", "unidos", "convivencia", "casero", "nido", "maternal", "crianzas", "mascotas", "perritos", "gatitos", "muebles", "nino", "ninos"].some(w => clean.includes(cleanTextForMatching(w)));

  // IV. Variables de Formatos Narrativos
  const isUnboxing = ["unbox", "abrir", "paquete", "caja", "destapar", "mostrando", "pedido", "haul", "compras", "desempaque", "envoltura", "recién llegado", "abriendo", "sacando", "paquete nuevo", "sorpresa", "entrega", "delivery", "recien llegado"].some(w => clean.includes(cleanTextForMatching(w)));
  const isTour = ["recorrid", "local", "vlog", "conocer", "visita", "puerta", "instalacion", "tienda", "fachada", "espacio", "acompañame", "rutita", "explorando", "paseando", "conociendo", "guiado", "por dentro", "infraestructura", "walking tour", "pasillo", "rincones", "mostrando el local", "acompaname"].some(w => clean.includes(cleanTextForMatching(w)));
  const isStorytime = ["story", "historia", "contar", "detrás", "marca", "pasion", "emprendimient", "inicio", "sueño", "proceso", "como empecé", "storytelling", "anecdota", "experiencia", "relato", "trayectoria", "origenes", "motivacion", "testimonio", "esfuerzo", "lucha", "crecimiento", "detras", "sueno", "como empece", "anecdota"].some(w => clean.includes(cleanTextForMatching(w)));
  const isReview = ["reseña", "probar", "opinión", "recomiendo", "plato", "degust", "calificar", "puntuacion", "sincero", "vale la pena", "probando", "test", "critica", "analizando", "evaluacion", "veredicto", "reaccion", "mi experiencia", "que opino", "calificacion", "puntaje", "review", "resena", "opinion"].some(w => clean.includes(cleanTextForMatching(w)));

  // V. Variables de Tono de Comunicación
  const isHumor = ["gracios", "humor", "comedia", "divertid", "risa", "meme", "broma", "chiste", "sketch", "actuado", "entretenido", "joda", "parodia", "chistoso", "payaso", "stand up", "comico", "chacota", "palomilla", "risas", "burlon", "ironia", "sarcasmo"].some(w => clean.includes(cleanTextForMatching(w)));
  const isEducativo = ["explicar", "enseñar", "dato", "sabias que", "tutorial", "aprender", "consejo", "tip", "hack", "guia", "paso a paso", "info", "valor", "educativo", "instructivo", "como se hace", "leccion", "curiosidad", "informativo", "masterclass", "docencia", "pedagogico", "conocimiento", "datos", "ensenar", "sabias que", "como se hace", "leccion"].some(w => clean.includes(cleanTextForMatching(w)));
  const isAesthetic = ["aesthetic", "inspirador", "visual", "bonit", "vibes", "relajant", "lindo", "hermoso", "paz", "contemplativ", "cinematografic", "precioso", "arte", "belleza", "contemplacion", "armonioso", "sutil", "delicado", "fotografar", "buen gusto", "magico", "inspiracion", "relajant", "cinematografic"].some(w => clean.includes(cleanTextForMatching(w)));

  // VI. Variables de Objetivo de Campaña
  const isConversion = ["vender", "promo", "descuent", "oferta", "comprar", "catalogo", "precio", "barato", "liquidacion", "remate", "link", "adquirir", "separar", "reserva", "ventas", "promocion", "2x1", "rebajas", "saldo", "oportunidad", "comprar ahora", "pedido", "carrito", "compra", "pago", "invertir"].some(w => clean.includes(cleanTextForMatching(w)));
  const isTrafico = ["visiten", "vengan", "dirección", "ubicacion", "tienda fisica", "conocer", "plaza", "centro", "acercate", "visítanos", "local", "caigan", "pasen", "dense una vuelta", "los esperamos", "punto de venta", "nuestra casa", "sede", "sucursal", "ubicados", "aqui estamos", "venganza", "direccion", "visitanos", "aqui estamos"].some(w => clean.includes(cleanTextForMatching(w)));
  const isVisibilidad = ["conocer", "marca", "alcance", "viral", "seguidores", "comunidad", "likes", "vistas", "compartir", "profundidad", "difusión", "presencia", "posicionamiento", "reconocimiento", "ruido", "fama", "crecer", "ser conocidos", "audiencia", "impacto", "trend", "visualizaciones", "reproducciones", "difusion"].some(w => clean.includes(cleanTextForMatching(w)));

  // VII. Variables de Estilo de Producción
  const isCasero = ["natural", "casero", "celular", "selfie", "cotidiano", "sin filtro", "normal", "dia a dia", "espontaneo", "real", "improvisado", "ugc", "camara en mano", "crudo", "organico", "aficionado", "vloguero", "autentico", "amateur", "sin edicion", "basico", "sencillo", "dia a dia", "camara en mano", "sin edicion"].some(w => clean.includes(cleanTextForMatching(w)));
  const isAltaProduccion = ["calidad", "camara", "profesional", "edición", "transiciones", "luces", "estudio", "microfono", "drone", "4k", "cine", "iluminación", "estabilizador", "colorimetria", "montaje", "hd", "alta resolución", "sonidista", "set", "producción", "pro", "efectos", "edicion", "iluminacion", "alta resolucion", "produccion"].some(w => clean.includes(cleanTextForMatching(w)));

  // VIII. Variables de Confianza y Protección
  const isTransparente = ["sincero", "honesto", "verdad", "transparente", "sin filtro", "real", "franco", "legal", "confianza", "seguro", "garantía", "protegido", "anonimo", "imparcial", "confiable", "verídico", "sin mentiras", "legitimo", "auténtico", "comprobado", "100% real", "certero", "fidelidad", "seguridad", "protección", "garantia", "veridico", "autentico", "proteccion"].some(w => clean.includes(cleanTextForMatching(w)));

  // IX. Variables de Ritmo y Energía
  const isDinamico = ["rapid", "al toque", "dinamico", "veloz", "cortito", "directo", "grano", "sin rodeos", "flash", "energía", "agil", "acelerado", "movido", "pilas", "activo", "prendido", "intenso", "fugaz", "energético", "vibrante", "ritmo", "rapidisimo", "express", "energia", "energetico"].some(w => clean.includes(cleanTextForMatching(w)));
  const isRelajado = ["tranquil", "calma", "paz", "chill", "relajad", "suave", "lento", "disfrutar", "asmr", "respirar", "sin apuro", "despacio", "calmado", "pasivo", "sereno", "placido", "relax", "zen", "pausado", "suavemente", "armonioso", "tranquilidad"].some(w => clean.includes(cleanTextForMatching(w)));

  // X. Variables de Formatos Nativos
  const isTrend = ["trend", "tiktok", "reel", "audio", "baile", "reto", "challenge", "musica", "cancion", "tendencia", "viral", "pov", "capcut", "de moda", "lip sync", "coreografía", "popular", "hit", "fyp", "parati", "trending", "exito", "coreografia"].some(w => clean.includes(cleanTextForMatching(w)));
  const isInteraccion = ["preguntar", "encuesta", "comentarios", "etiqueta", "comparte", "sorteo", "regalo", "dinámica", "participa", "opina", "comenta", "responde", "interactuar", "menciona", "reacciona", "taggea", "guardar", "favoritos", "interacción", "debate", "dinamica", "interaccion"].some(w => clean.includes(cleanTextForMatching(w)));

  // XI. Variables de Nivel Económico y Jerga
  const isAccesible = ["barato", "económico", "bolsillo", "comodo", "ganga", "remate", "ofertón", "precio justo", "descuento", "promo", "yapa", "gratis", "misio", "ahorra", "regalado", "chin chin", "accesible", "low cost", "oferta", "saldo", "liquidación", "asequible", "baratísimo", "cacerita", "economico", "oferton", "liquidacion", "baratisimo"].some(w => clean.includes(cleanTextForMatching(w)));

  // XII. Variables de Identidad Local y Jerga
  const isLocal = ["local", "ciudad", "barrio", "plaza", "paisano", "región", "nuestro", "aqui", "centro", "calle", "cusqueñ", "peruan", "huarique", "point", "llacta", "vecindario", "patria", "compueblano", "origen", "de la zona", "rincón", "terruño", "provincial", "nacional", "propio", "caserito", "region", "cusquen", "rincon", "terruno"].some(w => clean.includes(cleanTextForMatching(w)));

  // Build active filters array for internal audit parameters meta
  const activeFilters: string[] = [];
  if (isInfantil) activeFilters.push("1. Infantil");
  if (isGenZ) activeFilters.push("2. Adolescentes (Gen Z)");
  if (isMillennial) activeFilters.push("3. Adulto Joven (Millennials)");
  if (isAdulto) activeFilters.push("4. Adultos / Padres");
  if (isAdultoMayor) activeFilters.push("5. Adulto Mayor / Tercera Edad");
  if (isFemenino) activeFilters.push("6. Femenino");
  if (isMasculino) activeFilters.push("7. Masculino");
  if (isParejas) activeFilters.push("8. Parejas / Mixto");
  if (isPremium) activeFilters.push("9. Premium");
  if (isSaludable) activeFilters.push("10. Saludable / Consciente");
  if (isSostenible) activeFilters.push("11. Sostenible / Ecológico");
  if (isCultural) activeFilters.push("12. Cultural / Turístico");
  if (isProfesional) activeFilters.push("13. Profesional / Corporativo");
  if (isFamiliar) activeFilters.push("14. Familiar / Hogar");
  if (isUnboxing) activeFilters.push("15. Unboxing");
  if (isTour) activeFilters.push("16. Tour / Visitas / Vlog");
  if (isStorytime) activeFilters.push("17. Storytelling");
  if (isReview) activeFilters.push("18. Review / Reseña");
  if (isHumor) activeFilters.push("19. Humor / Comedia");
  if (isEducativo) activeFilters.push("20. Educativo");
  if (isAesthetic) activeFilters.push("21. Estético / Inspiracional");
  if (isConversion) activeFilters.push("22. Conversión / Ventas");
  if (isTrafico) activeFilters.push("23. Tráfico Físico / Local");
  if (isVisibilidad) activeFilters.push("24. Visibilidad / Marca");
  if (isCasero) activeFilters.push("25. Casero / UGC");
  if (isAltaProduccion) activeFilters.push("26. Alta Producción");
  if (isTransparente) activeFilters.push("27. Transparencia / Garantía");
  if (isDinamico) activeFilters.push("28. Dinámico / Rápido");
  if (isRelajado) activeFilters.push("29. Relajado / Pausado");
  if (isTrend) activeFilters.push("30. Tendencia / Viral");
  if (isInteraccion) activeFilters.push("31. Interacción");
  if (isAccesible) activeFilters.push("32. Accesible / Oferta");
  if (isLocal) activeFilters.push("33. Sentido de Pertenencia / Local");

  const activeFiltersStr = activeFilters.length > 0 ? activeFilters.join(", ") : "Detección Genérica Activa";

  if (type === 'audience') {
    let baseAudience = text.trim();
    baseAudience = baseAudience
      .replace(/✨\s*PROPUESTA CLARA Y RESUMIDA[\s\S]*?⚙️/gi, "⚙️")
      .replace(/🎯\s*\[Público Optimizado\][\s\S]*?\n\n/gi, "")
      .replace(/\[Segmento Filtrado\]\s*/g, "");

    let shortSummary = "";
    let systemDescription = "";
    let systemKeyFactors = "";
    let systemTriggers = "";

    // Classification priority
    if (isPremium) {
      shortSummary = `Público exclusivo y selectivo en la zona que prefiere experiencias de marca premium, diseño sofisticado y valora la alta calidad para su consumo en ${cat}.`;
      systemDescription = `Segmento de nivel socioeconómico alto, enfocado en estatus, reputación óptima y acabados estéticos impecables.`;
      systemKeyFactors = "Sello premium, recomendaciones de boca a boca refinado, diseño elegante.";
      systemTriggers = "Sentido de exclusividad y personalización absoluta de la experiencia de servicio.";
    } else if (isInfantil) {
      shortSummary = `Familias locales con niños y bebés que priorizan espacios cómodos, diversión sana, seguridad y la cercanía de ${cat}.`;
      systemDescription = `Padres de familia con enfoque en actividades infantiles lúdicas, practicidad y ambientes amigables para niños.`;
      systemKeyFactors = "Seguridad, espacios de juego, combos y promociones infantiles, trato paciente.";
      systemTriggers = "Bienestar y felicidad de sus hijos primando en la decisión de compra de los padres.";
    } else if (isGenZ) {
      shortSummary = `Jóvenes y escolares muy activos en redes, que sintonizan retos virales, buscan outfits modernos y tendencias divertidas de ${cat}.`;
      systemDescription = `Generación Z joven, consumidores ávidos de TikTok de formato menor a 15 segundos.`;
      systemKeyFactors = "Formatos divertidos, precios muy cómodos y accesibles, estética juvenil de moda.";
      systemTriggers = "Efecto viral, validación social instantánea por sus amigos al toque.";
    } else if (isMillennial) {
      shortSummary = `Universitarios, egresados y profesionales jóvenes (18-32 años) súper activos en redes, que buscan rincones estéticos y valor agregado sobre ${cat}.`;
      systemDescription = `Millennials jóvenes con fuerte apego digital, sintonizan vlogs cotidianos y valoran marcas frescas de Cusco.`;
      systemKeyFactors = "Instagramabilidad, excelente café/comida, buena señal de internet, precios razonables.";
      systemTriggers = "Ambiente estético listo para stories (aesthetic vibes) e identidad innovadora.";
    } else if (isAdultoMayor) {
      shortSummary = `Adultos mayores y jubilados que aprecian la honestidad, atención preferencial afectuosa y una relación cercana de confianza de ${cat}.`;
      systemDescription = `Público de la tercera edad que prioriza la comunicación fluida cara a cara y la máxima comodidad física.`;
      systemKeyFactors = "Procesos sencillos sin apps complejas, ambientes accesibles, amabilidad impecable.";
      systemTriggers = "La confianza y la calidez humana de un servicio con raíces tradicionales tradicionales.";
    } else if (isSaludable || isSostenible) {
      shortSummary = `Comunidad enfocada en la vida saludable, salud integral y sostenibilidad, que valora el origen bio-sostenible, ingredientes limpios o ética verde de ${cat}.`;
      systemDescription = `Consumidores de estilo de vida consciente (22-45 años) con alta sensibilidad ecológica.`;
      systemKeyFactors = "Procesos orgánicos reales, empaque ecológico biodegradable, ingredientes transparentes.";
      systemTriggers = "Consumo con propósito, coherencia moral de marca y beneficio físico y mental.";
    } else if (isCultural || isLocal) {
      shortSummary = `Turistas y locales que aman conectar con historias auténticas de un huarique tradicional, valor artesanal y la herencia de ${cat}.`;
      systemDescription = `Público nacional o extranjero y locales con afinidad cultural que aprecian el alma de tradiciones andinas.`;
      systemKeyFactors = "Detalles hechos a mano, narrativa con calidez humana auténtica, legado e identidad regional.";
      systemTriggers = "Aprecio por lo artesanal hecho con orgullo y deseo de apoyar a la comunidad local.";
    } else if (isProfesional) {
      shortSummary = `Negocios, pymes y emprendedores en Cusco en busca de soporte confiable, productividad ágil y herramientas clave para acelerar ${cat}.`;
      systemDescription = `Profesionales y administradores que priorizan optimización de tiempo y orden contable o legal formal.`;
      systemKeyFactors = "Soporte rápido de confianza, portafolio real, automatización oportuna de procesos.";
      systemTriggers = "Eliminación del estrés de gestión y retorno directo sobre la inversión de servicio.";
    } else if (isFamiliar) {
      shortSummary = `Familias y parientes unidos en busca de experiencias colectivas alegres, menús caseros reconfortantes y espacios cálidos en ${cat}.`;
      systemDescription = `Núcleo familiar mixto multifamiliar que acostumbra reunirse los fines de semana.`;
      systemKeyFactors = "Atención ágil, platos para compartir, porciones abundantes caceras, facilidad de accesibilidad.";
      systemTriggers = "Unidad familiar, recuerdos de infancia cálidos y comodidad de los seres queridos.";
    } else if (isAccesible) {
      shortSummary = `Consumidores en busca de promociones, ahorros y opciones cómodas con insuperable relación calidad-precio en ${cat}.`;
      systemDescription = `Público altamente sensible al presupuesto que busca conseguir ofertas inteligentes de consumo.`;
      systemKeyFactors = "Descuentos reales al toque, combos por temporada, obsequios u ofertas especiales.";
      systemTriggers = "Placer por conseguir un ahorro real definitivo en cada compra o servicio.";
    } else {
      shortSummary = `Consumidores locales apasionados en búsqueda de excelente servicio, atención amable y la mejor relación calidad-precio en ${cat}.`;
      systemDescription = `Público general con un comportamiento de compra confiable guiado por opiniones de internet.`;
      systemKeyFactors = "Opiniones reales y comprobadas, servicio al cliente amable, cercanía física.";
      systemTriggers = "Validación inmediata a través de Google Maps y comentarios de fotografías positivas.";
    }

    // Gender adjustments if relevant
    let genderNote = "";
    if (isFemenino) genderNote = " Predilección por el público femenino.";
    if (isMasculino) genderNote = " Predilección por el público masculino.";
    if (isParejas) genderNote = " Orientado prioritariamente a dúos, parejas o citas de consumo.";
    systemDescription += genderNote;

    const refinedText = `✨ EN RESUMEN (Para ti):
"${shortSummary}"

----------------------------------------
⚙️ PARÁMETROS DEL SISTEMA (Flujo de Análisis de Campaña para "Nosotros"):
[Target Core]: "${baseAudience}"
[Filtro Demográfico]: ${systemDescription}
[Factores Clave]: ${systemKeyFactors}
[Disparador de Conversión]: ${systemTriggers}
[Filtros de Intención Activos]: ${activeFiltersStr}
[Estatus de Registro]: "Aprobado para Filtro Predictivo"`;

    return { clientText: shortSummary, refinedText };
  }

  if (type === 'influencer') {
    let baseInfluencer = text.trim();
    baseInfluencer = baseInfluencer
      .replace(/✨\s*PROPUESTA CLARA Y RESUMIDA[\s\S]*?⚙️/gi, "⚙️")
      .replace(/🛡️\s*\[Perfil de Creador Optimizado\][\s\S]*?\n\n/gi, "")
      .replace(/\[Perfil Optimizado\]\s*/g, "");

    let shortSummary = "";
    let systemProfile = "";
    let systemMetrics = "";
    let systemSearchTips = "";

    // Define pronouns and noun modifiers based on gender
    let pron_f = isFemenino;
    let pron_m = isMasculino;
    let pron_p = isParejas;

    // Helper functions for localized pronouns
    const getBloggerLabel = () => pron_p ? "Pareja de bloggers locales" : (pron_f ? "Blogger local femenina" : (pron_m ? "Blogger local masculino" : "Creador(a) local"));
    const getCreatorLabel = () => pron_p ? "Pareja de creadores" : (pron_f ? "Creadora" : (pron_m ? "Creador" : "Creador(a)"));
    const getConsultantLabel = () => pron_p ? "Asesores / Consultores" : (pron_f ? "Especialista o consultora" : (pron_m ? "Especialista o consultor" : "Especialista o consultor(a)"));

    if (isAesthetic) {
      shortSummary = `${getCreatorLabel()} de estilo de vida con curaduría visual limpia, excelente gusto para fotografiar detalles de tu local y transiciones estéticas de ${cat}.`;
      systemProfile = pron_p
        ? `Pareja con estilo visual premium, combinación estética coordinada que cuida la iluminación y armonía visual.`
        : (pron_f 
          ? `Estilo visual premium femenino con tonos cálidos/neutros, cuidando al detalle la armonía estética del feed.`
          : `Estilo visual premium masculino de ritmo templado con transiciones urbanas limpias y fotografía de gran definición.`);
      systemMetrics = "Engagement Meta: > 4.8%. Audiencia de estilo de vida sofisticado interesada en acabados limpios.";
      systemSearchTips = "Filtrar por vlogs diarios de estética natural 'diml' en Instagram Reels o TikTok sin sobrecarga artificial.";
    } else if (isHumor) {
      shortSummary = `${getCreatorLabel()} carismático y dinámico, experto en videos de humor natural, retos lúdicos y reacciones divertidas sobre ${cat}.`;
      systemProfile = pron_p
        ? `Formato lúdico de pareja cómico-situacional de gran interacción interactiva mutua y subtítulos grandes.`
        : (pron_f
          ? `Enfoque humorístico situacional femenino de alto dinamismo, expresividad lúdica y edición con memes.`
          : `Enfoque cómico rápido masculino, parodias cotidianas de ritmo ágil y excelente interacción con la audiencia.`);
      systemMetrics = "Engagement Meta: > 6.5%. Público mixto súper activo (16-25 años) con enorme ratio de compartidos.";
      systemSearchTips = "Ubicar creadores versátiles en las tendencias de retos lúdicos con respuestas divertidas en comentarios.";
    } else if (isEducativo) {
      shortSummary = `${getConsultantLabel()} con tono didáctico, experto en dar consejos prácticos y aportar valor impecable sobre ${cat}.`;
      systemProfile = pron_p
        ? `Presentadores en dúo que dividen explicaciones claras paso a paso con infografía de soporte limpia.`
        : (pron_f
          ? `Educativo de excelente desenvolvimiento femenino cara a cámara y diapositivas de orden corporativo.`
          : `Educativo de excelente desenvolvimiento masculino cara a cámara, tono formal y explicaciones bien estructuradas.`);
      systemMetrics = "Engagement Meta: > 3.5% (con métrica destacable de >10% de videos guardados por los usuarios).";
      systemSearchTips = "Buscar creadores con portafolio estructurado de infoproductos o carruseles interactivos de tips de valor.";
    } else {
      // Default to honest reviewer blogger
      shortSummary = `${getBloggerLabel()} súper amigable, con enfoque de 'reseña honesta de un amigo' que transmite confianza al recomendar lo mejor de ${cat}.`;
      systemProfile = pron_p
        ? `Tono conversacional natural de pareja recomendando spots populares con lenguaje muy amigable, fresco y cotidiano.`
        : (pron_f
          ? `Tono conversacional natural de videovlog, lenguaje muy amigable, conectando de forma directa como "un consejo de amiga".`
          : `Tono conversacional natural de videovlog, lenguaje muy dinámico y cercano, conectando directo como "un consejo de amigo".`);
      systemMetrics = "Engagement Meta: > 4.0%. Comunidad local interactuando activamente por locaciones, recomendaciones e inbox.";
      systemSearchTips = "Ubicar creadores locales altamente comprometidos usando hashtags de gastronomía local y turismo regional.";
    }

    const refinedText = `✨ EN RESUMEN (Para ti):
"${shortSummary}"

----------------------------------------
⚙️ PARÁMETROS DEL SISTEMA (Flujo de Análisis de Campaña para "Nosotros"):
[Creador Core]: "${baseInfluencer}"
[Perfil de Estilo]: ${systemProfile}
[Algoritmo de Métricas]: ${systemMetrics}
[Directiva de Búsqueda]: ${systemSearchTips}
[Filtros de Intención Activos]: ${activeFiltersStr}
[Segmento de Auditoría]: "Verificación de Engagement Real Vigente"`;

    return { clientText: shortSummary, refinedText };
  }

  if (type === 'content') {
    let baseContent = text.trim();
    baseContent = baseContent
      .replace(/✨\s*PROPUESTA CLARA Y RESUMIDA[\s\S]*?⚙️/gi, "⚙️")
      .replace(/🎬\s*\[Guion de Video Optimizado\][\s\S]*?\n\n/gi, "")
      .replace(/\[Idea Refinada\]\s*/g, "");

    let shortSummary = "";
    let systemVideoFormat = "";
    let systemHook = "";
    let systemBody = "";
    let systemCta = "";

    // Determine the format based on active variables
    if (isUnboxing) {
      shortSummary = `Un video dinámico mostrando el desempaque del producto en primer plano con sonidos satisfactorios y un cupón exclusivo de ${cat}.`;
      systemVideoFormat = "Experiencia Sensorial ASMR / Unboxing Premium";
      systemHook = '"¡No te imaginas lo que acabo de recibir! El desempaque que cambiará tu concepto de [Categoría]..."';
      systemBody = "[0-3s] Abre empaque con sonido satisfactorio. [3-20s] Toma macro de detalles y texturas en plano cercano. [20-30s] Prueba de uso dinámico. Ritmo visual templado.";
    } else if (isTour) {
      shortSummary = `Un recorrido rápido y visual por las instalaciones, destacando los rincones preferidos por tus clientes para promocionar ${cat}.`;
      systemVideoFormat = "Ruta de Experiencia / Tour de Spot Instagramable";
      systemHook = '"¿Buscabas un rincón mágico este fin de semana? Te presento el secreto mejor guardado para disfrutar en..."';
      systemBody = "[0-3s] Vista de umbral entrando al local en alta velocidad. [3-20s] Panel secuencial rápido de platos o productos y su ambientación detallada. [20-30s] Indicación en mapa de Cusco/Lima.";
    } else if (isStorytime) {
      shortSummary = `Una revelación del detrás de cámaras contada de forma expresiva, revelando la pasión puesta en fabricar tus productos de ${cat}.`;
      systemVideoFormat = "Detrás de Cámaras Conectivo / Storytelling de Empatía";
      systemHook = '"La historia real y emocionante de cómo este local peruano redefinió por completo el concepto de [Categoría]..."';
      systemBody = "[0-3s] Diálogo directo expresivo capturando empatía. [3-20s] Clips rápidos alternados del equipo operando de forma artesanal y alegre. [20-30s] Mensaje motivacional de valor local.";
    } else if (isReview) {
      shortSummary = `Una reseña honesta y cercana probando tu servicio o producto estrella de ${cat}, con precios totalmente transparentes.`;
      systemVideoFormat = "Reseña Gastronómica Honesta / Degustación Sincera";
      systemHook = '"¿Será tan bueno como dicen? Hoy pruebo de forma 100% real lo que todo el mundo está comentando en..."';
      systemBody = "[0-3s] Expresión de reacción directa probando producto. [3-20s] Detalle de porciones abundantes con voz en off destacando sabores andinos/locales. [20-30s] Calificación numérica sincera.";
    } else {
      // Default / Tutorial/ Tip de alto valor
      shortSummary = `Un tip práctico de 30 segundos compartiendo cómo sacarle el máximo partido a tu producto o servicio favorito de ${cat}.`;
      systemVideoFormat = "Tutorial de Alto Valor de Uso / Tip de Solución Práctica";
      systemHook = '"Este es el único tip que necesitas escuchar hoy si quieres sacarle el 100% de provecho a..."';
      systemBody = "[0-3s] Planteamiento de un error común del consumidor. [3-20s] Demostración práctica paso a paso del truco usando subtítulos coloridos y directos. [20-30s] Resultado final llamativo.";
    }

    // Determine Call to Action (CTA) based on campaign objectives
    if (isConversion || isAccesible) {
      systemCta = "Línea final: 'Menciona que vienes de parte de Lánzate y reclama una cortesía o descuento único esta semana'";
    } else if (isTrafico || isLocal) {
      systemCta = "Despliegue del local: 'Los esperamos de Lunes a Domingo cruzando nuestro local principal. Dirección exacta en comentarios'";
    } else if (isVisibilidad || isInteraccion) {
      systemCta = "Estructura interactiva: 'Comparte el video en tu historia con el pata que siempre te acompaña y coméntanos cuál de los dos invita'";
    } else {
      systemCta = "Llamado a la acción predefinido: 'Guarda este video de referencia y reserva directamente por el chat seguro de Lánzate'";
    }

    // Adjusting script tempo/music according to energy rhythm variables
    if (isDinamico) {
      systemVideoFormat += " [Ritmo: Rápido - Cortes de audio al toque]";
      systemBody += " Clips de acción continuos acelerados de menos de 1.2 segundos para enganche visual ágil.";
    } else if (isRelajado) {
      systemVideoFormat += " [Ritmo: Relajado y Pausado - Enfoque Zen / ASMR]";
      systemBody += " Tomas largas fluidas y sonorización orgánica ambiental limpia para transmitir paz profunda.";
    }

    const refinedText = `✨ EN RESUMEN (Para ti):
"${shortSummary}"

----------------------------------------
⚙️ PARÁMETROS DEL SISTEMA (Flujo de Análisis de Campaña para "Nosotros"):
[Idea Core]: "${baseContent}"
[Formato Técnico]: ${systemVideoFormat}
[Gancho Acústico]: ${systemHook}
[Pautas Del Storyboard]: ${systemBody}
[Estructura CTA]: ${systemCta}
[Filtros de Intención Activos]: ${activeFiltersStr}
[Flujo de Validación]: "Validado para pauta móvil horizontal/vertical"`;
    return { clientText: shortSummary, refinedText };
  }

  // Fallback
  return { clientText: text, refinedText: text };
}

export { calculateCampaignLocally, calculateVoiceQueryLocally, refineTextLocally };
