export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const serverMessage = error?.response?.data?.message || error?.response?.data?.error
  if (serverMessage) return serverMessage

  if ([502, 503, 504].includes(error?.response?.status)) {
    return 'The campus API is unavailable. Check that the backend is running, then try again.'
  }

  if (!error?.response) {
    return 'Could not reach the campus API. Check that the backend is running and try again.'
  }

  return error?.message || fallback
}
