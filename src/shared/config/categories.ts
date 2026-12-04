export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Moda: [
    "moda", "ropa", "vestimenta", "lifestyle", "outfit", "lookbooks", "prendas", 
    "outfits", "vestir", "chuyo", "chullo", "zapatos", "diseno", "sastre", 
    "boutique", "estilo", "girls", "boys", "chica", "mujer", "chico", "varon", 
    "pituco", "high class", "pulpines", "chibolas", "chibolo", "colegiales", 
    "quinceaneros", "quinceañeros", "camisa", "pantalon", "casaca", "abrigo"
  ],
  Gastronomía: [
    "gastronom", "comida", "degust", "plato", "restaurante", "sibaritas", 
    "comiendo", "cena", "almuerzo", "menu", "cacerita", "point", "huarique", 
    "receta", "sabor", "cocina", "chef", "caserito", "cacerito", "comer", 
    "tragito", "antojo", "hambre", "delicioso", "sabroso", "bocado", "picoteo", 
    "antojitos", "maridaje", "cebiche", "lomo saltado", "asado", "parrilla"
  ],
  Belleza: [
    "belleza", "cosm", "maquillaje", "skincare", "piel", "unas", "peinado", 
    "cabello", "estetica", "limpieza facial", "cremas", "dama", "damas", 
    "reinas", "aesthetic", "lindo", "hermoso", "delicado", "sutil", "rostro", 
    "perfume", "aroma", "labios", "pestañas", "maquillarse", "peinarse", 
    "manicura", "pedicura"
  ],
  Artesanías: [
    "artesan", "manualidades", "hecho a mano", "artesania", "tradici", "origen", 
    "herencia", "patrimonio", "ancestral", "pachamama", "valle", "sagrado", 
    "chullo", "mistic", "inca", "imperio", "ruinas", "folklore", "identidad", 
    "huaca", "mitologia", "chiquitos", "peques", "ceramica", "tejido", "telar", 
    "artesano", "espejo", "tallado", "madera"
  ],
  Bienestar: [
    "salud", "fit", "natural", "vegan", "organico", "diet", "sano", "bienestar", 
    "nutricion", "gym", "entrenamiento", "ligero", "cuidarse", "fitness", 
    "protein", "saludable", "balanceado", "integral", "sin azucar", "keto", 
    "vegetariano", "rutinas", "deporte", "ejercicio", "vitalidad", "detox", 
    "eco", "sostenible", "reciclar", "verde", "reutilizar", "biodegradable", 
    "ecologico", "zero waste", "tierra", "sustentable", "limpio", "meditacion", 
    "yoga", "suplementos", "comida sana"
  ],
  Turismo: [
    "turismo", "viaje", "aventura", "mochilero", "itinerario", "cusco", "tour", 
    "ruinas", "inca", "imperio", "valle", "sagrado", "viajero", "vlog", "visita", 
    "conocer", "walking tour", "recorrido", "pueblo", "hospedaje", "hotel", 
    "boleto", "paisano", "provincial", "aeropuerto", "pasaje", "vacaciones", 
    "excursion", "guia", "trekking", "hostal", "destino", "paisajes"
  ],
  Servicios: [
    "profesional", "pyme", "empresa", "negocio", "serio", "asesor", "contable", 
    "legal", "oficina", "ejecutivo", "gerente", "inversion", "rentable", 
    "formal", "b2b", "corporativo", "consultoria", "finanzas", "emprendedor", 
    "corporacion", "administrativo", "empresario", "industrial", "despacho", 
    "agencia", "comercial", "contabl", "rentabl", "impuestos", "auditor", 
    "abogado", "notaria", "tramites", "despacho"
  ],
  Cafetería: [
    "cafe", "postres", "dulce", "cafeteria", "pastel", "taza", "bocados", 
    "reposteria", "coffe", "merienda", "chocolate", "antojo", "tortas", 
    "capuccino", "espresso", "latte", "queque", "cafecito", "cheesecake", "alfajor"
  ]
};

export function cleanTextForMatching(text: string): string {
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

export function determineCategoryFromText(text: string): string {
  const cleanStr = cleanTextForMatching(text);
  let bestCategory = 'Gastronomía';
  let maxScore = 0;

  for (const [catName, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      const cleanKw = cleanTextForMatching(kw);
      if (cleanStr.includes(cleanKw)) {
        const regex = new RegExp(cleanKw, 'g');
        const count = (cleanStr.match(regex) || []).length;
        score += count;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestCategory = catName;
    }
  }

  return bestCategory;
}

export function getCategoryMetadata(category: string, locationName: string = 'Cusco') {
  switch (category) {
    case 'Moda':
      return {
        targetAudience: 'Jóvenes interesados en las últimas tendencias de moda y estilo de vida local',
        idealInfluencer: 'Estiloso, carismático, con excelente gusto para armar outfits y vestir bien',
        contentDescription: 'Mostrar lookbooks de temporada, probar prendas y outfits del negocio local de forma de video corto'
      };
    case 'Artesanías':
      return {
        targetAudience: 'Turistas y coleccionistas amantes del arte tradicional, souvenir y productos hechos a mano',
        idealInfluencer: 'Auténtico, narrador de historias, apasionado por las técnicas ancestrales y la cultura local',
        contentDescription: 'Detrás de cámaras de la fabricación tradicional, unboxing estético del producto y valor histórico'
      };
    case 'Turismo':
      return {
        targetAudience: 'Viajeros nacionales e internacionales buscando nuevas experiencias y aventuras de viaje',
        idealInfluencer: 'Aventurero, explorador, con excelentes tomas cinematográficas y tips mochileros',
        contentDescription: 'Videos de 60 segundos con itinerario o guías imperdibles del negocio o experiencia'
      };
    case 'Belleza':
      return {
        targetAudience: 'Comunidad de belleza buscando reseñas de cosméticos, tutoriales y cuidado personal',
        idealInfluencer: 'Detallista, con piel cuidada, confiable en sus explicaciones técnicas sobre maquillaje o skincare',
        contentDescription: 'Review honesto del producto con close-ups, tutorial rápido de aplicación en alta definición'
      };
    case 'Bienestar':
      return {
        targetAudience: 'Personas proactivas con su salud física, mental y alimentación balanceada',
        idealInfluencer: 'Energético, disciplinado, motivacional, que promueva un estilo de vida saludable y real',
        contentDescription: 'Rutina diaria incorporando el producto, receta fitness o consejos prácticos de bienestar'
      };
    case 'Servicios':
      return {
        targetAudience: 'Emprendedores, ejecutivos y personas que buscan soluciones profesionales y asesoría confiable',
        idealInfluencer: 'Serio, profesional, elocuente y con alta credibilidad en temas de negocios',
        contentDescription: 'Explicaciones claras de beneficios, casos de éxito reales o tips profesionales prácticos'
      };
    case 'Cafetería':
      return {
        targetAudience: 'Amantes del buen café, postres artesanales y espacios acogedores para conversar o trabajar',
        idealInfluencer: 'Detallista, hogareño, amante del café, que capture la magia de un espacio cálido',
        contentDescription: 'Tomas cinemáticas de la preparación del café, texturas de postres y ambiente acogedor de la cafetería'
      };
    case 'Gastronomía':
    default:
      return {
        targetAudience: `Jóvenes y sibaritas en búsqueda de nuevos sabores y buenas cafeterías o huariques en ${locationName}`,
        idealInfluencer: 'Foodie alegre y espontáneo con excelente apetito, con alta interacción en historias',
        contentDescription: 'Probando la carta, tomas del queso derritiéndose o café caliente, y recomendación del lugar'
      };
  }
}
