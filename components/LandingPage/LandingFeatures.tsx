import React from 'react';

const FEATURES = [
  { 
    title: "Cinematic Intelligence", 
    desc: "Our Director Engine uses Gemini AI to turn prompts into professional shooting scripts with camera moves and lighting cues."
  },
  { 
    title: "Visual Continuity", 
    desc: "Proprietary seed-locking and frame extension technology keeps characters and environments consistent across scenes."
  },
  { 
    title: "Cinema-Grade Rendering", 
    desc: "High-fidelity video generation with photorealistic textures, natural lighting, and physics-aware movement."
  },
  { 
    title: "Safety First", 
    desc: "Multi-layered safety filters ensure every production is compliant while maintaining the highest artistic standards."
  },
  { 
    title: "Intuitive Workflow", 
    desc: "A streamlined production floor where you manage everything from storyboards to the final assembly."
  },
  { 
    title: "Pro Export", 
    desc: "Download high-bitrate MP4 files ready for professional editing suites and social distribution."
  }
];

export const LandingFeatures = () => {
  return (
    <section id="features" className="py-20 md:py-32 px-4 sm:px-6 bg-[#09090b]">
      <div className="max-w-7xl mx-auto space-y-12 md:space-y-20">
        <div className="max-w-2xl space-y-4 text-center md:text-left">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight uppercase">Built for the <br /><span className="text-indigo-400">Next Generation of Filmmaking.</span></h2>
          <p className="text-gray-400 text-base md:text-lg leading-relaxed">Everything you need to go from a 10-word idea to a high-fidelity cinematic sequence.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {FEATURES.map((f, i) => (
            <div key={i} className="p-6 md:p-8 bg-[#18181b] border border-white/5 rounded-2xl md:rounded-3xl hover:border-indigo-500/50 hover:bg-indigo-500/[0.02] transition-all group">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-white/5 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform text-indigo-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3 uppercase tracking-tight">{f.title}</h3>
              <p className="text-gray-400 text-sm md:text-base leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
