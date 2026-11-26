import React, { useState, useEffect } from 'react';
import { 
  Users, Video, LifeBuoy, Search, Send, ArrowLeft, RefreshCw, 
  ShieldCheck, ExternalLink, Calendar, Zap, CheckCircle2, AlertCircle,
  Plus, Minus, Save, Clock, History, FileText, MessageSquare
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getConfig } from '../../src/config';
import { Spinner } from './Spinner';
import { Logo } from './Logo';

interface AdminStats {
  users: number;
  videos: number;
  projects: number;
  tickets: number;
}

interface UserSearchResult {
  id: string;
  email: string;
  free_credits: number;
  credits: number;
  video_count: number;
  created_at: string;
}

export const AdminPortal: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searchEmail, setSearchEmail] = useState('');
  const [userResult, setUserResult] = useState<UserSearchResult | null>(null);
  const [userProjects, setUserProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'tickets' | 'suggestions'>('tickets');

  // Credit Edit State
  const [editFree, setEditFree] = useState(0);
  const [editPaid, setEditPaid] = useState(0);
  const [isUpdatingCredits, setIsUpdatingCredits] = useState(false);

  const { apiUrl } = getConfig();

  const fetchAdminData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("No active session");
      
      const headers = { 
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      };

      const statsRes = await fetch(`${apiUrl}/api/admin/stats`, { headers });
      if (!statsRes.ok) throw new Error(`Stats: ${statsRes.status} ${statsRes.statusText}`);
      setStats(await statsRes.json());

      const ticketsRes = await fetch(`${apiUrl}/api/admin/support/tickets`, { headers });
      if (ticketsRes.ok) setTickets(await ticketsRes.json());

      const suggestionsRes = await fetch(`${apiUrl}/api/admin/suggestions`, { headers });
      if (suggestionsRes.ok) setSuggestions(await suggestionsRes.json());

    } catch (e: any) {
      console.error("Admin fetch failed", e);
      setErrorMsg(e.message || "Failed to connect to admin API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchEmail) return;
    setActionLoading(true);
    setUserProjects([]);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers = { 'Authorization': `Bearer ${session?.access_token}` };

      // Search User
      const res = await fetch(`${apiUrl}/api/admin/users/search?email=${encodeURIComponent(searchEmail)}`, { headers });
      if (res.ok) {
          const data = await res.json();
          setUserResult(data);
          setEditFree(data.free_credits);
          setEditPaid(data.credits);

          // Fetch User Projects
          const projectsRes = await fetch(`${apiUrl}/api/admin/users/projects?userId=${data.id}`, { headers });
          if (projectsRes.ok) setUserProjects(await projectsRes.json());
      } else {
          setUserResult(null);
      }
    } catch (e) {
      setUserResult(null);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateCredits = async () => {
    if (!userResult) return;
    setIsUpdatingCredits(true);
    try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch(`${apiUrl}/api/admin/users/update-credits`, {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${session?.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                userId: userResult.id, 
                freeCredits: editFree, 
                paidCredits: editPaid 
            })
        });

        if (res.ok) {
            setUserResult({ ...userResult, free_credits: editFree, credits: editPaid });
            alert("Credits updated successfully!");
        }
    } catch (e) {
        console.error("Credit update failed", e);
    } finally {
        setIsUpdatingCredits(false);
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch(`${apiUrl}/api/admin/support/resolve`, {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${session?.access_token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ticketId })
        });

        if (res.ok) fetchAdminData();
    } catch (e) { console.error("Resolve failed", e); }
  };

  const handleReply = async (ticketId: string) => {
    const text = replyText[ticketId];
    if (!text) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${apiUrl}/api/admin/support/reply`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ticketId, message: text })
      });

      if (res.ok) {
        setReplyText({ ...replyText, [ticketId]: '' });
        fetchAdminData(); 
      }
    } catch (e) {
      console.error("Reply failed", e);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#09090b] text-white"><Spinner /></div>;

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-6 md:p-12 font-sans overflow-y-auto custom-scrollbar">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#27272a] pb-8">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 rounded-full hover:bg-[#27272a] transition-colors"><ArrowLeft className="w-6 h-6" /></button>
            <Logo showSubtitle subtitle="Admin Dashboard" textSize="text-3xl" />
          </div>
          <button onClick={fetchAdminData} className="flex items-center gap-2 px-4 py-2 bg-[#27272a] rounded-lg text-sm hover:bg-[#3f3f46] transition-colors">
            <RefreshCw className="w-4 h-4" /> Refresh Data
          </button>
        </header>

        {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl flex items-center gap-3 text-red-200">
                <AlertCircle className="w-5 h-5" />
                <p><strong>Error:</strong> {errorMsg}. Check if your email is in the admin whitelist.</p>
            </div>
        )}

        {/* Top Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Users', value: stats?.users, icon: Users, color: 'text-blue-500' },
            { label: 'Videos Generated', value: stats?.videos, icon: Video, color: 'text-purple-500' },
            { label: 'Total Projects Created', value: stats?.projects, icon: Zap, color: 'text-yellow-500' },
            { label: 'Open Tickets', value: stats?.tickets, icon: LifeBuoy, color: 'text-red-500' },
          ].map((stat, i) => (
            <div key={i} className="bg-[#18181b] p-6 rounded-2xl border border-[#27272a] shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-[#09090b] border border-[#27272a] ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">{stat.label}</span>
              </div>
              <div className="text-3xl font-bold text-white tabular-nums">{stat.value?.toLocaleString() || 0}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* User Lookup & Project History */}
          <div className="lg:col-span-1 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2"><Search className="w-5 h-5 text-gray-400" /> User Lookup</h2>
            <div className="bg-[#18181b] p-6 rounded-2xl border border-[#27272a] shadow-xl">
              <form onSubmit={handleSearch} className="space-y-4">
                <input 
                  type="email" 
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  placeholder="Enter user email..." 
                  className="w-full bg-[#09090b] border border-[#27272a] rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <button 
                  disabled={actionLoading || !searchEmail}
                  className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  {actionLoading ? <Spinner className="w-4 h-4" /> : "Search User"}
                </button>
              </form>

              {userResult && (
                <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="border-t border-[#27272a] pt-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-500/50 flex items-center justify-center text-indigo-400 font-bold">
                        {userResult.email ? userResult.email[0].toUpperCase() : '?'}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-bold truncate">{userResult.email || 'No email'}</p>
                        <p className="text-[10px] text-gray-500 font-mono italic">Since {new Date(userResult.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                       <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-[#27272a] pb-2">Manage Balance</h3>
                       
                       <div className="space-y-4">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-xs text-gray-400 font-medium">Free Videos</label>
                                <span className="text-xs font-bold text-white bg-[#27272a] px-2 py-0.5 rounded">{editFree}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setEditFree(Math.max(0, editFree - 1))} className="p-2 bg-[#27272a] rounded-lg hover:bg-[#3f3f46]"><Minus className="w-4 h-4" /></button>
                                <input type="range" min="0" max="50" value={editFree} onChange={(e) => setEditFree(parseInt(e.target.value))} className="flex-1 accent-indigo-500 h-1.5 bg-[#09090b] rounded-lg appearance-none cursor-pointer" />
                                <button onClick={() => setEditFree(editFree + 1)} className="p-2 bg-[#27272a] rounded-lg hover:bg-[#3f3f46]"><Plus className="w-4 h-4" /></button>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-xs text-gray-400 font-medium">Paid Credits</label>
                                <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">{editPaid}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setEditPaid(Math.max(0, editPaid - 10))} className="p-2 bg-[#27272a] rounded-lg hover:bg-[#3f3f46]"><Minus className="w-4 h-4" /></button>
                                <input type="number" value={editPaid} onChange={(e) => setEditPaid(parseInt(e.target.value) || 0)} className="flex-1 bg-[#09090b] border border-[#27272a] rounded-lg p-1.5 text-center text-sm font-bold text-white focus:ring-1 focus:ring-indigo-500 outline-none" />
                                <button onClick={() => setEditPaid(editPaid + 10)} className="p-2 bg-[#27272a] rounded-lg hover:bg-[#3f3f46]"><Plus className="w-4 h-4" /></button>
                            </div>
                          </div>

                          <button 
                            onClick={handleUpdateCredits}
                            disabled={isUpdatingCredits}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                          >
                            {isUpdatingCredits ? <Spinner className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                            Save Balance Changes
                          </button>
                       </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User Project History */}
            {userResult && (
               <div className="space-y-4">
                  <h3 className="text-sm font-bold flex items-center gap-2 text-gray-400 uppercase tracking-widest"><History className="w-4 h-4" /> Project History</h3>
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                     {userProjects.length === 0 ? (
                        <p className="text-xs text-gray-500 italic p-4 text-center bg-[#18181b] rounded-xl border border-[#27272a]">No projects started yet.</p>
                     ) : userProjects.map(p => (
                        <div key={p.id} className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] hover:border-[#3f3f46] transition-all">
                           <div className="flex justify-between items-start mb-1">
                              <span className="text-sm font-bold text-white truncate max-w-[150px]">{p.title}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-mono">{p.scenes?.length || 0} Scenes</span>
                           </div>
                           <p className="text-[10px] text-gray-500">{new Date(p.created_at).toLocaleDateString()}</p>
                        </div>
                     ))}
                  </div>
               </div>
            )}
          </div>

          {/* Main Content Area: Tickets & Suggestions */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-4 border-b border-[#27272a] pb-4">
                <button 
                    onClick={() => setActiveTab('tickets')}
                    className={`text-lg font-bold flex items-center gap-2 transition-colors ${activeTab === 'tickets' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    <LifeBuoy className="w-5 h-5" /> Active Tickets ({tickets.length})
                </button>
                <button 
                    onClick={() => setActiveTab('suggestions')}
                    className={`text-lg font-bold flex items-center gap-2 transition-colors ${activeTab === 'suggestions' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    <MessageSquare className="w-5 h-5" /> Suggestions ({suggestions.length})
                </button>
            </div>

            <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
              {activeTab === 'tickets' ? (
                tickets.length === 0 ? (
                    <div className="bg-[#18181b] p-10 rounded-2xl border border-dashed border-[#27272a] text-center text-gray-500">
                    No support tickets to display.
                    </div>
                ) : tickets.map((t) => (
                    <div key={t.id} className={`bg-[#18181b] rounded-2xl border ${t.status === 'open' ? 'border-[#27272a]' : 'border-green-500/20 opacity-70'} overflow-hidden shadow-lg transition-all`}>
                    <div className="p-5 border-b border-[#27272a] flex justify-between items-center bg-[#27272a]/20">
                        <div>
                        <h3 className="font-bold text-white flex items-center gap-2 text-lg">
                            {t.status === 'open' ? <AlertCircle className="w-5 h-5 text-yellow-500" /> : <CheckCircle2 className="w-5 h-5 text-green-500" />}
                            {t.subject}
                        </h3>
                        <p className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                            <Users className="w-3 h-3" /> {t.profile?.email || 'Unknown User'}
                            <span className="text-[#3f3f46]">•</span>
                            <Calendar className="w-3 h-3" /> {new Date(t.created_at).toLocaleDateString()}
                        </p>
                        </div>
                        {t.status === 'open' && (
                            <button 
                                onClick={() => handleResolveTicket(t.id)}
                                className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500 hover:text-white transition-all"
                            >
                                Mark as Resolved
                            </button>
                        )}
                    </div>
                    
                    <div className="p-5 space-y-4">
                        <div className="space-y-4 max-h-60 overflow-y-auto pr-2 text-sm bg-[#09090b] p-4 rounded-xl custom-scrollbar">
                        {(t.messages || []).map((m: any, idx: number) => (
                            <div key={idx} className={`flex ${m.is_admin ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] p-3 rounded-2xl ${m.is_admin ? 'bg-indigo-600 text-white rounded-tr-none shadow-md' : 'bg-[#27272a] text-gray-200 rounded-tl-none'}`}>
                                {m.message}
                                <div className={`text-[9px] mt-1 opacity-50 ${m.is_admin ? 'text-right' : 'text-left'}`}>
                                    {new Date(m.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </div>
                            </div>
                            </div>
                        ))}
                        </div>
                        
                        {t.status === 'open' && (
                            <div className="flex gap-2 pt-2 animate-in fade-in slide-in-from-bottom-2">
                                <input 
                                    type="text" 
                                    value={replyText[t.id] || ''}
                                    onChange={(e) => setReplyText({...replyText, [t.id]: e.target.value})}
                                    placeholder="Type professional admin response..." 
                                    className="flex-1 bg-[#09090b] border border-[#27272a] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                />
                                <button 
                                    onClick={() => handleReply(t.id)}
                                    disabled={!replyText[t.id]}
                                    className="bg-white text-black p-3 rounded-xl hover:bg-gray-200 transition-all disabled:opacity-30 shadow-lg"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        )}
                    </div>
                    </div>
                ))
              ) : (
                suggestions.length === 0 ? (
                    <div className="bg-[#18181b] p-10 rounded-2xl border border-dashed border-[#27272a] text-center text-gray-500">
                    No suggestions yet.
                    </div>
                ) : suggestions.map((s) => (
                    <div key={s.id} className="bg-[#18181b] p-6 rounded-2xl border border-[#27272a] shadow-lg">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
                                    <MessageSquare className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-white">{s.email || 'Anonymous'}</p>
                                    <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">{new Date(s.created_at).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <span className="text-[10px] bg-green-500/10 text-green-500 px-2 py-0.5 rounded font-bold uppercase">Feedback</span>
                        </div>
                        <p className="text-sm text-gray-300 leading-relaxed bg-[#09090b] p-4 rounded-xl border border-[#27272a]">
                            {s.message}
                        </p>
                    </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};