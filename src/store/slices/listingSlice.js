import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  listings: [],
  loading: false,
  error: null,
  filters: {
    category: '',
    city: '',
    size: '',
    condition: '',
    minPrice: '',
    maxPrice: '',
    search: '',
  },
  wishlist: JSON.parse(localStorage.getItem('wishlist')) || [],
}

const listingSlice = createSlice({
  name: 'listings',
  initialState,
  reducers: {
    setListings: (state, action) => {
      state.listings = action.payload
      state.loading = false
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
      state.loading = false
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: (state) => {
      state.filters = { ...initialState.filters }
    },
    toggleWishlist: (state, action) => {
      const id = action.payload
      const exists = state.wishlist.includes(id)
      if (exists) {
        state.wishlist = state.wishlist.filter((item) => item !== id)
      } else {
        state.wishlist.push(id)
      }
      localStorage.setItem('wishlist', JSON.stringify(state.wishlist))
    },
  },
})

export const {
  setListings,
  setLoading,
  setError,
  setFilters,
  clearFilters,
  toggleWishlist,
} = listingSlice.actions
export default listingSlice.reducer
