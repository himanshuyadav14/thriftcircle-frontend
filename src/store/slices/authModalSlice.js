import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  open: false,
  /** 'login' | 'register' */
  mode: 'login',
  /** Path to go to after successful auth e.g. /create-listing */
  redirectTo: null,
}

const authModalSlice = createSlice({
  name: 'authModal',
  initialState,
  reducers: {
    openAuthModal: (state, action) => {
      state.open = true
      state.mode = action.payload?.mode ?? 'login'
      state.redirectTo = action.payload?.redirectTo ?? null
    },
    closeAuthModal: (state) => {
      state.open = false
      state.redirectTo = null
    },
    setAuthModalMode: (state, action) => {
      state.mode = action.payload
    },
  },
})

export const { openAuthModal, closeAuthModal, setAuthModalMode } = authModalSlice.actions
export default authModalSlice.reducer
