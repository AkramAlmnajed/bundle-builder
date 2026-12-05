import camerasIcon from '@/assets/icons/step-cameras.svg'
import planIcon from '@/assets/icons/step-plan.svg'
import protectionIcon from '@/assets/icons/step-protection.svg'
import sensorsIcon from '@/assets/icons/step-sensors.svg'
import caretDown from '@/assets/icons/caret-down.svg'
import caretUp from '@/assets/icons/caret-up.svg'
import { useBundle } from '@/state/BundleContext'
import { getSelectedCount } from '@/state/selectors'
import type { Step as StepType } from '@/types'
import { ProductCard } from './ProductCard'

// the plan logo is 27px tall in the design, the other icons sit in a 26px box
const icons: Record<string, { src: string; box: string }> = {
  cameras: { src: camerasIcon, box: 'h-26' },
  plan: { src: planIcon, box: 'h-27' },
  sensors: { src: sensorsIcon, box: 'h-26' },
  protection: { src: protectionIcon, box: 'h-26' },
}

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

  return (
    <div className={isOpen ? 'flex flex-col gap-5 rounded-10 bg-panel pt-15' : 'flex flex-col gap-5'}>
      <p
        className={`px-15 font-medium leading-none tracking-step text-label uppercase ${isOpen ? 'text-12' : 'text-10'}`}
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
              <span className={`flex w-26 shrink-0 items-center justify-center ${icon.box}`}>
                <img src={icon.src} alt="" className="max-w-none" />
              </span>
            )}
            <span className="flex-1 text-22 leading-none font-semibold text-obsidian">{step.title}</span>
          </span>

          {isOpen ? (
            <span className="flex shrink-0 items-center gap-4">
              <span className="text-14 leading-16 font-medium text-purple">{selectedCount} selected</span>
              <img src={caretUp} alt="" />
            </span>
          ) : (
            <img src={caretDown} alt="" className="shrink-0" />
          )}
        </button>

        {isOpen && products.length > 0 && (
          <div className="grid w-full grid-cols-2 gap-15">
            {products.map((product, i) => {
              const isLoneLast = i === products.length - 1 && products.length % 2 === 1
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  className={isLoneLast ? 'col-span-2 w-360 justify-self-center' : ''}
                />
              )
            })}
          </div>
        )}

        {isOpen && next && (
          <button
            type="button"
            onClick={() => dispatch({ type: 'openStep', step: next.id })}
            className="flex h-39 cursor-pointer items-center justify-center rounded-7 px-24 inset-ring inset-ring-purple py-5 text-18 leading-24 font-semibold text-purple"
          >
            Next: {next.title}
          </button>
        )}
      </div>
    </div>
  )
}
