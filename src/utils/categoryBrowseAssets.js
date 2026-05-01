/**
 * Editorial-style crop URLs (Unsplash) for browse tiles — OLX-like photo categories.
 * Params keep layout stable without shipping local assets.
 */
export const CATEGORY_IMAGE_TILES = [
  {
    category: 'Shirts',
    label: 'Shirts',
    subtitle: 'Formal & casual',
    /* Same CDN pattern as backend seed IMAGE_POOLS.shirts (reliable jpgs). */
    image:
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=480&h=480&fm=jpg&fit=crop&q=82',
  },
  {
    category: 'Tshirts',
    label: 'T-shirts',
    subtitle: 'Basics & street',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=480&h=480&fit=crop&q=80',
  },
  {
    category: 'Jeans',
    label: 'Jeans',
    subtitle: 'Denim fits',
    image:
      'https://images.unsplash.com/photo-1542272604-787c3835535d?w=480&h=480&fit=crop&q=80',
  },
  {
    category: 'Shoes',
    label: 'Shoes',
    subtitle: 'Sneakers & more',
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=480&h=480&fit=crop&q=80',
  },
  {
    category: 'Specs',
    label: 'Eyewear',
    subtitle: 'Specs & sunnies',
    image:
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=480&h=480&fit=crop&q=80',
  },
  {
    category: 'Dresses',
    label: 'Dresses',
    subtitle: 'Occasion wear',
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=480&h=480&fit=crop&q=80',
  },
  {
    category: 'Jackets',
    label: 'Jackets',
    subtitle: 'Layers & coats',
    image:
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=480&h=480&fit=crop&q=80',
  },
  {
    category: 'Accessories',
    label: 'Accessories',
    subtitle: 'Bags & more',
    image:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=480&h=480&fit=crop&q=80',
  },
  {
    category: '',
    label: 'View all',
    subtitle: 'Every listing',
    image:
      'https://images.unsplash.com/photo-1445205170230-053b83016050?w=480&h=480&fit=crop&q=80',
  },
]

/** Labels for OLX-style pill strip (matches filter values). */
export const CATEGORY_PILLS = [
  { category: 'Shirts', label: 'Shirts' },
  { category: 'Tshirts', label: 'T-shirts' },
  { category: 'Jeans', label: 'Jeans' },
  { category: 'Shoes', label: 'Shoes' },
  { category: 'Specs', label: 'Eyewear' },
  { category: 'Dresses', label: 'Dresses' },
  { category: 'Jackets', label: 'Jackets' },
  { category: 'Accessories', label: 'Accessories' },
]
