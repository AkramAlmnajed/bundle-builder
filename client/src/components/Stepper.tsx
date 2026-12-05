import minusIcon from '@/assets/icons/minus.svg'
import minusDisabledIcon from '@/assets/icons/minus-disabled.svg'
import plusIcon from '@/assets/icons/plus.svg'
import reviewMinusIcon from '@/assets/icons/review-minus.svg'
import reviewPlusIcon from '@/assets/icons/review-plus.svg'

type Props = {
  qty: number
  locked?: boolean
  onChange: (qty: number) => void
}

const lockedButton = 'border border-gray-400 bg-disabled'

export function Stepper({ qty, locked, onChange }: Props) {
  const canDecrease = !locked && qty > 0

  let minusStyle = 'border-2 border-gray-200 bg-gray-200'
  let minusSrc = minusIcon
  if (locked) {
    minusStyle = lockedButton
    minusSrc = reviewMinusIcon
  } else if (!canDecrease) {
    minusStyle = 'border-2 border-gray-300 bg-white'
    minusSrc = minusDisabledIcon
  }

  return (
    <div className="flex h-full w-80 items-center justify-center gap-10 py-4">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={!canDecrease}
        onClick={() => onChange(qty - 1)}
        className={`flex size-20 cursor-pointer items-center justify-center rounded-4 disabled:cursor-default ${minusStyle}`}
      >
        <img src={minusSrc} alt="" />
      </button>
      <span className="text-16 leading-20 font-medium text-obsidian">{qty}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={locked}
        onClick={() => onChange(qty + 1)}
        className={`flex size-20 cursor-pointer items-center justify-center rounded-4 disabled:cursor-default ${locked ? lockedButton : 'bg-gray-200'}`}
      >
        <img src={locked ? reviewPlusIcon : plusIcon} alt="" />
      </button>
    </div>
  )
}
