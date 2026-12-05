import type { Catalog } from '@/types'
import catalogJson from '../../../data/catalog.json'
import { initState, lineKey, reducer, type State } from './reducer'
import { getActiveVariant, getLines, getQty, getSelectedCount, isSelected } from './selectors'

const catalog = catalogJson as Catalog

// the red/blue example from the brief
const redBlueCatalog: Catalog = {
  steps: [{ id: 'cameras', title: 'Choose your cameras' }],
  groups: [{ id: 'cameras', title: 'Cameras' }],
  products: [
    {
      id: 'cam',
      step: 'cameras',
      group: 'cameras',
      title: 'Cam',
      image: '/cam.png',
      price: 1000,
      variants: [
        { id: 'red', name: 'Red', image: '/red.png' },
        { id: 'blue', name: 'Blue', image: '/blue.png' },
      ],
    },
  ],
  shipping: { title: 'Shipping', price: 0, comparePrice: 0 },
  financing: '',
}

const cam = redBlueCatalog.products[0]

function activeQty(state: State) {
  const variant = getActiveVariant(state, cam)
  return getQty(state, lineKey(cam.id, variant?.id))
}

describe('variant quantities', () => {
  it('tracks each variant separately and binds the stepper to the active one', () => {
    let state = initState(redBlueCatalog)
    expect(getActiveVariant(state, cam)?.id).toBe('red')

    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'red'), qty: 2 })
    expect(activeQty(state)).toBe(2)

    state = reducer(state, { type: 'selectVariant', productId: 'cam', variantId: 'blue' })
    expect(activeQty(state)).toBe(0)
    expect(getQty(state, lineKey('cam', 'red'))).toBe(2)

    const lines = getLines(state, redBlueCatalog.products)
    expect(lines.map((line) => [line.variant?.name, line.qty])).toEqual([['Red', 2]])
  })

  it('shows every variant with a count as its own line', () => {
    let state = initState(redBlueCatalog)
    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'red'), qty: 2 })
    state = reducer(state, { type: 'selectVariant', productId: 'cam', variantId: 'blue' })
    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'blue'), qty: 1 })

    const lines = getLines(state, redBlueCatalog.products)
    expect(lines.map((line) => [line.variant?.name, line.qty])).toEqual([
      ['Red', 2],
      ['Blue', 1],
    ])
  })

  it('counts a product once no matter how many variants are chosen', () => {
    let state = initState(redBlueCatalog)
    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'red'), qty: 2 })
    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'blue'), qty: 1 })
    expect(getSelectedCount(state, redBlueCatalog.products)).toBe(1)
  })

  it('switching variants does not change any quantity', () => {
    let state = initState(redBlueCatalog)
    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'red'), qty: 3 })
    const before = state.qty
    state = reducer(state, { type: 'selectVariant', productId: 'cam', variantId: 'blue' })
    state = reducer(state, { type: 'selectVariant', productId: 'cam', variantId: 'red' })
    expect(state.qty).toEqual(before)
    expect(activeQty(state)).toBe(3)
  })

  it('removes the line and deselects the product at 0, and never goes below 0', () => {
    let state = initState(redBlueCatalog)
    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'red'), qty: 1 })
    expect(isSelected(state, cam)).toBe(true)

    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'red'), qty: 0 })
    expect(isSelected(state, cam)).toBe(false)
    expect(getLines(state, redBlueCatalog.products)).toEqual([])

    state = reducer(state, { type: 'setQty', key: lineKey('cam', 'red'), qty: -1 })
    expect(getQty(state, lineKey('cam', 'red'))).toBe(0)
  })

  it('card and review steppers edit the same count', () => {
    let state = initState(catalog)
    const key = lineKey('cam-pan-v3', 'white')

    // card stepper: + on the active variant
    state = reducer(state, { type: 'setQty', key, qty: getQty(state, key) + 1 })
    const reviewLine = getLines(state, catalog.products).find((line) => line.key === key)
    expect(reviewLine?.qty).toBe(3)

    // review stepper: - on that line
    state = reducer(state, { type: 'setQty', key, qty: reviewLine!.qty - 1 })
    const pan = catalog.products.find((product) => product.id === 'cam-pan-v3')!
    expect(getQty(state, lineKey(pan.id, getActiveVariant(state, pan)?.id))).toBe(2)
  })
})

describe('initial state', () => {
  it('matches the design on load', () => {
    const state = initState(catalog)
    expect(state.qty).toEqual({
      'cam-v4:white': 1,
      'cam-pan-v3:white': 2,
      'cam-unlimited': 1,
      'motion-sensor': 2,
      'sense-hub': 1,
      'microsd-256': 2,
    })
    expect(state.openStep).toBe('cameras')
  })

  it('makes the seeded variant active, otherwise the first one', () => {
    const state = initState(catalog)
    expect(state.activeVariants).toEqual({
      'cam-v4': 'white',
      'cam-pan-v3': 'white',
      'floodlight-v2': 'white',
      'battery-cam-pro': 'white',
    })
  })

  it('shows the selected counts from the design for every step', () => {
    const state = initState(catalog)
    const counts = catalog.steps.map((step) =>
      getSelectedCount(
        state,
        catalog.products.filter((product) => product.step === step.id),
      ),
    )
    expect(counts).toEqual([2, 1, 2, 1])
  })

  it('uses a saved system instead of the defaults', () => {
    const state = initState(catalog, {
      qty: { 'floodlight-v2:black': 1 },
      activeVariants: { 'floodlight-v2': 'black' },
    })
    expect(state.qty).toEqual({ 'floodlight-v2:black': 1, 'sense-hub': 1 })
    expect(state.activeVariants['floodlight-v2']).toBe('black')
    expect(state.activeVariants['cam-v4']).toBe('white')
  })

  it('falls back to the default color when the saved one no longer exists', () => {
    const state = initState(catalog, { qty: {}, activeVariants: { 'cam-v4': 'purple' } })
    expect(state.activeVariants['cam-v4']).toBe('white')
  })
})

describe('quantity limits', () => {
  const plan = catalog.products.find((product) => product.id === 'cam-unlimited')!

  it('keeps the plan between 0 and 1', () => {
    let state = initState(catalog)
    state = reducer(state, { type: 'setQty', key: plan.id, qty: 2, max: plan.maxQty })
    expect(getQty(state, plan.id)).toBe(1)
    state = reducer(state, { type: 'setQty', key: plan.id, qty: 0, max: plan.maxQty })
    expect(getQty(state, plan.id)).toBe(0)
  })

  it('caps an older save that has more than one plan', () => {
    const state = initState(catalog, { qty: { 'cam-unlimited': 2 }, activeVariants: {} })
    expect(getQty(state, plan.id)).toBe(1)
  })

  it('keeps the required hub at 1 even if a save says otherwise', () => {
    const state = initState(catalog, { qty: { 'sense-hub': 0 }, activeVariants: {} })
    expect(getQty(state, 'sense-hub')).toBe(1)
  })
})

describe('accordion', () => {
  it('opens and closes steps', () => {
    let state = initState(catalog)
    state = reducer(state, { type: 'toggleStep', step: 'cameras' })
    expect(state.openStep).toBeNull()
    state = reducer(state, { type: 'toggleStep', step: 'sensors' })
    expect(state.openStep).toBe('sensors')
    state = reducer(state, { type: 'openStep', step: 'plan' })
    expect(state.openStep).toBe('plan')
  })
})
