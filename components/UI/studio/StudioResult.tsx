import React, { useRef } from 'react';
import { Clapperboard, HardDrive, Layers, Download, Loader2, Video } from 'lucide-react';
import { TimelineClip } from '../../../types';

interface StudioResultProps {
  timeline: TimelineClip[];
  onExport: () => void;
  onReset: () => void;
  isExporting: boolean;
  projectId: string | null;
}

export const StudioResult: React.FC<StudioResultProps> = ({ timeline, onExport, onReset, isExporting, projectId }) => {
  const videoPlayerRef = useRef<HTMLVideoElement>(null);
  const finalClip = timeline[timeline.length - 1];
  const totalSize = 10.5; // Placeholder or calculate if available

  return (
    <div className="max-w-6xl mx-auto animate-in zoom-in-95 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-black rounded-2xl overflow-hidden shadow-2xl border border-[#3f3f46] relative group">
             <video ref={videoPlayerRef} src={finalClip?.videoUrl} controls autoPlay className="w-full h-auto max-h-[60vh] mx-auto" />
           </div>
        </div>
        <div className="space-y-6">
           <div className="bg-[#18181b] p-6 rounded-2xl border border-[#27272a]">
             <div className="flex justify-center mb-6"><div className="relative"><div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full"></div><div className="relative bg-[#09090b] border border-[#27272a] p-4 rounded-2xl shadow-2xl"><Clapperboard className="w-12 h-12 text-indigo-400" /></div></div></div>
             <p className="text-center text-gray-400 mb-6 text-sm">Full production complete.</p>
             <div className="bg-[#27272a]/50 p-4 rounded-xl mb-6 flex items-center justify-between border border-[#3f3f46]">
                 <div className="text-center flex-1 border-r border-[#3f3f46]"><span className="text-xs text-gray-500 uppercase tracking-wide">File Size</span><p className="text-white font-mono font-bold mt-1 flex items-center justify-center"><HardDrive className="w-3 h-3 mr-1.5 text-indigo-400" />~{totalSize.toFixed(1)} MB</p></div>
                 <div className="text-center flex-1"><span className="text-xs text-gray-500 uppercase tracking-wide">Segments</span><p className="text-white font-mono font-bold mt-1 flex items-center justify-center"><Layers className="w-3 h-3 mr-1.5 text-pink-400" />{timeline.length}</p></div>
             </div>
             <div className="space-y-3">
                <button onClick={onExport} disabled={isExporting} className="w-full py-4 bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold text-sm flex items-center justify-center transition-colors shadow-lg">{isExporting ? (<Loader2 className="mr-2 h-4 w-4 animate-spin" />) : (<Download className="mr-2 h-4 w-4" />)}{isExporting ? "Downloading..." : "Download Full Movie"}</button>
                <button onClick={onReset} disabled={isExporting} className="w-full py-4 bg-[#27272a] text-white disabled:opacity-50 rounded-xl font-medium hover:bg-[#3f3f46] transition-colors flex items-center justify-center"><Video className="mr-2 h-4 w-4" /> New Project</button>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};