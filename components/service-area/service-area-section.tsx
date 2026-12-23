'use client';

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useInView } from 'react-intersection-observer';
import { MapPin, MessageCircle, CheckCircle2, XCircle, Info, Loader2, Download, ExternalLink, Search } from 'lucide-react';
import { useLocale } from '@/components/locale-context';
import {
  BUSINESS_LOCATION,
  BUSINESS_FULL_ADDRESS,
  SERVICE_LOCATIONS,
  PRIMARY_SERVICE_REGION,
  WHATSAPP_ESTIMATE_URL,
  GOOGLE_MAPS_BUSINESS_URL,
  checkServiceArea,
  type ServiceAreaStatus,
} from '@/lib/service-area';

const ServiceAreaMap = dynamic(() => import('./service-area-map'), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

function MapSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gray-100 text-sm text-gray-500" aria-hidden="true">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading map…
    </div>
  );
}

const copy = {
  en: {
    eyebrow: 'Miami-Dade · North Miami Beach · Sunny Isles · Palm Beach',
    title: 'Wallpaper Installation Service Areas',
    intro:
      'Barrera Wallpaper provides residential and commercial wallpaper installation throughout the Greater Miami Area (Miami-Dade County), with additional service in Sunny Isles Beach and Palm Beach. Check your address below or tap the map.',
    checkLabel: 'Check if your property is in our service area',
    placeholder: 'Address, city or ZIP code (e.g. 33160)',
    checkBtn: 'Check',
    checking: 'Checking…',
    mapHint: 'Tip: tap or click anywhere on the map to check a location.',
    inside: 'Great news — this location is inside our primary service area.',
    near: (loc?: string) => `This location is near ${loc}, one of our listed service locations. Contact us to confirm availability.`,
    outside: 'This location appears to be outside our standard service area. Contact us — we may still be able to help with your project.',
    notFound: 'We could not find that location. Try a full address or a ZIP code.',
    error: 'The location checker is temporarily unavailable. Please contact us directly.',
    fromBase: (km: number) => `≈ ${km} km (${Math.round(km * 0.621371 * 10) / 10} mi) from our North Miami Beach base.`,
    areasTitle: 'Areas we serve',
    primary: 'Primary region',
    listed: 'Listed service locations',
    cta: 'Request a Free Estimate',
    whatsapp: 'WhatsApp Us',
    kml: 'Download service area (KML)',
    gmaps: 'Open in Google Maps',
    mapLabel: 'Interactive map of Barrera Wallpaper service areas in Miami-Dade County and Palm Beach, Florida',
    disclaimer: 'Service boundaries are indicative. Final availability is confirmed when we schedule your estimate.',
  },
  es: {
    eyebrow: 'Miami-Dade · North Miami Beach · Sunny Isles · Palm Beach',
    title: 'Áreas de Servicio de Instalación de Papel Tapiz',
    intro:
      'Barrera Wallpaper ofrece instalación residencial y comercial de papel tapiz en todo el Gran Miami (Condado Miami-Dade), con servicio adicional en Sunny Isles Beach y Palm Beach. Verifica tu dirección o toca el mapa.',
    checkLabel: 'Verifica si tu propiedad está en nuestra área de servicio',
    placeholder: 'Dirección, ciudad o código postal (ej. 33160)',
    checkBtn: 'Verificar',
    checking: 'Verificando…',
    mapHint: 'Consejo: toca o haz clic en cualquier punto del mapa para verificar una ubicación.',
    inside: '¡Excelente! Esta ubicación está dentro de nuestra área principal de servicio.',
    near: (loc?: string) => `Esta ubicación está cerca de ${loc}, una de nuestras ubicaciones de servicio. Contáctanos para confirmar disponibilidad.`,
    outside: 'Esta ubicación parece estar fuera de nuestra área de servicio estándar. Contáctanos — aún podríamos ayudarte con tu proyecto.',
    notFound: 'No encontramos esa ubicación. Intenta con una dirección completa o un código postal.',
    error: 'El verificador no está disponible temporalmente. Contáctanos directamente.',
    fromBase: (km: number) => `≈ ${km} km (${Math.round(km * 0.621371 * 10) / 10} mi) desde nuestra base en North Miami Beach.`,
    areasTitle: 'Áreas que atendemos',
    primary: 'Región principal',
    listed: 'Ubicaciones de servicio',
    cta: 'Solicita un Estimado Gratis',
    whatsapp: 'Escríbenos por WhatsApp',
    kml: 'Descargar área de servicio (KML)',
    gmaps: 'Abrir en Google Maps',
    mapLabel: 'Mapa interactivo de las áreas de servicio de Barrera Wallpaper en el Condado Miami-Dade y Palm Beach, Florida',
    disclaimer: 'Los límites del servicio son indicativos. La disponibilidad final se confirma al agendar tu estimado.',
  },
};

type CheckState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'result'; status: ServiceAreaStatus; nearestLocation?: string; distanceFromBaseKm: number; label?: string }
  | { kind: 'error'; reason: 'notFound' | 'error' | 'invalid'; message?: string };

type Props = {
  /** Heading level for the section title (h1 on the dedicated page, h2 elsewhere). */
  as?: 'h1' | 'h2';
  estimateHref?: string;
};

