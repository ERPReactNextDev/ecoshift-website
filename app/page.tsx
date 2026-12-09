import type { Metadata } from 'next'
import ProductCategories from '@/components/ProductCategories'
import HeroSection from '@/components/HeroSection'
import FeaturedProducts from '@/components/FeaturedProducts'
import LightingUsage from '@/components/LightingUsage'
import ProjectShowcase from '@/components/ProjectShowcase'
import Clients from '@/components/Clients'
import LatestBlogs from '@/components/LatestBlogs'
import FloatingQuote from '@/components/FloatingQuote'
import ExitIntentQuote from '@/components/ExitIntentQuote'
import QuoteSteps from '@/components/QuoteSteps'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ecoshiftcorp.com'

export const metadata: Metadata = {
  alternates: { canonical: siteUrl },
  openGraph: {
    url: siteUrl,
    title: 'Ecoshift Corporation — Energy-Efficient Lighting & Electrical Solutions',
    description: 'LED and solar lighting for homes, offices, streets, and communities across the Philippines. Browse products or request a free quote.'
  },
  description: 'LED and solar lighting for homes, offices, streets, and communities across the Philippines. Browse products or request a free quote.'
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProductCategories />
      <FeaturedProducts />
      <LightingUsage />
      <ProjectShowcase />
      <Clients />
      <LatestBlogs />
      <QuoteSteps />
      <FloatingQuote />
      <ExitIntentQuote />
    </>
  )
}
