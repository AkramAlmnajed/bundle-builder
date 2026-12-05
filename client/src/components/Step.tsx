import { useLayoutEffect, useRef } from 'react'
import caretDown from '@/assets/icons/caret-down.svg'
import caretUp from '@/assets/icons/caret-up.svg'
import camerasIcon from '@/assets/icons/step-cameras.svg'
import planIcon from '@/assets/icons/step-plan.svg'
import protectionIcon from '@/assets/icons/step-protection.svg'
import sensorsIcon from '@/assets/icons/step-sensors.svg'
import { useBundle } from '@/state/BundleContext'
import { getSelectedCount } from '@/state/selectors'
import type { Step as StepType } from '@/types'
import { ProductCard } from './ProductCard'

// the sensors glyph is a bit bigger than its box, the protection glyph keeps its own size
const icons: Record<string, { src: string; box: string; img: string }> = {
  cameras: { src: camerasIcon, box: 'size-20 md:size-30 lg:size-26', img: 'size-full' },
  plan: { src: planIcon, box: 'h-25 w-24 md:h-31 md:w-30 lg:h-27 lg:w-26', img: 'size-full' },
  sensors: { src: sensorsIcon, box: 'size-20 md:size-30 lg:size-26', img: 'h-[106%] max-w-none' },
  protection: { src: protectionIcon, box: 'size-20 md:size-30 lg:size-26', img: 'h-20 max-w-none lg:h-auto' },
}

// in-between layout: as many columns as fit (3 to 5), leftover cards centered
const cardWidthClass =
  'md:max-lg:w-[calc((100%-30px)/3)] md:max-lg:@cards-4:w-[calc((100%-45px)/4)] md:max-lg:@cards-5:w-[calc((100%-60px)/5)]'
const loneCardClass =
  'sm:max-md:col-span-2 sm:max-md:w-360 sm:max-md:justify-self-center lg:col-span-2 lg:w-360 lg:justify-self-center'

type Props = {
  step: StepType
  index: number
}

export function Step({ step, index }: Props) {
  const { catalog, state, dispatch } = useBundle()
  const isOpen = state.openStep === step.id
  const products = catalog.products.filter((product) => product.step === step.id)
  const selectedCount = getSelectedCount(state, products)
  const next = catalog.steps[index + 1]
  const icon = icons[step.id]
  const ref = useRef<HTMLDivElement>(null)

  // the step above collapses when this one opens, which can push this one off the top of the screen
  useLayoutEffect(() => {
    if (isOpen && ref.current && ref.current.getBoundingClientRect().top < 0) {
      ref.current.scrollIntoView()
    }
  }, [isOpen])

  return (
    <div ref={ref} className={isOpen ? 'flex flex-col gap-5 rounded-10 bg-panel pt-15' : 'flex flex-col gap-5'}>
      <p
        className={`px-15 leading-none font-medium tracking-step text-label uppercase ${isOpen ? 'text-12' : 'text-10 md:text-12 lg:text-10'}`}
      >
        Step {index + 1} of {catalog.steps.length}
      </p>

      <div
        className={`flex flex-col items-center gap-15 px-15 py-20 ${isOpen ? 'shadow-line-top' : 'shadow-line-y'}`}
      >
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => dispatch({ type: 'toggleStep', step: step.id })}
          className="flex w-full cursor-pointer items-center gap-3 text-left"
        >
          <span className="flex flex-1 items-center gap-8">
            {icon && (
              <span className={`flex shrink-0 items-center justify-center ${icon.box}`}>
                <img src={icon.src} alt="" className={icon.img} />
              </span>
            )}
            <span className="flex-1 text-18 leading-none font-semibold text-obsidian md:text-28 lg:text-22">{step.title}</span>
          </span>

          {/* phones show the count on collapsed steps too */}
          <span className="flex shrink-0 items-center gap-4">
            <span className={`text-14 leading-16 font-medium text-purple ${isOpen ? '' : 'md:hidden'}`}>
              {selectedCount} selected
            </span>
            <img src={isOpen ? caretUp : caretDown} alt="" />
          </span>
        </button>

        {isOpen && products.length > 0 && (
          <div className="@container grid w-full grid-cols-1 gap-15 sm:grid-cols-2 md:max-lg:flex md:max-lg:flex-wrap md:max-lg:justify-center">
            {products.map((product, i) => {
              const isLoneLast = i === products.length - 1 && products.length % 2 === 1
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  className={`${cardWidthClass} ${isLoneLast ? loneCardClass : ''}`}
                />
              )
            })}
          </div>
        )}

        {isOpen && next && (
          <button
            type="button"
            onClick={() => dispatch({ type: 'openStep', step: next.id })}
            className="flex h-39 cursor-pointer items-center justify-center rounded-7 px-24 py-5 text-18 leading-24 font-semibold text-purple inset-ring inset-ring-purple"
          >
            Next: {next.title}
          </button>
        )}
      </div>
    </div>
  )
}
