import type { Metadata } from 'next';
import Link from 'next/link';
import ServiceAreaSection from '@/components/service-area/service-area-section';
import { BreadcrumbSchema } from '@/components/schemas/breadcrumb-schema';
import { ServiceAreaSchema } from '@/components/schemas/service-schema';

export const metadata: Metadata = {
  title: 'Wallpaper Installation Miami & North Miami Beach — Service Areas',
  description:
    'Wallpaper installer serving Miami-Dade County, North Miami Beach, Sunny Isles Beach and Palm Beach. Residential & commercial wallpaper design and installation. Check your address and request a free estimate.',
  keywords:
    'wallpaper installation Miami, wallpaper installer Miami, wallpaper installation North Miami Beach, residential wallpaper installation, commercial wallpaper installation, wallpaper design and installation Miami, Sunny Isles wallpaper installer',
  alternates: { canonical: '/service-areas/' },
  openGraph: {
    title: 'Wallpaper Installation Service Areas — Barrera Wallpaper',
    description: 'Professional wallpaper installation across Miami-Dade County, Sunny Isles Beach and Palm Beach, FL.',
    url: '/service-areas/',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Barrera Wallpaper — wallpaper installation in Miami' }],
  },
};

const services = [
  {
    title: 'Residential Wallpaper Installation',
    body: 'Living rooms, bedrooms, feature walls and full homes across Miami-Dade — precise pattern matching, clean seams and careful site protection.',
    href: '/installation/',
  },
  {
    title: 'Commercial Wallpaper Installation',
    body: 'Offices, hospitality, retail and residential developments. After-hours scheduling available to minimize disruption.',
    href: '/services/',
  },
  {
    title: 'Wallpaper Design & Installation',
    body: 'From selecting SYSTEXX textiles or a custom AI-assisted design to measuring and installing — one team from concept to finish.',
    href: '/design/',
  },
];

export default function ServiceAreasPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Service Areas', url: '/service-areas/' },
        ]}
      />
      <ServiceAreaSchema />

      <ServiceAreaSection as="h1" />

      <section aria-labelledby="services-by-area" className="border-t border-gray-100 bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="services-by-area" className="mb-8 text-2xl font-light text-gray-900 sm:text-3xl">
            Wallpaper Installer in Miami &amp; North Miami Beach
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {services.map((s) => (
              <article key={s.title} className="rounded-2xl border border-gray-200 bg-white p-6">
                <h3 className="mb-2 text-lg font-medium text-gray-900">{s.title}</h3>
                <p className="mb-4 text-sm font-light leading-relaxed text-gray-600">{s.body}</p>
                <Link href={s.href} className="text-sm font-medium text-gray-900 underline underline-offset-4 hover:text-[#8a6d3b]">
                  Learn more<span className="sr-only"> about {s.title.toLowerCase()}</span>
                </Link>
              </article>
            ))}
          </div>
          <p className="mt-10 max-w-3xl text-sm font-light leading-relaxed text-gray-600">
            Explore local installation details for{' '}
            <Link href="/service-areas/miami/" className="font-medium text-gray-900 underline underline-offset-2">
              Miami
            </Link>
            ,{' '}
            <Link href="/service-areas/north-miami-beach/" className="font-medium text-gray-900 underline underline-offset-2">
              North Miami Beach
            </Link>
            ,{' '}
            <Link href="/service-areas/sunny-isles-beach/" className="font-medium text-gray-900 underline underline-offset-2">
              Sunny Isles Beach
            </Link>{' '}
            and{' '}
            <Link href="/service-areas/palm-beach/" className="font-medium text-gray-900 underline underline-offset-2">
              Palm Beach
            </Link>
            . You can also browse the{' '}
            <Link href="/catalog/" className="underline underline-offset-2">
              wallpaper catalog
            </Link>
            , estimate materials with the{' '}
            <Link href="/calculator/" className="underline underline-offset-2">
              wallpaper calculator
            </Link>{' '}
            or{' '}
            <Link href="/contact/" className="underline underline-offset-2">
              contact Oscar Barrera
            </Link>{' '}
            directly.
          </p>
        </div>
      </section>
    </>
  );
}
