import type { Metadata } from 'next'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHero, { Glow } from '@/components/PageHero'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'

const siteUrl = SITE_URL
const { openGraph, twitter } = buildSocialMeta({
  path: '/warranty',
  title: 'Warranty Policy | Ecoshift Corporation',
  description: 'Read the Ecoshift Corporation warranty policy covering Optilux and Elune series products, coverage, claims, and exclusions'
})
export const metadata: Metadata = {
  title: 'Warranty Policy',
  description: 'Read the Ecoshift Corporation warranty policy covering Optilux and Elune series products, coverage, claims, and exclusions',
  alternates: { canonical: `${siteUrl}/warranty` },
  openGraph,
  twitter
}

export const revalidate = 3600 // Static page - cache for 1 hour

export default function WarrantyPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Warranty Policy' }]} path="/warranty" />

      <PageHero
        eyebrow="Legal"
        title={<>Warranty, <Glow>covered</Glow></>}
        description="Terms and conditions for Ecoshift product warranty coverage"
        compact
      />

      <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10">
        <div className="prose prose-zinc max-w-none prose-headings:font-extrabold prose-headings:tracking-tight prose-h2:mt-10 prose-h2:text-2xl first:prose-h2:mt-0 prose-a:text-brand-700 prose-li:marker:text-brand-600">
          <p>Ecoshift Corporation, Suite 405, J&amp;L Building, 251 EDSA Greenhills, Mandaluyong (&ldquo;Ecoshift&rdquo;), warrants that all Optilux/Elune Series Products purchased at regular price are covered by this Warranty.</p>
          <p><strong>Note:</strong> Products purchased under promotions, discounts, or special sale events are not eligible for Warranty coverage.</p>
          <h2>Coverage and Application</h2>
          <p>This Warranty applies only to Optilux/Elune Series products manufactured by or on behalf of Ecoshift and bearing an official Ecoshift trademark or product label. Products covered are warranted to be of acceptable quality and free from latent defects.</p>
          <h2>Warranty Period</h2>
          <p>The Warranty is valid for one (1) year from the date of purchase as reflected on the official Ecoshift Invoice or Receipt.</p>
          <h2>Warranty Claims</h2>
          <p>If your product develops a defect within the Warranty Period, you may file a claim by providing proof of purchase. Covered defects include:</p>
          <ul>
            <li>Burnt out LED chips causing significant loss of light output</li>
            <li>Malfunctioning or unresponsive LED drivers</li>
            <li>Loose wiring or detached soldering pins</li>
          </ul>
          <p>Claims must be submitted within the Warranty Period through <a href="mailto:sales@ecoshiftcorp.com">sales@ecoshiftcorp.com</a>, via <a href="https://www.ecoshiftcorp.com/">www.ecoshiftcorp.com</a>, or through an authorized Ecoshift representative. Claims without proof of purchase will not be honored.</p>
          <p>If the claim is valid, Ecoshift will, at its discretion, repair the product, replace it with the same or equivalent model, or issue a refund. Repairs may involve the use of genuine or equivalent refurbished parts. Replacement products or parts are covered only for the remaining duration of the original Warranty Period. If the claim is invalid, Ecoshift reserves the right to charge for assessment, labor, or transport costs.</p>
          <h2>Transferability</h2>
          <p>This Warranty may be transferred to a new owner if the product is resold. Written notice must be provided to Ecoshift including the previous owner&rsquo;s details, the product model and serial number, and the new owner&rsquo;s name and contact details.</p>
          <h2>Exclusions</h2>
          <p>This Warranty does not cover:</p>
          <ul>
            <li>Products purchased under promos, discounts, or special sales</li>
            <li>Damage caused by accidents, natural disasters, fire, water (unless IP-rated), theft, pests, or misuse</li>
            <li>Cosmetic issues or minor imperfections that do not affect performance</li>
            <li>Faults caused by incorrect installation, non-authorized repairs, improper voltage, or use of incompatible parts or accessories</li>
            <li>Defects not reported within the Warranty Period</li>
          </ul>
          <p>Any modification, servicing, or repair by unauthorized personnel will void this Warranty.</p>
        </div>
      </div>
    </div>
  )
}
