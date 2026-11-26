import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Play, Calendar, Clock, Trash2, Download, ArrowLeft, Film, Loader2 } from 'lucide-react';
import { Spinner } from './Spinner';
import { getConfig } from '../../src/config';
import { Logo } from './Logo';

interface LibraryItem {
  id: string;
  title: string;
  video_uri: string;
  created_at: string;
  duration?: number;
}

export const Library: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const { apiUrl } = getConfig();

  useEffect(() => {
    fetchLibrary();
  }, []);

  const fetchLibrary = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from('library')
        .select('*')
        .eq('user_id', user.id) // Explicitly filter by user ID
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setItems(data || []);
    } catch (e) {
      console.error('Error fetching library:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to remove this video from your library?')) return;
    try {
        setItems(prev => prev.filter(i => i.id !== id));
        const { error } = await supabase.from('library').delete().eq('id', id);
        if (error) throw error;
    } catch(e) {
        console.error("Delete failed", e);
        fetchLibrary();
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-6 md:p-12 font-sans">
        <div className="max-w-7xl mx-auto">
            <header className="mb-10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 rounded-full hover:bg-[#27272a] transition-colors group">
                        <ArrowLeft className="w-6 h-6 text-gray-400 group-hover:text-white" />
                    </button>
                    <Logo showSubtitle subtitle="Your completed productions" />
                </div>
            </header>

            {loading ? (
                <div className="flex justify-center py-20"><Spinner className="w-8 h-8 text-indigo-500" /></div>
            ) : items.length === 0 ? (
                <div className="text-center py-20 bg-[#18181b] rounded-2xl border border-[#27272a] animate-in fade-in zoom-in-95">
                    <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-indigo-500/30">
                        <Film className="w-10 h-10 text-indigo-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Your library is empty</h2>
                    <p className="text-gray-400 mb-8 max-w-sm mx-auto">Finished projects will appear here once you download them from the studio.</p>
                    <button onClick={onBack} className="px-8 py-3 bg-indigo-600 rounded-lg font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20 active:scale-95">
                        Go to Studio
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
                    {items.map(item => (
                        <div key={item.id} className="bg-[#18181b] rounded-xl overflow-hidden border border-[#27272a] group hover:border-indigo-500/50 transition-all shadow-lg hover:shadow-indigo-500/10">
                            <div className="aspect-video bg-black relative">
                                <video 
                                    src={item.video_uri} 
                                    controls={playingId === item.id}
                                    className="w-full h-full object-contain"
                                    onPlay={() => setPlayingId(item.id)}
                                />
                                {playingId !== item.id && (
                                    <div 
                                        className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors cursor-pointer"
                                        onClick={() => {
                                            const v = document.querySelector(`video[src="${item.video_uri}"]`) as HTMLVideoElement;
                                            if(v) v.play();
                                        }}
                                    >
                                        <div className="w-12 h-12 bg-white/10 backdrop-blur rounded-full flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform">
                                            <Play className="w-5 h-5 text-white fill-white ml-1" />
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="p-4">
                                <h3 className="font-bold text-lg text-white mb-2 truncate" title={item.title}>{item.title}</h3>
                                <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
                                    <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {new Date(item.created_at).toLocaleDateString()}</span>
                                    {item.duration && (
                                        <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> {item.duration}s</span>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <a 
                                        href={`${apiUrl}/api/download?url=${encodeURIComponent(item.video_uri)}&filename=${encodeURIComponent(item.title.replace(/\s+/g, '-').toLowerCase())}.mp4`} 
                                        className="flex-1 py-2 bg-[#27272a] hover:bg-[#3f3f46] rounded-lg text-sm font-medium text-center flex items-center justify-center transition-colors"
                                        download={`${item.title.replace(/\s+/g, '-').toLowerCase()}.mp4`}
                                    >
                                        <Download className="w-4 h-4 mr-2" /> Download
                                    </a>
                                    <button onClick={(e) => handleDelete(item.id, e)} className="p-2 bg-[#27272a] hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors border border-transparent hover:border-red-500/30">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    </div>
  );
};