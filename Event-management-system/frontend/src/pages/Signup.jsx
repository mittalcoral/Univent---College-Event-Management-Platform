import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Signup() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/api/auth/signup', { name, email, password, role });
      login(res.data);
      nav('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  }

  return (
    <div className="max-w-xl mx-auto py-20 px-6">
      {/* Updated card with theme-aware borders and background */}
      <div className="card relative overflow-hidden bg-white dark:bg-black/20 border border-black/5 dark:border-white/10 backdrop-blur-xl">
        {/* Subtle background glow effect - reduced opacity for light mode */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#7c3aed]/20 dark:bg-[#7c3aed]/10 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-funky mb-3 tracking-tighter text-black dark:text-white uppercase">
              JOIN THE <span className="text-[#7c3aed]">UNIVENT</span>
            </h1>
            <p className="text-black/40 dark:text-white/40 text-sm font-medium tracking-wide uppercase">
              Create your account to start the experience
            </p>
          </div>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-600 dark:text-red-400 p-4 rounded-2xl mb-6 text-sm font-bold flex items-center gap-3">
              <span className="text-lg">⚠️</span> {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 dark:text-white/50 ml-1">Full Name</label>
                <input 
                  className="input !bg-black/5 dark:!bg-white/5 border-black/10 dark:border-white/10 text-black dark:text-white" 
                  placeholder="e.g. Alex Rivera" 
                  value={name} 
                  onChange={(e)=>setName(e.target.value)} 
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 dark:text-white/50 ml-1">Account Type</label>
                <div className="relative">
                  <select 
                    className="input !bg-black/5 dark:!bg-white/5 border-black/10 dark:border-white/10 text-black dark:text-white cursor-pointer appearance-none w-full" 
                    value={role} 
                    onChange={(e)=>setRole(e.target.value)}
                  >
                    {/* The option background needs to be explicit for system dropdowns */}
                    <option value="customer" className="bg-white dark:bg-[#111] text-black dark:text-white">Attendee</option>
                    <option value="organizer" className="bg-white dark:bg-[#111] text-black dark:text-white">Organizer</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50 text-black dark:text-white">↓</div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 dark:text-white/50 ml-1">Email Address</label>
              <input 
                className="input !bg-black/5 dark:!bg-white/5 border-black/10 dark:border-white/10 text-black dark:text-white" 
                type="email"
                placeholder="alex@campus.edu" 
                value={email} 
                onChange={(e)=>setEmail(e.target.value)} 
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 dark:text-white/50 ml-1">Secret Password</label>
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
              CREATE YOUR ACCOUNT
            </button>
          </form>

          <div className="text-center mt-10 pt-8 border-t border-black/5 dark:border-white/5">
            <p className="text-xs font-bold text-black/30 dark:text-white/30 uppercase tracking-widest">
              Already a member? 
              <Link to="/login" className="ml-2 text-black dark:text-white hover:text-[#7c3aed] dark:hover:text-[#a78bfa] transition-colors decoration-[#7c3aed] underline underline-offset-4">
                LOGIN HERE
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}