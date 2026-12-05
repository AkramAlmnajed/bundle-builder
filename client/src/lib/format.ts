const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatPrice(cents: number) {
  return usd.format(cents / 100)
}

export function priceLabel(cents: number, suffix = '') {
  return cents === 0 ? 'FREE' : formatPrice(cents) + suffix
}
