import { useReducer, type ReactNode } from 'react'
import type { Catalog } from '@/types'
import { BundleContext } from './BundleContext'
import { initState, reducer } from './reducer'
import { loadSystem } from './storage'

type Props = {
  catalog: Catalog
  children: ReactNode
}

export function BundleProvider({ catalog, children }: Props) {
  const [state, dispatch] = useReducer(reducer, catalog, (catalog) =>
    initState(catalog, loadSystem()),
  )

  return <BundleContext value={{ catalog, state, dispatch }}>{children}</BundleContext>
}
