export const APP_TOAST_EVENT = 'tc:toast'
export const APP_NAVIGATE_EVENT = 'tc:navigate'

export function emitToast({ message, type = 'success' }) {
  window.dispatchEvent(
    new CustomEvent(APP_TOAST_EVENT, { detail: { message, type } })
  )
}

export function emitNavigate(to, opts) {
  window.dispatchEvent(
    new CustomEvent(APP_NAVIGATE_EVENT, { detail: { to, opts } })
  )
}

