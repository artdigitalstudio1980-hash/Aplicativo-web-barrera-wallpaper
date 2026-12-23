import type { Metadata } from 'next';
import { InstallationServiceSchema } from '@/components/schemas/service-schema';
import { FAQSchema } from '@/components/schemas/faq-schema';

export const metadata: Metadata = {
  title: 'Wallpaper Installation Miami — Residential & Commercial',
  description: 'Professional wallpaper installer in Miami & North Miami Beach. Residential and commercial wallpaper installation across Miami-Dade County, Sunny Isles Beach and Palm Beach. Request a free estimate.',
  keywords: 'wallpaper installation Miami, wallpaper installer Miami, wallpaper installation North Miami Beach, residential wallpaper installation, commercial wallpaper installation, wallpaper design and installation Miami',
  alternates: { canonical: '/installation/' },
  openGraph: {
    title: 'Wallpaper Installation Miami - Barrera Wallpaper',
    description: 'Residential & commercial wallpaper installation across Miami-Dade County, Sunny Isles Beach and Palm Beach, FL.',
    url: '/installation/',
    type: 'website',
  },
};

const faqQuestions = [
  {
    question: 'How long does wallpaper installation take?',
    answer: 'For a standard room, residential installation typically takes 1-3 days depending on room size and complexity. Commercial projects vary - we provide a timeline during the free consultation.',
  },
  {
    question: 'Do you prepare walls before installation?',
    answer: 'Yes, surface measurement and preparation are included in our service. We ensure walls are clean, smooth, and properly primed for the best results.',
  },
  {
    question: 'What warranty do you offer on installation?',
    answer: 'We offer a 2-year workmanship warranty on all our installations, covering any installation-related issues.',
  },
  {
    question: 'Do you offer after-hours commercial installation?',
    answer: 'Yes, we offer after-hours and weekend installation for commercial clients to minimize disruption to business operations.',
  },
  {
    question: 'What areas do you serve for installation?',
    answer: 'We install throughout the Greater Miami Area (Miami-Dade County), including North Miami Beach and Sunny Isles Beach, as well as Palm Beach. Check your address on our Service Areas map or contact us for projects outside these areas.',
  },
];

export default function InstallationLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <InstallationServiceSchema />
      <FAQSchema questions={faqQuestions} />
      {children}
    </>
  );
}
