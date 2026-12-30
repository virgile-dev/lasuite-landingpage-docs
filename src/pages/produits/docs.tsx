import { LayoutProducts } from '@/components/LayoutProducts'
import { useRouter } from 'next/router'
import docsContent from '@/content/products/docs.json'
import { BlockHero, BlockFAQ } from '@/components/content-blocks'
import { ProductsFooter } from '@/components/content-blocks'
import FadeInSection from '@/components/FadeInSection'
import Features from '@/components/content-blocks/Features'
import Testimonials from '@/components/content-blocks/Testimonials'
import FAQLinks from '@/components/content-blocks/FAQLinks'
import Decisions from '@/components/content-blocks/Decisions'
import CTA from '@/components/content-blocks/CTA'
import SingleVersion from '@/components/content-blocks/SingleVersion'
import TemplateLinks from '@/components/content-blocks/TemplateLinks'
import WhenToUse from '@/components/content-blocks/WhenToUse'
import Upcoming from '@/components/content-blocks/Upcoming'
import Guarantees from '@/components/content-blocks/Guarantees'
import { MaintenanceAlert } from '@/components/MaintenanceAlert'
import {
  getStatusBannerStaticProps,
  type StatusBannerPageProps,
} from '@/cms/getStatusBanner'

export const getStaticProps = getStatusBannerStaticProps('docs')

export default function DocsPage({ statusBanner }: StatusBannerPageProps) {
  const { locale = 'fr' } = useRouter()
  const content: any = docsContent as any
  const product = content.global
  const localized = content[locale] || content['fr']

  return (
    <LayoutProducts
      title={
        localized?.title ||
        content['fr']?.title ||
        content.global?.title ||
        'Docs'
      }
      productContent={content}
      locale={locale}
      statusBanner={statusBanner}
    >
      <h1 className="sr-only">{content.global?.title}</h1>
      <FadeInSection>
        <BlockHero productContent={localized} slug={product.slug} />
      </FadeInSection>
      <FadeInSection>
        <SingleVersion {...localized.single_version} />
      </FadeInSection>
      <FadeInSection threshold={0}>
        <Features productContentFeatures={localized.features}>
          <TemplateLinks {...localized.templates} />
        </Features>
      </FadeInSection>
      <FadeInSection threshold={0}>
        <Features productContentFeatures={localized.ai} background="brand" />
      </FadeInSection>
      <FadeInSection>
        <Testimonials
          testimonials={localized.testimonials || []}
          startWithFirst
        />
      </FadeInSection>
      <FadeInSection>
        <WhenToUse {...localized.when_to_use} />
      </FadeInSection>
      <FadeInSection>
        <Upcoming {...localized.upcoming} />
      </FadeInSection>
      <FadeInSection className="md:pt-[120px]">
        <BlockFAQ {...localized.faq} />
      </FadeInSection>
      <FadeInSection className="pb-12 md:pb-[120px]">
        <FAQLinks links={localized.faq?.links} />
      </FadeInSection>
      <FadeInSection>
        <CTA {...localized.cta} />
      </FadeInSection>
      <FadeInSection>
        <Decisions {...localized.decisions} />
      </FadeInSection>
      <FadeInSection>
        <Guarantees {...localized.guarantees} />
      </FadeInSection>
      <FadeInSection>
        <ProductsFooter productContent={localized} slug={product.slug} />
      </FadeInSection>
      <MaintenanceAlert />
    </LayoutProducts>
  )
}
