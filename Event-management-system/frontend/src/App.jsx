import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import EventDetails from './pages/EventDetails.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Pass from './pages/Pass.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { useEffect, useState } from 'react';

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function useTheme() {
  const getInitial = () => {
    if (typeof window === 'undefined') return 'dark';
    const stored = localStorage.getItem('theme');
    return stored === 'light' ? 'light' : 'dark';
  };
  const [theme, setTheme] = useState(getInitial);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  return { theme, setTheme };
}

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
      {/* Dynamic Navbar: Swaps from dark-glass to light-glass */}
      <nav className="max-w-7xl mx-auto bg-white/70 dark:bg-black/40 backdrop-blur-md border border-black/5 dark:border-white/10 rounded-full px-8 py-3 flex items-center justify-between shadow-xl transition-all duration-500">
        <Link to="/" className="font-funky text-2xl tracking-tighter text-black dark:text-white">
          UNIVENT<span className="text-[#7c3aed]">.</span>
        </Link>

        <div className="hidden md:flex items-center gap-10 font-bold text-[13px] tracking-widest text-black/50 dark:text-white/70">
          <Link to="/" className={`transition-colors ${location.pathname === '/' ? 'text-[#7c3aed]' : 'hover:text-black dark:hover:text-white'}`}>HOME</Link>
          {user && (
            <Link to="/dashboard" className={`transition-colors ${location.pathname.startsWith('/dashboard') ? 'text-[#7c3aed]' : 'hover:text-black dark:hover:text-white'}`}>DASHBOARD</Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle Button */}
          <button
            className="p-2 text-xl hover:rotate-12 transition-transform duration-300"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? '🌙' : '☀️'}
          </button>

          {user ? (
            <button onClick={logout} className="btn !py-2 !px-6 !text-xs !bg-black dark:!bg-white !text-white dark:!text-black hover:opacity-90">LOGOUT</button>
          ) : (
            <div className="flex items-center gap-6">
              <Link to="/login" className="text-black/70 dark:text-white/70 font-bold text-xs uppercase tracking-widest hover:text-[#7c3aed] transition-colors">Login</Link>
              <Link to="/signup" className="btn !py-2 !px-6 !text-xs">GET STARTED</Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

function Layout({ children }) {
  return (
    /* Background and text colors now follow theme variables */
    <div className="min-h-screen bg-white dark:bg-[#0a0a0a] text-black dark:text-white selection:bg-[#7c3aed]/30 transition-colors duration-500">
      <Navbar />

      <section className="relative pt-40 pb-20 px-6 overflow-hidden">
        {/* The glow effect adjusts opacity for light mode */}
        <div className="glow-mesh absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] -z-10 opacity-30 dark:opacity-100" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-block px-4 py-1 rounded-full border border-[#7c3aed]/30 bg-[#7c3aed]/5 dark:bg-[#7c3aed]/10 text-[#7c3aed] dark:text-[#a78bfa] text-[10px] font-black uppercase tracking-[0.2em] mb-6">
            Connecting Campus Creators
          </div>
          <h1 className="text-5xl md:text-8xl font-funky mb-8 leading-[0.9] tracking-tighter">
            TECH INNOVATION <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7c3aed] to-[#a78bfa]">EVENT 2026</span>
          </h1>
          <p className="text-lg text-black/50 dark:text-white/50 font-medium max-w-2xl mx-auto mb-10 leading-relaxed">
            Experience the next generation of campus events. Register for workshops,
            keynotes, and networking sessions with top industry influencers.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto w-full px-6 pb-20">
        <div className="relative z-10">
          {children}
        </div>
      </main>

      <footer className="py-20 border-t border-black/5 dark:border-white/5 bg-slate-50 dark:bg-black/50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="font-funky text-2xl tracking-tighter text-black dark:text-white">
            UNIVENT<span className="text-[#7c3aed]">.</span>
          </div>
          <div className="text-black/40 dark:text-white/40 text-[10px] font-bold uppercase tracking-[0.3em]">
            © 2026 Univent • Redefining the Experience
          </div>
          <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/60">
            <a href="#" className="hover:text-[#7c3aed]">Privacy</a>
            <a href="#" className="hover:text-[#7c3aed]">Terms</a>
            <a href="#" className="hover:text-[#7c3aed]">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/pass" element={<PrivateRoute roles={["customer", "organizer", "admin"]}><Pass /></PrivateRoute>} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute roles={["customer", "organizer", "admin"]}>
                  <Dashboard />
                </PrivateRoute>
              }
            />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}