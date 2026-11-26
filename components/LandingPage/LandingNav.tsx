import React from 'react';
import Link from 'next/link';

export const LandingNav = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-white/5 bg-[#09090b]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        {/* Branding */}
        <Link href="/" className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-gradient-to-tr from-indigo-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg">
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white uppercase">
              Film<span className="text-purple-400">Director</span>
            </h1>
            <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">AI Film Crew</p>
          </div>
        </Link>
        
        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Features</a>
          <a href="#pipeline" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Workflow</a>
          <a href="#pricing" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Pricing</a>
          
          <div className="h-4 w-[1px] bg-white/10 mx-2"></div>

          <Link href="/app" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Sign In</Link>
          <Link href="/app" className="bg-white text-black px-6 py-2.5 rounded-full text-sm font-bold hover:bg-gray-200 transition-all">Get Started</Link>
        </div>

        {/* Mobile menu logic using pure CSS checkbox hack for SEO/Static performance */}
        <div className="md:hidden">
          <label htmlFor="menu-toggle" className="p-2 text-gray-400 cursor-pointer block">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
          </label>
        </div>
      </div>
      
      {/* Mobile Menu Overlay (CSS Powered) */}
      <input type="checkbox" id="menu-toggle" className="hidden peer" />
      <div className="hidden peer-checked:block md:hidden bg-[#18181b] border-b border-white/5 p-6 space-y-4 shadow-2xl">
        <a href="#features" className="block w-full text-left py-2 text-gray-400 font-medium border-b border-white/5">Features</a>
        <a href="#pipeline" className="block w-full text-left py-2 text-gray-400 font-medium border-b border-white/5">Workflow</a>
        <a href="#pricing" className="block w-full text-left py-2 text-gray-400 font-medium border-b border-white/5">Pricing</a>
        <Link href="/app" className="block w-full text-left py-2 text-gray-400 font-medium">Sign In</Link>
        <Link href="/app" className="block w-full py-4 bg-white text-black rounded-xl font-bold text-center">Get Started</Link>
      </div>
    </nav>
  );
};
