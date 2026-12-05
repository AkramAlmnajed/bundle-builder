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
      <main className="mx-auto flex w-full flex-col pt-31 md:gap-34 md:px-20 md:pt-49 md:pb-62 lg:w-1196 lg:flex-row lg:items-start lg:gap-29 lg:px-0 lg:pb-50">
        <h1 className="px-21 pb-20 text-center text-hero leading-35 font-bold tracking-hero text-ink md:hidden">
          Let’s get started!
        </h1>
        <Builder />
        <ReviewPanel />
      </main>
    </BundleProvider>
  )
}

export default App
