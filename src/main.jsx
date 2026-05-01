import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import store from './store'
import { SocketProvider } from './context/SocketContext'
import { ToastProvider } from './components/common/Toast'
import AppEventBridge from './components/common/AppEventBridge'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <ToastProvider>
          <AppEventBridge />
          <SocketProvider>
            <App />
          </SocketProvider>
        </ToastProvider>
      </BrowserRouter>
    </Provider>
  </StrictMode>
)
