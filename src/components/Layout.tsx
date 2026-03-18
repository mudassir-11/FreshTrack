import React, { useState, useEffect } from 'react';
import { 
  ShoppingBasket, 
  PlusCircle, 
  History, 
  BookOpen, 
  LogOut, 
  LogIn,
  AlertCircle,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { auth } from '../firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setLoginError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Login failed:", error);
      if (error.code === 'auth/user-cancelled' || error.code === 'auth/cancelled-popup-request') {
        setLoginError("Login was cancelled. Please try again and complete the sign-in process in the popup.");
      } else if (error.code === 'auth/popup-blocked') {
        setLoginError("The login popup was blocked by your browser. Please allow popups for this site.");
      } else if (error.code === 'auth/internal-error') {
        setLoginError("A network error occurred. Please check your connection and try again.");
      } else {
        setLoginError(`Login failed: ${error.message || 'Unknown error'}`);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navItems = [
    { name: 'Items', path: '/', icon: ShoppingBasket },
    { name: 'Purchases', path: '/purchases', icon: PlusCircle },
    { name: 'History', path: '/history', icon: History },
    { name: 'Quality Guide', path: '/guide', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-black/5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
                <ShoppingBasket size={18} />
              </div>
              <span className="font-bold text-lg tracking-tight">FreshTrack</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              {user && navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                    location.pathname === item.path ? 'text-emerald-600' : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  <item.icon size={16} />
                  {item.name}
                </Link>
              ))}
              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-red-600 transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              ) : (
                <button
                  onClick={handleLogin}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2"
                >
                  <LogIn size={16} />
                  Login with Google
                </button>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-zinc-600">
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden bg-white border-b border-black/5 px-4 py-4 space-y-2"
            >
              {user && navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-3 p-3 rounded-xl text-sm font-medium ${
                    location.pathname === item.path ? 'bg-emerald-50 text-emerald-600' : 'text-zinc-600'
                  }`}
                >
                  <item.icon size={18} />
                  {item.name}
                </Link>
              ))}
              {user ? (
                <button
                  onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-sm font-medium text-red-600"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => { handleLogin(); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-sm font-medium bg-emerald-600 text-white"
                >
                  <LogIn size={18} />
                  Login with Google
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loginError && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm flex items-center gap-3"
          >
            <AlertCircle size={18} className="shrink-0" />
            <div className="flex-1">{loginError}</div>
            <button onClick={() => setLoginError(null)} className="text-red-400 hover:text-red-600">
              <X size={18} />
            </button>
          </motion.div>
        )}
        {!user ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center text-emerald-600 mb-6"
            >
              <ShoppingBasket size={40} />
            </motion.div>
            <h1 className="text-3xl font-bold mb-4">Track Your Groceries Smarter</h1>
            <p className="text-zinc-500 max-w-md mb-8">
              Monitor prices, track quantities, and learn how to pick the freshest produce. Sign in to start your journey.
            </p>
            <button
              onClick={handleLogin}
              className="bg-emerald-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2"
            >
              <LogIn size={20} />
              Get Started with Google
            </button>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
