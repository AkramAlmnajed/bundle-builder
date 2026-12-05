import type { Catalog } from '@/types'
import catalogJson from '../../../data/catalog.json'
import { initState, lineKey, reducer } from './reducer'
import { getReviewGroups, getTotals } from './selectors'

const catalog = catalogJson as Catalog

describe('review panel', () => {
  it('groups lines in the design order with the design prices', () => {
    const groups = getReviewGroups(initState(catalog), catalog)
    expect(
      groups.map(({ group, lines }) => [
        group.title,
        lines.map((line) => [line.product.title, line.qty, line.price, line.comparePrice]),
      ]),
    ).toEqual([
      [
        'Cameras',
        [
          ['Wyze Cam v4', 1, 2798, 3598],
          ['Wyze Cam Pan v3', 2, 4798, 5798],
        ],
      ],
      [
        'Sensors',
        [
          ['Wyze Sense Motion Sensor', 2, 5998, 5998],
          ['Wyze Sense Hub (Required)', 1, 0, 2992],
        ],
      ],
      ['Accessories', [['Wyze MicroSD Card (256GB)', 2, 4196, 4196]]],
      ['Plan', [['Cam Unlimited', 1, 999, 1299]]],
    ])
  })

  it('drops a group once it has no lines', () => {
    const state = reducer(initState(catalog), { type: 'setQty', key: 'microsd-256', qty: 0 })
    const titles = getReviewGroups(state, catalog).map(({ group }) => group.title)
    expect(titles).toEqual(['Cameras', 'Sensors', 'Plan'])
  })
})

describe('totals', () => {
  it('match the design on load', () => {
    expect(getTotals(initState(catalog), catalog)).toEqual({
      total: 18789,
      compareTotal: 23881,
      savings: 5092,
    })
  })

  it('recalculate when quantities change', () => {
    let state = initState(catalog)
    state = reducer(state, { type: 'setQty', key: lineKey('floodlight-v2', 'black'), qty: 1 })
    expect(getTotals(state, catalog)).toEqual({
      total: 18789 + 6998,
      compareTotal: 23881 + 8998,
      savings: 5092 + 2000,
    })
  })
})
