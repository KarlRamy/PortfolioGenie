const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const requestApi = async (path, body) => {
  const options = body === undefined
    ? {}
    : {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
  const response = await fetch(`${API_BASE_URL}${path}`, options)
  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Request failed with status ${response.status}`)
  }

  return result
}
