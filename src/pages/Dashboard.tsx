import { useState, useEffect } from 'react';
import { Search, ClipboardList, CloudUpload, Bolt, ArrowRight, Gavel, Loader2, Sparkles, AlertCircle, CheckCircle2, FileText, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';

const MOCK_DOCS = [
  { id: '1', fileName: 'Severance_Package_Draft.pdf', fileType: 'PDF', uploadedAt: '2024-03-10' },
  { id: '2', fileName: 'Performance_Review_Q4.docx', fileType: 'DOCX', uploadedAt: '2024-03-08' }
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(auth.currentUser);
  const [latestIntake, setLatestIntake] = useState<any>(null);
  const [recentDocs, setRecentDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAIInsights, setShowAIInsights] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
    });

    const fetchData = async () => {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      try {
        // Fetch Intake
        const qIntake = query(
          collection(db, 'intakes'),
          where('userId', '==', auth.currentUser.uid),
          orderBy('submittedAt', 'desc'),
          limit(1)
        );
        const intakeSnapshot = await getDocs(qIntake);
        if (!intakeSnapshot.empty) {
          setLatestIntake(intakeSnapshot.docs[0].data());
        }

        // Fetch Documents
        const qDocs = query(
          collection(db, 'users', auth.currentUser.uid, 'documents'),
          orderBy('uploadedAt', 'desc'),
          limit(3)
        );
        const docsSnapshot = await getDocs(qDocs);
        if (!docsSnapshot.empty) {
          setRecentDocs(docsSnapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        } else {
          setRecentDocs(MOCK_DOCS);
        }

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setRecentDocs(MOCK_DOCS);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => unsubscribe();
  }, []);

  const getProgress = () => {
    if (!latestIntake) return 10;
    if (latestIntake.status === 'pending') return 35;
    if (latestIntake.status === 'review') return 65;
    if (latestIntake.status === 'resolved') return 100;
    return 10;
  };

  const progress = getProgress();
  const analysis = latestIntake?.analysis;

  return (
    <div className="px-margin-mobile md:px-margin-desktop py-12 max-w-max-width mx-auto space-y-12 min-h-screen">
      {/* Hero Section */}
      <section className="text-center md:text-left space-y-4">
        <div className="flex items-center gap-3 justify-center md:justify-start">
          <motion.h1 
            className="text-4xl md:text-6xl font-bold text-on-surface"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Welcome back{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ' to Holdline'}.
          </motion.h1>
          {analysis && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-primary/10 text-primary p-2 rounded-full hidden md:block"
            >
              <Sparkles size={20} />
            </motion.div>
          )}
        </div>
        <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          The fog is clearing. Your path to professional transition and legal clarity starts here. Choose your next step below.
        </p>
      </section>

      {/* AI Roadmap Section (Conditional) */}
      <AnimatePresence>
        {analysis && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-8 rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent relative overflow-hidden"
          >
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 space-y-6">
                <div className="flex items-center gap-3 text-primary">
                  <Sparkles size={24} />
                  <h2 className="text-2xl font-bold">AI Case Insights</h2>
                </div>
                <div className="space-y-2">
                   <p className="text-sm font-bold text-outline">ESTIMATED RECOVERY</p>
                   <p className="text-4xl font-extrabold text-primary">{analysis.estimatedRecovery}</p>
                </div>
                <div className="space-y-4">
                   <div className="bg-surface p-4 rounded-2xl border border-outline-variant/30 italic text-sm text-on-surface-variant">
                     "{analysis.emotionalStabilizationTip}"
                   </div>
                </div>
              </div>

              <div className="lg:col-span-8 flex flex-col md:flex-row gap-8">
                 <div className="flex-1 space-y-4">
                    <h3 className="font-bold text-on-surface flex items-center gap-2">
                       <CheckCircle2 size={18} className="text-green-500" />
                       Immediate Actions
                    </h3>
                    <ul className="space-y-3">
                       {analysis.immediateActions.map((action: string, i: number) => (
                         <li key={i} className="flex gap-3 text-sm text-on-surface-variant">
                           <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-[10px]">{i+1}</span>
                           {action}
                         </li>
                       ))}
                    </ul>
                 </div>
                 <div className="flex-1 space-y-4">
                    <h3 className="font-bold text-on-surface flex items-center gap-2">
                       <AlertCircle size={18} className="text-primary" />
                       Legal Standing
                    </h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed bg-surface p-4 rounded-2xl border border-outline-variant/30">
                      {analysis.legalInsights}
                    </p>
                 </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
          </motion.section>
        )}
      </AnimatePresence>

      {/* Main Navigation Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
        {/* Find an Attorney Card */}
        <Link 
          to="/attorneys"
          className="md:col-span-8 group relative overflow-hidden glass-panel rounded-3xl p-8 shadow-sm transition-all duration-300 hover:scale-[1.01] hover:border-primary/50 cursor-pointer"
        >
          <div className="flex flex-col h-full justify-between relative z-10">
            <div>
              <div className="w-16 h-16 rounded-2xl bg-primary-container/20 flex items-center justify-center mb-8 group-hover:bg-primary-container/40 transition-colors">
                <Search className="text-primary w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-on-surface mb-2">Find an Attorney</h2>
              <p className="text-on-surface-variant max-w-md">Connect with specialized legal professionals who understand your specific situation and jurisdiction.</p>
            </div>
            <div className="mt-8 flex items-center gap-2 text-primary font-bold">
              <span>Browse Directory</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
          <Gavel className="absolute -right-8 -bottom-8 opacity-5 text-[240px] pointer-events-none" size={240} />
        </Link>

        {/* Intake Card */}
        <Link 
          to="/intake"
          className="md:col-span-4 group glass-panel rounded-3xl p-8 shadow-sm transition-all duration-300 hover:scale-[1.01] hover:border-primary/50 cursor-pointer"
        >
            <div className="w-16 h-16 rounded-2xl bg-primary-container/20 flex items-center justify-center mb-8">
              <ClipboardList className="text-primary w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-on-surface mb-2">
              {latestIntake ? 'Update My Case' : 'Tell Us What Happened'}
            </h2>
            <p className="text-on-surface-variant">
              {latestIntake 
                ? 'Your case is currently under review. Add more details or files to strengthen your standing.' 
                : 'Complete your case details so our team can provide the most accurate guidance and support.'}
            </p>
            <div className="mt-8 flex items-center gap-2 text-primary font-bold">
              <span>{latestIntake ? 'View Details' : 'Start Intake'}</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </div>
        </Link>

        {/* Documents Card */}
        <div className="md:col-span-4 group glass-panel rounded-3xl p-8 shadow-sm transition-all duration-300 hover:scale-[1.01] hover:border-primary/50 flex flex-col">
          <div className="flex-1">
            <div className="w-16 h-16 rounded-2xl bg-primary-container/20 flex items-center justify-center mb-8">
              <CloudUpload className="text-primary w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-on-surface mb-2">My Documents</h2>
            <p className="text-on-surface-variant mb-6">Manage termination letters and evidence files.</p>
            
            <div className="space-y-3">
               {recentDocs.map(doc => (
                 <div key={doc.id} className="flex items-center justify-between p-3 bg-surface-container rounded-xl border border-outline-variant/30 group/item hover:bg-surface-container-high transition-colors">
                    <div className="flex items-center gap-3 overflow-hidden">
                       <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <FileText size={16} />
                       </div>
                       <span className="text-xs font-bold text-on-surface truncate pr-2">{doc.fileName}</span>
                    </div>
                    <button className="text-outline hover:text-primary transition-colors opacity-0 group-hover/item:opacity-100">
                       <Download size={14} />
                    </button>
                 </div>
               ))}
            </div>
          </div>
          <div className="mt-8 flex items-center gap-2 text-primary font-bold">
            <span>View Vault</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Case Status */}
        <div className="md:col-span-8 group glass-panel rounded-3xl p-8 shadow-sm flex flex-col md:flex-row gap-8 items-center border border-primary/10">
          <div className="flex-1 space-y-4">
            <span className="inline-block px-4 py-1 rounded-full bg-secondary-container text-on-secondary-container text-sm font-bold capitalize">
              {latestIntake?.status || 'Initial'} Status
            </span>
            <h2 className="text-2xl font-bold text-on-surface">Case Summary</h2>
            <p className="text-on-surface-variant leading-relaxed">
              {latestIntake 
                ? `Your current stabilization plan is ${progress}% complete. ${latestIntake.status === 'pending' ? 'Verification is in progress.' : 'Please check recommended actions.'}`
                : 'Start your intake to see your stabilization roadmap and estimated recovery.'}
            </p>
          </div>
          <div className="w-48 h-48 relative flex items-center justify-center">
             {loading ? (
               <Loader2 className="animate-spin text-primary w-12 h-12" />
             ) : (
               <>
                 <svg className="w-full h-full transform -rotate-90">
                    <circle
                      className="text-surface-container-high"
                      strokeWidth="10"
                      stroke="currentColor"
                      fill="transparent"
                      r="70"
                      cx="96"
                      cy="96"
                    />
                    <circle
                      className="text-primary-container transition-all duration-1000"
                      strokeWidth="10"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="70"
                      cx="96"
                      cy="96"
                      strokeDasharray={440}
                      strokeDashoffset={440 - (440 * (progress / 100))}
                    />
                 </svg>
                 <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-bold text-primary">{progress}%</span>
                    <span className="text-xs text-on-surface-variant font-bold">DONE</span>
                 </div>
               </>
             )}
          </div>
        </div>
      </div>

      {/* Recommended Next Step Wayfinder */}
      <div className="bg-primary-container/10 border-2 border-primary-container rounded-3xl p-8 flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white shadow-xl animate-pulse">
            <Bolt size={32} />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-bold text-on-surface">Recommended Next Step</h3>
            <p className="text-on-surface-variant italic">
              {latestIntake 
                ? 'Schedule your initial consultation with a termination specialist.' 
                : 'Complete your initial case intake to unlock legal protection.'}
            </p>
          </div>
        </div>
        <button 
          onClick={() => navigate(latestIntake ? '/attorneys' : '/intake')}
          className="btn-primary whitespace-nowrap px-10"
        >
          {latestIntake ? 'Book Call Now' : 'Start Intake'}
        </button>
      </div>
    </div>
  );
}