export default function ServiceAreaSection({ as = 'h2', estimateHref = '/installation/#request-estimate' }: Props) {
  const { locale } = useLocale();
  const t = copy[locale === 'es' ? 'es' : 'en'];
  const Heading = as;

  const { ref: mapWrapRef, inView: mapVisible } = useInView({ triggerOnce: true, rootMargin: '200px' });
  const [query, setQuery] = useState('');
  const [state, setState] = useState<CheckState>({ kind: 'idle' });
  const [point, setPoint] = useState<{ lat: number; lng: number; inside: boolean } | null>(null);

  const handlePick = useCallback((lat: number, lng: number) => {
    const r = checkServiceArea(lat, lng);
    setPoint({ lat, lng, inside: r.status === 'inside' });
    setState({ kind: 'result', ...r });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 3) {
      setState({ kind: 'error', reason: 'notFound' });
      return;
    }
    setState({ kind: 'loading' });
    try {
      const res = await fetch('/api/service-area/check/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 404) return setState({ kind: 'error', reason: 'notFound' });
      if (res.status === 400) return setState({ kind: 'error', reason: 'invalid', message: data?.error });
      if (!res.ok || !data?.success) return setState({ kind: 'error', reason: 'error' });
      setPoint({ lat: data.lat, lng: data.lng, inside: data.status === 'inside' });
      setState({
        kind: 'result',
        status: data.status,
        nearestLocation: data.nearestLocation,
        distanceFromBaseKm: data.distanceFromBaseKm,
        label: typeof data.label === 'string' ? data.label : undefined,
      });
    } catch {
      setState({ kind: 'error', reason: 'error' });
    }
  };

  const primaryLocations = SERVICE_LOCATIONS.filter((l) => l.inPrimaryRegion);
  const extraLocations = SERVICE_LOCATIONS.filter((l) => !l.inPrimaryRegion);

  return (
    <section id="service-areas" aria-labelledby="service-areas-title" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6d3b]">{t.eyebrow}</p>
          <Heading id="service-areas-title" className="text-3xl font-light tracking-tight text-gray-900 sm:text-4xl">
            {t.title}
          </Heading>
          <p className="mt-4 text-base font-light leading-relaxed text-gray-600">{t.intro}</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Map */}
          <div className="lg:col-span-3">
            <div
              ref={mapWrapRef}
              className="relative h-[360px] overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 sm:h-[460px]"
            >
              {mapVisible ? <ServiceAreaMap point={point} onPick={handlePick} ariaLabel={t.mapLabel} /> : <MapSkeleton />}
            </div>
            <p className="mt-2 text-xs text-gray-500">{t.mapHint}</p>
          </div>

          {/* Checker + info */}
          <div className="space-y-6 lg:col-span-2">
            <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-gray-50 p-5" noValidate>
              <label htmlFor="service-area-query" className="mb-2 block text-sm font-medium text-gray-900">
                {t.checkLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="service-area-query"
                  type="text"
                  inputMode="text"
                  autoComplete="street-address"
                  maxLength={120}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.placeholder}
                  className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/20"
                />
                <button
                  type="submit"
                  disabled={state.kind === 'loading'}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {state.kind === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
                  {state.kind === 'loading' ? t.checking : t.checkBtn}
                </button>
              </div>

              <div aria-live="polite" className="mt-3 min-h-[1.5rem] text-sm">
                {state.kind === 'result' && (
                  <div
                    className={`flex gap-2 rounded-lg p-3 ${
                      state.status === 'inside'
                        ? 'bg-green-50 text-green-900'
                        : state.status === 'near-listed-location'
                        ? 'bg-amber-50 text-amber-900'
                        : 'bg-red-50 text-red-900'
                    }`}
                  >
                    {state.status === 'inside' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    ) : state.status === 'near-listed-location' ? (
                      <Info className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    )}
                    <div>
                      {state.label && <p className="mb-1 text-xs opacity-75">{state.label}</p>}
                      <p>
                        {state.status === 'inside'
                          ? t.inside
                          : state.status === 'near-listed-location'
                          ? t.near(state.nearestLocation)
                          : t.outside}
                      </p>
                      <p className="mt-1 text-xs opacity-75">{t.fromBase(state.distanceFromBaseKm)}</p>
                    </div>
                  </div>
                )}
                {state.kind === 'error' && (
                  <p className="rounded-lg bg-gray-100 p-3 text-gray-700">
                    {state.reason === 'error' ? t.error : state.reason === 'invalid' && state.message ? state.message : t.notFound}
                  </p>
                )}
              </div>
            </form>

            <div className="rounded-2xl border border-gray-200 p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-900">{t.areasTitle}</h3>
              <p className="text-xs uppercase tracking-wider text-gray-500">{t.primary}</p>
              <p className="mb-2 text-sm text-gray-900">{PRIMARY_SERVICE_REGION.label}</p>
              <ul className="mb-3 flex flex-wrap gap-2">
                {primaryLocations.map((l) => (
                  <li key={l.id} className="rounded-full bg-[#f7f3eb] px-3 py-1 text-xs text-[#7c6236]">
                    {l.name}
                  </li>
                ))}
              </ul>
              <p className="text-xs uppercase tracking-wider text-gray-500">{t.listed}</p>
              <ul className="mb-4 flex flex-wrap gap-2">
                {extraLocations.map((l) => (
                  <li key={l.id} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                    {l.name}
                  </li>
                ))}
              </ul>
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
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link
                href={estimateHref}
                className="inline-flex flex-1 items-center justify-center rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
              >
                {t.cta}
              </Link>
              <a
                href={WHATSAPP_ESTIMATE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1f7a4d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#17603c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1f7a4d] focus-visible:ring-offset-2"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {t.whatsapp}
              </a>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
              <a href="/service-area.kml" download className="inline-flex items-center gap-1 hover:text-gray-900">
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> {t.kml}
              </a>
              <a href={GOOGLE_MAPS_BUSINESS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-gray-900">
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> {t.gmaps}
              </a>
            </div>
            <p className="text-xs text-gray-400">{t.disclaimer}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
