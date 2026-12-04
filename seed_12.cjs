const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'b2b-data.json');

const data = {
  users: [],
  profiles: [
    {
      id: "p1", user_id: "u1", headline: "TikToker de Comida (Lima)", bio: "Comida rica y barata en Lima.",
      niches: ["Comida y bebidas"], tags: ["foodie", "barato", "huarique", "lima", "postres", "divertida"],
      social_accounts: [
        { platform: "tiktok", handle: "lima_foodie", followers: 500000, url: "", avg_views: 200000, engagement_rate: 15 },
        { platform: "instagram", handle: "lima_foodie", followers: 50000, url: "", avg_views: 10000, engagement_rate: 5 }
      ],
      portfolio: [{ title: "Review Huarique", media_url: "", quality_score: 8 }],
      location: { city: "Lima", country: "Perú", region: "Lima" }, verified: true, rating: 4.5, reviews_count: 20
    },
    {
      id: "p2", user_id: "u2", headline: "Estilista y Maquillaje", bio: "Tutoriales de maquillaje paso a paso.",
      niches: ["Belleza y cuidado personal"], tags: ["makeup", "tutorial", "belleza", "estilo", "cosmeticos"],
      social_accounts: [
        { platform: "youtube", handle: "makeup_by_ana", followers: 120000, url: "", avg_views: 80000, engagement_rate: 8 },
        { platform: "instagram", handle: "ana_looks", followers: 90000, url: "", avg_views: 30000, engagement_rate: 10 }
      ],
      portfolio: [{ title: "Tutorial Noche", media_url: "", quality_score: 9 }],
      location: { city: "Arequipa", country: "Perú", region: "Arequipa" }, verified: false, rating: 4.8, reviews_count: 15
    },
    {
      id: "p3", user_id: "u3", headline: "Aventurero del Cusco", bio: "Mostrando las rutas escondidas de mi Cusco querido.",
      niches: ["Viajes y turismo"], tags: ["trekking", "cusco", "montaña", "turismo", "mochilero"],
      social_accounts: [
        { platform: "instagram", handle: "cusco_wild", followers: 20000, url: "", avg_views: 5000, engagement_rate: 22 }, // High engagement micro-influencer
      ],
      portfolio: [{ title: "Ruta 7 Lagunas", media_url: "", quality_score: 7 }],
      location: { city: "Cusco", country: "Perú", region: "Cusco" }, verified: true, rating: 5.0, reviews_count: 8
    },
    {
      id: "p4", user_id: "u4", headline: "Tech Reviewer Perú", bio: "Unboxings y reviews de gadgets.",
      niches: ["Tecnología"], tags: ["tech", "gadgets", "celulares", "unboxing", "review"],
      social_accounts: [
        { platform: "youtube", handle: "tech_peru", followers: 800000, url: "", avg_views: 500000, engagement_rate: 6 },
        { platform: "tiktok", handle: "tech_peru", followers: 300000, url: "", avg_views: 150000, engagement_rate: 9 }
      ],
      portfolio: [{ title: "iPhone 15 Review", media_url: "", quality_score: 10 }],
      location: { city: "Lima", country: "Perú", region: "Lima" }, verified: true, rating: 4.9, reviews_count: 45
    },
    {
      id: "p5", user_id: "u5", headline: "Fitness Coach", bio: "Rutinas en casa y gimnasio.",
      niches: ["Deportes y fitness"], tags: ["gym", "fit", "rutinas", "salud", "pesas"],
      social_accounts: [
        { platform: "instagram", handle: "fit_coach", followers: 150000, url: "", avg_views: 40000, engagement_rate: 11 },
        { platform: "tiktok", handle: "fit_coach_tk", followers: 50000, url: "", avg_views: 20000, engagement_rate: 18 }
      ],
      portfolio: [{ title: "Reto 30 días", media_url: "", quality_score: 8 }],
      location: { city: "Trujillo", country: "Perú", region: "La Libertad" }, verified: false, rating: 4.6, reviews_count: 12
    },
    {
      id: "p6", user_id: "u6", headline: "Emprendedor B2B", bio: "Consejos de negocios y marketing.",
      niches: ["Educación", "Tecnología"], tags: ["b2b", "marketing", "negocios", "finanzas", "ceo"],
      social_accounts: [
        { platform: "linkedin", handle: "carlos_business", followers: 45000, url: "", avg_views: 10000, engagement_rate: 25 }, // LinkedIn High ER
        { platform: "x", handle: "carlos_b", followers: 20000, url: "", avg_views: 5000, engagement_rate: 5 }
      ],
      portfolio: [{ title: "Estrategia 2026", media_url: "", quality_score: 9 }],
      location: { city: "Lima", country: "Perú", region: "Lima" }, verified: true, rating: 5.0, reviews_count: 30
    },
    {
      id: "p7", user_id: "u7", headline: "Reseñas de Restaurantes Norteños", bio: "La mejor comida del norte.",
      niches: ["Restaurantes", "Comida y bebidas"], tags: ["norte", "ceviche", "chiclayo", "foodie", "mariscos"],
      social_accounts: [
        { platform: "facebook", handle: "norte_sabor", followers: 200000, url: "", avg_views: 60000, engagement_rate: 4 },
        { platform: "instagram", handle: "norte_sabor_ig", followers: 30000, url: "", avg_views: 8000, engagement_rate: 7 }
      ],
      portfolio: [{ title: "Ruta del Ceviche", media_url: "", quality_score: 7 }],
      location: { city: "Chiclayo", country: "Perú", region: "Lambayeque" }, verified: false, rating: 4.4, reviews_count: 9
    },
    {
      id: "p8", user_id: "u8", headline: "Moda y Outfits Económicos", bio: "Vístete bien sin gastar mucho.",
      niches: ["Moda y vestimenta"], tags: ["moda", "outfits", "ropa", "barato", "estilo", "juvenil", "chica"],
      social_accounts: [
        { platform: "tiktok", handle: "outfits_pe", followers: 850000, url: "", avg_views: 300000, engagement_rate: 16 }
      ],
      portfolio: [{ title: "Haul Gamarra", media_url: "", quality_score: 9 }],
      location: { city: "Lima", country: "Perú", region: "Lima" }, verified: true, rating: 4.7, reviews_count: 55
    },
    {
      id: "p9", user_id: "u9", headline: "Mecánico de Confianza", bio: "Tips para cuidar tu auto.",
      niches: ["Automotriz"], tags: ["autos", "mecanica", "tips", "coches", "mantenimiento"],
      social_accounts: [
        { platform: "youtube", handle: "mecanica_facil", followers: 150000, url: "", avg_views: 70000, engagement_rate: 10 },
        { platform: "facebook", handle: "mecanica_facil_fb", followers: 50000, url: "", avg_views: 15000, engagement_rate: 6 }
      ],
      portfolio: [{ title: "Cambio de Aceite", media_url: "", quality_score: 8 }],
      location: { city: "Arequipa", country: "Perú", region: "Arequipa" }, verified: false, rating: 4.9, reviews_count: 22
    },
    {
      id: "p10", user_id: "u10", headline: "Decoración y Hogar", bio: "Transforma tu casa con poco.",
      niches: ["Hogar y decoración"], tags: ["deco", "casa", "interiorismo", "plantas", "hogar"],
      social_accounts: [
        { platform: "instagram", handle: "deco_home_pe", followers: 110000, url: "", avg_views: 35000, engagement_rate: 12 },
        { platform: "tiktok", handle: "deco_home", followers: 60000, url: "", avg_views: 20000, engagement_rate: 9 }
      ],
      portfolio: [{ title: "Makeover Cuarto", media_url: "", quality_score: 10 }],
      location: { city: "Lima", country: "Perú", region: "Lima" }, verified: true, rating: 4.8, reviews_count: 18
    },
    {
      id: "p11", user_id: "u11", headline: "Joyas Hand-Made", bio: "Muestro el proceso de mis joyas.",
      niches: ["Joyería y accesorios"], tags: ["joyas", "plata", "handmade", "artesanal", "accesorios"],
      social_accounts: [
        { platform: "instagram", handle: "joyas_art", followers: 40000, url: "", avg_views: 10000, engagement_rate: 14 }
      ],
      portfolio: [{ title: "Creando anillo", media_url: "", quality_score: 9 }],
      location: { city: "Cusco", country: "Perú", region: "Cusco" }, verified: false, rating: 5.0, reviews_count: 14
    },
    {
      id: "p12", user_id: "u12", headline: "Veterinaria y Mascotas", bio: "Tips de salud para tu engreído.",
      niches: ["Mascotas", "Salud y bienestar"], tags: ["perros", "gatos", "mascotas", "veterinaria", "salud"],
      social_accounts: [
        { platform: "tiktok", handle: "vet_tips", followers: 600000, url: "", avg_views: 250000, engagement_rate: 13 },
        { platform: "youtube", handle: "vet_tips_tv", followers: 90000, url: "", avg_views: 40000, engagement_rate: 9 }
      ],
      portfolio: [{ title: "Alimentación Perros", media_url: "", quality_score: 8 }],
      location: { city: "Lima", country: "Perú", region: "Lima" }, verified: true, rating: 4.9, reviews_count: 38
    }
  ],
  campaigns: [], proposals: [], reviews: []
};

fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
console.log("Seed generated with 12 diverse creators.");
