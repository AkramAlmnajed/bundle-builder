import minusIcon from '@/assets/icons/minus.svg'
import minusDisabledIcon from '@/assets/icons/minus-disabled.svg'
import plusIcon from '@/assets/icons/plus.svg'
import plusDisabledIcon from '@/assets/icons/plus-disabled.svg'
import reviewMinusIcon from '@/assets/icons/review-minus.svg'
import reviewPlusIcon from '@/assets/icons/review-plus.svg'

type Props = {
  qty: number
  locked?: boolean
  max?: number
  // smaller version used in the review panel
  compact?: boolean
  onChange: (qty: number) => void
}

const buttonClass = 'flex size-20 cursor-pointer items-center justify-center rounded-4 disabled:cursor-default'

export function Stepper({ qty, locked, max, compact, onChange }: Props) {
  const canDecrease = !locked && qty > 0
  const canIncrease = !locked && (max === undefined || qty < max)

  let minus = compact ? 'bg-white' : 'border-2 border-gray-200 bg-gray-200'
  let plus = compact ? 'bg-white' : 'bg-gray-200'
  let minusSrc = compact ? reviewMinusIcon : minusIcon
  let plusSrc = compact ? reviewPlusIcon : plusIcon

  if (locked) {
    minus = plus = 'border border-gray-400 bg-disabled'
    minusSrc = reviewMinusIcon
    plusSrc = reviewPlusIcon
  } else {
    if (!canDecrease) {
      minus = 'border-2 border-gray-300 bg-white'
      minusSrc = minusDisabledIcon
    }
    if (!canIncrease) {
      plus = 'border-2 border-gray-300 bg-white'
      plusSrc = plusDisabledIcon
    }
  }

  return (
    <div
      className={`flex items-center py-4 ${compact ? 'min-w-72 shrink-0 justify-between gap-4' : 'h-full min-w-80 justify-center gap-10'}`}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={!canDecrease}
        onClick={() => onChange(qty - 1)}
        className={`${buttonClass} ${minus}`}
      >
        <img src={minusSrc} alt="" />
      </button>
      <span
        className={
          compact
            ? 'min-w-8 text-14 leading-16 font-semibold text-obsidian'
            : 'text-16 leading-20 font-medium text-obsidian'
        }
      >
        {qty}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={!canIncrease}
        onClick={() => onChange(qty + 1)}
        className={`${buttonClass} ${plus}`}
      >
        <img src={plusSrc} alt="" />
      </button>
    </div>
  )
}
