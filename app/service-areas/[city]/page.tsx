import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, MessageCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import {
  BUSINESS_LOCATION,
  BUSINESS_FULL_ADDRESS,
  SERVICE_LOCATIONS,
  WHATSAPP_ESTIMATE_URL,
} from '@/lib/service-area';
import { BreadcrumbSchema } from '@/components/schemas/breadcrumb-schema';
import { FAQSchema } from '@/components/schemas/faq-schema';
import JsonLdScript from '@/components/json-ld-script';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://barrerawallpaper.com';

type CityPageConfig = {
  slug: string;
  city: string;
  title: string;
  description: string;
  keywords: string;
  h1: string;
  lead: string;
  coverageNote: string;
  highlights: string[];
  faqs: Array<{ question: string; answer: string }>;
};

const CITY_PAGES: Record<string, CityPageConfig> = {
  miami: {
    slug: 'miami',
    city: 'Miami, FL',
    title: 'Wallpaper Installation Miami, FL — Residential & Commercial Installer',
    description:
      'Professional wallpaper installer in Miami, FL. Residential and commercial wallpaper installation, luxury silk, grasscloth, murals & SYSTEXX glass textiles by Oscar Barrera. Request a free estimate.',
    keywords:
      'wallpaper installation Miami, wallpaper installer Miami, residential wallpaper installation Miami, commercial wallpaper installation Miami, wallpaper design and installation Miami, luxury wallpaper Miami',
    h1: 'Wallpaper Installation in Miami, FL',
    lead:
      'Barrera Wallpaper delivers precision residential and commercial wallpaper installation across the Greater Miami Area (Miami-Dade County). Led by Oscar Barrera, we handle delicate designer wallcoverings, custom murals, and German-engineered SYSTEXX glass fiber textiles.',
    coverageNote:
      'Miami is inside our primary Miami-Dade County service area, with direct scheduling from our North Miami Beach base.',
    highlights: [
      'Precision pattern matching and clean double-cut seams on silk, linen, grasscloth, vinyl, and murals',
      'Moisture-aware wall preparation and priming suited for South Florida humidity',
      'Residential condos, single-family homes, offices, hospitality, and retail spaces',
      'German-engineered SYSTEXX glass fiber wallcoverings with A2 fire rating and durability',
    ],
    faqs: [
      {
        question: 'How do I get a wallpaper installation quote in Miami?',
        answer:
          'Share your wall dimensions or architectural plans and the wallpaper specification (roll width, length, and pattern repeat) via our online form or WhatsApp for a free estimate.',
      },
      {
        question: 'Do you install designer wallpaper supplied by my interior designer?',
        answer:
          'Yes. We regularly partner with Miami interior designers, builders, and homeowners to install client-supplied luxury wallcoverings as well as our curated SYSTEXX collections.',
      },
      {
        question: 'Do you offer commercial wallpaper installation in Miami?',
        answer:
          'Yes. We install commercial-grade wallcoverings for offices, hotels, showrooms, and restaurants across Miami-Dade, with after-hours scheduling available.',
      },
    ],
  },
  'north-miami-beach': {
    slug: 'north-miami-beach',
    city: 'North Miami Beach, FL',
    title: 'Wallpaper Installation North Miami Beach, FL — Local Wallpaper Installer',
    description:
      'Local wallpaper installation in North Miami Beach, FL by Oscar Barrera (3660 NE 166th St). Residential & commercial wallcovering installation, priming, and custom design. Free estimates.',
    keywords:
      'wallpaper installation North Miami Beach, wallpaper installer North Miami Beach, residential wallpaper installation North Miami Beach, commercial wallpaper installer 33160',
    h1: 'Wallpaper Installation in North Miami Beach, FL',
    lead:
      'Based right in North Miami Beach (33160), Barrera Wallpaper provides fast-response on-site measurements, wall preparation guidance, and precision wallpaper installation for homes, condos, and businesses.',
    coverageNote:
      'North Miami Beach is our home base — ideal for quick site visits, material consultations, and flexible scheduling.',
    highlights: [
      'Local master installer headquartered in North Miami Beach (33160)',
      'Full-home, accent wall, powder room, and condo wallcovering installations',
      'Specialty handling for high-repeat patterns, window recesses, and architectural niches',
      'Commercial wallcoverings and SYSTEXX glass textiles for local offices and retail',
    ],
    faqs: [
      {
        question: 'Where is Barrera Wallpaper located in North Miami Beach?',
        answer:
          'Our business address is 3660 NE 166th St Apt 203, North Miami Beach, FL 33160. Contact us by phone or WhatsApp to schedule an on-site estimate.',
      },
      {
        question: 'How should walls be prepared before wallpaper installation?',
        answer:
          'Walls should be Level 4 or 5 smooth, clean, dry, and primed with a proper wallpaper primer. During your estimate we review wall readiness so the adhesive bonds cleanly in Florida humidity.',
      },
    ],
  },
  'sunny-isles-beach': {
    slug: 'sunny-isles-beach',
    city: 'Sunny Isles Beach, FL',
    title: 'Wallpaper Installation Sunny Isles Beach, FL — Luxury Condo Installer',
    description:
      'Professional wallpaper installer serving Sunny Isles Beach, FL. High-rise condo and luxury residential wallpaper installation by Oscar Barrera. Precision seams and clean workspaces.',
    keywords:
      'wallpaper installation Sunny Isles Beach, wallpaper installer Sunny Isles, luxury condo wallpaper installation Sunny Isles Beach, residential wallpaper Sunny Isles',
    h1: 'Wallpaper Installation in Sunny Isles Beach, FL',
    lead:
      'Minutes from our North Miami Beach base, we specialize in luxury high-rise condominium and residential wallpaper installations throughout Sunny Isles Beach — with clean job sites, elevator/building coordination, and flawless finishes.',
    coverageNote:
      'Sunny Isles Beach is inside our primary Miami-Dade County service area, just minutes from our base.',
    highlights: [
      'Experienced with luxury oceanfront condominiums and building access protocols',
      'Clean, dust-conscious installation protecting floors, millwork, and furnishings',
      'Expert installation of silk, grasscloth, metallic, custom mural, and SYSTEXX wallcoverings',
      'Direct collaboration with interior designers and general contractors',
    ],
    faqs: [
      {
        question: 'Do you install wallpaper in Sunny Isles Beach high-rise condos?',
        answer:
          'Yes. We regularly work in Sunny Isles Beach residences and coordinate scheduling with property management and interior design teams.',
      },
      {
        question: 'Can you install delicate luxury wallcoverings like silk or grasscloth?',
        answer:
          'Yes. Specialty natural textiles, silk, and high-repeat European wallcoverings are our core specialty.',
      },
    ],
  },
  'palm-beach': {
    slug: 'palm-beach',
    city: 'Palm Beach, FL',
    title: 'Wallpaper Installation Palm Beach, FL — Luxury Residential & Commercial',
    description:
      'Luxury wallpaper installation serving Palm Beach, FL by Barrera Wallpaper. Master installation for fine residences, designer wallcoverings, murals, and commercial spaces. Request a free estimate.',
    keywords:
      'wallpaper installation Palm Beach, wallpaper installer Palm Beach, luxury wallpaper installation Palm Beach FL, residential wallpaper installer Palm Beach',
    h1: 'Wallpaper Installation in Palm Beach, FL',
    lead:
      'Barrera Wallpaper extends our master wallcovering installation services to Palm Beach for luxury residential estates, designer projects, and select commercial spaces.',
    coverageNote:
      'Palm Beach is one of our listed service locations. Contact us with your project scope and timeline to confirm scheduling availability.',
    highlights: [
      'Owner-led precision installation for luxury estates and custom residences',
      'Installation of fine European and designer wallcoverings, murals, and SYSTEXX textiles',
      'Detailed planning from architectural elevations and material schedules',
      'Clear per-square-foot estimates with transparent scope and site readiness standards',
    ],
    faqs: [
      {
        question: 'How do I schedule wallpaper installation in Palm Beach?',
        answer:
          'Send your project plans or room dimensions via our estimate form or WhatsApp. We confirm availability for Palm Beach projects and provide a clear written estimate.',
      },
      {
        question: 'Do you work with interior designers and builders in Palm Beach?',
        answer:
          'Yes. We work directly from designer wallpaper schedules and architectural elevations for seamless on-site execution.',
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(CITY_PAGES).map((city) => ({ city }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const cfg = CITY_PAGES[city];
  if (!cfg) return {};
  return {
    title: cfg.title,
    description: cfg.description,
    keywords: cfg.keywords,
    alternates: { canonical: `/service-areas/${cfg.slug}/` },
    openGraph: {
      title: `${cfg.title} | Barrera Wallpaper`,
      description: cfg.description,
      url: `/service-areas/${cfg.slug}/`,
      type: 'website',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: `${cfg.h1} — Barrera Wallpaper` }],
    },
  };
}

export default async function CityServiceAreaPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const cfg = CITY_PAGES[city];
  if (!cfg) notFound();

  const loc = SERVICE_LOCATIONS.find((l) => l.id === cfg.slug);
  const otherCities = Object.values(CITY_PAGES).filter((c) => c.slug !== cfg.slug);

  const cityServiceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${baseUrl}/service-areas/${cfg.slug}/#service`,
    name: cfg.h1,
    serviceType: 'Wallpaper Installation',
    description: cfg.description,
    url: `${baseUrl}/service-areas/${cfg.slug}/`,
    provider: { '@id': `${baseUrl}/#organization` },
    areaServed: {
      '@type': 'City',
      name: cfg.city,
      ...(loc ? { geo: { '@type': 'GeoCoordinates', latitude: loc.lat, longitude: loc.lng } } : {}),
    },
    hasMap: `${baseUrl}/service-area.kml`,
  };

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: 'Service Areas', url: '/service-areas/' },
          { name: cfg.city, url: `/service-areas/${cfg.slug}/` },
        ]}
      />
      <JsonLdScript data={cityServiceSchema} />
      <FAQSchema questions={cfg.faqs} />

      <section className="bg-gradient-to-br from-gray-900 via-gray-800 to-black py-20 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#e8d5b0]">
            Barrera Wallpaper &middot; {cfg.city}
          </p>
          <h1 className="text-4xl font-light tracking-tight sm:text-5xl">{cfg.h1}</h1>
          <p className="mt-5 max-w-3xl text-lg font-light leading-relaxed text-gray-300">{cfg.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/installation/#request-estimate"
              className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-gray-100"
            >
              Request a Free Estimate
            </Link>
            <a
              href={WHATSAPP_ESTIMATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1f7a4d] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#17603c]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Oscar Barrera
            </a>
            <Link
              href="/service-areas/"
              className="inline-flex items-center justify-center rounded-lg border border-white/30 px-5 py-3 text-sm font-light text-white transition hover:bg-white/10"
            >
              View Interactive Service Map
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="space-y-6 lg:col-span-2">
            <h2 className="text-2xl font-light text-gray-900">
              Residential &amp; Commercial Wallcovering Services in {cfg.city}
            </h2>
            <p className="text-sm leading-relaxed text-gray-600">{cfg.coverageNote}</p>
            <ul className="space-y-3">
              {cfg.highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-gray-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#8a6d3b]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4">
              <h3 className="mb-4 text-xl font-light text-gray-900">Frequently Asked Questions</h3>
              <div className="space-y-4">
                {cfg.faqs.map((faq) => (
                  <div key={faq.question} className="rounded-xl border border-gray-200 p-4">
                    <h4 className="text-sm font-semibold text-gray-900">{faq.question}</h4>
                    <p className="mt-1.5 text-sm font-light leading-relaxed text-gray-600">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-900">
                Contact Barrera Wallpaper
              </h3>
              <address className="flex items-start gap-2 text-sm not-italic text-gray-600">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span>
                  <strong className="font-medium text-gray-900">Barrera Wallpaper</strong>
                  <br />
                  {BUSINESS_FULL_ADDRESS}
                  <br />
                  <a href={`tel:${BUSINESS_LOCATION.phone}`} className="underline-offset-2 hover:underline">
                    {BUSINESS_LOCATION.phoneDisplay}
                  </a>
                </span>
              </address>
              <div className="mt-4 flex flex-col gap-2 text-sm">
                <Link href="/catalog/" className="inline-flex items-center justify-between text-gray-800 hover:text-[#8a6d3b]">
                  Browse Wallpaper Catalog <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link href="/calculator/" className="inline-flex items-center justify-between text-gray-800 hover:text-[#8a6d3b]">
                  Wallpaper Roll Calculator <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link href="/design/" className="inline-flex items-center justify-between text-gray-800 hover:text-[#8a6d3b]">
                  Custom Wallpaper Design <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-900">
                Other Service Areas
              </h3>
              <ul className="space-y-2 text-sm">
                {otherCities.map((other) => (
                  <li key={other.slug}>
                    <Link
                      href={`/service-areas/${other.slug}/`}
                      className="text-gray-700 underline-offset-2 hover:text-black hover:underline"
                    >
                      Wallpaper Installation in {other.city}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
