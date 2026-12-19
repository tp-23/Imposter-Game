const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function request(path, options) {
  const res = await fetch(`${API_URL}${path}`, options)

  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const body = await res.json()
      if (body.detail) detail = body.detail
    } catch {
      // The error response had no JSON body. Keep the status message.
    }
    throw new Error(detail)
  }

  return res.json()
}

export function getThemes() {
  return request('/api/themes')
}

export function createRound(body) {
  return request('/api/round', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}