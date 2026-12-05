import { formatPrice, priceLabel } from '@/lib/format'
import { useBundle } from '@/state/BundleContext'
import { lineKey } from '@/state/reducer'
import { getActiveVariant, getQty, isSelected } from '@/state/selectors'
import type { Product } from '@/types'
import { Stepper } from './Stepper'

type Props = {
  product: Product
  className?: string
}

export function ProductCard({ product, className = '' }: Props) {
  const { state, dispatch } = useBundle()
  const activeVariant = getActiveVariant(state, product)
  const key = lineKey(product.id, activeVariant?.id)
  const qty = getQty(state, key)
  const selected = isSelected(state, product)
  const suffix = product.priceSuffix ?? ''

  return (
    <div
      className={`flex items-center gap-13 overflow-clip rounded-10 bg-white p-11 md:flex-col md:justify-center md:gap-19 md:py-15 lg:flex-row lg:justify-start lg:gap-13 lg:py-11 ${selected ? 'inset-ring-2 inset-ring-purple/70' : ''} ${className}`}
    >
      <div className="relative flex w-101 shrink-0 items-center self-stretch md:aspect-214/124 md:w-full md:self-auto lg:aspect-auto lg:w-101 lg:self-stretch">
        <img
          src={product.image}
          alt={product.title}
          className="size-101 rounded-5 object-contain md:absolute md:inset-0 md:size-full lg:static lg:size-101"
        />
        {product.badge && (
          <span className="absolute top-0 left-0 rounded-10 bg-purple px-6 py-2 text-12 leading-15 font-semibold whitespace-nowrap text-white">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex w-205 min-w-0 flex-col gap-10 md:w-full lg:w-205">
        <div className="flex flex-col gap-8 tracking-card">
          <h3 className="text-16 leading-none font-semibold text-ink md:text-18 lg:text-16">{product.title}</h3>
          {product.description && (
            <p className="text-12 leading-16 font-medium text-ink/75 md:text-14 md:leading-18 lg:text-12 lg:leading-16">
              {product.description}{' '}
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                className="text-link underline decoration-from-font [text-underline-position:from-font]"
              >
                Learn More
              </a>
            </p>
          )}

          {product.variants && (
            <div className="flex items-end gap-6">
              {product.variants.map((variant) => {
                const isActive = selected && variant.id === activeVariant?.id
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={variant.id === activeVariant?.id}
                    onClick={() => dispatch({ type: 'selectVariant', productId: product.id, variantId: variant.id })}
                    className={`flex h-26 w-65 cursor-pointer items-center justify-center rounded-2 inset-ring-[0.5px] ${isActive ? 'bg-mint/4 inset-ring-teal' : 'bg-white inset-ring-chip-border'}`}
                  >
                    <img src={variant.image} alt="" className="size-22 object-contain" />
                    <span className="text-10 leading-none font-medium tracking-card whitespace-nowrap text-ink">
                      {variant.name}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex items-end gap-10">
          <div className="flex items-end self-stretch">
            <Stepper
              qty={qty}
              locked={product.locked}
              max={product.maxQty}
              onChange={(qty) => dispatch({ type: 'setQty', key, qty, max: product.maxQty })}
            />
          </div>
          <div className="flex flex-1 flex-col items-end justify-center gap-3 self-stretch text-right text-16 leading-none font-regular tracking-card md:flex-row md:items-center md:justify-end lg:flex-col lg:items-end lg:justify-center">
            {product.comparePrice !== undefined && (
              <span className="text-sale line-through">{formatPrice(product.comparePrice) + suffix}</span>
            )}
            <span className="text-price">{priceLabel(product.price, suffix)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
