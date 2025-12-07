import { Ad } from 'types/adTypes';

export const sampleAds: Ad[] = [
  // Mobile Phones
  {
    id: '1',
    title: 'iPhone 14 Pro Max 256GB',
    description: 'Brand new iPhone 14 Pro Max, Deep Purple, 256GB storage. Still under warranty.',
    price: 1200,
    currency: 'USD',
    location: 'Beirut, Lebanon',
    category: 'Mobile Phones',
    images: [
      'https://appleguyza.co.za/wp-content/uploads/2022/11/315723589_1206777573595974_8630568133852766771_n.jpg',
    ],
    date: '2024-12-03',
    featured: true,
  },
  {
    id: '2',
    title: 'Samsung Galaxy S23 Ultra',
    description: 'Samsung S23 Ultra, 512GB, Phantom Black. Excellent condition with all accessories.',
    price: 950,
    currency: 'USD',
    location: 'Jounieh, Mount Lebanon',
    category: 'Mobile Phones',
    images: [
      'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400',
    ],
    date: '2024-12-02',
  },
  {
    id: '3',
    title: 'Google Pixel 8 Pro',
    description: 'Latest Google Pixel 8 Pro, 256GB. Obsidian color. Like new condition.',
    price: 800,
    currency: 'USD',
    location: 'Tripoli, North Lebanon',
    category: 'Mobile Phones',
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400',
    ],
    date: '2024-12-01',
  },

  // Cars for Sale
  {
    id: '4',
    title: 'Toyota Corolla 2021',
    description: 'Toyota Corolla 2021, automatic transmission, 35,000 km, excellent condition. Full options.',
    price: 18500,
    currency: 'USD',
    location: 'Beirut, Lebanon',
    category: 'Cars',
    images: [
      'https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=400',
      'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400',
    ],
    date: '2024-12-03',
    featured: true,
  },
  {
    id: '5',
    title: 'BMW X5 2020',
    description: 'BMW X5 2020, full options, panoramic roof, leather seats. 45,000 km.',
    price: 42000,
    currency: 'USD',
    location: 'Dbayeh, Mount Lebanon',
    category: 'Cars',
    images: [
      'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=400',
    ],
    date: '2024-12-02',
  },
  {
    id: '6',
    title: 'Mercedes C-Class 2019',
    description: 'Mercedes C-Class 2019, AMG package, black on black. Impeccable condition.',
    price: 35000,
    currency: 'USD',
    location: 'Saida, South Lebanon',
    category: 'Cars',
    images: [
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400',
    ],
    date: '2024-11-30',
  },
  {
    id: '7',
    title: 'Honda Civic 2022',
    description: 'Honda Civic 2022, hybrid model, very low mileage. Factory warranty remaining.',
    price: 22000,
    currency: 'USD',
    location: 'Zahle, Bekaa',
    category: 'Cars',
    images: [
      'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=400',
    ],
    date: '2024-11-29',
  },

  // Apartments for Sale
  {
    id: '8',
    title: 'Modern 3BR Apartment in Achrafieh',
    description: '180 sqm apartment, 3 bedrooms, 2 bathrooms, balcony with city view. Fully renovated.',
    price: 285000,
    currency: 'USD',
    location: 'Achrafieh, Beirut',
    category: 'Properties',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400',
    ],
    date: '2024-12-03',
    featured: true,
  },
  {
    id: '9',
    title: 'Sea View Apartment in Raouche',
    description: 'Stunning 4BR apartment with panoramic sea view. 250 sqm, prime location.',
    price: 450000,
    currency: 'USD',
    location: 'Raouche, Beirut',
    category: 'Properties',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400',
    ],
    date: '2024-12-02',
  },
  {
    id: '10',
    title: 'Cozy 2BR Apartment in Hamra',
    description: '120 sqm, 2 bedrooms, walking distance to AUB. Bright and spacious.',
    price: 195000,
    currency: 'USD',
    location: 'Hamra, Beirut',
    category: 'Properties',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400',
    ],
    date: '2024-12-01',
  },
  {
    id: '11',
    title: 'Luxury Penthouse in Verdun',
    description: '300 sqm penthouse with private terrace. 4BR, 3 bathrooms, parking included.',
    price: 620000,
    currency: 'USD',
    location: 'Verdun, Beirut',
    category: 'Properties',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400',
    ],
    date: '2024-11-30',
  },
  {
    id: '12',
    title: 'New Construction in Jounieh',
    description: '150 sqm, 3BR, 2 bathrooms. Sea and mountain view. Ready to move in.',
    price: 220000,
    currency: 'USD',
    location: 'Jounieh, Mount Lebanon',
    category: 'Properties',
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400',
    ],
    date: '2024-11-28',
  },
];

/**
 * Simulates loading ads with a Promise (as required by assessment)
 * @param delay - Delay in milliseconds (default: 1200ms)
 */
export const fetchAdsSimulated = (delay = 1200): Promise<Ad[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(sampleAds);
    }, delay);
  });
};

/**
 * Get ads filtered by category
 */
export const getAdsByCategory = (category: string): Ad[] => {
  return sampleAds.filter((ad) => ad.category === category);
};

/**
 * Get featured ads
 */
export const getFeaturedAds = (): Ad[] => {
  return sampleAds.filter((ad) => ad.featured === true);
};

