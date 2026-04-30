import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      login(res.data);
      nav('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  }

  return (
    <div className="max-w-xl mx-auto py-20 px-6 space-y-8">
      {/* Main Login Card */}
      <div className="card relative overflow-hidden bg-white dark:bg-black/20 border border-black/5 dark:border-white/10 backdrop-blur-xl transition-all duration-500">
        {/* Subtle Brand Accent Glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#7c3aed]/20 dark:bg-[#7c3aed]/10 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-funky mb-3 tracking-tighter text-black dark:text-white uppercase">
              WELCOME <span className="text-[#7c3aed]">BACK</span>
            </h1>
            <p className="text-black/40 dark:text-white/40 text-sm font-medium tracking-wide uppercase">
              Sign in to manage your events and passes
            </p>
          </div>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-600 dark:text-red-400 p-4 rounded-2xl mb-6 text-sm font-bold flex items-center gap-3">
              <span className="text-lg">⚠️</span> {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 dark:text-white/50 ml-1">Email Address</label>
              <input 
                className="input !bg-black/5 dark:!bg-white/5 border-black/10 dark:border-white/10 text-black dark:text-white" 
                type="email"
                placeholder="you@campus.edu" 
                value={email} 
                onChange={(e)=>setEmail(e.target.value)} 
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 dark:text-white/50">Password</label>
                <a href="#" className="text-[10px] font-bold text-[#7c3aed] hover:text-black dark:hover:text-white transition-colors">FORGOT?</a>
              </div>
              <input 
                className="input !bg-black/5 dark:!bg-white/5 border-black/10 dark:border-white/10 text-black dark:text-white" 
                type="password" 
                placeholder="••••••••••••" 
                value={password} 
                onChange={(e)=>setPassword(e.target.value)} 
                required
              />
            </div>

            <button className="btn w-full mt-4 py-4 text-sm font-black uppercase tracking-[0.1em] !bg-[#7c3aed] !text-white hover:!bg-[#6d28d9] transition-all transform hover:scale-[1.01]">
              SIGN IN TO ACCOUNT
            </button>
          </form>

          <div className="text-center mt-10 pt-8 border-t border-black/5 dark:border-white/5">
            <p className="text-xs font-bold text-black/30 dark:text-white/30 uppercase tracking-widest">
              New to the platform? 
              <Link to="/signup" className="ml-2 text-black dark:text-white hover:text-[#7c3aed] dark:hover:text-[#a78bfa] transition-colors decoration-[#7c3aed] underline underline-offset-4">
                CREATE ACCOUNT
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Demo Credentials Section */}
      <div className="bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 p-6 rounded-[2.5rem] backdrop-blur-sm transition-all duration-500">
        <div className="flex items-center gap-3 font-funky text-xs mb-4 text-[#7c3aed] dark:text-[#a78bfa] uppercase tracking-widest">
          <span className="p-1.5 bg-[#7c3aed]/10 dark:bg-[#7c3aed]/20 rounded-lg">🔑</span> 
          System Demo Access
        </div>
        <div className="grid grid-cols-1 gap-3 font-mono text-[10px]">
          {[
            { role: 'Customer', email: 'customer@example.com' },
            { role: 'Organizer', email: 'organizer@example.com' },
            { role: 'Admin', email: 'admin@example.com' }
          ].map((item, idx) => (
            <div key={idx} className="flex justify-between items-center bg-white/50 dark:bg-black/30 p-3 rounded-2xl border border-black/5 dark:border-white/5">
              <span className="font-black text-black/60 dark:text-white/70 uppercase tracking-tighter">{item.role}</span>
              <div className="text-right">
                <span className="block text-black/80 dark:text-white/80">{item.email}</span>
                <span className="block text-black/30 dark:text-white/40 italic">password: password</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}