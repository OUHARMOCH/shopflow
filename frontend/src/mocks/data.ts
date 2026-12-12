import type { Category, Product, StockStatus } from '@/api/types';

/** Données de démonstration : identiques au jeu d'essai Flyway du Product Service. */
const categories: Omit<Category, 'productCount'>[] = [
  { id: 'c-audio', slug: 'audio', name: 'Audio' },
  { id: 'c-info', slug: 'informatique', name: 'Informatique' },
  { id: 'c-iot', slug: 'objets-connectes', name: 'Objets connectés' },
  { id: 'c-tel', slug: 'telephonie', name: 'Téléphonie' },
  { id: 'c-acc', slug: 'accessoires', name: 'Accessoires' },
];

type Seed = [id: string, sku: string, name: string, cat: string, price: number, oldPrice: number | null, stock: number, rating: number, reviews: number, featured: boolean, description: string, specs: Record<string, string>];

const seeds: Seed[] = [
  ['p-casque-anc', 'AUD-0042', 'Casque audio sans fil ANC', 'audio', 899, 1099, 24, 4.7, 128, true,
    "Réduction de bruit active sur trois niveaux, 30 heures d'autonomie et charge rapide USB-C : 10 minutes pour 5 heures d'écoute. Pliable, livré avec un étui rigide et un câble jack 3,5 mm.",
    { Autonomie: '30 heures (ANC activée)', Connectivité: 'Bluetooth 5.3, multipoint', Poids: '250 g', Garantie: '2 ans' }],
  ['p-montre-sport', 'IOT-0007', 'Montre connectée Sport', 'objets-connectes', 1290, null, 3, 4.5, 86, true,
    'GPS intégré, suivi cardiaque et du sommeil, étanche à 50 m. Écran AMOLED lisible en plein soleil et 10 jours d’autonomie.',
    { Écran: 'AMOLED 1,4"', Autonomie: '10 jours', Étanchéité: '5 ATM', Garantie: '2 ans' }],
  ['p-clavier-rgb', 'INF-0021', 'Clavier mécanique RGB', 'informatique', 749, null, 18, 4.6, 64, false,
    'Switches mécaniques remplaçables à chaud, rétroéclairage RGB par touche et disposition AZERTY. Câble USB-C détachable.',
    { Switches: 'Linéaires rouges', Format: 'TKL 87 touches', Connexion: 'USB-C', Garantie: '2 ans' }],
  ['p-souris-ergo', 'INF-0108', 'Souris ergonomique sans fil', 'informatique', 329, 389, 41, 4.4, 203, true,
    'Forme verticale qui soulage le poignet, capteur 4 000 DPI et 70 jours d’autonomie. Se connecte à trois appareils.',
    { Capteur: '4 000 DPI', Autonomie: '70 jours', Connexion: 'Bluetooth + dongle USB', Garantie: '1 an' }],
  ['p-enceinte-bt', 'AUD-0077', 'Enceinte Bluetooth étanche', 'audio', 549, null, 15, 4.3, 52, false,
    'Son 360°, basses renforcées et 16 heures d’autonomie. Étanche IP67 : elle flotte et résiste au sable.',
    { Puissance: '20 W', Autonomie: '16 heures', Étanchéité: 'IP67', Garantie: '1 an' }],
  ['p-sac-15', 'ACC-0311', 'Sac à dos ordinateur 15"', 'accessoires', 459, null, 30, 4.8, 97, false,
    'Compartiment rembourré pour ordinateur 15", tissu déperlant et poche anti-vol au dos. 22 litres.',
    { Volume: '22 L', Ordinateur: "Jusqu'à 15,6\"", Matière: 'Polyester déperlant', Garantie: '2 ans' }],
  ['p-chargeur-65', 'ACC-0065', 'Chargeur rapide USB-C 65 W', 'accessoires', 249, null, 0, 4.6, 140, false,
    'Technologie GaN compacte : charge un ordinateur portable, une tablette et un téléphone. Deux ports USB-C et un USB-A.',
    { Puissance: '65 W', Ports: '2 × USB-C, 1 × USB-A', Technologie: 'GaN', Garantie: '1 an' }],
  ['p-ecouteurs', 'AUD-0015', 'Écouteurs intra-auriculaires', 'audio', 399, 479, 52, 4.2, 311, false,
    'Écouteurs true wireless avec réduction de bruit, 7 h d’écoute et 28 h avec le boîtier. Résistants à la transpiration.',
    { Autonomie: '7 h + 21 h (boîtier)', Réduction: 'ANC hybride', Étanchéité: 'IPX4', Garantie: '1 an' }],
  ['p-portable-14', 'INF-0140', 'Ordinateur portable 14" Ryzen 7', 'informatique', 8490, null, 2, 4.6, 38, false,
    'Ryzen 7, 16 Go de RAM et SSD 1 To dans un châssis aluminium de 1,3 kg. Écran 2,8K 120 Hz.',
    { Processeur: 'AMD Ryzen 7', Mémoire: '16 Go', Stockage: 'SSD 1 To', Poids: '1,3 kg' }],
  ['p-smartphone', 'TEL-0128', 'Smartphone 6,5" 128 Go', 'telephonie', 2790, 3190, 12, 4.4, 175, true,
    'Écran 6,5" 120 Hz, triple capteur photo 50 Mpx et batterie 5 000 mAh avec charge 33 W. Double SIM.',
    { Écran: '6,5" 120 Hz', Stockage: '128 Go', Batterie: '5 000 mAh', Garantie: '2 ans' }],
  ['p-batterie-20k', 'ACC-0200', 'Batterie externe 20 000 mAh', 'accessoires', 279, null, 60, 4.5, 89, false,
    'Recharge un smartphone jusqu’à 4 fois. Sortie USB-C 22,5 W et écran indiquant la charge restante.',
    { Capacité: '20 000 mAh', Sortie: '22,5 W', Ports: 'USB-C + 2 × USB-A', Garantie: '1 an' }],
  ['p-barre-son', 'AUD-0210', 'Barre de son 2.1', 'audio', 1590, null, 7, 4.3, 44, false,
    'Barre de son avec caisson de basses sans fil, Dolby Audio et connexion HDMI ARC. Mode dialogue pour les films.',
    { Puissance: '240 W', Canaux: '2.1', Connexion: 'HDMI ARC, optique, Bluetooth', Garantie: '2 ans' }],
];

