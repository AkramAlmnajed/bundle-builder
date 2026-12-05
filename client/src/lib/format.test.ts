import { formatPrice, priceLabel } from './format'

describe('price formatting', () => {
  it('formats cents as dollars', () => {
    expect(formatPrice(2399)).toBe('$23.99')
    expect(formatPrice(4798)).toBe('$47.98')
  })

  it('adds thousands separators', () => {
    expect(formatPrice(5593202)).toBe('$55,932.02')
  })

  it('shows FREE for zero and keeps the suffix otherwise', () => {
    expect(priceLabel(0, '/mo')).toBe('FREE')
    expect(priceLabel(999, '/mo')).toBe('$9.99/mo')
  })
})
