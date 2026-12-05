import type { Catalog } from '@/types'

export type SavedSystem = {
  qty: Record<string, number>
  activeVariants: Record<string, string>
}

export type State = SavedSystem & {
  openStep: string | null
}

export type Action =
  | { type: 'setQty'; key: string; qty: number; max?: number }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'toggleStep'; step: string }
  | { type: 'openStep'; step: string }

// qty is tracked per line: "productId" or "productId:variantId"
export function lineKey(productId: string, variantId?: string) {
  return variantId ? `${productId}:${variantId}` : productId
}

export function initState(catalog: Catalog, saved?: SavedSystem | null): State {
  const qty: Record<string, number> = {}
  const activeVariants: Record<string, string> = {}

  for (const product of catalog.products) {
    if (product.variants?.length) {
      for (const variant of product.variants) {
        if (variant.defaultQty) qty[lineKey(product.id, variant.id)] = variant.defaultQty
      }
      // a saved color that's no longer in the catalog is skipped
      const savedVariant = product.variants.find((variant) => variant.id === saved?.activeVariants[product.id])
      const seeded = product.variants.find((variant) => variant.defaultQty)
      activeVariants[product.id] = (savedVariant ?? seeded ?? product.variants[0]).id
    } else if (product.defaultQty) {
      qty[product.id] = product.defaultQty
    }
  }

  const startQty = { ...(saved?.qty ?? qty) }
  // an older save can't put a product over its limit (the plan is capped at 1) or change a locked one
  for (const product of catalog.products) {
    if (product.locked) {
      startQty[product.id] = product.defaultQty ?? 0
    } else if (product.maxQty !== undefined && (startQty[product.id] ?? 0) > product.maxQty) {
      startQty[product.id] = product.maxQty
    }
  }

  return {
    qty: startQty,
    activeVariants,
    openStep: catalog.steps[0]?.id ?? null,
  }
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'setQty': {
      const qty = Math.min(Math.max(0, action.qty), action.max ?? Infinity)
      return { ...state, qty: { ...state.qty, [action.key]: qty } }
    }
    case 'selectVariant':
      return {
        ...state,
        activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
      }
    case 'toggleStep':
      return { ...state, openStep: state.openStep === action.step ? null : action.step }
    case 'openStep':
      return { ...state, openStep: action.step }
  }
}
