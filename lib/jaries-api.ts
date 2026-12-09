export const JARIES_API_URL =
  process.env.JARIES_API_URL ||
  (process.env.NODE_ENV === 'development'
    ? 'http://localhost:3001/api/public-api'
    : 'https://jariescms.vercel.app/api/public-api')

export const ECOSHIFT_JARIES_API_KEY = process.env.ECOSHIFT_JARIES_API_KEY
