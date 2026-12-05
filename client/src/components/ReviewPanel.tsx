import { useEffect, useState } from 'react'
import shippingIcon from '@/assets/icons/shipping.svg'
import { formatPrice, priceLabel } from '@/lib/format'
import { useBundle } from '@/state/BundleContext'
import { getReviewGroups, getTotals, type Line } from '@/state/selectors'
import { saveSystem } from '@/state/storage'
import { Stepper } from './Stepper'

const sectionClass = 'flex flex-col gap-8 pt-15 shadow-divider'
const sectionTitleClass = 'text-12 leading-16 font-regular tracking-section text-gray-500 uppercase'

function Prices({ price, comparePrice, suffix = '' }: { price: number; comparePrice: number; suffix?: string }) {
  return (
    <div className="flex shrink-0 flex-col items-end text-right text-14 leading-16 tracking-line whitespace-nowrap">
      {comparePrice > price && (
        <span className="font-medium text-gray-600 line-through">{formatPrice(comparePrice) + suffix}</span>
      )}
      <span className="font-semibold text-purple">{priceLabel(price, suffix)}</span>
    </div>
  )
}

// true for a few seconds after show() is called
function useFlash(ms = 2500) {
  const [isOn, setIsOn] = useState(false)

  useEffect(() => {
    if (!isOn) return
    const timer = setTimeout(() => setIsOn(false), ms)
    return () => clearTimeout(timer)
  }, [isOn, ms])

  return [isOn, () => setIsOn(true)] as const
}

function ReviewLine({ line, showVariant }: { line: Line; showVariant: boolean }) {
  const { dispatch } = useBundle()
  const { product, variant } = line
  const name = showVariant && variant ? `${product.title} - ${variant.name}` : product.title
  const image = showVariant && variant ? variant.image : product.image

  return (
    <div className="flex items-center gap-16">
      <div className="flex flex-1 items-center gap-12">
        <img src={image} alt="" className="size-41 shrink-0 rounded-5 bg-white object-contain" />
        <p className="flex-1 text-14 leading-16 font-medium tracking-line text-obsidian">{name}</p>
        <Stepper
          compact
          qty={line.qty}
          locked={product.locked}
          onChange={(qty) => dispatch({ type: 'setQty', key: line.key, qty })}
        />
      </div>
      <Prices price={line.price} comparePrice={line.comparePrice} />
    </div>
  )
}

function PlanLine({ line }: { line: Line }) {
  const { product } = line
  const [before, after] = product.highlight ? product.title.split(product.highlight) : [product.title, '']

  return (
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-3">
        <img src={product.image} alt="" className="shrink-0" />
        <p className="text-16 leading-none font-bold tracking-plan whitespace-nowrap text-black">
          {before}
          {product.highlight && <span className="text-purple">{product.highlight}</span>}
          {after}
        </p>
      </div>
      <Prices price={line.price} comparePrice={line.comparePrice} suffix={product.priceSuffix} />
    </div>
  )
}

export function ReviewPanel() {
  const { catalog, state } = useBundle()
  const [isSaved, showSaved] = useFlash()
  const [isCheckedOut, showCheckout] = useFlash(4000)
  const groups = getReviewGroups(state, catalog)
  const { total, compareTotal, savings } = getTotals(state, catalog)
  const { shipping } = catalog

  function handleSave() {
    saveSystem(state)
    showSaved()
  }

  return (
    <aside className="flex w-399 shrink-0 flex-col gap-5 rounded-10 bg-panel pt-15">
      <p className="px-15 text-12 leading-none font-medium tracking-step text-label uppercase">Review</p>

      <div className="flex w-390 flex-col gap-10 px-20 pt-20 pb-31">
        <div className="flex flex-col gap-5 tracking-card">
          <h2 className="text-22 leading-none font-semibold text-ink">Your security system</h2>
          <p className="text-14 leading-18 font-medium text-ink/75">
            Review your personalized protection system designed to keep what matters most safe.
          </p>
        </div>

        <div className="flex flex-col gap-10">
          {groups.map(({ group, lines }) => (
            <section key={group.id} className={sectionClass}>
              <h3 className={sectionTitleClass}>{group.title}</h3>
              <div className="flex flex-col gap-8">
                {lines.map((line) =>
                  group.id === 'plan' ? (
                    <PlanLine key={line.key} line={line} />
                  ) : (
                    <ReviewLine
                      key={line.key}
                      line={line}
                      showVariant={lines.filter((other) => other.product.id === line.product.id).length > 1}
                    />
                  ),
                )}
              </div>
            </section>
          ))}

          <section className={sectionClass}>
            <div className="flex items-center gap-16">
              <div className="flex flex-1 items-center gap-12">
                <span className="flex size-41 shrink-0 items-center justify-center rounded-5 bg-white">
                  <img src={shippingIcon} alt="" />
                </span>
                <p className="flex-1 text-14 leading-16 font-medium tracking-line text-obsidian">{shipping.title}</p>
              </div>
              <Prices price={shipping.price} comparePrice={shipping.comparePrice} />
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <img src="/images/satisfaction-badge.png" alt="100% Wyze satisfaction guarantee" className="size-78" />
              <div className="flex flex-col items-end justify-center gap-8 self-stretch">
                <span className="rounded-3 bg-purple px-8 py-5 text-12 font-medium tracking-finance whitespace-nowrap text-white [text-box:trim-both_cap_alphabetic]">
                  {catalog.financing}
                </span>
                <div className="flex items-baseline gap-8 whitespace-nowrap">
                  <span className="text-18 leading-20 font-medium tracking-compare text-gray-600 line-through">
                    {formatPrice(compareTotal)}
                  </span>
                  <span className="text-24 leading-32 font-bold tracking-total text-purple">{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 pt-10">
              {savings > 0 && (
                <p className="text-center text-12 leading-none font-semibold tracking-congrats text-teal">
                  Congrats! You’re saving {formatPrice(savings)} on your security bundle!
                </p>
              )}
              <button
                type="button"
                onClick={showCheckout}
                className="w-full cursor-pointer rounded-4 bg-purple px-16 py-13 font-norms text-17 leading-22 font-bold text-white"
              >
                Checkout
              </button>
              {isCheckedOut && (
                <p role="status" className="text-center text-12 leading-16 font-medium text-label">
                  Thanks! Checkout isn’t connected in this prototype.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            aria-live="polite"
            className="cursor-pointer text-center text-14 leading-17 font-regular tracking-save text-label italic underline decoration-from-font [text-underline-position:from-font]"
          >
            {isSaved ? 'Saved! Your system will be here next time.' : 'Save my system for later'}
          </button>
        </div>
      </div>
    </aside>
  )
}
