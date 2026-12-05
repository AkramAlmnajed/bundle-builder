import type { Catalog, Group, Product, Variant } from '@/types'
import { lineKey, type State } from './reducer'

export type Line = {
  key: string
  product: Product
  variant?: Variant
  qty: number
  price: number
  comparePrice: number
}

export function getQty(state: State, key: string) {
  return state.qty[key] ?? 0
}

export function getActiveVariant(state: State, product: Product) {
  return product.variants?.find((variant) => variant.id === state.activeVariants[product.id])
}

export function getLines(state: State, products: Product[]): Line[] {
  const lines: Line[] = []

  for (const product of products) {
    const variants = product.variants?.length ? product.variants : [undefined]
    for (const variant of variants) {
      const key = lineKey(product.id, variant?.id)
      const qty = getQty(state, key)
      if (qty === 0) continue
      lines.push({
        key,
        product,
        variant,
        qty,
        price: product.price * qty,
        comparePrice: (product.comparePrice ?? product.price) * qty,
      })
    }
  }

  return lines
}

export function isSelected(state: State, product: Product) {
  return getLines(state, [product]).length > 0
}

export function getSelectedCount(state: State, products: Product[]) {
  return products.filter((product) => isSelected(state, product)).length
}

export function getReviewGroups(state: State, catalog: Catalog) {
  const groups: { group: Group; lines: Line[] }[] = []

  for (const group of catalog.groups) {
    const products = catalog.products.filter((product) => product.group === group.id)
    const lines = getLines(state, products)
    if (lines.length) groups.push({ group, lines })
  }

  return groups
}

export function getTotals(state: State, catalog: Catalog) {
  const lines = getLines(state, catalog.products)
  const { shipping } = catalog

  const total = lines.reduce((sum, line) => sum + line.price, 0) + shipping.price
  // matches the design: the struck-through total leaves out the shipping discount
  const compareTotal = lines.reduce((sum, line) => sum + line.comparePrice, 0) + shipping.price

  return { total, compareTotal, savings: compareTotal - total }
}