export function stockStatusOf(available: number): StockStatus {
  if (available <= 0) return 'OUT_OF_STOCK';
  return available <= 5 ? 'LOW_STOCK' : 'IN_STOCK';
}

const images: Record<string, string> = {
  'p-casque-anc': 'casque-anc', 'p-montre-sport': 'montre-sport', 'p-clavier-rgb': 'clavier-rgb',
  'p-souris-ergo': 'souris-ergo', 'p-enceinte-bt': 'enceinte-bt', 'p-sac-15': 'sac-15',
  'p-chargeur-65': 'chargeur-65', 'p-ecouteurs': 'ecouteurs', 'p-portable-14': 'portable-14',
  'p-smartphone': 'smartphone', 'p-batterie-20k': 'batterie-20k', 'p-barre-son': 'barre-son',
};

export const mockProducts: Product[] = seeds.map(
  ([id, sku, name, cat, price, oldPrice, stock, rating, reviewCount, featured, description, specs]) => {
    const category = categories.find((c) => c.slug === cat)!;
    return {
      id, sku, name, description, price, oldPrice, featured, rating, reviewCount, specs,
      imageUrl: images[id] ? `/images/products/${images[id]}.svg` : null,
      categorySlug: category.slug,
      categoryName: category.name,
      availableStock: stock,
      stockStatus: stockStatusOf(stock),
    };
  },
);

export const mockCategories: Category[] = categories.map((c) => ({
  ...c,
  productCount: mockProducts.filter((p) => p.categorySlug === c.slug).length,
}));
