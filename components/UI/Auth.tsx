import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Mail, Loader2, ArrowRight, AlertTriangle, Eye, EyeOff, KeyRound, ArrowLeft } from 'lucide-react';
import { Logo } from './Logo';

interface AuthProps {
  mode?: 'auth' | 'update_password';
  onBack?: () => void;
}

export const Auth: React.FC<AuthProps> = ({ mode = 'auth', onBack }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(mode === 'update_password' ? false : false);
  const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b] px-4">
        <div className="max-w-xl w-full bg-[#18181b] p-8 rounded-2xl border border-yellow-500/30 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 to-orange-500"></div>
           
           <div className="flex items-center space-x-4 mb-6">
             <Logo iconSize={7} />
             <div>
               <h2 className="text-2xl font-bold text-white">Project Setup</h2>
               <p className="text-gray-400 text-sm">Environment configuration required</p>
             </div>
           </div>

           <div className="space-y-6">
             <div className="bg-[#27272a] p-4 rounded-xl border border-[#3f3f46]">
               <p className="text-sm text-gray-300 mb-2 font-medium">1. Create a <code className="text-yellow-400">.env</code> file in the project root.</p>
               <p className="text-sm text-gray-300 mb-4 font-medium">2. Add the following variables:</p>
               
               <div className="bg-black p-4 rounded-lg border border-[#3f3f46] font-mono text-xs text-green-400 overflow-x-auto relative group">
                  <pre>
{`# --- Frontend (Local .env.local or AWS Amplify Environment Variables) ---
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=https://your-backend-api.example.com`}
                  </pre>
               </div>
             </div>

             <button 
               onClick={() => window.location.reload()}
               className="w-full py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors"
             >
               I've updated the .env file (Reload)
             </button>
           </div>
        </div>
      </div>
    );
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // UPDATED: Redirect URL now explicitly points to /app for Next.js routing
    const redirectUrl = `${window.location.origin}/app`;

    try {
      if (mode === 'update_password') {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage({ type: 'success', text: 'Password updated successfully! Redirecting...' });
        setTimeout(() => window.location.href = '/app', 2000);
      } else if (isForgotPassword) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: redirectUrl,
        });
        if (error) throw error;
        setMessage({ type: 'success', text: 'Password reset link sent to your email!' });
      } else if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectUrl }
        });
        if (error) throw error;
        setMessage({ type: 'success', text: 'Check your email for the login link!' });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Authentication failed' });
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (mode === 'update_password') return 'Set New Password';
    if (isForgotPassword) return 'Reset Password';
    return isSignUp ? 'Create Account' : 'Welcome Back';
  };

  const getSubtitle = () => {
    if (mode === 'update_password') return 'Enter your new secure password below';
    if (isForgotPassword) return 'Enter your email to receive a reset link';
    return isSignUp ? 'Sign up to save your film projects' : 'Sign in to access your studio';
  };

  const getButtonText = () => {
    if (loading) return <Loader2 className="animate-spin h-5 w-5" />;
    if (mode === 'update_password') return 'Update Password';
    if (isForgotPassword) return 'Send Reset Link';
    return isSignUp ? 'Sign Up' : 'Sign In';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b] px-4 relative overflow-hidden font-sans antialiased">
      <div className="max-w-md w-full space-y-8 bg-[#18181b] p-8 rounded-3xl border border-[#27272a] shadow-2xl relative">
        {onBack && (
          <button 
            onClick={onBack}
            className="absolute top-8 left-8 p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}

        <div className="text-center">
          <Logo className="justify-center mb-6" iconSize={9} textSize="text-3xl" />
          <h2 className="text-2xl font-bold text-white mb-1">{getTitle()}</h2>
          <p className="text-sm text-gray-400">{getSubtitle()}</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleAuth}>
          <div className="space-y-4">
            {mode !== 'update_password' && (
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 bg-[#09090b] border border-[#27272a] rounded-lg py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="director@studio.com"
                  />
                </div>
              </div>
            )}
            
            {!isForgotPassword && (
              <div>
                 <label className="block text-sm font-medium text-gray-400 mb-1">
                   {mode === 'update_password' ? 'New Password' : 'Password'}
                 </label>
                 <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                     <KeyRound className="h-5 w-5 text-gray-500" />
                   </div>
                   <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-10 pr-10 bg-[#09090b] border border-[#27272a] rounded-lg py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                 </div>
              </div>
            )}
          </div>

          {mode === 'auth' && !isSignUp && !isForgotPassword && (
            <div className="flex justify-end">
              <button 
                type="button"
                onClick={() => { setIsForgotPassword(true); setMessage(null); }}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {message && (
            <div className={`p-3 rounded-lg text-sm ${message.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
              {message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-lg shadow-indigo-500/20"
          >
            <span className="flex items-center">
                {getButtonText()} 
                {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
            </span>
          </button>
        </form>
        
        <div className="text-center space-y-4">
            {mode === 'auth' && (
              <button 
                  onClick={() => { 
                    if (isForgotPassword) {
                      setIsForgotPassword(false);
                    } else {
                      setIsSignUp(!isSignUp); 
                    }
                    setMessage(null); 
                  }}
                  className="text-xs text-gray-500 hover:text-white transition-colors"
              >
                  {isForgotPassword ? 'Back to Sign In' : (isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up")}
              </button>
            )}
        </div>
      </div>
    </div>
  );
};
