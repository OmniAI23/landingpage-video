import React from 'react';

const FAQS = [
  {
    question: "Is FilmDirector free?",
    answer: "Yes. FilmDirector gives you 10 free video credits every month. No subscription is required."
  },
  {
    question: "Do I need a subscription?",
    answer: "No. FilmDirector uses a credit-based system. You only use credits when generating videos."
  },
  {
    question: "How does character consistency work?",
    answer: "FilmDirector chains context, seed-locking, and visual references across every scene so your characters and environments stay consistent throughout the film."
  },
  {
    question: "Can I download my videos?",
    answer: "Yes, you can export and download your finished films as high-bitrate MP4 files, ready for professional editing or social sharing."
  }
];

export const LandingFAQ = () => {
  return (
    <section id="faq" className="py-20 md:py-32 px-4 sm:px-6 bg-[#09090b]">
      <div className="max-w-3xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-white">Frequently Asked <span className="text-indigo-400">Questions.</span></h2>
          <p className="text-gray-400 text-base md:text-lg leading-relaxed">Everything you need to know about the AI Film Studio.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <div key={i} className="p-6 bg-[#18181b] border border-white/5 rounded-2xl hover:border-indigo-500/30 transition-all group">
              <h3 className="text-lg font-bold mb-2 text-white group-hover:text-indigo-400 transition-colors">{faq.question}</h3>
              <p className="text-gray-400 text-sm md:text-base leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
