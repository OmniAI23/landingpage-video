import React from 'react';
import { LandingNav } from '../components/LandingPage/LandingNav';
import { LandingHero } from '../components/LandingPage/LandingHero';
import { LandingFeatures } from '../components/LandingPage/LandingFeatures';
import { LandingPipeline } from '../components/LandingPage/LandingPipeline';
import { LandingPricing } from '../components/LandingPage/LandingPricing';
import { LandingFAQ } from '../components/LandingPage/LandingFAQ';
import { LandingFooter } from '../components/LandingPage/LandingFooter';

// FORCE STATIC RENDERING (Pure HTML for SEO)
export const dynamic = 'force-static';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-white selection:bg-indigo-500/30 overflow-x-hidden font-sans antialiased">
      <LandingNav />
      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingPipeline />
        <LandingPricing />
        <LandingFAQ />
      </main>
      <LandingFooter />
    </div>
  );
}
