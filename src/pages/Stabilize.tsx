import { motion } from 'motion/react';
import { ShieldCheck, Heart, Leaf, Anchor, ArrowRight, MessageSquare, Scale, AlertOctagon } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Stabilize() {
  return (
    <div className="px-margin-mobile md:px-margin-desktop py-12 max-w-max-width mx-auto space-y-24">
      {/* Hero Header */}
      <section className="text-center space-y-8 py-12">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-primary/10 rounded-[2rem] mx-auto flex items-center justify-center text-primary rotate-6 mb-12 shadow-inner"
        >
          <Anchor size={48} />
        </motion.div>
        <h1 className="text-6xl md:text-8xl font-black text-on-surface tracking-tighter leading-[0.9]">
          Breathe. <br />
          <span className="text-primary-container italic">The ground is solid.</span>
        </h1>
        <p className="text-2xl text-on-surface-variant max-w-3xl mx-auto leading-relaxed font-lexend font-medium">
          The minutes following a termination are the most turbulent. 
          We are here to stabilize the panic, protect your rights, and help you regain your footing.
        </p>
      </section>

      {/* Immediate Legal Anchor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <div className="lg:col-span-12">
          <div className="bg-error-container/10 border-2 border-error/20 p-12 rounded-[3rem] relative overflow-hidden group">
            <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center text-center md:text-left">
              <div className="w-24 h-24 bg-error text-white rounded-3xl flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-transform">
                <AlertOctagon size={48} />
              </div>
              <div className="space-y-6">
                <h2 className="text-4xl font-black text-on-error-container tracking-tight">The Golden Rule: DO NOT SIGN.</h2>
                <p className="text-xl text-on-error-container/80 leading-relaxed max-w-2xl">
                  Employers often provide severance agreements that require a signature in exchange for benefits. 
                  <strong className="text-error"> You legally have time to review this.</strong> Signing immediately often waives your right to any future claims.
                </p>
                <Link to="/attorneys" className="inline-flex items-center gap-3 text-error font-black text-lg hover:underline">
                  Talk to an attorney first <ArrowRight />
                </Link>
              </div>
            </div>
            <div className="absolute right-0 top-0 w-96 h-96 bg-error/5 rounded-full blur-3xl -mr-48 -mt-48" />
          </div>
        </div>
      </section>

      {/* Mental Stabilization Cards */}
      <section className="space-y-12">
        <div className="text-center md:text-left">
          <h2 className="text-4xl font-bold text-on-surface tracking-tight">First 48-Hour Protocol</h2>
          <p className="text-on-surface-variant">Three pillars to keep you centered as you start this transition.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              icon: ShieldCheck, 
              title: "Establish Boundaries", 
              desc: "Cease all communication with your former employer until you have spoken with an advocate. Secure your personal files if still accessible.",
              color: "bg-blue-50 text-blue-600"
            },
            { 
              icon: Heart, 
              title: "Mental Health First", 
              desc: "A job loss is a grief event. Allow yourself to feel the shock without making impulsive career or financial decisions within the first 24 hours.",
              color: "bg-red-50 text-red-600"
            },
            { 
              icon: Leaf, 
              title: "Clear the Fog", 
              desc: "Don't look at job boards yet. Focus on the 'Intake' here to see your legal standing. Clarity is the antidote to anxiety.",
              color: "bg-green-50 text-green-600"
            }
          ].map((card, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.2 }}
              className="glass-panel p-10 rounded-[2.5rem] space-y-6 hover:shadow-2xl transition-all duration-500 border border-white/50 group"
            >
              <div className={`w-16 h-16 ${card.color} rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6 shadow-sm`}>
                <card.icon size={32} />
              </div>
              <h3 className="text-2xl font-bold text-on-surface font-lexend">{card.title}</h3>
              <p className="text-on-surface-variant leading-relaxed">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Support Anchor */}
      <section className="bg-primary text-on-primary rounded-[3rem] p-16 text-center space-y-10 relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <h2 className="text-5xl font-black tracking-tighter">Need someone to talk to right now?</h2>
          <p className="text-xl opacity-90 max-w-2xl mx-auto leading-relaxed font-lexend">
            Our Case Managers provide immediate emotional and logistical grounding for professionals in shock.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
            <button className="bg-white text-primary px-12 py-5 rounded-2xl font-black text-xl hover:bg-white/90 transition-all flex items-center justify-center gap-3 shadow-xl hover:scale-105 active:scale-95">
              <MessageSquare />
              Connect to Support
            </button>
            <Link to="/intake" className="bg-primary-container text-on-primary-container px-12 py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 shadow-xl hover:scale-105 active:scale-95">
              <Scale />
              Assess My Standing
            </Link>
          </div>
        </div>
        
        {/* Background blobs */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -ml-32 -mt-32" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mb-48" />
      </section>
    </div>
  );
}
