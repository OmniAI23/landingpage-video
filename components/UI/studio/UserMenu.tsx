import React, { useRef, useState, useEffect } from 'react';
import { User, ChevronDown, RefreshCw, Zap, Library, MessageSquarePlus, LifeBuoy, LogOut, ShieldCheck } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { getConfig } from '../../../src/config';

interface UserMenuProps {
  userEmail: string;
  userId: string | null;
  onViewLibrary: () => void;
  onViewAdmin: () => void;
  onOpenModal: (type: 'suggest' | 'support' | 'credits') => void;
  onSignOut: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ userEmail, userId, onViewLibrary, onViewAdmin, onOpenModal, onSignOut }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [credits, setCredits] = useState<{ free: number; paid: number }>({ free: 0, paid: 0 });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  
  const { apiUrl } = getConfig();

  // Define admin emails - should match server/api.ts
  const isAdmin = ['charlesplacidus@gmail.com', 'admin@yourstudio.com'].includes(userEmail.toLowerCase());

  const fetchCredits = async () => {
      if (!userId) return;
      setIsRefreshing(true);
      try {
        const res = await fetch(`${apiUrl}/api/credits/${userId}`);
        if (res.ok) {
            const data = await res.json();
            setCredits({
                free: data.free_credits || 0,
                paid: data.credits || 0
            });
        }
      } catch (e) {
          console.error("Failed to fetch credits", e);
      } finally {
          setIsRefreshing(false);
      }
  };

  useEffect(() => {
    if (userId) fetchCredits();
  }, [userId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
     <div className="flex items-center gap-3 pl-4 border-l border-[#27272a] relative" ref={userMenuRef}>
         <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 hover:bg-[#27272a] p-2 rounded-xl transition-colors outline-none"
         >
            <div className="text-right hidden sm:block">
                <p className="text-xs text-gray-400">Signed in</p>
                <p className="text-sm font-medium text-white max-w-[150px] truncate">{userEmail}</p>
            </div>
            <div className="h-8 w-8 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-500/30 text-indigo-400">
                <User className="w-4 h-4" />
            </div>
            <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
         </button>

         {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-[#18181b] border border-[#27272a] rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                <div className="p-4 border-b border-[#27272a] bg-[#27272a]/30">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Balance</span>
                        <button 
                            onClick={fetchCredits} 
                            disabled={isRefreshing}
                            className={`text-indigo-400 hover:text-white transition-colors ${isRefreshing ? 'animate-spin opacity-50' : ''}`}
                        >
                            <RefreshCw className="w-3 h-3" />
                        </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                        <div className="bg-[#09090b] rounded p-2 text-center border border-[#3f3f46]">
                            <span className="block text-xl font-bold text-white">{credits.free}</span>
                            <span className="text-[10px] text-gray-500 uppercase">Free Videos</span>
                        </div>
                        <div className="bg-[#09090b] rounded p-2 text-center border border-[#3f3f46]">
                            <span className="block text-xl font-bold text-indigo-400">{credits.paid}</span>
                            <span className="text-[10px] text-gray-500 uppercase">Paid Credits</span>
                        </div>
                    </div>
                    <button onClick={() => { onOpenModal('credits'); setShowUserMenu(false); }} className="w-full py-1.5 text-xs font-bold text-black bg-white rounded hover:bg-gray-200 transition-colors flex items-center justify-center">
                        <Zap className="w-3 h-3 mr-1 text-yellow-600" /> Get More Credits
                    </button>
                </div>

                <div className="p-2 space-y-1">
                    {isAdmin && (
                        <button onClick={() => { onViewAdmin(); setShowUserMenu(false); }} className="w-full flex items-center px-3 py-2.5 text-sm text-indigo-400 font-bold hover:bg-indigo-500/10 rounded-lg transition-colors group border border-indigo-500/20 mb-1">
                            <ShieldCheck className="w-4 h-4 mr-3" />
                            Admin Portal
                        </button>
                    )}
                    <button onClick={() => { onViewLibrary(); setShowUserMenu(false); }} className="w-full flex items-center px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-[#27272a] rounded-lg transition-colors group">
                        <Library className="w-4 h-4 mr-3 text-gray-500 group-hover:text-indigo-400" />
                        My Library
                    </button>
                    <button onClick={() => { onOpenModal('suggest'); setShowUserMenu(false); }} className="w-full flex items-center px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-[#27272a] rounded-lg transition-colors group">
                        <MessageSquarePlus className="w-4 h-4 mr-3 text-gray-500 group-hover:text-green-400" />
                        Suggest a Feature
                    </button>
                     <button onClick={() => { onOpenModal('support'); setShowUserMenu(false); }} className="w-full flex items-center px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-[#27272a] rounded-lg transition-colors group">
                        <LifeBuoy className="w-4 h-4 mr-3 text-gray-500 group-hover:text-blue-400" />
                        Support
                    </button>
                </div>

                <div className="p-2 border-t border-[#27272a]">
                    <button 
                        onClick={onSignOut}
                        className="w-full flex items-center px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                        <LogOut className="w-4 h-4 mr-3" />
                        Sign Out
                    </button>
                </div>
            </div>
         )}
     </div>
  );
};
