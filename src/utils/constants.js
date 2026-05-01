export const PLACEHOLDER_IMAGE =
  'https://placehold.co/600x750/F0E8E0/6B6B6B?text=No+image'

export const CATEGORIES = [
  'Shirts',
  'Tshirts',
  'Jeans',
  'Shoes',
  'Specs',
  'Dresses',
  'Jackets',
  'Accessories',
]

/** Navbar / browse location — matches common listing `city` values; empty = all India */
export const BROWSE_CITIES = [
  { value: '', label: 'All India' },
  { value: 'Mumbai', label: 'Mumbai' },
  { value: 'Delhi', label: 'Delhi' },
  { value: 'Jaipur', label: 'Jaipur' },
  { value: 'Bangalore', label: 'Bangalore' },
  { value: 'Pune', label: 'Pune' },
]

/** Matches backend Listing.size ENUM — use exact string `"Free Size"`. */
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size']

/** Matches backend Listing.condition ENUM (snake_case values). */
export const LISTING_CONDITIONS = [
  { value: 'like_new', label: 'Like new' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
]

/** API stores snake_case `condition`; UI label for cards / detail. */
export function formatListingCondition(value) {
  if (!value) return ''
  const found = LISTING_CONDITIONS.find((c) => c.value === value)
  return found ? found.label : value
}

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Delhi',
  'Gujarat',
  'Karnataka',
  'Maharashtra',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
  'Other',
]

export const LISTING_STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'published', label: 'Published' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'sold', label: 'Sold' },
]

export const ORDER_STATUS_COLORS = {
  pending: 'bg-gray-100 text-text-secondary',
  paid: 'bg-blue-100 text-blue-800',
  pickup_scheduled: 'bg-amber-100 text-amber-900',
  picked_up: 'bg-indigo-100 text-indigo-900',
  shipped: 'bg-primary-light text-primary',
  delivered: 'bg-green-100 text-green-800',
  completed: 'bg-green-100 text-green-800',
  return_requested: 'bg-orange-100 text-orange-900',
  returned: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-200 text-gray-800',
}

export const BOOST_PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 29,
    days: 3,
    label: '₹29 / 3 days',
  },
  {
    id: 'featured',
    name: 'Featured',
    price: 59,
    days: 7,
    label: '₹59 / 7 days',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 99,
    days: 15,
    label: '₹99 / 15 days',
  },
]
