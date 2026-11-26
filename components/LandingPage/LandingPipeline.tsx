import React from 'react';

const STEPS = [
  { step: "01", title: "The Concept", desc: "Define your story, character, and visual theme. Our Director AI expands your vision into a structured shooting script." },
  { step: "02", title: "The Storyboard", desc: "Review and refine AI-generated scene descriptions. Set technical prompts and camera angles before filming begins." },
  { step: "03", title: "The Production", desc: "Our Producer Engine chains AI video generations together, maintaining character consistency throughout the film." }
];

export const LandingPipeline = () => {
  return (
    <section id="pipeline" className="py-20 md:py-32 px-4 sm:px-6 bg-gradient-to-b from-[#09090b] to-[#121214]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-12 md:mb-20">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase">The Production Pipeline.</h2>
          <p className="text-gray-400 text-sm md:text-base max-w-xl mx-auto">From concept to masterpiece in three intelligent stages.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          {STEPS.map((s, i) => (
            <div key={i} className="relative group text-center lg:text-left">
              <div className="text-5xl md:text-6xl font-black text-white/5 mb-4 md:mb-6 group-hover:text-indigo-500/10 transition-colors">{s.step}</div>
              <div className="space-y-3 md:space-y-4">
                <h3 className="text-xl md:text-2xl font-bold uppercase">{s.title}</h3>
                <p className="text-gray-400 text-sm md:text-base leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
