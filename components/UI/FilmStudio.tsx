import React, { useState, useRef, useEffect } from 'react';
import { 
  Film, AlertCircle, ChevronRight, Bell, Wifi, WifiOff, X, Check, Send, Loader2, MessageSquarePlus, LifeBuoy,
  Sparkles, Mic, Laugh, LayoutTemplate, User, ArrowLeft, Zap, ShoppingCart, RefreshCcw, Calendar, Clock, CheckCheck,
  CheckCircle2, MessageSquare, Plus
} from 'lucide-react';
import { Template, StoryboardScene, VideoDuration, AudioStyle, ProjectMetadata, TimelineClip, NotificationItem, AspectRatio } from '../../types';
import { fileToBase64, getBase64Data } from '../../utils/fileUtils';
import { supabase } from '../../lib/supabase';
import { getConfig } from '../../src/config';
import { TEMPLATES } from '../../constants';
import * as API from '../../src/lib/api';

// Sub-components
import { UserMenu } from './studio/UserMenu';
import { StudioSetup } from './studio/StudioSetup';
import { StudioStoryboard } from './studio/StudioStoryboard';
import { StudioProduction } from './studio/StudioProduction';
import { StudioResult } from './studio/StudioResult';
import { Logo } from './Logo';
import { CreditPicker } from './studio/CreditPicker';

// Utility to pause execution
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

interface FilmStudioProps {
    onViewLibrary: () => void;
    onViewAdmin: () => void;
}

