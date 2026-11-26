import React from 'react';
import { Film, Loader2, AlertTriangle, RefreshCcw } from 'lucide-react';
import { TimelineClip, StoryboardScene } from '../../../types';

interface StudioProductionProps {
  timeline: TimelineClip[];
  storyboard: StoryboardScene[];
  statusMessage: string;
  error: string | null;
  onReset: () => void;
}

export const StudioProduction: React.FC<StudioProductionProps> = ({ timeline, storyboard, statusMessage, error, onReset }) => {
  return (
    <div className="max-w-4xl mx-auto text-center pt-8 animate-in fade-in duration-500">
      <div className="bg-black rounded-xl overflow-hidden shadow-2xl border border-[#3f3f46] mb-8 relative aspect-video flex items-center justify-center">
        {error ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
             <div className="h-16 w-16 bg-red-500/20 rounded-full flex items-center justify-center border border-red-500/50 mb-4">
                <AlertTriangle className="h-8 w-8 text-red-500" />
             </div>
             <h3 className="text-xl font-bold text-white mb-2">Production Halted</h3>
             <p className="text-gray-400 max-w-md text-sm mb-6">{error}</p>
             <button 
                onClick={onReset}
                className="flex items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-all"
             >
                <RefreshCcw className="w-4 h-4" /> Start New Project
             </button>
          </div>
        ) : timeline.length > 0 ? (
          <video src={timeline[timeline.length - 1].videoUrl} controls autoPlay muted className="w-full h-full object-contain" />
        ) : (
          <div className="flex flex-col items-center justify-center">
            <Film className="h-16 w-16 text-gray-700 mb-4 animate-pulse" />
            <p className="text-gray-500">Initializing Virtual Set...</p>
          </div>
        )}
        
        {!error && (
            <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/10 flex items-center">
                <Loader2 className="w-4 h-4 text-indigo-400 animate-spin mr-2" />
                <span className="text-sm font-medium text-white">{statusMessage || "Processing..."}</span>
            </div>
        )}
      </div>

      <div className="bg-[#18181b] rounded-xl p-6 border border-[#27272a] text-left max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-400">
                {error ? "Production Failed" : "Production Progress"}
            </span>
            <span className="text-sm font-bold text-white">
                {timeline.length} / {storyboard.length} Scenes
            </span>
        </div>
        <div className="w-full bg-[#27272a] rounded-full h-2">
            <div 
                className={`h-2 rounded-full transition-all duration-500 ${error ? 'bg-red-500' : 'bg-indigo-500'}`} 
                style={{ width: `${(timeline.length / storyboard.length) * 100}%` }}
            ></div>
        </div>
        {error && (
            <p className="mt-4 text-[10px] text-gray-500 uppercase tracking-widest font-bold">Credits have been automatically refunded to your account.</p>
        )}
      </div>
    </div>
  );
};
