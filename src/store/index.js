import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import authModalReducer from './slices/authModalSlice'
import listingReducer from './slices/listingSlice'
import notificationReducer from './slices/notificationSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    authModal: authModalReducer,
    listings: listingReducer,
    notifications: notificationReducer,
  },
})

export default store
