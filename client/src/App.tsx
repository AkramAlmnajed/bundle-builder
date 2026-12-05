import { useEffect, useState } from 'react'
import { Builder } from '@/components/Builder'
import { ReviewPanel } from '@/components/ReviewPanel'
import { loadCatalog } from '@/lib/catalog'
import { BundleProvider } from '@/state/BundleProvider'
import type { Catalog } from '@/types'

function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null)

  useEffect(() => {
    loadCatalog().then(setCatalog)
  }, [])

  if (!catalog) return null

  return (
    <BundleProvider catalog={catalog}>
      <main className="mx-auto flex w-1196 items-start gap-29 pt-49 pb-50">
        <Builder />
        <ReviewPanel />
      </main>
    </BundleProvider>
  )
}

export default App
