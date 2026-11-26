import React, { useRef } from 'react';
import { Upload, Wand2, RefreshCw, Trash2, User, Globe, ChevronRight, Monitor, Smartphone, Square } from 'lucide-react';
import { Spinner } from '../Spinner';
import { Template, VideoDuration, AudioStyle, AspectRatio } from '../../../types';
import { DURATIONS, THEMES, TEMPLATES } from '../../../constants';

interface StudioSetupProps {
  selectedTemplate: Template;
  setSelectedTemplate: (t: Template) => void;
  topic: string;
  setTopic: (t: string) => void;
  imageFile: File | null;
  imagePreview: string | null;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearImage: () => void;
  characterName: string;
  setCharacterName: (n: string) => void;
  duration: VideoDuration;
  setDuration: (d: VideoDuration) => void;
  audioStyle: AudioStyle;
  setAudioStyle: (s: AudioStyle) => void;
  selectedTheme: string;
  setSelectedTheme: (t: string) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (a: AspectRatio) => void;
  onGenerate: () => void;
  isPlanning: boolean;
  freeCredits: number;
  paidCredits: number;
}

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  return `${seconds / 60}m`;
};

export const StudioSetup: React.FC<StudioSetupProps> = ({
  selectedTemplate, setSelectedTemplate,
  topic, setTopic,
  imageFile, imagePreview, onImageChange, onClearImage,
  characterName, setCharacterName,
  duration, setDuration,
  audioStyle, setAudioStyle,
  selectedTheme, setSelectedTheme,
  aspectRatio, setAspectRatio,
  onGenerate, isPlanning,
  freeCredits, paidCredits
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTemplateSelect = (t: Template) => {
    setSelectedTemplate(t);
    setAspectRatio(t.defaultAspectRatio);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => handleTemplateSelect(t)}
            className={`flex items-start p-4 rounded-xl border transition-all text-left ${
              selectedTemplate.id === t.id 
              ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-500' 
              : 'bg-[#18181b] border-[#27272a] hover:border-[#3f3f46]'
            }`}
          >
            <div className={`p-3 rounded-lg mr-4 ${selectedTemplate.id === t.id ? 'bg-indigo-500 text-white' : 'bg-[#27272a] text-gray-400'}`}>
              <t.icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className={`font-bold ${selectedTemplate.id === t.id ? 'text-white' : 'text-gray-200'}`}>{t.name}</h3>
              <p className="text-xs text-gray-400 mt-1">{t.description}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="bg-[#18181b] rounded-2xl border border-[#27272a] p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">What's your film about?</label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={`e.g., A lone traveler discovering a hidden oasis in a vast desert...`}
            className="w-full bg-[#09090b] border border-[#27272a] rounded-xl p-4 text-white placeholder-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none min-h-[100px]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-300 mb-2">Anchor Image (Optional)</label>
             <div onClick={() => fileInputRef.current?.click()} className="relative h-32 border-2 border-dashed border-[#3f3f46] rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-[#27272a]/50 transition-all group overflow-hidden">
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"><RefreshCw className="w-8 h-8 text-white" /></div>
                  </>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-gray-500 mb-2 group-hover:text-indigo-400" />
                    <span className="text-xs text-gray-500">Click to upload</span>
                  </>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={onImageChange} className="hidden" />
             </div>
           </div>

           <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Protagonist Name</label>
                <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <input type="text" value={characterName} onChange={(e) => setCharacterName(e.target.value)} placeholder="e.g. Leo" className="w-full bg-[#09090b] border border-[#27272a] rounded-xl pl-10 p-2.5 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Total Duration</label>
                <div className="flex flex-wrap gap-2">
                   {DURATIONS.map(d => {
                     const isAvailable = d === 36;
                     return (
                       <button 
                        key={d} 
                        disabled={!isAvailable}
                        onClick={() => setDuration(d)} 
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border relative overflow-hidden group ${
                          !isAvailable 
                            ? 'bg-[#18181b] border-[#27272a] text-gray-600 cursor-not-allowed grayscale' 
                            : duration === d 
                              ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-500/20 scale-105' 
                              : 'bg-[#27272a] text-gray-400 hover:text-white border-transparent'
                        }`}
                       >
                          {formatDuration(d)}
                          {!isAvailable && (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-[8px] font-black uppercase tracking-tighter text-white">
                              Soon
                            </span>
                          )}
                       </button>
                     );
                   })}
                </div>
              </div>
           </div>
        </div>

        <div className="pt-6 border-t border-[#27272a] grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Aspect Ratio</label>
                    <div className="flex gap-2">
                        {[
                          { id: AspectRatio.LANDSCAPE, icon: Monitor, label: '16:9' },
                          { id: AspectRatio.PORTRAIT, icon: Smartphone, label: '9:16' },
                          { id: AspectRatio.SQUARE, icon: Square, label: '1:1' }
                        ].map((item) => (
                          <button
                            key={item.id}
                            onClick={() => setAspectRatio(item.id)}
                            className={`flex-1 flex flex-col items-center justify-center py-3 px-2 rounded-xl border transition-all ${
                              aspectRatio === item.id 
                                ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400' 
                                : 'bg-[#09090b] border-[#27272a] text-gray-500 hover:border-[#3f3f46] hover:text-gray-300'
                            }`}
                          >
                            <item.icon className="w-5 h-5 mb-1.5" />
                            <span className="text-[10px] font-bold">{item.label}</span>
                          </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Video Story Type</label>
                    <div className="flex flex-wrap gap-2">
                        {(['narrated', 'single_character', 'multi_character'] as AudioStyle[]).map((style) => (
                        <button key={style} onClick={() => setAudioStyle(style)} className={`px-3 py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${audioStyle === style ? 'bg-white text-black' : 'bg-[#09090b] border border-[#27272a] text-gray-500 hover:text-gray-300'}`}>{style.replace('_', ' ')}</button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Environment / Theme</label>
                <div className="relative group">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
                  <select 
                      value={selectedTheme} 
                      onChange={(e) => setSelectedTheme(e.target.value)} 
                      className={`w-full bg-[#09090b] border border-[#27272a] rounded-xl pl-10 pr-10 py-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none cursor-pointer transition-all ${!selectedTheme ? 'text-gray-500' : 'text-white'}`}
                  >
                    <option value="" disabled>Select Environment / Theme</option>
                    {THEMES.map(t => (<option key={t} value={t} className="bg-[#18181b] text-white">{t}</option>))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 group-hover:text-gray-300 transition-colors">
                      <ChevronRight className="h-4 w-4 rotate-90" />
                  </div>
                </div>
              </div>

              <button onClick={onGenerate} disabled={isPlanning} className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center transition-all ${isPlanning ? 'bg-[#27272a] text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/20'}`}>
                {isPlanning ? (<><Spinner className="w-5 h-5 mr-3 text-indigo-400" />Drafting Production Plan...</>) : (<><Wand2 className="w-5 h-5 mr-2" />Generate Production Plan</>)}
              </button>
            </div>
        </div>
      </div>
    </div>
  );
};
