import { useEffect, useRef, useState } from 'react'
import shippingIcon from '@/assets/icons/shipping.svg'
import { formatPrice, priceLabel } from '@/lib/format'
import { useBundle } from '@/state/BundleContext'
import { getReviewGroups, getTotals, type Line } from '@/state/selectors'
import { saveSystem } from '@/state/storage'
import { Stepper } from './Stepper'

const sectionClass = 'flex flex-col gap-8 pt-15 shadow-divider'
const sectionTitleClass = 'text-12 leading-16 font-regular tracking-section text-gray-500 uppercase'
const lineNameClass = 'flex-1 text-12 leading-16 font-medium tracking-line text-obsidian md:text-18 lg:text-14'

function Prices({ price, comparePrice, suffix = '' }: { price: number; comparePrice: number; suffix?: string }) {
  return (
    <div className="flex shrink-0 flex-col items-end text-right text-12 leading-16 tracking-line whitespace-nowrap md:flex-row md:items-center md:gap-10 md:text-16 lg:flex-col lg:items-end lg:gap-0 lg:text-14">
      {comparePrice > price && (
        <span className="font-medium text-gray-600 line-through">{formatPrice(comparePrice) + suffix}</span>
      )}
      <span className="font-semibold text-purple">{priceLabel(price, suffix)}</span>
    </div>
  )
}

// true for a few seconds after show() is called, calling it again restarts the timer
function useFlash(ms = 2500) {
  const [isOn, setIsOn] = useState(false)
  const timer = useRef<number>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function show() {
    clearTimeout(timer.current)
    setIsOn(true)
    timer.current = window.setTimeout(() => setIsOn(false), ms)
  }

  return [isOn, show] as const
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
        <p className={lineNameClass}>{name}</p>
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
        <img src={product.image} alt="" className="h-17 shrink-0 md:h-31 lg:h-auto" />
        <p className="text-14 leading-none font-bold tracking-plan whitespace-nowrap text-black md:text-20 lg:text-16">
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
    <aside className="flex w-full flex-col gap-5 bg-panel pt-15 md:rounded-10 lg:w-399 lg:shrink-0">
      {/* Frame 1736 has no label here */}
      <p className="px-15 text-10 leading-none font-medium tracking-step text-label uppercase md:hidden lg:block lg:text-12">
        Review
      </p>

      <div className="flex w-full flex-col gap-10 px-20 pt-20 pb-31 md:flex-row md:items-start md:justify-center md:gap-52 lg:w-390 lg:flex-col lg:items-stretch lg:justify-start lg:gap-10">
        <div className="flex flex-col gap-10 md:w-552 md:min-w-0 lg:w-auto">
          <div className="flex flex-col gap-5 tracking-card">
            <h2 className="text-22 leading-none font-semibold text-ink md:text-28 lg:text-22">Your security system</h2>
            <p className="text-12 leading-16 font-medium text-ink/75 md:text-16 md:leading-21 lg:text-14 lg:leading-18">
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
                  <p className={lineNameClass}>{shipping.title}</p>
                </div>
                <Prices price={shipping.price} comparePrice={shipping.comparePrice} />
              </div>
            </section>
          </div>
        </div>

        <div className="flex flex-col gap-8 md:w-486 md:min-w-0 lg:w-auto">
          <div className="flex flex-col gap-4">
            {/* badge beside the totals on phones and desktop, above them with the returns note in Frame 1736 */}
            <div className="flex items-center justify-between md:flex-col md:items-stretch md:gap-16 lg:flex-row lg:items-center lg:gap-0">
              <div className="flex items-center gap-25">
                <img
                  src="/images/satisfaction-badge.png"
                  alt="100% Wyze satisfaction guarantee"
                  className="size-78 md:size-131 lg:size-78"
                />
                <div className="hidden flex-1 text-18 leading-20 tracking-card text-ink md:block lg:hidden">
                  <p className="font-semibold">30-day hassle-free returns</p>
                  <p className="mt-20">
                    If you're not totally in love with the product, we will refund you 100%.
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end justify-center gap-8 self-stretch md:flex-row md:items-center md:justify-between lg:flex-col lg:items-end lg:justify-center">
                <span className="rounded-3 bg-purple px-8 py-5 text-12 font-medium tracking-finance whitespace-nowrap text-white [text-box:trim-both_cap_alphabetic] md:p-8 md:text-16 lg:px-8 lg:py-5 lg:text-12">
                  {catalog.financing}
                </span>
                <div className="flex items-baseline gap-8 whitespace-nowrap">
                  {compareTotal > total && (
                    <span className="text-18 leading-20 font-medium tracking-compare text-gray-600 line-through md:text-22 lg:text-18">
                      {formatPrice(compareTotal)}
                    </span>
                  )}
                  <span className="text-24 leading-32 font-bold tracking-total text-purple md:text-28 lg:text-24">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 pt-10">
              {savings > 0 && (
                <p className="text-center text-12 leading-none font-semibold tracking-congrats text-teal md:text-14 lg:text-12">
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
            className="cursor-pointer text-center text-12 leading-14 font-regular tracking-save text-label italic underline decoration-from-font [text-underline-position:from-font] md:text-14 md:leading-17"
          >
            {isSaved ? 'Saved! Your system will be here next time.' : 'Save my system for later'}
          </button>
        </div>
      </div>
    </aside>
  )
}
