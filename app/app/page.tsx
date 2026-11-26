'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Auth } from '../../components/UI/Auth';
import { supabase } from '../../lib/supabase';
import { Session } from '@supabase/supabase-js';
import { CheckCircle2, Loader2, Sparkles, XCircle } from 'lucide-react';
import { getConfig, loadConfig } from '../../src/config';

// Load these components with SSR disabled to prevent Hydration Crashes
const FilmStudio = dynamic(() => import('../../components/UI/FilmStudio').then(mod => mod.FilmStudio), { ssr: false });
const Library = dynamic(() => import('../../components/UI/Library').then(mod => mod.Library), { ssr: false });
const AdminPortal = dynamic(() => import('../../components/UI/AdminPortal').then(mod => mod.AdminPortal), { ssr: false });

export default function AppStudio() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [view, setView] = useState<'studio' | 'library' | 'admin' | 'payment-callback' | 'auth'>('studio');
  const [isRecoveryMode, setIsRecoveryMode] = useState<boolean>(false);
  const [paymentStatus, setPaymentStatus] = useState<{ state: 'idle' | 'verifying' | 'success' | 'cancelled' | 'error'; credits: number; error: string | null }>({ state: 'idle', credits: 0, error: null });
  const [configLoaded, setConfigLoaded] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    
    if (params.get('payment_callback')) {
        const txId = params.get('transaction_id');
        const status = params.get('status');
        window.history.replaceState({}, '', window.location.pathname);
        setView('payment-callback');

        if (status === 'cancelled') {
            setPaymentStatus({ state: 'cancelled', credits: 0, error: "Payment was cancelled." });
        } else if (txId) {
            verifyPayment(txId);
        } else {
            setPaymentStatus({ state: 'error', credits: 0, error: "No transaction ID found." });
        }
    }

    if (window.location.hash && window.location.hash.includes('type=recovery')) {
      setIsRecoveryMode(true);
    }

    const init = async () => {
      try {
        await loadConfig();
        setConfigLoaded(true);
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          if (error.message.includes("Refresh Token Not Found") || error.status === 400) {
            await supabase.auth.signOut();
            setSession(null);
            setView('auth');
          }
        } else {
          setSession(session);
          if (!session) setView('auth');
        }
      } catch (e) {
        console.error("Initialization failed:", e);
      } finally {
        setLoading(false);
      }
    };
    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (session) {
          if (view === 'auth') setView('studio');
      } else {
          setView('auth');
      }
      if (event === 'PASSWORD_RECOVERY') setIsRecoveryMode(true);
      if (event === 'SIGNED_OUT') setView('auth');
    });

    return () => subscription.unsubscribe();
  }, []);

  const verifyPayment = async (txId: string) => {
      const { apiUrl } = getConfig();
      setPaymentStatus({ state: 'verifying', credits: 0, error: null });
      try {
          const res = await fetch(`${apiUrl}/api/payments/verify?transaction_id=${txId}`);
          const data = await res.json();
          if (data.success) {
              setPaymentStatus({ state: 'success', credits: data.credits || 0, error: null });
              setTimeout(() => setView('studio'), 5000);
          } else {
              setPaymentStatus({ state: 'error', credits: 0, error: data.error || "Verification failed" });
          }
      } catch (e) {
          setPaymentStatus({ state: 'error', credits: 0, error: "Connection error" });
      }
  };

  const handleBackToStudio = () => {
      window.history.replaceState({}, '', window.location.pathname);
      setView('studio');
  };

  if (loading || !configLoaded) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (isRecoveryMode) return <Auth mode="update_password" />;
  
  if (!session) {
      return <Auth onBack={() => window.location.href = '/'} />;
  }

  if (view === 'payment-callback') {
      return (
          <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-6 font-sans">
              <div className="max-w-md w-full bg-[#18181b] border border-[#27272a] rounded-3xl p-10 text-center space-y-8 shadow-2xl">
                  {paymentStatus.state === 'verifying' ? (
                      <>
                          <div className="relative mx-auto w-24 h-24">
                              <Loader2 className="w-24 h-24 text-indigo-500 animate-spin" />
                              <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-indigo-300 animate-pulse" />
                          </div>
                          <div className="space-y-2">
                            <h2 className="text-2xl font-bold">Verifying Funds...</h2>
                            <p className="text-gray-400 text-sm">Securing your cinematic credits.</p>
                          </div>
                      </>
                  ) : paymentStatus.state === 'cancelled' ? (
                      <>
                          <div className="mx-auto w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/30">
                              <XCircle className="w-10 h-10 text-amber-500" />
                          </div>
                          <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-white">Payment Cancelled</h2>
                            <p className="text-gray-400 text-sm">No charges were made.</p>
                          </div>
                          <button onClick={handleBackToStudio} className="w-full py-4 bg-[#27272a] text-white font-bold rounded-xl hover:bg-[#3f3f46] transition-all">Back to Studio</button>
                      </>
                  ) : paymentStatus.state === 'error' ? (
                      <>
                          <div className="mx-auto w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center border border-red-500/50">
                              <span className="text-4xl">❌</span>
                          </div>
                          <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-white">Verification Failed</h2>
                            <p className="text-red-400 text-sm">{paymentStatus.error}</p>
                          </div>
                          <button onClick={handleBackToStudio} className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all">Return to Studio</button>
                      </>
                  ) : (
                      <>
                          <div className="mx-auto w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/50 relative">
                              <CheckCircle2 className="w-12 h-12 text-green-500" />
                              <div className="absolute -top-1 -right-1 bg-white text-black text-[10px] font-black px-2 py-1 rounded-full shadow-lg">+ {paymentStatus.credits}</div>
                          </div>
                          <div className="space-y-2">
                            <h2 className="text-3xl font-black text-white">Lights, Camera, Action!</h2>
                            <p className="text-gray-400 text-sm">Your account has been credited.</p>
                          </div>
                          <div className="pt-4">
                            <button onClick={handleBackToStudio} className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/20 transition-all">Back to Studio</button>
                          </div>
                      </>
                  )}
              </div>
          </div>
      );
  }

  if (view === 'library') return <Library onBack={() => setView('studio')} />;
  if (view === 'admin') return <AdminPortal onBack={() => setView('studio')} />;

  return (
    <div className="font-sans">
        <FilmStudio 
            onViewLibrary={() => setView('library')} 
            onViewAdmin={() => setView('admin')} 
        />
    </div>
  );
}
