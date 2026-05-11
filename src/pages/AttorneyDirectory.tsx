import { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, Star, MessageSquare, ArrowRight, ShieldCheck, FileText, ChevronDown, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../firebase';
import { collection, query, getDocs } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

interface Attorney {
  id: string;
  name: string;
  role: string;
  image: string;
  bio: string;
  successRate: string;
  location: string;
  specialty: string;
  tags: string[];
}

const MOCK_ATTORNEYS: Attorney[] = [
  {
    id: '1',
    name: "Elena Rodriguez",
    role: "Senior Employment Litigator",
    image: "https://images.unsplash.com/photo-1589118949245-7d38baf380d6?q=80&w=1470&auto=format&fit=crop",
    bio: "Specializing in complex severance negotiations and wrongful termination cases for tech executives and mid-level managers. Over 15 years of advocacy.",
    successRate: "98% Success",
    location: "California",
    specialty: "Employment Law",
    tags: ["California", "Employment Law", "Litigation"]
  },
  {
    id: '2',
    name: "Marcus Thorne",
    role: "Contract Specialist",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1374&auto=format&fit=crop",
    bio: "Expert in non-compete agreements and benefit transitions. Helping professionals protect their future interests during structural reorganizations.",
    successRate: "NY Bar Leader",
    location: "New York",
    specialty: "Contract Review",
    tags: ["New York", "Contract Review", "Non-Compete"]
  },
  {
    id: '3',
    name: "Jordan Wei",
    role: "Wrongful Termination Specialist",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1374&auto=format&fit=crop",
    bio: "Passionate advocate for employee rights in corporate downsizing scenarios. Focuses on maximizing equity retention and severance packages.",
    successRate: "Free Intro",
    location: "Texas",
    specialty: "Wrongful Termination",
    tags: ["Texas", "Workers Rights", "Equity"]
  },
  {
    id: '4',
    name: "Sarah Jenkins",
    role: "Severance Negotiator",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1376&auto=format&fit=crop",
    bio: "Highly skilled in high-stakes severance negotiations with Fortune 500 companies. Advocates for extended benefits and favorable departure terms.",
    successRate: "Top Rated",
    location: "California",
    specialty: "Severance Negotiation",
    tags: ["California", "Tech", "Negotiation"]
  },
  {
    id: '5',
    name: "David Chen",
    role: "Equity & Compensation Counsel",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=1470&auto=format&fit=crop",
    bio: "Focused specifically on stock option acceleration and performance-based compensation disputes. Protecting wealth during career transitions.",
    successRate: "Equity Expert",
    location: "Washington",
    specialty: "Equity Disputes",
    tags: ["Washington", "Stock Options", "Compensation"]
  },
  {
    id: '6',
    name: "Maya Patel",
    role: "Discrimination Attorney",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1376&auto=format&fit=crop",
    bio: "Dedicated to fighting workplace discrimination and harassment. Ensuring every professional has a fair and safe departure process.",
    successRate: "High Recovery",
    location: "New York",
    specialty: "Employment Law",
    tags: ["New York", "Discrimination", "Ethics"]
  }
];

export default function AttorneyDirectory() {
  const [attorneys, setAttorneys] = useState<Attorney[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState("All States");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All Specializations");

  useEffect(() => {
    const fetchAttorneys = async () => {
      const path = 'attorneys';
      try {
        const q = query(collection(db, path));
        const snapshot = await getDocs(q);
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attorney));
        
        if (docs.length === 0) {
          setAttorneys(MOCK_ATTORNEYS);
        } else {
          setAttorneys(docs);
        }
      } catch (error) {
        console.error("Firestore fetch failed, using mocks.", error);
        setAttorneys(MOCK_ATTORNEYS);
      } finally {
        setLoading(false);
      }
    };

    fetchAttorneys();
  }, []);

  // Filtering Logic
  const filteredAttorneys = attorneys.filter(attorney => {
    const matchesSearch = attorney.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         attorney.bio.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesState = selectedState === "All States" || attorney.location === selectedState;
    const matchesSpecialty = selectedSpecialty === "All Specializations" || attorney.specialty === selectedSpecialty;
    
    return matchesSearch && matchesState && matchesSpecialty;
  });

  return (
    <div className="px-margin-mobile md:px-margin-desktop py-12 max-w-max-width mx-auto">
      <div className="space-y-12">
        {/* Header */}
        <section className="space-y-4">
          <h1 className="text-5xl font-bold text-on-surface">Attorney Directory</h1>
          <p className="text-lg text-on-surface-variant max-w-2xl">
            Connect with specialized legal professionals dedicated to navigating termination disputes and employment transitions.
          </p>
        </section>

        {/* Filters */}
        <section className="glass-panel rounded-2xl p-8 shadow-sm border border-outline-variant/30">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="text-sm font-bold text-on-surface-variant ml-1">Search Directory</label>
              <div className="relative">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                <input 
                  type="text" 
                  placeholder="Name or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-surface rounded-xl border border-outline-variant focus:ring-2 focus:ring-primary outline-none transition-all"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-on-surface-variant ml-1">State</label>
              <div className="relative">
                <MapPin size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                <select 
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-surface rounded-xl border border-outline-variant focus:ring-2 focus:ring-primary outline-none appearance-none cursor-pointer"
                >
                  <option>All States</option>
                  <option>California</option>
                  <option>New York</option>
                  <option>Texas</option>
                  <option>Washington</option>
                </select>
                <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-on-surface-variant ml-1">Practice Area</label>
              <div className="relative">
                <Briefcase size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
                <select 
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-surface rounded-xl border border-outline-variant focus:ring-2 focus:ring-primary outline-none appearance-none cursor-pointer"
                >
                  <option>All Specializations</option>
                  <option>Employment Law</option>
                  <option>Wrongful Termination</option>
                  <option>Severance Negotiation</option>
                  <option>Contract Review</option>
                  <option>Equity Disputes</option>
                </select>
                <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
              </div>
            </div>
          </div>
        </section>

        {/* Directory Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* List */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 glass-panel rounded-3xl">
                <Loader2 className="animate-spin text-primary w-12 h-12" />
                <p className="font-bold text-on-surface-variant italic">Locating specialized advocates...</p>
              </div>
            ) : filteredAttorneys.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 glass-panel rounded-3xl border-2 border-dashed border-outline-variant/30">
                <Search className="text-outline w-12 h-12" />
                <p className="font-bold text-on-surface-variant">No attorneys match your criteria.</p>
                <button 
                  onClick={() => { setSearchQuery(""); setSelectedState("All States"); setSelectedSpecialty("All Specializations"); }}
                  className="text-primary font-bold hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              filteredAttorneys.map((attorney, idx) => (
                <motion.div 
                  key={attorney.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="group bg-surface-container-lowest border border-outline-variant/20 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-8 hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-full md:w-32 h-32 rounded-2xl shrink-0 border-2 border-primary/10 flex items-center justify-center text-4xl font-black bg-surface-container text-primary shadow-inner group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    {attorney.name.charAt(0)}
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-2xl font-bold text-on-surface">{attorney.name}</h3>
                        <p className="text-primary font-bold">{attorney.role}</p>
                      </div>
                      <span className="bg-primary-container/10 text-primary px-4 py-1 rounded-full text-xs font-bold">
                        {attorney.successRate}
                      </span>
                    </div>
                    <p className="text-on-surface-variant line-clamp-2 leading-relaxed">
                      {attorney.bio}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {attorney.tags.map(tag => (
                        <span key={tag} className="bg-surface-container-high px-3 py-1 rounded-lg text-xs text-on-surface-variant font-medium flex items-center gap-1 border border-outline-variant/20">
                          {tag === attorney.location ? <MapPin size={12} /> : <FileText size={12} />}
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center gap-3 shrink-0 w-full md:w-auto">
                    <button className="btn-primary py-3 px-8 text-sm">View Profile</button>
                    <button className="btn-secondary py-3 px-8 text-sm flex items-center justify-center gap-2">
                      <MessageSquare size={16} />
                      Message
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-primary-container text-on-primary-container rounded-3xl p-8 shadow-xl relative overflow-hidden group">
              <div className="relative z-10 space-y-6">
                <h4 className="text-2xl font-bold font-lexend leading-tight">Not sure who to choose?</h4>
                <p className="opacity-90 leading-relaxed">
                  Our matching algorithm can find the best attorney for your specific case and jurisdiction in under 2 minutes.
                </p>
                <button className="w-full bg-surface text-primary font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-white active:scale-95 group">
                  Start Matching
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
            </div>

            <div className="bg-surface-container-high rounded-3xl p-8 border border-outline-variant/30 space-y-6">
              <h4 className="text-xl font-bold text-on-surface flex items-center gap-2">
                <FileText className="text-primary" />
                Legal Resources
              </h4>
              <ul className="space-y-4">
                {["Termination Checklist", "Understanding Severance", "Unemployment Guide"].map(res => (
                  <li key={res}>
                    <button className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-3 w-full text-left group">
                      <div className="w-2 h-2 rounded-full bg-primary/20 group-hover:bg-primary transition-colors" />
                      {res}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white/40 backdrop-blur-md rounded-3xl p-6 border border-primary/10 flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                <ShieldCheck />
              </div>
              <div>
                <p className="text-sm font-bold text-on-surface-variant">Need help with the directory?</p>
                <button className="text-primary font-bold hover:underline text-sm">Contact Support</button>
              </div>
            </div>
          </aside>
        </div>

        {/* Legal Disclaimer */}
        <p className="text-[10px] text-outline text-center max-w-2xl mx-auto pt-12">
          * Success rates and recovery estimates are based on historical anonymized data and do not guarantee future results. 
          Consult with your assigned attorney for specific case evaluations. All legal services are provided by independent third-party firms.
        </p>
      </div>
    </div>
  );
}
