import { Shield, BookOpen, Scale, Verified, Lock, Globe } from 'lucide-react';

export default function LegalAboutPage() {
  return (
    <div className="px-margin-mobile md:px-margin-desktop py-16 max-w-5xl mx-auto space-y-24">
      {/* Vision Statement */}
      <section className="text-center space-y-8">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl mx-auto flex items-center justify-center text-primary rotate-12 mb-8 shadow-xl">
           <Scale size={40} />
        </div>
        <h1 className="text-5xl md:text-7xl font-bold text-on-surface tracking-tighter leading-tight">
          Your Rights, <br />
          <span className="text-primary-container italic">Explained.</span>
        </h1>
        <p className="text-xl text-on-surface-variant max-w-3xl mx-auto leading-relaxed font-medium">
          Holdline was founded on a simple principle: your career ending shouldn't mean your rights do. 
          Through a blend of rapid legal matching and data-driven guidance, we bring transparency to a process often shrouded in anxiety.
        </p>
      </section>

      {/* Philosophy Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         {[
           { icon: Shield, title: "Radical Transparency", desc: "Know where you stand. Our algorithm demystifies complex labor laws within minutes.", color: "bg-blue-50 text-blue-600" },
           { icon: Verified, title: "Elite Network", desc: "We only partner with top-tier employment litigators who prioritize employee rights.", color: "bg-green-50 text-green-600" },
           { icon: Lock, title: "Zero-Trust Security", desc: "Your data is encrypted end-to-end. We maintain attorney-client privilege from the first click.", color: "bg-purple-50 text-purple-600" }
         ].map((item, idx) => (
           <div key={idx} className="glass-panel p-10 rounded-[2.5rem] space-y-6 hover:shadow-2xl transition-all duration-500 border border-outline-variant/30 group">
              <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6 shadow-sm`}>
                 <item.icon size={28} />
              </div>
              <h3 className="text-2xl font-bold text-on-surface font-lexend">{item.title}</h3>
              <p className="text-on-surface-variant leading-relaxed">{item.desc}</p>
           </div>
         ))}
      </div>

      {/* Detail Sections */}
      <div className="space-y-16">
        <div className="flex flex-col md:flex-row gap-12 items-center bg-surface-container-high rounded-[3rem] p-12 overflow-hidden relative">
           <div className="flex-1 space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-widest">
                 State Compliance
              </div>
              <h2 className="text-4xl font-bold text-on-surface">Navigating the 50 Shades of Grey (States)</h2>
              <p className="text-on-surface-variant leading-relaxed text-lg">
                Employment law in California is not the same as in Florida. Holdline maps your case against local statutes, 
                WARC acts, and prevailing jurisdiction precedents to ensure your stabilization plan is legally bulletproof.
              </p>
              <button className="btn-secondary px-8 py-4 flex items-center gap-2 hover:bg-primary hover:text-white transition-all">
                 <BookOpen size={20} />
                 Read the Compliance Whitepaper
              </button>
           </div>
           <div className="flex-1 relative h-64 md:h-auto w-full">
              <div className="absolute inset-0 bg-primary/5 rounded-3xl grid grid-cols-4 grid-rows-4 gap-4 p-8 opacity-40">
                 {Array.from({length: 16}).map((_, i) => (
                   <div key={i} className="bg-primary-container rounded-lg animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
                 ))}
              </div>
              <Globe className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary w-32 h-32 opacity-20" />
           </div>
        </div>

        <div className="text-center py-24 glass-panel rounded-[3rem] border border-primary/20 space-y-8 bg-gradient-to-br from-white to-primary/5">
           <h2 className="text-5xl font-bold text-on-surface tracking-tight">The Path Forward is Clear.</h2>
           <p className="text-on-surface-variant max-w-2xl mx-auto text-xl italic font-lexend">
             "Holdline transformed what felt like a personal failure into a strategic профессиональный pivot. They gave me my dignity back."
           </p>
           <div className="flex flex-col items-center gap-4">
              <div className="flex gap-1 text-[#ff8c00]">
                 {Array.from({length: 5}).map((_, i) => <Scale key={i} size={16} fill="currentColor" />)}
              </div>
              <span className="font-bold text-on-surface">Alex R., Software Engineer</span>
           </div>
        </div>
      </div>
    </div>
  );
}
