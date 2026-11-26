import React from 'react';
import Link from 'next/link';

export const LandingHero = () => {
  return (
    <section className="relative pt-32 pb-16 md:pt-48 md:pb-32 px-4 sm:px-6 overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] md:w-[40%] md:h-[40%] bg-indigo-500/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[10%] right-[-10%] w-[60%] h-[60%] md:w-[40%] md:h-[40%] bg-purple-500/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="max-w-5xl mx-auto text-center space-y-6 md:space-y-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-indigo-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13.536 14.95a1 1 0 011.414 0l.707.707a1 1 0 01-1.414 1.414l-.707-.707a1 1 0 010-1.414zM16.121 17.243L19 18l-.757-2.879a1 1 0 00-1.939.505l.254.966-.966-.254a1 1 0 00-.505 1.939z"></path></svg>
          AI-Powered Film Studio
        </div>
        
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] md:leading-[0.95] px-2">
          Your AI Film Crew for <br className="hidden sm:block" />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Continuous Cinema.</span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-base md:text-xl text-gray-400 leading-relaxed px-4">
          The world's first cinematic production studio that chains AI context to create consistent, high-fidelity films from simple text prompts.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 pt-4 px-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
            <Link 
              href="/app"
              className="group relative w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl overflow-hidden shadow-2xl shadow-indigo-600/20 active:scale-95 transition-all"
            >
              <span className="relative flex items-center justify-center gap-2 text-base uppercase tracking-wide">
                Start Production 
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              </span>
            </Link>
            <a 
              href="#features"
              className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all text-base uppercase tracking-wide text-center"
            >
              Explore Studio
            </a>
          </div>
          <p className="text-sm text-gray-400 mt-4">
            10 free video credits every month. No subscription required.
          </p>
        </div>
      </div>
    </section>
  );
};
