import React from 'react';
import Link from 'next/link';

export const LandingFooter = () => {
  return (
    <footer className="py-16 md:py-20 px-4 sm:px-6 border-t border-white/5 bg-[#09090b]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 md:gap-12">
        <div className="space-y-4 text-center md:text-left flex flex-col items-center md:items-start">
           <div className="flex items-center space-x-3">
              <div className="h-8 w-8 bg-gradient-to-tr from-indigo-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg">
                  <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
              </div>
              <h1 className="text-lg font-bold tracking-tight text-white uppercase">Film<span className="text-purple-400">Director</span></h1>
          </div>
          <p className="text-gray-500 text-sm max-w-xs leading-relaxed mt-2 font-medium">
            Transforming imagination into high-fidelity cinematic sequences with AI.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-6 md:gap-12 text-[10px] md:text-sm font-bold text-gray-500 uppercase tracking-widest">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#pipeline" className="hover:text-white transition-colors">Workflow</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <Link href="/app" className="hover:text-white transition-colors">Support</Link>
        </div>
      </div>
      <div className="max-w-7xl mx-auto text-center pt-16 md:pt-20 border-t border-white/5 mt-16">
         <p className="text-[10px] text-gray-600 uppercase tracking-widest font-bold">© {new Date().getFullYear()} Film Director Pro Studio.</p>
      </div>
    </footer>
  );
};
