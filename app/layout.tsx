import React from 'react';
import './globals.css';

const APP_URL = 'https://filmdirector.co';

export const metadata = {
  title: 'FilmDirector | AI Cinematic Video Generator & Film Creation Studio',
  description: 'Create cinematic videos from text with FilmDirector. Get 10 free video credits every month. No subscription required. AI-powered film studio with character consistency.',
  metadataBase: new URL(APP_URL),
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'FilmDirector | AI Cinematic Video Generator & Film Creation Studio',
    description: 'Create cinematic videos from text with FilmDirector. Get 10 free video credits every month. No subscription required. AI-powered film studio with character consistency.',
    url: APP_URL,
    siteName: 'FilmDirector',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FilmDirector | AI Cinematic Video Generator & Film Creation Studio',
    description: 'Create cinematic videos from text with FilmDirector. Get 10 free video credits every month. No subscription required. AI-powered film studio with character consistency.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "FilmDirector",
    "url": APP_URL,
    "description": "Create cinematic, high-fidelity videos from text using an AI-powered film studio with character consistency and storyboarding.",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "description": "Includes 10 free video credits per month. No subscription required."
    }
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "FilmDirector",
    "url": APP_URL,
    "logo": `${APP_URL}/favicon.svg`
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Is FilmDirector free?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. FilmDirector gives you 10 free video credits every month. No subscription is required."
        }
      },
      {
        "@type": "Question",
        "name": "Do I need a subscription?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No. FilmDirector uses a credit-based system. You only use credits when generating videos."
        }
      }
    ]
  };

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="manifest" href="/manifest.json" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
