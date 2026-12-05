export type Variant = {
  id: string
  name: string
  image: string
  defaultQty?: number
}

export type Product = {
  id: string
  step: string
  group: string
  title: string
  // part of the title shown in purple in the review panel
  highlight?: string
  description?: string
  image: string
  badge?: string
  // prices are in cents
  price: number
  comparePrice?: number
  priceSuffix?: string
  locked?: boolean
  defaultQty?: number
  maxQty?: number
  variants?: Variant[]
}

export type Step = {
  id: string
  title: string
}

export type Group = {
  id: string
  title: string
}

export type Catalog = {
  steps: Step[]
  groups: Group[]
  products: Product[]
  shipping: {
    title: string
    price: number
    comparePrice: number
  }
  financing: string
}
