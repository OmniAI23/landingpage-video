import React from 'react';
import Link from 'next/link';

const BENEFITS = [
  "10 free video credits every month. No subscription required.",
  "High Resolution",
  "Priority Rendering"
];

export const LandingPricing = () => {
  return (
    <section id="pricing" className="py-20 md:py-32 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto rounded-[2rem] md:rounded-[3rem] bg-indigo-600 p-8 md:p-24 text-center space-y-6 md:space-y-8 relative overflow-hidden shadow-2xl shadow-indigo-600/40">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 -z-10"></div>
        <h2 className="text-3xl md:text-6xl font-black tracking-tight leading-tight text-white uppercase text-balance">Ready to start <br />your next film?</h2>
        <p className="max-w-xl mx-auto text-indigo-100 text-sm md:text-lg opacity-90 font-medium leading-relaxed">Secure your early bird access today. 10 free video credits every month. No subscription required.</p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link 
            href="/app"
            className="w-full sm:w-auto px-8 md:px-10 py-4 md:py-5 bg-white text-indigo-600 font-bold rounded-xl md:rounded-2xl hover:bg-gray-100 shadow-xl active:scale-95 transition-all text-sm md:text-base uppercase tracking-widest"
          >
            Get Started for Free
          </Link>
          <Link 
            href="/app"
            className="w-full sm:w-auto px-8 md:px-10 py-4 md:py-5 bg-black/20 text-white font-bold rounded-xl md:rounded-2xl border border-white/20 hover:bg-black/30 active:scale-95 transition-all text-sm md:text-base backdrop-blur-sm uppercase tracking-widest"
          >
            Sign In to Dashboard
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 pt-6 md:pt-8 text-[10px] md:text-sm">
          {BENEFITS.map((t, i) => (
              <div key={i} className="flex items-center gap-2 text-white font-bold uppercase tracking-tighter">
                  <svg className="w-4 h-4 text-white/60" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
                  {t}
              </div>
          ))}
        </div>
      </div>
    </section>
  );
};
