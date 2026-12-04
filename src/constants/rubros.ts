export const RUBROS = [
  'Comida y bebidas',
  'Restaurantes',
  'Deportes y fitness',
  'Joyería y accesorios',
  'Postres y repostería',
  'Moda y vestimenta',
  'Belleza y cuidado personal',
  'Tecnología',
  'Educación',
  'Salud y bienestar',
  'Hogar y decoración',
  'Viajes y turismo',
  'Entretenimiento',
  'Mascotas',
  'Automotriz'
] as const;

export type Rubro = typeof RUBROS[number];
