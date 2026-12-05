import type { Catalog } from '@/types'

export async function loadCatalog(): Promise<Catalog> {
  try {
    const res = await fetch('/api/catalog')
    if (!res.ok) throw new Error(`Catalog request failed with ${res.status}`)
    return await res.json()
  } catch {
    // API not running (e.g. vite preview), use the bundled copy instead
    const local = await import('../../../data/catalog.json')
    return local.default as Catalog
  }
}
