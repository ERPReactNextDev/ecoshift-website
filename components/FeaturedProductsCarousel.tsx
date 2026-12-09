'use client'

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious
} from '@/components/ui/carousel'
import ProductCard from '@/components/ProductCard'
import type { Product } from '@/lib/types'

export default function FeaturedProductsCarousel({ slides }: { slides: Product[][] }) {
  return (
    <Carousel opts={{ align: 'start', loop: true }} className="w-full">
      <CarouselContent>
        {slides.map((slide, i) => (
          <CarouselItem key={i}>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {slide.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="-left-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-50 sm:-left-5" />
      <CarouselNext className="-right-2 border-slate-200 bg-white text-slate-600 hover:bg-slate-50 sm:-right-5" />
    </Carousel>
  )
}
