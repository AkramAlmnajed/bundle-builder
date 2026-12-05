import type { SavedSystem, State } from './reducer'

const STORAGE_KEY = 'bundle-builder:system'

type Store = Pick<Storage, 'getItem' | 'setItem'>

function isObject(value: unknown) {
  return typeof value === 'object' && value !== null
}

export function saveSystem(state: State, store: Store = localStorage) {
  const system: SavedSystem = { qty: state.qty, activeVariants: state.activeVariants }
  store.setItem(STORAGE_KEY, JSON.stringify(system))
}

export function loadSystem(store: Store = localStorage): SavedSystem | null {
  try {
    const raw = store.getItem(STORAGE_KEY)
    if (!raw) return null
    const system = JSON.parse(raw)
    if (!isObject(system?.qty) || !isObject(system?.activeVariants)) return null
    // drop single bad values instead of throwing the whole save away
    const qty = Object.entries(system.qty).filter(([, value]) => Number.isInteger(value) && Number(value) >= 0)
    const activeVariants = Object.entries(system.activeVariants).filter(([, value]) => typeof value === 'string')
    return {
      qty: Object.fromEntries(qty) as SavedSystem['qty'],
      activeVariants: Object.fromEntries(activeVariants) as SavedSystem['activeVariants'],
    }
  } catch {
    return null
  }
}
