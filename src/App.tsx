import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AttorneyDirectory from './pages/AttorneyDirectory';
import IntakeFlow from './pages/IntakeFlow';
import LegalAboutPage from './pages/LegalAboutPage';
import AuthPage from './pages/AuthPage';
import Stabilize from './pages/Stabilize';
import { motion } from 'motion/react';
import { ArrowRight, ShieldCheck, Scale, Gavel } from 'lucide-react';
import { useState, useEffect } from 'react';
import { auth } from './firebase';
import lawyerImg from '@/lawyer.png';

const LandingPage = () => {
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    return auth.onAuthStateChanged((u) => setUser(u));
  }, []);

  return (
    <div className="flex flex-col">
      {/* Critical Banner */}
      <div className="bg-error text-white py-4 px-margin-mobile md:px-margin-desktop text-center font-black tracking-wide text-sm md:text-base sticky top-20 z-40 shadow-lg">
        ⚠️ URGENT: DO NOT SIGN ANY SEVERANCE DOCUMENTS UNTIL YOU CONSULT AN ATTORNEY.
      </div>

      <div className="px-margin-mobile md:px-margin-desktop space-y-32">
        {/* Hero */}
        <section className="pt-12">
          <div className="max-w-max-width mx-auto flex flex-col lg:flex-row items-center gap-16">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1 space-y-10"
            >
              <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-primary-container/10 text-primary rounded-full text-sm font-bold border border-primary/10 shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(255,140,0,0.5)]" />
                Immediate Protection Active
              </div>
              <h1 className="text-6xl md:text-8xl font-extrabold text-on-surface leading-[1.05] tracking-tighter font-lexend">
                You are in the <br />
                <span className="text-primary-container italic">right place.</span>
              </h1>
              <p className="text-xl text-on-surface-variant max-w-xl leading-relaxed font-medium">
                Termination is overwhelming, but you aren't walking this path alone. 
                We provide the clarity, legal network, and emotional stabilization you need to move forward with confidence.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 pt-4">
                <Link to={user ? "/intake" : "/auth"} className="btn-primary text-xl px-12 py-6 flex items-center justify-center gap-3 group shadow-2xl">
                  {user ? "Start Intake Flow" : "Get Guidance Now"}
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/legal" className="btn-secondary text-xl px-12 py-6 flex items-center justify-center gap-3">
                  Our Vision
                </Link>
              </div>
              <div className="flex items-center gap-4 pt-4">
                 <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-surface-container overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i+20}`} alt="User Avatar" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                 </div>
                 <p className="text-sm font-bold text-on-surface-variant italic">
                   Helping 1,200+ professionals stabilize this month.
                 </p>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 relative w-full"
            >
              <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.15)] relative border-8 border-white p-2 bg-gradient-to-br from-primary/20 via-surface to-primary/5 min-h-[500px]">
                 {/* Fallback pattern if images fail */}
                 <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#00658d_1px,transparent_1px)] [background-size:20px_20px]" />
                 <img 
                    src={lawyerImg} 
                    alt="Professional guidance"
                    className="w-full h-full object-cover rounded-[2.5rem] relative z-10"
                    referrerPolicy="no-referrer"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-primary/30 to-transparent z-20" />
              </div>
              
              <div className="absolute -bottom-10 -left-10 glass-panel p-10 rounded-[2.5rem] shadow-2xl max-w-sm border border-white/80 ring-1 ring-black/5 animate-float transform hover:scale-105 transition-all z-30">
                 <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4 shadow-inner">
                    <ShieldCheck size={28} />
                 </div>
                 <h3 className="text-2xl font-bold text-primary mb-2 font-lexend">You have rights.</h3>
                 <p className="text-sm text-on-surface-variant leading-relaxed">
                   Your severance package, equity, and future career prospects are protected by specific labor laws. 
                   We help you claim them.
                 </p>
              </div>

              <div className="absolute -top-10 -right-10 glass-panel p-6 rounded-3xl shadow-xl flex items-center gap-4 bg-white/90 border border-white z-30">
                 <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white">
                    <Scale size={20} />
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-outline uppercase tracking-wider">Estimated Recovery</p>
                    <h4 className="text-xl font-bold text-green-600">+$24,500.00</h4>
                 </div>
              </div>
            </motion.div>
          </div>
        </section>

      {/* Quick Features */}
      <section className="max-w-max-width mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 pb-24">
         {[
           { title: "Rapid Intake", desc: "Share your case details securely in under 5 minutes.", icon: ShieldCheck },
           { title: "Attorney Match", desc: "Direct access to pre-vetted employment law specialists.", icon: Gavel },
           { title: "Resource Vault", desc: "Actionable templates and guides for every step.", icon: ShieldCheck }
         ].map((f, i) => (
           <div key={i} className="text-center space-y-4">
              <div className="w-16 h-16 bg-surface-container rounded-2xl mx-auto flex items-center justify-center text-primary shadow-sm">
                 <f.icon size={32} />
              </div>
              <h3 className="text-xl font-bold text-on-surface">{f.title}</h3>
              <p className="text-on-surface-variant px-4">{f.desc}</p>
           </div>
         ))}
      </section>
    </div>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/attorneys" element={<AttorneyDirectory />} />
          <Route path="/intake" element={<IntakeFlow />} />
          <Route path="/legal" element={<LegalAboutPage />} />
          <Route path="/stabilize" element={<Stabilize />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}


