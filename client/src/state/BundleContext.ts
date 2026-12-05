import { createContext, useContext, type Dispatch } from 'react'
import type { Catalog } from '@/types'
import type { Action, State } from './reducer'

type BundleValue = {
  catalog: Catalog
  state: State
  dispatch: Dispatch<Action>
}

export const BundleContext = createContext<BundleValue | null>(null)

export function useBundle() {
  const value = useContext(BundleContext)
  if (!value) throw new Error('useBundle must be used inside BundleProvider')
  return value
}
