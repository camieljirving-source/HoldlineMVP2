import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, ChevronRight, ChevronLeft, MapPin, Building, Calendar, FileText, Send, User, Bell, Loader2, Scale, History, Star, AlertCircle, Info, Briefcase, Gavel } from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, limit } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { useNavigate } from 'react-router-dom';
import { analyzeIntake } from '../services/geminiService';
import { useEffect } from 'react';

const STEPS = [
  { id: 'identity', label: 'Identity', icon: User },
  { id: 'employment', label: 'Employment', icon: Building },
  { id: 'event', label: 'The Event', icon: FileText },
  { id: 'basis', label: 'Basis', icon: Scale },
  { id: 'history', label: 'History', icon: History },
  { id: 'confirm', label: 'Confirm', icon: CheckCircle2 }
];

export default function IntakeFlow() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    // Step 0: Identity
    fullName: '',
    workEmail: '',
    phone: '',
    contactMethod: 'app',
    
    // Step 1: Employment
    companyName: '',
    employmentStatus: 'Full-Time Salary',
    jobTitle: '',
    department: '',
    salary: '',
    tenure: '',
    location: '',

    // Step 2: The Event
    noticeDate: '', // Last day of work
    noticePeriod: '',
    terminationReasonSelect: '',
    terminationReasonLiteral: '',
    meetingDescription: '',
    severanceStatus: '',
    
    // Step 3: Basis
    protectedCategories: [] as string[],
    realReasonNarrative: '',
    description: '', // General description of circumstances

    // Step 4: History & Outcomes
    performanceRating: '',
    formalDiscipline: '',
    filedEEOC: false,
    retainedAttorney: false,
    desiredOutcomes: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkExisting = async () => {
      if (!auth.currentUser) return;
      setLoading(true);
      try {
        const q = query(collection(db, 'intakes'), where('userId', '==', auth.currentUser.uid), limit(1));
        const snap = await getDocs(q);
        if (snap.empty) return;
        
        const data = snap.docs[0].data();
        setFormData({
          fullName: data.fullName || '',
          workEmail: data.workEmail || '',
          phone: data.phone || '',
          contactMethod: data.contactMethod || 'app',
          companyName: data.companyName || '',
          employmentStatus: data.employmentStatus || 'Full-Time Salary',
          jobTitle: data.jobTitle || '',
          department: data.department || '',
          salary: data.salary || '',
          tenure: data.tenure || '',
          location: data.location || '',
          noticeDate: data.noticeDate || '',
          noticePeriod: data.noticePeriod || '',
          terminationReasonSelect: data.terminationReasonSelect || '',
          terminationReasonLiteral: data.terminationReasonLiteral || '',
          meetingDescription: data.meetingDescription || '',
          severanceStatus: data.severanceStatus || '',
          protectedCategories: data.protectedCategories || [],
          realReasonNarrative: data.realReasonNarrative || '',
          description: data.description || '',
          performanceRating: data.performanceRating || '',
          formalDiscipline: data.formalDiscipline || '',
          filedEEOC: data.filedEEOC || false,
          retainedAttorney: data.retainedAttorney || false,
          desiredOutcomes: data.desiredOutcomes || []
        });
      } catch (e) {
        console.error("Failed to fetch existing intake", e);
      } finally {
        setLoading(false);
      }
    };
    checkExisting();
  }, []);

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!auth.currentUser) {
      alert("Please sign in to submit your case.");
      navigate('/auth');
      return;
    }

    setLoading(true);
    const path = 'intakes';
    try {
      // 1. Get AI Analysis first
      const analysis = await analyzeIntake(formData);

      // 2. Save intake and analysis to Firestore
      await addDoc(collection(db, path), {
        ...formData,
        userId: auth.currentUser.uid,
        status: 'pending',
        analysis, // Store AI insights directly
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      alert("Intake Submitted Successfully! Our AI has generated your initial roadmap.");
      navigate('/dashboard');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-margin-mobile md:px-margin-desktop py-12 max-w-4xl mx-auto min-h-screen">
      <div className="space-y-12">
        {/* Step Progress */}
        <div className="flex justify-between items-center relative px-2">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-surface-container-high -translate-y-1/2 z-0" />
          <div 
            className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 z-0 transition-all duration-500" 
            style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
          />
          
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx <= currentStep;
            const isCurrent = idx === currentStep;

            return (
              <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
                <div 
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                    isCurrent ? 'bg-primary text-white scale-110 shadow-lg' : 
                    isActive ? 'bg-primary-container text-primary shadow-sm' : 
                    'bg-surface-container-high text-outline'
                  }`}
                >
                  <Icon size={20} />
                </div>
                <span className={`text-[10px] font-bold tracking-wider uppercase hidden sm:block ${isActive ? 'text-primary' : 'text-outline'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Form Container */}
        <div className="glass-panel rounded-[2rem] p-8 md:p-12 shadow-xl border border-outline-variant/30 min-h-[500px] flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-grow space-y-8"
            >
              <div className="space-y-2">
                 <h2 className="text-3xl font-bold text-on-surface">{STEPS[currentStep].label} Information</h2>
                 <p className="text-on-surface-variant italic">Required to establish your preliminary legal standing.</p>
              </div>

              {currentStep === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-on-surface-variant ml-1">Full Legal Name</label>
                    <input 
                      type="text" 
                      value={formData.fullName}
                      onChange={(e) => updateFormData('fullName', e.target.value)}
                      className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                      placeholder="Alex Rivers" 
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-on-surface-variant ml-1">Work Email</label>
                    <input 
                      type="email" 
                      value={formData.workEmail}
                      onChange={(e) => updateFormData('workEmail', e.target.value)}
                      className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                      placeholder="alex@company.com" 
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-on-surface-variant ml-1">Personal Phone (Optional)</label>
                    <input 
                      type="tel" 
                      value={formData.phone}
                      onChange={(e) => updateFormData('phone', e.target.value)}
                      className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                      placeholder="+1 (555) 000-0000" 
                    />
                  </div>
                  <div className="md:col-span-2 space-y-4">
                    <label className="block text-sm font-bold text-on-surface-variant ml-1">Preferred Contact Method</label>
                    <div className="flex gap-4">
                       <button 
                         onClick={() => updateFormData('contactMethod', 'app')}
                         className={`flex-1 py-4 border-2 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${formData.contactMethod === 'app' ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant hover:border-primary/50 text-on-surface-variant'}`}
                       >
                          <Bell size={18} />
                          Secure App Notify
                       </button>
                       <button 
                         onClick={() => updateFormData('contactMethod', 'email')}
                         className={`flex-1 py-4 border-2 rounded-2xl font-bold transition-all ${formData.contactMethod === 'email' ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant hover:border-primary/50 text-on-surface-variant'}`}
                       >
                          Personal Email
                       </button>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 1 && (
                <div className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                          <label className="block text-sm font-bold text-on-surface-variant ml-1">Legal Name of Employer</label>
                          <input 
                            type="text" 
                            value={formData.companyName}
                            onChange={(e) => updateFormData('companyName', e.target.value)}
                            className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                            placeholder="Acme Corp LLC" 
                          />
                      </div>
                      <div className="space-y-4">
                          <label className="block text-sm font-bold text-on-surface-variant ml-1">Department / Unit</label>
                          <input 
                            type="text" 
                            value={formData.department}
                            onChange={(e) => updateFormData('department', e.target.value)}
                            className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                            placeholder="Engineering / Sales" 
                          />
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Employment Status</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {['Full-Time Salary', 'Hourly Contract'].map((status) => (
                           <button
                             key={status}
                             onClick={() => updateFormData('employmentStatus', status)}
                             className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${formData.employmentStatus === status ? 'border-primary bg-primary/5' : 'border-outline-variant hover:border-primary/50'}`}
                           >
                             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.employmentStatus === status ? 'border-primary' : 'border-outline'}`}>
                                {formData.employmentStatus === status && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                             </div>
                             <div>
                                <p className={`font-bold ${formData.employmentStatus === status ? 'text-primary' : 'text-on-surface'}`}>{status}</p>
                                <p className="text-[10px] text-outline uppercase font-bold tracking-wider">{status === 'Full-Time Salary' ? 'Exempt status employee' : 'Non-exempt or 1099'}</p>
                             </div>
                           </button>
                         ))}
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                          <label className="block text-sm font-bold text-on-surface-variant ml-1">Recent Job Title</label>
                          <input 
                            type="text" 
                            value={formData.jobTitle}
                            onChange={(e) => updateFormData('jobTitle', e.target.value)}
                            className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                            placeholder="Senior Manager" 
                          />
                      </div>
                      <div className="space-y-4">
                          <label className="block text-sm font-bold text-on-surface-variant ml-1">Base Annual Salary (USD)</label>
                          <input 
                            type="text" 
                            value={formData.salary}
                            onChange={(e) => updateFormData('salary', e.target.value)}
                            className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                            placeholder="$145,000" 
                          />
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Total Tenure at Company</label>
                      <div className="grid grid-cols-3 gap-4">
                        {['< 1 yr', '1-5 yrs', '5+ yrs'].map(tenure => (
                          <button 
                            key={tenure} 
                            onClick={() => updateFormData('tenure', tenure)}
                            className={`py-4 border-2 rounded-2xl font-bold transition-all ${formData.tenure === tenure ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant hover:border-primary/50 text-on-surface-variant'}`}
                          >
                            {tenure}
                          </button>
                        ))}
                      </div>
                   </div>

                   <div className="space-y-4">
                        <label className="block text-sm font-bold text-on-surface-variant ml-1">Primary Work Location (State)</label>
                        <select 
                          value={formData.location}
                          onChange={(e) => updateFormData('location', e.target.value)}
                          className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all appearance-none"
                        >
                          <option value="">Select State</option>
                          <option value="California">California</option>
                          <option value="New York">New York</option>
                          <option value="Texas">Texas</option>
                          <option value="Florida">Florida</option>
                          <option value="Other">Other</option>
                        </select>
                   </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <label className="block text-sm font-bold text-on-surface-variant ml-1">Last Day of Work</label>
                        <div className="relative">
                          <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-outline" />
                          <input 
                            type="date" 
                            value={formData.noticeDate}
                            onChange={(e) => updateFormData('noticeDate', e.target.value)}
                            className="w-full pl-16 pr-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                          />
                        </div>
                      </div>
                      <div className="space-y-4">
                          <label className="block text-sm font-bold text-on-surface-variant ml-1">Notice Period (Days)</label>
                          <input 
                            type="number" 
                            value={formData.noticePeriod}
                            onChange={(e) => updateFormData('noticePeriod', e.target.value)}
                            className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                            placeholder="0" 
                          />
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Primary Reason Provided</label>
                      <select 
                        value={formData.terminationReasonSelect}
                        onChange={(e) => updateFormData('terminationReasonSelect', e.target.value)}
                        className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all appearance-none"
                      >
                        <option value="">Select Reason...</option>
                        <option value="Layoff">Layoff / Redundancy</option>
                        <option value="Performance">Performance Related</option>
                        <option value="Misconduct">Misconduct Allegation</option>
                        <option value="Retaliation">Retaliation / Discrimination</option>
                        <option value="ContractEnd">End of Contract</option>
                        <option value="Other">Other / Unspecified</option>
                      </select>
                   </div>

                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Literal Reason Given (Exact wording)</label>
                      <textarea 
                        value={formData.terminationReasonLiteral}
                        onChange={(e) => updateFormData('terminationReasonLiteral', e.target.value)}
                        className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all min-h-[100px]" 
                        placeholder="Provide exact wording used in your notice..."
                      />
                   </div>

                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Termination Event Description (Optional)</label>
                      <textarea 
                        value={formData.meetingDescription}
                        onChange={(e) => updateFormData('meetingDescription', e.target.value)}
                        className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all min-h-[100px]" 
                        placeholder="Who was present? What was said?"
                      />
                   </div>

                   <div className="space-y-4 bg-secondary-container/10 p-6 rounded-3xl border border-primary/10">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Severance Agreement Status</label>
                      <div className="grid grid-cols-1 gap-3">
                         {[
                           { id: 'signed', label: 'Yes, I have signed' },
                           { id: 'unsigned', label: 'No, I have not signed' },
                           { id: 'none', label: 'Not offered' }
                         ].map((opt) => (
                           <button 
                            key={opt.id}
                            onClick={() => updateFormData('severanceStatus', opt.id)}
                            className={`p-4 rounded-xl border-2 text-left transition-all ${formData.severanceStatus === opt.id ? 'border-primary bg-white' : 'border-white bg-white/50 hover:border-primary/30'}`}
                           >
                              <div className="flex items-center justify-between">
                                 <span className={`font-bold ${formData.severanceStatus === opt.id ? 'text-primary' : 'text-on-surface'}`}>{opt.label}</span>
                                 {formData.severanceStatus === opt.id && <CheckCircle2 size={18} className="text-primary" />}
                              </div>
                           </button>
                         ))}
                      </div>
                   </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-8">
                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Potential Basis (Protected Characteristics)</label>
                      <p className="text-xs text-outline font-medium px-1">Select all categories you believe influenced your termination.</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {[
                           { id: 'race', label: 'Race or Color', desc: 'Ethnicity/Background' },
                           { id: 'sex', label: 'Sex or Gender', desc: 'Identity, Pregnancy' },
                           { id: 'age', label: 'Age (40+)', desc: 'Age discrimination' },
                           { id: 'disability', label: 'Disability', desc: 'Physical or mental' },
                           { id: 'religion', label: 'Religion', desc: 'Beliefs or lack thereof' },
                           { id: 'retaliation', label: 'Retaliation', desc: 'For complaints/whistleblowing' }
                         ].map(cat => {
                           const isSelected = formData.protectedCategories.includes(cat.id);
                           return (
                             <button
                               key={cat.id}
                               onClick={() => {
                                 const next = isSelected 
                                   ? formData.protectedCategories.filter(id => id !== cat.id)
                                   : [...formData.protectedCategories, cat.id];
                                 setFormData(prev => ({ ...prev, protectedCategories: next }));
                               }}
                               className={`flex items-start gap-4 p-4 rounded-xl border-2 transition-all text-left ${isSelected ? 'border-primary bg-primary/5' : 'border-outline-variant hover:border-primary/50'}`}
                             >
                                <div className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${isSelected ? 'bg-primary border-primary' : 'border-outline'}`}>
                                  {isSelected && <div className="w-2 h-1 border-b-2 border-r-2 border-white -rotate-45 mb-0.5" />}
                                </div>
                                <div>
                                   <p className={`font-bold text-sm ${isSelected ? 'text-primary' : 'text-on-surface'}`}>{cat.label}</p>
                                   <p className="text-[10px] text-outline font-bold mt-1">{cat.desc}</p>
                                </div>
                             </button>
                           );
                         })}
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1 font-lexend">The 'Real Reason' Narrative</label>
                      <textarea 
                        value={formData.realReasonNarrative}
                        onChange={(e) => updateFormData('realReasonNarrative', e.target.value)}
                        className="w-full px-6 py-4 bg-surface rounded-2xl border border-outline-variant focus:ring-4 focus:ring-primary/10 outline-none transition-all min-h-[180px]" 
                        placeholder="In your words, why did this actually happen? Contrast the official reason with your belief..."
                      />
                   </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-8">
                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Recent Performance History</label>
                      <div className="grid grid-cols-1 gap-3">
                         {[
                           { id: 'high', label: 'Consistently High', icon: Star },
                           { id: 'meets', label: 'Satisfactory / Met Expectations', icon: CheckCircle2 },
                           { id: 'low', label: 'Recent Decline / Needs Improvement', icon: AlertCircle },
                           { id: 'none', label: 'No Formal Reviews Conducted', icon: Info }
                         ].map(rating => (
                           <button
                             key={rating.id}
                             onClick={() => updateFormData('performanceRating', rating.id)}
                             className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${formData.performanceRating === rating.id ? 'border-primary bg-primary/5' : 'border-outline-variant hover:border-primary/50'}`}
                           >
                              <div className={`p-2 rounded-lg ${formData.performanceRating === rating.id ? 'bg-primary text-white' : 'bg-surface-container text-outline'}`}>
                                 <rating.icon size={18} />
                              </div>
                              <span className={`font-bold text-sm ${formData.performanceRating === rating.id ? 'text-primary' : 'text-on-surface'}`}>
                                {rating.label}
                              </span>
                           </button>
                         ))}
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                         <label className="block text-sm font-bold text-on-surface-variant ml-1">Formal Discipline (Warnings/PIP)?</label>
                         <div className="flex gap-4">
                            <button 
                              onClick={() => updateFormData('formalDiscipline', 'yes')}
                              className={`flex-1 py-4 border-2 rounded-2xl font-bold transition-all ${formData.formalDiscipline === 'yes' ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant hover:border-primary/50'}`}
                            >
                               Yes
                            </button>
                            <button 
                              onClick={() => updateFormData('formalDiscipline', 'no')}
                              className={`flex-1 py-4 border-2 rounded-2xl font-bold transition-all ${formData.formalDiscipline === 'no' ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant hover:border-primary/50'}`}
                            >
                               No
                            </button>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-4 bg-inverse-surface/5 p-6 rounded-3xl border border-inverse-surface/10">
                      <div className="flex items-center gap-2 mb-4 text-primary">
                         <Gavel size={20} />
                         <h3 className="font-bold">Legal & Agency Status</h3>
                      </div>
                      <div className="space-y-4">
                         <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-outline-variant">
                            <span className="text-sm font-medium">Filed with EEOC or State Agency?</span>
                            <button 
                              onClick={() => setFormData(prev => ({ ...prev, filedEEOC: !prev.filedEEOC }))}
                              className={`w-12 h-6 rounded-full transition-all relative ${formData.filedEEOC ? 'bg-primary' : 'bg-outline-variant'}`}
                            >
                               <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${formData.filedEEOC ? 'right-1' : 'left-1'}`} />
                            </button>
                         </div>
                         <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-outline-variant">
                            <span className="text-sm font-medium">Already spoken with an attorney?</span>
                            <button 
                              onClick={() => setFormData(prev => ({ ...prev, retainedAttorney: !prev.retainedAttorney }))}
                              className={`w-12 h-6 rounded-full transition-all relative ${formData.retainedAttorney ? 'bg-primary' : 'bg-outline-variant'}`}
                            >
                               <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${formData.retainedAttorney ? 'right-1' : 'left-1'}`} />
                            </button>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="block text-sm font-bold text-on-surface-variant ml-1">Desired Outcomes</label>
                      <div className="grid grid-cols-2 gap-3">
                         {['Severance Negotiation', 'Damages for Wages', 'Reinstatement', 'Reference Letter'].map(outcome => {
                           const isSelected = formData.desiredOutcomes.includes(outcome);
                           return (
                             <button
                               key={outcome}
                               onClick={() => {
                                 const next = isSelected 
                                   ? formData.desiredOutcomes.filter(o => o !== outcome)
                                   : [...formData.desiredOutcomes, outcome];
                                 setFormData(prev => ({ ...prev, desiredOutcomes: next }));
                               }}
                               className={`p-3 rounded-xl border-2 text-xs font-bold transition-all ${isSelected ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant hover:border-primary/50 text-on-surface-variant'}`}
                             >
                               {outcome}
                             </button>
                           );
                         })}
                      </div>
                   </div>
                </div>
              )}

              {currentStep === 5 && (
                <div className="text-center py-12 space-y-8 flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full bg-primary/10 text-primary flex items-center justify-center shadow-inner">
                    <Send size={48} className="animate-bounce" />
                  </div>
                  <div className="space-y-4 max-w-md">
                    <h3 className="text-4xl font-bold text-on-surface">Ready to Protect.</h3>
                    <p className="text-lg text-on-surface-variant leading-relaxed">
                      By submitting this intake form, your details remain strictly confidential and protected by attorney-client privilege during evaluation.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-error font-bold">
                    <CheckCircle2 size={20} />
                    <span>Secure Encryption Active</span>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-12 flex justify-between gap-4">
            <button 
              onClick={prevStep}
              disabled={currentStep === 0 || loading}
              className={`flex items-center gap-2 font-bold px-8 py-4 transition-all ${currentStep === 0 ? 'opacity-0' : 'text-on-surface hover:text-primary'}`}
            >
              <ChevronLeft size={20} />
              Back
            </button>
            
            {currentStep < STEPS.length - 1 ? (
               <button 
                onClick={nextStep}
                className="btn-primary px-12 py-4 flex items-center gap-2 shadow-lg shadow-primary/20"
              >
                Continue
                <ChevronRight size={20} />
              </button>
            ) : (
                <button 
                className="btn-primary px-16 py-4 flex items-center gap-2 bg-gradient-to-r from-primary to-[#ff8c00] border-none shadow-2xl disabled:opacity-70"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? <Loader2 className="animate-spin" /> : 'Submit Case Details'}
                {!loading && <Send size={20} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
