// Exports API base URL and simple token helpers
export const API_BASE = 'http://localhost:5001/api'

export function saveToken(token) {
  if (!token) return
  try {
    localStorage.setItem('token', token)
  } catch (e) {
    console.error('Failed to save token', e)
  }
}

export function removeToken() {
  try {
    localStorage.removeItem('token')
  } catch (e) {
    console.error('Failed to remove token', e)
  }
}

export function getToken() {
  try {
    return localStorage.getItem('token')
  } catch (e) {
    return null
  }
}

function base64UrlDecode(str) {
  try {
    // Replace URL-safe chars
    let s = str.replace(/-/g, '+').replace(/_/g, '/')
    // Pad with '='
    while (s.length % 4) s += '='
    // atob works in browser
    return decodeURIComponent(
      atob(s)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
  } catch (e) {
    console.error('base64UrlDecode failed', e)
    return null
  }
}

export function decodeToken(token) {
  const t = token || getToken()
  if (!t) return null
  try {
    const parts = t.split('.')
    if (parts.length < 2) return null
    const payload = parts[1]
    const json = base64UrlDecode(payload)
    return json ? JSON.parse(json) : null
  } catch (e) {
    console.error('Failed to decode token', e)
    return null
  }
}

export default {
  API_BASE,
  saveToken,
  removeToken,
  getToken,
  decodeToken,
}