export const FilmStudio: React.FC<FilmStudioProps> = ({ onViewLibrary, onViewAdmin }) => {
  // --- State ---
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); 

  // User & Navigation
  const [userEmail, setUserEmail] = useState<string>('');
  const [userId, setUserId] = useState<string | null>(null);
  const [userCredits, setUserCredits] = useState<{ free: number; paid: number }>({ free: 0, paid: 0 });
  
  // Notifications
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Modals
  const [activeModal, setActiveModal] = useState<'none' | 'suggest' | 'support' | 'no-credits' | 'credits'>('none');
  const [modalInput, setModalInput] = useState({ subject: '', message: '' });
  const [modalLoading, setModalLoading] = useState(false);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);
  
  // Support Specific State
  const [supportTickets, setSupportTickets] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [supportView, setSupportView] = useState<'list' | 'chat' | 'new'>('list');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Inputs
  const [projectId, setProjectId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [characterName, setCharacterName] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template>(TEMPLATES[0]);
  const [topic, setTopic] = useState<string>('');
  
  // New Settings
  const [duration, setDuration] = useState<VideoDuration>(36);
  const [audioStyle, setAudioStyle] = useState<AudioStyle>('narrated');
  const [selectedTheme, setSelectedTheme] = useState<string>(''); 
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE);

  // Storyboard & Context
  const [storyboard, setStoryboard] = useState<any[]>([]);
  const [projectMetadata, setProjectMetadata] = useState<ProjectMetadata | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Production State
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [productionError, setProductionError] = useState<string | null>(null);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [timeline, setTimeline] = useState<(TimelineClip)[]>([]);
  
  const [error, setError] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

  const fetchNotifications = async (uid: string) => {
    try {
        const { data } = await (supabase.from('notifications') as any)
            .select('*')
            .eq('user_id', uid)
            .order('created_at', { ascending: false })
            .limit(50);
        if (data) setNotifications(data);
    } catch (e) { setNotifications([]); }
  };

  const fetchSupportTickets = async (uid: string) => {
    try {
        const { apiUrl } = getConfig();
        const targetUrl = `${apiUrl || ''}/api/support/tickets/${uid}`;
        const res = await fetch(targetUrl); // Using fetch here is fine for simple GETs
        if (res.ok) {
            const data = await res.json();
            setSupportTickets(data);
            if (selectedTicket) {
                const updated = data.find((t: any) => t.id === selectedTicket.id);
                if (updated) setSelectedTicket(updated);
            }
        }
    } catch (e) { console.error("[FilmStudio] Support fetch failed:", e); }
  };

  // Init
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user && user.email) {
        setUserEmail(user.email);
        setUserId(user.id);
        fetchNotifications(user.id);
        fetchSupportTickets(user.id);
        fetchCredits(user.id);

        const profileSubscription = supabase.channel(`profile_changes_${user.id}`).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` }, (payload) => {
            setUserCredits({ free: payload.new.free_credits ?? 0, paid: payload.new.credits ?? 0 });
        }).subscribe();

        const notificationSubscription = supabase.channel(`notification_changes_${user.id}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => {
             fetchNotifications(user.id);
             fetchSupportTickets(user.id); 
        }).subscribe();

        return () => {
          supabase.removeChannel(profileSubscription);
          supabase.removeChannel(notificationSubscription);
        };
      }
    });

    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) setShowNotifications(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    checkServerStatus();
    const interval = setInterval(checkServerStatus, 30000);
    return () => { document.removeEventListener('mousedown', handleClickOutside); clearInterval(interval); };
  }, [selectedTicket]); 

  const fetchCredits = async (uid: string) => {
      const data = await API.getCredits(uid);
      setUserCredits({ free: data.free_credits || 0, paid: data.credits || 0 });
  };

  const checkServerStatus = () => {
      const { apiUrl } = getConfig();
      fetch(`${apiUrl || ''}/api/health`)
        .then(res => setServerStatus(res.ok ? 'connected' : 'disconnected'))
        .catch(() => setServerStatus('disconnected'));
  };

  const markNotificationAsRead = async (id: string) => {
      setNotifications(prev => (prev as any[]).map(n => n.id === id ? { ...n, is_read: true } : n));
      await (supabase.from('notifications') as any).update({ is_read: true }).eq('id', id);
  };

  const markAllAsRead = async () => {
      if (!userId) return;
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      await (supabase.from('notifications') as any).update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
  };

  const handleSignOut = async () => await supabase.auth.signOut();

  // --- Actions ---

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) return setError('Please upload a valid image file.');
      setImageFile(file);
      try {
        const base64 = await fileToBase64(file);
        setImagePreview(base64);
      } catch (err) { setError('Failed to process image preview.'); }
    }
  };

  const generateStoryboard = async () => {
    setIsPlanning(true);
    setError(null);
    try {
      const userPrompt = topic || "Natural human story";
      const durationLabel = duration < 60 ? `${duration}s` : `${duration / 60}m`;
      
      const result = await API.generateStoryboard(
          userPrompt,
          durationLabel,
          characterName,
          audioStyle,
          selectedTheme,
          selectedTemplate.name,
          aspectRatio
      );

      setProjectMetadata({ cast: result.cast, visualStyle: result.globalStyle || "Cinematic", consistencyLevel: 'strict', audioStyle, theme: selectedTheme });
      setStoryboard(result.scenes);
      setStep(2);
    } catch (err: any) { setError(err.message); } finally { setIsPlanning(false); }
  };

  const saveProjectToDB = async () => {
    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const metadata = { cast: projectMetadata?.cast, visualStyle: projectMetadata?.visualStyle, theme: selectedTheme, audioStyle, templateId: selectedTemplate.id, duration };
      const { data: projectData, error: projectError } = await (supabase.from('projects') as any).upsert({ id: projectId || undefined, user_id: user.id, title: topic || 'Untitled Project', metadata }).select().single();
      if (projectError) throw projectError;
      setProjectId(projectData.id);
      const { data: existing } = await (supabase.from('scenes') as any).select('id').eq('project_id', projectData.id);
      if (!existing || (existing as any[]).length === 0) {
        await (supabase.from('scenes') as any).insert(storyboard.map((s, idx) => ({ project_id: projectData.id, order_index: idx, prompt: s.subject + ": " + s.action, technical_prompt: s.technicalPrompt, risk_score: s.riskScore, script: "Pending...", status: 'pending' })));
      }
      return projectData.id;
    } catch (e) { return null; } finally { setIsSaving(false); }
  };

  const pollForSceneCompletion = async (currentProjectId: string, index: number): Promise<{ video_uri: string | null, error: string | null }> => {
      const sceneChannel = supabase.channel(`scene_progress_${currentProjectId}_${index}`).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'scenes', filter: `project_id=eq.${currentProjectId}` }, (payload) => {
            if (payload.new.order_index === index && payload.new.script) {
                setStatusMessage(`Part ${index + 1}/${storyboard.length}: ${payload.new.script}`);
            }
      }).subscribe();
      try {
          while (true) {
              const { data } = await (supabase.from('scenes') as any).select('status, video_uri, risk_metadata').match({ project_id: currentProjectId, order_index: index }).single();
              if (data?.status === 'done' && data.video_uri) return { video_uri: data.video_uri, error: null };
              if (data?.status === 'error') return { video_uri: null, error: data.risk_metadata?.error || `Scene ${index + 1} failed.` };
              await wait(5000); 
          }
      } finally { supabase.removeChannel(sceneChannel); }
  };

  const startProduction = async () => {
    if (userCredits.free === 0 && userCredits.paid === 0) { setActiveModal('no-credits'); return; }
    if (!projectMetadata || !userId) return;
    setProductionError(null);
    const activeProjectId = await saveProjectToDB();
    if (!activeProjectId) return setError("Failed to save project.");
    setStep(3);
    setIsGenerating(true);
    setTimeline([]); 
    let previousVideoUrl: string | null = null;
    try {
      for (let i = 0; i < storyboard.length; i++) {
        const scene = storyboard[i];
        setCurrentSceneIndex(i);
        setStatusMessage(`Part ${i + 1}/${storyboard.length}: Initializing...`);
        
        try {
            await API.generateScene(
                activeProjectId, userId, i, 
                scene.technicalPrompt,
                aspectRatio, 
                i === 0 ? (imagePreview ? getBase64Data(imagePreview) : undefined) : undefined, 
                i > 0 ? previousVideoUrl || undefined : undefined, 
                i === storyboard.length - 1 
            );
        } catch (err: any) {
            if (err.message?.includes('402')) { setActiveModal('no-credits'); throw new Error("Insufficient credits"); }
            throw err;
        }

        const { video_uri, error: pollError } = await pollForSceneCompletion(activeProjectId, i);
        if (pollError) throw new Error(pollError);
        previousVideoUrl = video_uri;
        
        const sceneDuration = scene.duration || 8;
        setTimeline(prev => [...prev, { 
            id: `cut-${i}`, 
            sceneIndex: i, 
            videoUrl: video_uri!, 
            lastFrameBase64: null, 
            visualPrompt: scene.technicalPrompt, 
            status: 'done', 
            size: 0, 
            duration: sceneDuration 
        }]);
      }
      setStep(4);
      fetchCredits(userId);
    } catch (err: any) { 
        setIsGenerating(false);
        if (err.message !== "Insufficient credits") setProductionError(err.message); 
    } finally { setIsGenerating(false); }
  };

  const handleReset = () => { 
    setStep(1); 
    setTimeline([]); 
    setStoryboard([]); 
    setProjectMetadata(null); 
    setProjectId(null); 
    setProductionError(null); 
    setTopic('');
    setCharacterName('');
    setImageFile(null);
    setImagePreview(null);
    setSelectedTheme('');
  };

  const handleExport = async () => {
    if (timeline.length === 0) return;
    const { apiUrl } = getConfig();
    const videoUrl = timeline[timeline.length - 1].videoUrl;
    const filename = `film-director-${projectId || 'video'}.mp4`;
    window.location.href = `${apiUrl || ''}/api/download?url=${encodeURIComponent(videoUrl)}&filename=${encodeURIComponent(filename)}`;
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setModalLoading(true);
      try {
          if (activeModal === 'suggest') {
              await API.submitSuggestion(userId || undefined, userEmail, modalInput.message);
              setModalSuccess("Thank you! Your suggestion has been sent to our directors.");
          } else if (activeModal === 'support') {
              if (supportView === 'chat' && selectedTicket) {
                   const { apiUrl } = getConfig();
                   const res = await fetch(`${apiUrl || ''}/api/support/reply`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ ticketId: selectedTicket.id, userId, message: modalInput.message })
                  });
                  if (res.ok) {
                      setModalInput({...modalInput, message: ''});
                      fetchSupportTickets(userId!);
                  }
              } else {
                  await API.submitSupportTicket(userEmail, modalInput.subject, modalInput.message);
                  setModalSuccess("Support ticket created. We'll get back to you soon.");
                  if (userId) fetchSupportTickets(userId);
              }
          }
      } catch (e) { console.error("Modal submission failed"); }
      finally { setModalLoading(false); }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [selectedTicket?.messages]);

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-6 md:p-12 font-sans relative">
      {activeModal !== 'none' && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className={`bg-[#18181b] border border-[#27272a] rounded-2xl w-full ${activeModal === 'support' ? 'max-w-2xl' : activeModal === 'credits' ? 'max-w-md' : 'max-w-lg'} p-6 relative shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}>
                  <button onClick={() => { setActiveModal('none'); setModalSuccess(null); setModalInput({ subject: '', message: '' }); setSupportView('list'); }} className="absolute top-4 right-4 text-gray-500 hover:text-white z-10"><X className="w-5 h-5" /></button>
                  
                  {modalSuccess ? (
                      <div className="text-center py-12 space-y-4 animate-in zoom-in-95">
                          <div className="mx-auto h-16 w-16 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/50">
                              <CheckCircle2 className="h-8 w-8 text-green-500" />
                          </div>
                          <h3 className="text-xl font-bold text-white">Success!</h3>
                          <p className="text-gray-400 max-w-xs mx-auto text-sm">{modalSuccess}</p>
                          <button onClick={() => { setActiveModal('none'); setModalSuccess(null); }} className="px-8 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-all mt-4">Close</button>
                      </div>
                  ) : activeModal === 'credits' ? (
                      <CreditPicker userId={userId!} onClose={() => setActiveModal('none')} />
                  ) : activeModal === 'no-credits' ? (
                      <div className="text-center py-6 space-y-6">
                          <div className="mx-auto h-20 w-20 bg-amber-500/20 rounded-full flex items-center justify-center border border-amber-500/50"><Zap className="h-10 w-10 text-amber-500" /></div>
                          <div className="space-y-2"><h3 className="text-2xl font-bold text-white">Out of Credits</h3><p className="text-gray-400 max-w-sm mx-auto">You've used all your free videos and paid credits. Top up now to continue filming.</p></div>
                          <div className="pt-4 flex flex-col gap-3">
                              <button onClick={() => { setActiveModal('credits'); }} className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl hover:from-amber-400 hover:to-orange-500 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2">
                                <ShoppingCart className="w-5 h-5" /> Buy More Credits
                              </button>
                              <button onClick={() => setActiveModal('none')} className="w-full py-3 text-gray-400 hover:text-white transition-colors text-sm">Maybe Later</button>
                          </div>
                      </div>
                  ) : activeModal === 'support' && supportView === 'list' ? (
                      <div className="space-y-6">
                         <div className="flex items-center justify-between border-b border-[#27272a] pb-4">
                            <h3 className="text-xl font-bold flex items-center gap-2"><LifeBuoy className="w-5 h-5 text-indigo-400" /> Support Desk</h3>
                            <button onClick={() => setSupportView('new')} className="bg-white text-black px-4 py-2 rounded-lg text-xs font-bold hover:bg-gray-200 transition-all flex items-center gap-2"><Plus className="w-4 h-4" /> New Ticket</button>
                         </div>
                         <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                            {supportTickets.length === 0 ? (
                                <div className="text-center py-10 text-gray-500">
                                   <p>You have no active support tickets.</p>
                                </div>
                            ) : supportTickets.map(t => (
                                <div key={t.id} onClick={() => { setSelectedTicket(t); setSupportView('chat'); }} className="bg-[#09090b] border border-[#27272a] p-4 rounded-xl cursor-pointer hover:border-indigo-500/50 transition-all group">
                                   <div className="flex justify-between items-start mb-2">
                                      <h4 className="font-bold text-sm group-hover:text-indigo-400">{t.subject}</h4>
                                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-widest ${t.status === 'open' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-green-500/10 text-green-500'}`}>{t.status}</span>
                                   </div>
                                   <div className="flex justify-between items-center text-[10px] text-gray-500">
                                      <span>{t.messages?.length || 0} Messages</span>
                                      <span>{new Date(t.created_at).toLocaleDateString()}</span>
                                   </div>
                                </div>
                            ))}
                         </div>
                      </div>
                  ) : activeModal === 'support' && supportView === 'chat' && selectedTicket ? (
                      <div className="flex flex-col h-full max-h-[70vh]">
                          <div className="flex items-center justify-between border-b border-[#27272a] pb-4 mb-4">
                             <div className="flex items-center gap-3">
                                <button onClick={() => setSupportView('list')} className="p-1 hover:bg-[#27272a] rounded transition-colors"><ArrowLeft className="w-4 h-4" /></button>
                                <div>
                                   <h3 className="font-bold text-sm">{selectedTicket.subject}</h3>
                                   <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{selectedTicket.status}</span>
                                </div>
                             </div>
                          </div>
                          <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 mb-6 custom-scrollbar min-h-[300px]">
                              {(selectedTicket.messages || []).map((m: any, i: number) => (
                                  <div key={i} className={`flex ${m.is_admin ? 'justify-start' : 'justify-end'}`}>
                                      <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.is_admin ? 'bg-[#27272a] text-white rounded-tl-none' : 'bg-indigo-600 text-white rounded-tr-none shadow-md'}`}>
                                          {m.message}
                                          <div className={`text-[9px] mt-1 opacity-50 ${m.is_admin ? 'text-left' : 'text-right'}`}>
                                              {m.is_admin ? 'Support' : 'You'} • {new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                          {selectedTicket.status === 'open' ? (
                             <form onSubmit={handleModalSubmit} className="flex gap-2">
                                <input 
                                    required 
                                    value={modalInput.message}
                                    onChange={e => setModalInput({...modalInput, message: e.target.value})}
                                    placeholder="Type your reply..." 
                                    className="flex-1 bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                />
                                <button disabled={modalLoading || !modalInput.message} className="bg-indigo-600 p-3 rounded-xl hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-600/20">
                                    {modalLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                </button>
                             </form>
                          ) : (
                              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-center text-xs text-green-500 font-bold">
                                 This ticket has been marked as resolved.
                              </div>
                          )}
                      </div>
                  ) : (
                      <form onSubmit={handleModalSubmit} className="space-y-6">
                          <div className="flex items-center gap-3 mb-2">
                              <div className={`p-2 rounded-lg ${activeModal === 'suggest' ? 'bg-green-500/20 text-green-500' : 'bg-blue-500/20 text-blue-500'}`}>
                                  {activeModal === 'suggest' ? <MessageSquare className="w-5 h-5" /> : <LifeBuoy className="w-5 h-5" />}
                              </div>
                              <h3 className="text-xl font-bold text-white">{activeModal === 'suggest' ? 'Suggest a Feature' : 'Studio Support'}</h3>
                          </div>
                          
                          <p className="text-sm text-gray-400">
                              {activeModal === 'suggest' ? "Tell us what you'd like to see in the studio. Our developers read every suggestion." : "Need help with a generation? Open a ticket and our team will assist you."}
                          </p>

                          <div className="space-y-4">
                              {activeModal === 'support' && (
                                  <div>
                                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Subject</label>
                                      <input 
                                          required 
                                          value={modalInput.subject}
                                          onChange={e => setModalInput({...modalInput, subject: e.target.value})}
                                          placeholder="e.g., Generation Error on Scene 2" 
                                          className="w-full bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                      />
                                  </div>
                              )}
                              <div>
                                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Message</label>
                                  <textarea 
                                      required 
                                      rows={5}
                                      value={modalInput.message}
                                      onChange={e => setModalInput({...modalInput, message: e.target.value})}
                                      placeholder={activeModal === 'suggest' ? "Describe your idea..." : "Explain the issue..."}
                                      className="w-full bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                                  />
                              </div>
                          </div>

                          <button 
                              type="submit" 
                              disabled={modalLoading}
                              className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${activeModal === 'suggest' ? 'bg-green-600 hover:bg-green-500 shadow-green-600/20' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20'}`}
                          >
                              {modalLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
                              {activeModal === 'suggest' ? 'Send Suggestion' : 'Open Ticket'}
                          </button>
                      </form>
                  )}
              </div>
          </div>
      )}
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 flex items-center justify-between z-50 relative">
          <div className="flex items-center gap-6">
            <button 
                onClick={handleReset}
                className="hover:opacity-80 transition-all active:scale-95 text-left outline-none"
            >
                <Logo showSubtitle subtitle="AI Film Crew" />
            </button>
            <div className="hidden md:flex items-center gap-2">
                 {serverStatus === 'connected' ? (<span className="flex items-center text-[10px] text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded border border-green-500/20"><Wifi className="w-3 h-3 mr-1" /> Online</span>) : (<span className="flex items-center text-[10px] text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-green-500/20"><WifiOff className="w-3 h-3 mr-1" /> Offline</span>)}
            </div>
          </div>
          <div className="flex items-center gap-4">
             {step > 1 && step < 4 && (<div className="hidden md:flex items-center space-x-2 text-sm text-gray-500 mr-4"><span className={step >= 1 ? "text-indigo-400 font-medium" : ""}>Concept</span><ChevronRight className="h-4 w-4" /><span className={step >= 2 ? "text-indigo-400 font-medium" : ""}>Storyboard</span><ChevronRight className="h-4 w-4" /><span className={step >= 3 ? "text-indigo-400 font-medium" : ""}>Filming</span></div>)}
             
             {/* Notification Bell */}
             <div className="relative" ref={notificationRef}>
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 rounded-xl hover:bg-[#27272a] transition-colors relative"
                >
                  <Bell className="w-5 h-5 text-gray-400 hover:text-white transition-colors" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full border border-[#09090b]"></span>
                  )}
                </button>

                {showNotifications && (
                  <div className="fixed sm:absolute right-4 sm:right-0 top-[72px] sm:top-full w-[calc(100vw-2rem)] sm:w-80 bg-[#18181b] border border-[#27272a] rounded-xl shadow-2xl overflow-hidden z-[999] animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-4 border-b border-[#27272a] flex justify-between items-center bg-[#27272a]/30">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm">Notifications</h3>
                        {unreadCount > 0 && (
                            <span className="text-[10px] bg-indigo-500 px-2 py-0.5 rounded-full font-bold">{unreadCount} New</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {unreadCount > 0 && (
                            <button 
                                onClick={markAllAsRead}
                                className="text-[10px] text-indigo-400 hover:text-white transition-colors flex items-center gap-1"
                            >
                                <CheckCheck className="w-3 h-3" /> Mark all
                            </button>
                        )}
                        <button onClick={() => setShowNotifications(false)} className="p-1 hover:bg-[#3f3f46] rounded text-gray-500 hover:text-white transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 text-sm">No notifications yet.</div>
                      ) : (
                        notifications.map((n) => (
                          <div 
                            key={n.id} 
                            onClick={() => {
                                markNotificationAsRead(n.id);
                                if (n.type === 'info' && n.title === 'Support Reply') {
                                    setActiveModal('support');
                                    setSupportView('list');
                                    setShowNotifications(false);
                                }
                            }}
                            className={`p-4 border-b border-[#27272a]/50 hover:bg-[#27272a]/20 transition-colors cursor-pointer relative ${!n.is_read ? 'bg-indigo-500/5' : ''}`}
                          >
                            {!n.is_read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>}
                            <div className="flex justify-between items-start mb-1">
                              <h4 className={`text-xs font-bold ${!n.is_read ? 'text-white' : 'text-gray-400'}`}>{n.title}</h4>
                              <span className="text-[9px] text-gray-500 flex items-center"><Clock className="w-2 h-2 mr-1" /> {new Date(n.created_at).toLocaleDateString()}</span>
                            </div>
                            <p className="text-[11px] text-gray-400 leading-relaxed">{n.message}</p>
                          </div>
                        ))
                      )}
                      {notifications.length >= 50 && (
                          <div className="p-3 text-center bg-[#09090b]/50 border-t border-[#27272a]">
                              <p className="text-[10px] text-gray-500">Showing last 50 notifications.</p>
                          </div>
                      )}
                    </div>
                  </div>
                )}
             </div>

             <UserMenu userEmail={userEmail} userId={userId} onViewLibrary={onViewLibrary} onViewAdmin={onViewAdmin} onOpenModal={setActiveModal} onSignOut={handleSignOut} />
          </div>
        </header>
        {error && (<div className="max-w-4xl mx-auto mb-8 bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-start text-red-200 relative"><AlertCircle className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" /><p className="pr-6">{error}</p><button onClick={() => setError(null)} className="absolute top-2 right-2 p-1 hover:bg-red-500/20 rounded"><X className="w-4 h-4" /></button></div>)}
        {step === 1 && (
            <StudioSetup 
                selectedTemplate={selectedTemplate} setSelectedTemplate={setSelectedTemplate} 
                topic={topic} setTopic={setTopic} 
                imageFile={imageFile} imagePreview={imagePreview} onImageChange={handleImageChange} onClearImage={() => { setImageFile(null); setImagePreview(null); }} 
                characterName={characterName} setCharacterName={setCharacterName} 
                duration={duration} setDuration={setDuration} 
                audioStyle={audioStyle} setAudioStyle={setAudioStyle} 
                selectedTheme={selectedTheme} setSelectedTheme={setSelectedTheme} 
                aspectRatio={aspectRatio} setAspectRatio={setAspectRatio}
                onGenerate={generateStoryboard} isPlanning={isPlanning} 
                freeCredits={userCredits.free} paidCredits={userCredits.paid} 
            />
        )}
        {step === 2 && (<StudioStoryboard storyboard={storyboard} projectMetadata={projectMetadata} onBack={() => setStep(1)} onStartProduction={startProduction} />)}
        {step === 3 && (<StudioProduction timeline={timeline} storyboard={storyboard} statusMessage={statusMessage} error={productionError} onReset={handleReset} />)}
        {step === 4 && (<StudioResult timeline={timeline} onExport={handleExport} onReset={handleReset} isExporting={isExporting} projectId={projectId} />)}
      </div>
    </div>
  );
};
