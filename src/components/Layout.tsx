import { ReactNode, useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Gavel, ShieldCheck, Users, FileText, ClipboardList, Menu, UserCircle, LogOut } from 'lucide-react';
import { motion } from 'motion/react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [user, setUser] = useState(auth.currentUser);
  const navigate = useNavigate();

  useEffect(() => {
    return auth.onAuthStateChanged((u) => setUser(u));
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 glass-panel path-shadow">
        <div className="max-w-max-width mx-auto flex justify-between items-center px-margin-mobile md:px-margin-desktop py-4">
          <Link to="/" className="flex items-center gap-2 group">
            <Gavel className="text-primary w-8 h-8 transition-transform group-hover:rotate-12" />
            <span className="font-lexend text-2xl font-bold text-primary tracking-tight">Holdline</span>
          </Link>
          
          <nav className="hidden md:flex gap-8 items-center">
            <NavLink 
              to="/stabilize" 
              className={({ isActive }) => 
                `font-medium transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-on-surface-variant'}`
              }
            >
              Stabilize
            </NavLink>
            <NavLink 
              to="/attorneys" 
              className={({ isActive }) => 
                `font-medium transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-on-surface-variant'}`
              }
            >
              Attorneys
            </NavLink>
            <NavLink 
              to="/intake" 
              className={({ isActive }) => 
                `font-medium transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-on-surface-variant'}`
              }
            >
              Intake
            </NavLink>
            <NavLink 
              to="/legal" 
              className={({ isActive }) => 
                `font-medium transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-on-surface-variant'}`
              }
            >
              Legal
            </NavLink>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
               <div className="flex items-center gap-3">
                 <div className="hidden md:block text-right">
                    <p className="text-[10px] font-bold text-on-surface leading-none truncate max-w-[100px]">{user.displayName || user.email}</p>
                    <button onClick={handleLogout} className="text-[9px] font-bold text-outline hover:text-primary transition-colors flex items-center gap-1 justify-end">
                      <LogOut size={8} />
                      LOGOUT
                    </button>
                 </div>
                 <Link to="/dashboard" className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary-container bg-surface-container-high flex items-center justify-center hover:border-primary transition-all">
                    <img 
                      src={user.photoURL || "https://i.pravatar.cc/150?u=african-american-professional-user"} 
                      alt="User Profile" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      />
                 </Link>
               </div>
            ) : (
              <Link to="/auth" className="btn-primary px-6 py-2 text-sm">
                Secure Login
              </Link>
            )}
            <button className="md:hidden text-primary">
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow pt-24 pb-32 md:pb-12">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Bottom Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 w-full z-50 glass-panel rounded-t-2xl path-shadow px-4 py-2 border-t border-primary/10">
        <div className="flex justify-around items-center h-16">
          <NavLink to="/stabilize" className={({ isActive }) => `flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isActive ? 'text-primary bg-primary-container/20' : 'text-on-surface-variant'}`}>
            <ShieldCheck size={20} />
            <span className="text-[10px] font-medium">Stabilize</span>
          </NavLink>
          <NavLink to="/attorneys" className={({ isActive }) => `flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isActive ? 'text-primary bg-primary-container/20' : 'text-on-surface-variant'}`}>
            <Users size={20} />
            <span className="text-[10px] font-medium">Attorneys</span>
          </NavLink>
          <NavLink to="/intake" className={({ isActive }) => `flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isActive ? 'text-primary bg-primary-container/20' : 'text-on-surface-variant'}`}>
            <ClipboardList size={20} />
            <span className="text-[10px] font-medium">Intake</span>
          </NavLink>
          <NavLink to="/legal" className={({ isActive }) => `flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isActive ? 'text-primary bg-primary-container/20' : 'text-on-surface-variant'}`}>
            <FileText size={20} />
            <span className="text-[10px] font-medium">Documents</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
