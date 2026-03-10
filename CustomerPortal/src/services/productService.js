import { getToken, API_BASE } from '../utils/auth'

const getEffectiveCompanyId = () => {
    return localStorage.getItem('company_id') || 'comp-002'; // Fallback to comp-002 for now
}

export async function fetchProducts(filters = {}) {
    const token = getToken()
    const companyId = getEffectiveCompanyId()

    const params = { ...filters }
    if (!token && !params.companyId) {
        params.companyId = companyId
    }

    const query = new URLSearchParams(params).toString()
    // All routes are under /api/public/ecommerce now
    const res = await fetch(`${API_BASE}/public/ecommerce/products?${query}`, {
        headers: {
            'Authorization': token ? `Bearer ${token}` : ''
        }
    })
    if (!res.ok) {
        const errorBody = await res.text()
        throw new Error(errorBody || 'Failed to fetch products')
    }
    const json = await res.json()
    return json.data || json
}

export async function fetchProductById(id) {
    const token = getToken()
    const companyId = getEffectiveCompanyId()
    const query = !token ? `?companyId=${companyId}` : ''

    const res = await fetch(`${API_BASE}/public/ecommerce/products/${id}${query}`, {
        headers: {
            'Authorization': token ? `Bearer ${token}` : ''
        }
    })
    if (!res.ok) throw new Error('Failed to fetch product')
    const json = await res.json()
    return json.data || json
}

export async function fetchCompanyInfo() {
    const token = getToken()
    const res = await fetch(`${API_BASE}/public/ecommerce/company`, {
        headers: {
            'Authorization': token ? `Bearer ${token}` : ''
        }
    })
    if (!res.ok) throw new Error('Failed to fetch company info')
    const json = await res.json()
    return json.data || json
}

export async function fetchProfile() {
    const token = getToken()
    const res = await fetch(`${API_BASE}/public/ecommerce/profile`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    if (!res.ok) throw new Error('Failed to fetch profile')
    const json = await res.json()
    return json.data || json
}

export async function submitQuoteRequest(formData) {
    const token = getToken()
    const res = await fetch(`${API_BASE}/public/ecommerce/quotes`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    })
    if (!res.ok) {
        const error = await res.json()
        throw new Error(error.message || 'Failed to submit quote request')
    }
    const json = await res.json()
    return json.data || json
}
