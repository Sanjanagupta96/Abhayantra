const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

function withBase(path) {
  if (!API_BASE) return path
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`
}

export async function apiRequest(path, options = {}) {
  let response
  try {
    response = await fetch(withBase(path), {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    })
  } catch {
    const networkError = new Error(
      'Backend unreachable. Please start backend and try again.',
    )
    networkError.code = 'NETWORK_ERROR'
    throw networkError
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const validationErrors = data?.validationErrors
    if (validationErrors && typeof validationErrors === 'object') {
      const first = Object.values(validationErrors)[0]
      const validationError = new Error(first || 'Validation failed')
      validationError.code = data?.code
      validationError.data = data
      throw validationError
    }
    const requestError = new Error(
      data?.error || data?.message || `Request failed (HTTP ${response.status})`,
    )
    requestError.code = data?.code
    requestError.data = data
    throw requestError
  }

  return data
}

