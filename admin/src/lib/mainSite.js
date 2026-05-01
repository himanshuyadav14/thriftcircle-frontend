/** Public marketplace URL (order detail opens here in a new tab) */
export function mainSiteBase() {
  return (
    import.meta.env.VITE_MAIN_APP_URL?.replace(/\/$/, '') ||
    'http://localhost:5173'
  )
}
