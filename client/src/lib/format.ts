export function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export function priceLabel(cents: number, suffix = '') {
  return cents === 0 ? 'FREE' : formatPrice(cents) + suffix
}
