import JsonLdScript from '@/components/json-ld-script';
import { BUSINESS_LOCATION, PRIMARY_SERVICE_REGION, SERVICE_LOCATIONS } from '@/lib/service-area';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://barrerawallpaper.com';

/** Verified service areas (see lib/service-area.ts). Do not add unconfirmed locations. */
export const AREA_SERVED = [
  {
    '@type': 'AdministrativeArea',
    name: 'Miami-Dade County, FL',
    sameAs: 'https://en.wikipedia.org/wiki/Miami-Dade_County,_Florida',
  },
  ...SERVICE_LOCATIONS.map((l) => ({
    '@type': 'City',
    name: l.name,
    geo: { '@type': 'GeoCoordinates', latitude: l.lat, longitude: l.lng },
  })),
];

export function ServiceAreaSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${baseUrl}/service-areas/#service`,
    name: 'Wallpaper Installation in Miami-Dade County & Palm Beach',
    serviceType: 'Wallpaper Installation',
    description:
      'Residential and commercial wallpaper design and installation serving the Greater Miami Area (Miami-Dade County), North Miami Beach, Sunny Isles Beach and Palm Beach, FL.',
    url: `${baseUrl}/service-areas/`,
    provider: { '@id': `${baseUrl}/#organization` },
    areaServed: AREA_SERVED,
    hasMap: `${baseUrl}/service-area.kml`,
    availableChannel: {
      '@type': 'ServiceChannel',
      servicePhone: { '@type': 'ContactPoint', telephone: BUSINESS_LOCATION.phone, contactType: 'customer service' },
      serviceUrl: `${baseUrl}/installation/`,
    },
    spatialCoverage: {
      '@type': 'Place',
      name: PRIMARY_SERVICE_REGION.label,
    },
  };

  return <JsonLdScript data={schema} />;
}

export function InstallationServiceSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${baseUrl}/installation/#service`,
    name: 'Professional Wallpaper Installation',
    description: 'Expert wallpaper installation services for residential and commercial spaces in Miami-Dade County (Greater Miami Area), Sunny Isles Beach and Palm Beach, FL.',
    url: `${baseUrl}/installation/`,
    provider: { '@id': `${baseUrl}/#organization` },
    areaServed: AREA_SERVED,
    serviceType: 'Wallpaper Installation',
    category: ['Residential Installation', 'Commercial Installation'],
    offers: [
      {
        '@type': 'Offer',
        name: 'Residential Wallpaper Installation',
        description: 'Professional installation for homes including surface preparation, precision installation, and cleanup.',
        price: '0',
        priceCurrency: 'USD',
        priceSpecification: {
          '@type': 'PriceSpecification',
          price: '0',
          priceCurrency: 'USD',
          description: 'Custom quote based on project scope',
        },
      },
      {
        '@type': 'Offer',
        name: 'Commercial Wallpaper Installation',
        description: 'Specialized installation for offices, hotels, restaurants, and retail spaces.',
        price: '0',
        priceCurrency: 'USD',
        priceSpecification: {
          '@type': 'PriceSpecification',
          price: '0',
          priceCurrency: 'USD',
          description: 'Custom quote based on project scope',
        },
      },
    ],
  };

  return <JsonLdScript data={schema} />;
}

export function DesignServiceSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Custom Wallpaper Design Service',
    description: 'AI-powered wallpaper generation, custom design consultation, and custom printing services.',
    provider: { '@id': `${baseUrl}/#organization` },
    serviceType: 'Custom Wallpaper Design',
    category: ['AI Wallpaper Generation', 'Custom Design Consultation', 'Custom Printing'],
  };

  return <JsonLdScript data={schema} />;
}
