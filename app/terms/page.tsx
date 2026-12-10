import type { Metadata } from 'next'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageHero, { Glow } from '@/components/PageHero'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'

const siteUrl = SITE_URL
const { openGraph, twitter } = buildSocialMeta({
  path: '/terms',
  title: 'Terms and Conditions | Ecoshift Corporation',
  description: 'Read the Ecoshift Corporation terms and conditions governing the use of our website'
})
export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: 'Read the Ecoshift Corporation terms and conditions governing the use of our website',
  alternates: { canonical: `${siteUrl}/terms` },
  openGraph,
  twitter
}

export const revalidate = 3600 // Static page - cache for 1 hour

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Terms and Conditions' }]} path="/terms" />

      <PageHero
        eyebrow="Legal"
        title={<>Terms &amp; <Glow>Conditions</Glow></>}
        description="The rules and regulations for using the Ecoshift Corporation website"
        compact
      />

      <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10">
        <div className="prose prose-zinc max-w-none prose-headings:font-extrabold prose-headings:tracking-tight prose-h2:mt-10 prose-h2:text-2xl first:prose-h2:mt-0 prose-a:text-brand-700 prose-li:marker:text-brand-600">
          <p>These Terms and Conditions outline the rules and regulations for the use of Ecoshift Corporation&rsquo;s website, located at <a href="https://www.ecoshiftcorp.com/">https://www.ecoshiftcorp.com</a>. By accessing or using our website, you agree to be bound by these Terms. If you do not agree, please discontinue use of the site.</p>
          <h2>Definitions</h2>
          <p>&ldquo;Client,&rdquo; &ldquo;You,&rdquo; or &ldquo;Your&rdquo; refers to the person using this website and agreeing to these Terms. &ldquo;Company,&rdquo; &ldquo;We,&rdquo; &ldquo;Our,&rdquo; or &ldquo;Us&rdquo; refers to Ecoshift Corporation. These Terms, along with our Privacy Policy and Disclaimer, govern your use of the site in accordance with the laws of the Philippines.</p>
          <h2>Cookies</h2>
          <p>Our website uses cookies to improve functionality and enhance your browsing experience. By continuing to use our site, you consent to the use of cookies in line with our Privacy Policy.</p>
          <h2>Intellectual Property Rights</h2>
          <p>Unless otherwise stated, Ecoshift Corporation and/or its licensors own all intellectual property rights for material on this website. You may access and use content for personal purposes only, subject to the restrictions in these Terms. You may not republish, sell, or sub-license material from this website, reproduce or copy content for commercial purposes without permission, or redistribute our content without attribution.</p>
          <h2>User Content</h2>
          <p>If you submit content to our website, such as reviews, feedback, or other materials, you grant Ecoshift Corporation a non-exclusive license to use, reproduce, and adapt that content for business purposes. You agree not to post content that violates intellectual property rights of others, contains unlawful, offensive, or defamatory material, or is intended for commercial solicitation or spam. We reserve the right to remove any content we consider inappropriate.</p>
          <h2>Links to Our Website</h2>
          <p>You may link to our website as long as the link is not misleading or deceptive, does not imply sponsorship or endorsement without our consent, and fits within the context of your site. Ecoshift Corporation reserves the right to request the removal of any link to our website at its discretion.</p>
          <h2>Liability Disclaimer</h2>
          <p>We make reasonable efforts to keep the information on our website accurate and up to date, but we do not guarantee its completeness, reliability, or availability. To the extent permitted by law, Ecoshift Corporation is not liable for any loss or damage arising from use of our website or reliance on its content. Nothing in these Terms will limit or exclude liability for death or personal injury caused by negligence, liability for fraud or fraudulent misrepresentation, or obligations that cannot be excluded under applicable law.</p>
          <h2>Changes to These Terms</h2>
          <p>Ecoshift Corporation may amend these Terms from time to time. Continued use of the website after changes are posted means you accept the revised Terms.</p>
          <h2>Governing Law</h2>
          <p>These Terms are governed by and construed in accordance with the laws of the Philippines.</p>
        </div>
      </div>
    </div>
  )
}
