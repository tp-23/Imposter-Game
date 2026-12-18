const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';
async function request(path, options = {}) {
  const response = await fetch(BASE_URL + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })

  if (!response.ok) {
    const problem = await response.json().catch(() => ({}))
    throw new Error(problem.detail ?? `Request failed with ${response.status}`)
  }

  return response.json()
}

export function getHealth(){
    return request("/api/health")
}