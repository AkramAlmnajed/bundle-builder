import type { Catalog } from '@/types'
import catalogJson from '../../../data/catalog.json'
import { initState, lineKey, reducer } from './reducer'
import { loadSystem, saveSystem } from './storage'

const catalog = catalogJson as Catalog

function fakeStore() {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  }
}

describe('save my system for later', () => {
  it('restores the system exactly as it was saved', () => {
    const store = fakeStore()
    let state = initState(catalog)
    state = reducer(state, { type: 'setQty', key: lineKey('floodlight-v2', 'black'), qty: 2 })
    state = reducer(state, { type: 'selectVariant', productId: 'floodlight-v2', variantId: 'black' })
    state = reducer(state, { type: 'setQty', key: lineKey('cam-v4', 'white'), qty: 0 })
    saveSystem(state, store)

    const restored = initState(catalog, loadSystem(store))
    expect(restored.qty).toEqual(state.qty)
    expect(restored.activeVariants).toEqual(state.activeVariants)
  })

  it('returns null when nothing is saved', () => {
    expect(loadSystem(fakeStore())).toBeNull()
  })

  it('ignores broken saved data', () => {
    const store = fakeStore()
    store.setItem('bundle-builder:system', '{not json')
    expect(loadSystem(store)).toBeNull()
    store.setItem('bundle-builder:system', JSON.stringify({ qty: null, activeVariants: {} }))
    expect(loadSystem(store)).toBeNull()
  })

  it('drops bad values from an older or edited save', () => {
    const store = fakeStore()
    store.setItem(
      'bundle-builder:system',
      JSON.stringify({
        qty: { 'cam-v4:white': 'abc', 'cam-pan-v3:white': -4, 'motion-sensor': 2.5, 'microsd-256': 1 },
        activeVariants: { 'cam-v4': 5, 'floodlight-v2': 'black' },
      }),
    )
    expect(loadSystem(store)).toEqual({
      qty: { 'microsd-256': 1 },
      activeVariants: { 'floodlight-v2': 'black' },
    })
  })
})
