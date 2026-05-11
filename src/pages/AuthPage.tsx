import { useState } from 'react';
import { motion } from 'motion/react';
import { Gavel, Mail, Lock, ArrowRight, Github, Chrome, Shield, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  GithubAuthProvider
} from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleEmailAuth = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Initialize user profile in Firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          role: 'user'
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (providerName: 'google' | 'github') => {
    setLoading(true);
    setError(null);
    try {
      const provider = providerName === 'google' 
        ? new GoogleAuthProvider() 
        : new GithubAuthProvider();
      
      const result = await signInWithPopup(auth, provider);
      
      // Initialize/Update profile
      await setDoc(doc(db, 'users', result.user.uid), {
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        photoURL: result.user.photoURL,
        createdAt: serverTimestamp(), // This will be ignored if already exists in some rules, but here let's assume we use setDoc with merge if we wanted to preserve. 
        updatedAt: serverTimestamp(),
        role: 'user'
      }, { merge: true });

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-margin-mobile md:px-margin-desktop py-12 flex flex-col items-center justify-center min-h-screen relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary-container/5 rounded-full blur-[100px] animate-pulse delay-700" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel w-full max-w-md rounded-[2.5rem] p-10 md:p-12 shadow-2xl relative z-10 border border-white/50"
      >
        <div className="text-center space-y-6 mb-12">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <Gavel className="text-primary w-12 h-12 transition-transform group-hover:rotate-12" />
            <h1 className="text-4xl font-bold font-lexend text-primary tracking-tight">Holdline</h1>
          </Link>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-on-surface">
              {isLogin ? 'Welcome back.' : 'Secure your future.'}
            </h2>
            <p className="text-on-surface-variant font-medium">
              {isLogin ? "Your legal vault is waiting." : "Start your path to stabilization today."}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-xl text-sm font-bold border border-error/20">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleEmailAuth}>
          <div className="space-y-4">
             <div className="space-y-2">
                <label className="text-sm font-bold text-on-surface-variant ml-1">Email Address</label>
                <div className="relative">
                   <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
                   <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@example.com"
                      required
                      className="w-full pl-14 pr-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-outline/50"
                   />
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-sm font-bold text-on-surface-variant ml-1">Password</label>
                <div className="relative">
                   <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
                   <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full pl-14 pr-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-outline/50"
                   />
                </div>
                {isLogin && (
                  <div className="text-right">
                    <button type="button" className="text-xs font-bold text-primary hover:underline">Forgot Password?</button>
                  </div>
                )}
             </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-5 text-lg flex items-center justify-center gap-3 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
          >
             {loading ? <Loader2 className="animate-spin" /> : isLogin ? 'Enter Vault' : 'Create Account'}
             {!loading && <ArrowRight size={20} />}
          </button>

          <div className="relative py-4">
             <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-outline-variant/30" /></div>
             <div className="relative flex justify-center text-xs font-bold uppercase tracking-widest bg-transparent"><span className="px-4 text-outline/60 bg-white/50 backdrop-blur-sm rounded-full">Or connect with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <button 
               type="button"
               disabled={loading}
               onClick={() => handleOAuth('google')}
               className="flex items-center justify-center gap-2 py-4 border-2 border-outline-variant rounded-2xl hover:bg-surface-container transition-all active:scale-95 disabled:opacity-50"
             >
                <Chrome size={20} className="text-on-surface" />
                <span className="text-sm font-bold">Google</span>
             </button>
             <button 
               type="button"
               disabled={loading}
               onClick={() => handleOAuth('github')}
               className="flex items-center justify-center gap-2 py-4 border-2 border-outline-variant rounded-2xl hover:bg-surface-container transition-all active:scale-95 disabled:opacity-50"
             >
                <Github size={20} className="text-on-surface" />
                <span className="text-sm font-bold">GitHub</span>
             </button>
          </div>
        </form>

        <div className="mt-12 text-center space-y-6">
           <p className="text-on-surface-variant font-medium">
             {isLogin ? "New to Holdline?" : "Already protected?"}
             <button 
               onClick={() => setIsLogin(!isLogin)}
               className="ml-2 text-primary font-bold hover:underline"
             >
               {isLogin ? 'Create Account' : 'Sign In'}
             </button>
           </p>
           
           <div className="flex items-center justify-center gap-2 text-[10px] text-outline font-bold uppercase tracking-tighter">
             <Shield size={12} className="text-primary" />
             AES-256 BANK-LEVEL ENCRYPTION
           </div>
        </div>
      </motion.div>
    </div>
  );
}
