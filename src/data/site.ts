// Datos generales. Completar WHATSAPP con código de país, sin + ni espacios (ej. 595981123456).
export const WHATSAPP = '';
export const waLink = (text: string) =>
  WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}` : '/contacto';

export const categories = [
  { id: 'jardin', name: 'Jardín' },
  { id: 'hogar', name: 'Hogar' },
  { id: 'taller', name: 'Taller' },
  { id: 'muebles', name: 'Muebles' },
] as const;

export type Product = {
  slug: string;
  name: string;
  cat: (typeof categories)[number]['id'];
  art: string;
  price: number;
  bulk: { min: number; price: number };
  size: string;
  finish: string;
  pitch: string;
};

// Catálogo de muestra: nombres, medidas y precios a reemplazar por los reales.
export const products: Product[] = [
  { slug: 'porta-manguera', name: 'Porta manguera de pared', cat: 'jardin', art: 'manguera', price: 145000, bulk: { min: 12, price: 118000 }, size: '22 × 18 × 16 cm', finish: 'Negro mate, pintura epoxi exterior', pitch: 'La manguera enrollada y fuera del piso. Aguanta 30 m de manguera sin doblarse.' },
  { slug: 'porta-espiral', name: 'Porta espiral', cat: 'jardin', art: 'espiral', price: 65000, bulk: { min: 24, price: 49000 }, size: '14 × 12 × 9 cm', finish: 'Negro mate', pitch: 'El espiral firme y la ceniza en su lugar. Para la galería o el patio.' },
  { slug: 'macetero-varilla', name: 'Macetero de varilla', cat: 'jardin', art: 'macetero', price: 98000, bulk: { min: 12, price: 79000 }, size: '18 × 18 × 60 cm', finish: 'Negro mate, apto exterior', pitch: 'Levanta la planta a la altura de la vista con una estructura casi invisible.' },
  { slug: 'porta-lena', name: 'Porta leña', cat: 'jardin', art: 'lena', price: 420000, bulk: { min: 6, price: 360000 }, size: '60 × 35 × 90 cm', finish: 'Negro mate, pintura alta temperatura', pitch: 'La leña seca, ordenada y a mano del quincho.' },
  { slug: 'porta-inciensos', name: 'Porta inciensos', cat: 'hogar', art: 'incienso', price: 55000, bulk: { min: 24, price: 41000 }, size: '20 × 6 × 8 cm', finish: 'Negro mate y base de madera', pitch: 'Chapa plegada sobre madera maciza. La ceniza cae en la bandeja, no en el mueble.' },
  { slug: 'perchero-rama', name: 'Perchero rama', cat: 'hogar', art: 'perchero', price: 135000, bulk: { min: 12, price: 108000 }, size: '8 × 6 × 70 cm', finish: 'Negro mate', pitch: 'Cinco ganchos en una sola línea vertical para la entrada de casa.' },
  { slug: 'porta-papel', name: 'Porta papel con estante', cat: 'hogar', art: 'papel', price: 120000, bulk: { min: 12, price: 96000 }, size: '18 × 12 × 14 cm', finish: 'Negro mate y madera', pitch: 'El papel abajo y un estante arriba para el celular.' },
  { slug: 'estante-flotante', name: 'Estante flotante', cat: 'hogar', art: 'estante', price: 185000, bulk: { min: 10, price: 150000 }, size: '60 × 20 × 12 cm', finish: 'Negro mate y madera', pitch: 'Soporte oculto, tapa de madera. Parece que flota.' },
  { slug: 'porta-herramientas', name: 'Panel porta herramientas', cat: 'taller', art: 'herramientas', price: 260000, bulk: { min: 6, price: 215000 }, size: '80 × 8 × 40 cm', finish: 'Negro mate', pitch: 'Cada herramienta con su gancho. Se ve qué falta de un vistazo.' },
  { slug: 'mesa-auxiliar', name: 'Mesa auxiliar cubo', cat: 'muebles', art: 'mesa', price: 480000, bulk: { min: 4, price: 410000 }, size: '45 × 45 × 50 cm', finish: 'Negro mate y tapa de madera', pitch: 'Marco de caño cuadrado y tapa maciza. Al lado del sillón o como mesa de luz.' },
];

export const gs = (n: number) => 'Gs. ' + n.toLocaleString('es-PY');
