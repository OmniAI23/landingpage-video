import React from 'react';
import { Users, Palette, Clock, Video, ChevronRight, ShieldCheck, AlertCircle, Mic2 } from 'lucide-react';
import { ProjectMetadata, StoryboardScene } from '../../../types';

interface StudioStoryboardProps {
  storyboard: StoryboardScene[];
  projectMetadata: ProjectMetadata | null;
  onBack: () => void;
  onStartProduction: () => void;
}

export const StudioStoryboard: React.FC<StudioStoryboardProps> = ({ storyboard = [], projectMetadata, onBack, onStartProduction }) => {
  
  if (!storyboard || !projectMetadata) {
      return (
          <div className="max-w-xl mx-auto py-20 text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
              <h2 className="text-xl font-bold text-white">Data Synchronization Error</h2>
              <p className="text-gray-400">The director's script could not be loaded correctly. This can happen during peak API load.</p>
              <button onClick={onBack} className="bg-white text-black px-6 py-2 rounded-full font-bold">Try Again</button>
          </div>
      );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in slide-in-from-right-8 duration-500">
       <div className="flex items-center justify-between">
          <button onClick={onBack} className="text-sm text-gray-400 hover:text-white flex items-center transition-colors">
            <ChevronRight className="w-4 h-4 rotate-180 mr-1" /> Adjust Concept
          </button>
          <div className="text-right">
            <h2 className="text-xl font-bold text-white">Production Plan</h2>
            <p className="text-sm text-gray-400">{storyboard?.length || 0} Scenes • {projectMetadata?.visualStyle || 'Cinematic'}</p>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6">
             {/* CAST SECTION */}
             <div className="bg-[#18181b] p-5 rounded-2xl border border-[#27272a]">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center">
                  <Users className="w-4 h-4 mr-2" /> Cast
                </h3>
                <div className="space-y-4">
                   {projectMetadata?.cast?.length > 0 ? projectMetadata.cast.map((char, i) => (
                      <div key={i} className="flex items-start">
                         <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex-shrink-0 flex items-center justify-center mr-3 border border-indigo-500/30">
                           <span className="text-xs font-bold text-indigo-300">{char.name?.[0] || '?'}</span>
                         </div>
                         <div>
                           <p className="text-sm font-bold text-white">{char.name}</p>
                           <p className="text-[11px] text-gray-400 leading-tight line-clamp-3">{char.description}</p>
                         </div>
                      </div>
                   )) : <p className="text-xs text-gray-500 italic">No specific cast identified.</p>}
                </div>
             </div>

             {/* STYLE GUIDE */}
             <div className="bg-[#18181b] p-5 rounded-2xl border border-[#27272a]">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center">
                  <Palette className="w-4 h-4 mr-2" /> Style Guide
                </h3>
                <p className="text-xs text-gray-300 italic leading-relaxed mb-3">"{projectMetadata?.visualStyle}"</p>
                <div className="pt-3 border-t border-[#27272a]">
                  <span className="text-[10px] text-gray-500 uppercase tracking-wide">Theme</span>
                  <p className="text-xs text-white font-medium">{projectMetadata?.theme}</p>
                </div>
                <div className="pt-3 border-t border-[#27272a] mt-3">
                  <span className="text-[10px] text-gray-500 uppercase tracking-wide">Audio Mode</span>
                  <p className="text-xs text-indigo-400 font-bold uppercase">{projectMetadata?.audioStyle?.replace('_', ' ')}</p>
                </div>
             </div>
          </div>

          {/* SCENES SECTION */}
          <div className="lg:col-span-2 space-y-4">
             {storyboard?.map((scene: any, i) => (
                <div key={i} className="bg-[#18181b] p-5 rounded-xl border border-[#27272a] hover:border-indigo-500/30 transition-all group">
                   <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center">
                        <span className="bg-[#27272a] text-gray-400 text-[10px] font-mono px-2 py-1 rounded mr-3 uppercase">Scene {i + 1}</span>
                        <h4 className="font-bold text-white">{scene?.title || `Segment ${i+1}`}</h4>
                      </div>
                      <div className="flex items-center gap-3">
                        {scene?.riskScore !== undefined && scene.riskScore < 4 && (
                           <span className="flex items-center text-[10px] text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded border border-green-500/20">
                             <ShieldCheck className="w-3 h-3 mr-1" /> Safety Cleared
                           </span>
                        )}
                        <span className="text-[10px] text-gray-500 flex items-center bg-[#09090b] px-2 py-1 rounded border border-[#27272a]">
                           <Clock className="w-3 h-3 mr-1" /> {scene?.duration?.toFixed(1) || '8.0'}s
                        </span>
                      </div>
                   </div>

                   <div className="space-y-4 text-[11px]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <span className="text-indigo-400 font-bold uppercase tracking-widest text-[9px] block mb-1">Subject & Action</span>
                            <p className="text-gray-300 leading-relaxed"><span className="text-white font-semibold">{scene?.subject || 'Unnamed Subject'}:</span> {scene?.action || 'No action described.'}</p>
                          </div>
                          
                          <div className="bg-[#09090b] p-3 rounded-lg border border-[#27272a]/50">
                            <span className="text-emerald-400 font-bold uppercase tracking-widest text-[9px] flex items-center gap-1 mb-1">
                                <Mic2 className="w-3 h-3" /> Audio / Dialogue
                            </span>
                            <p className="text-gray-400 italic font-serif leading-relaxed">
                                {scene?.audio ? `"${scene.audio}"` : "Silent segment."}
                            </p>
                          </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#27272a]/50">
                        <div>
                          <span className="text-pink-400 font-bold uppercase tracking-widest text-[9px] block mb-1">Environment</span>
                          <p className="text-gray-400 line-clamp-2">{scene?.environment || 'Default'}</p>
                        </div>
                        <div>
                          <span className="text-amber-400 font-bold uppercase tracking-widest text-[9px] block mb-1">Camera</span>
                          <p className="text-gray-400">{scene?.camera || 'Wide'}</p>
                        </div>
                        <div>
                          <span className="text-purple-400 font-bold uppercase tracking-widest text-[9px] block mb-1">Lighting</span>
                          <p className="text-gray-400">{scene?.lighting || 'Natural'}</p>
                        </div>
                      </div>
                   </div>
                </div>
             ))}
          </div>
       </div>

       <div className="sticky bottom-6 flex justify-end gap-3 z-10">
          <button 
            onClick={onStartProduction} 
            className="bg-white text-black px-10 py-4 rounded-full font-bold text-lg shadow-2xl hover:scale-105 transition-all flex items-center group"
          >
            <Video className="w-5 h-5 mr-2 group-hover:animate-pulse" /> Start Filming ({storyboard?.length || 0} Scenes)
          </button>
       </div>
    </div>
  );
};
