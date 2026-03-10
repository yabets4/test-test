const PUBLIC_BASE_URL = 'http://localhost:5001/api/public/ecommerce/config'

export async function fetchStoreConfig(companyId = 'comp-002') {
    const res = await fetch(`${PUBLIC_BASE_URL}?companyId=${companyId}`)
    if (!res.ok) throw new Error('Failed to fetch store configuration')
    const json = await res.json()
    return json.data || json
}
