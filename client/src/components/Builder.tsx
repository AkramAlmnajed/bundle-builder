import { useBundle } from '@/state/BundleContext'
import { Step } from './Step'

export function Builder() {
  const { catalog } = useBundle()

  return (
    <section className="flex w-768 shrink-0 flex-col gap-13">
      {catalog.steps.map((step, index) => (
        <Step key={step.id} step={step} index={index} />
      ))}
    </section>
  )
}
