const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

function withBase(path) {
  if (!API_BASE) return path
  return `${API_BASE}${path}`
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(withBase(path), {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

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
      throw new Error(first || 'Validation failed')
    }
    throw new Error(data?.error || data?.message || 'Request failed')
  }

  return data
}

