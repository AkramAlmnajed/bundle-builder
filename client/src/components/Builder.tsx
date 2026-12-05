import { useBundle } from '@/state/BundleContext'
import { Step } from './Step'

export function Builder() {
  const { catalog } = useBundle()

  return (
    <section className="flex w-full flex-col gap-5 md:gap-13 lg:w-768 lg:shrink-0">
      {catalog.steps.map((step, index) => (
        <Step key={step.id} step={step} index={index} />
      ))}
    </section>
  )
}
