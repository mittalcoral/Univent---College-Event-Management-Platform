import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import useSocket from '../hooks/useSocket.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [recs, setRecs] = useState([]);
  const [dash, setDash] = useState({ categories: [], upcomingByMonth: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const categories = ['All', 'Tech', 'Sports', 'Cultural', 'Workshop'];
  const { announcements } = useSocket(window.location.origin);
  const { user } = useAuth();

  const fetchEvents = useCallback(async (overrides = {}) => {
    setError('');
    try {
      const effQ = overrides.q !== undefined ? overrides.q : q;
      const effCategory = overrides.category !== undefined ? overrides.category : category;
      const params = {};
      if (effQ) params.q = effQ;
      if (effCategory) params.category = effCategory;
      
      const res = await axios.get('/api/events', { params });
      setEvents(res.data.events || []);
    } catch (e) {
      setError('Failed to load events. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, [q, category]);

  useEffect(() => {
    fetchEvents();
    fetchDashboard();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (q !== "") fetchEvents({ q });
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [q]);

  useEffect(() => {
    if (user) fetchRecs();
    else setRecs([]);
  }, [user]);

  async function fetchRecs() {
    try {
      const res = await axios.get('/api/stats/recommendations');
      setRecs(res.data.events || []);
    } catch (_) {}
  }

  async function fetchDashboard() {
    try {
      const r = await axios.get('/api/stats/dashboard');
      setDash({
        categories: r.data?.categories || [],
        upcomingByMonth: r.data?.upcomingByMonth || [],
      });
    } catch (_) {}
  }

  const Badge = ({ status }) => (
    <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg backdrop-blur-md border ${
      status === 'approved' ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 
      status === 'pending' ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30' : 
      'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30'
    }`}>
      {status}
    </span>
  );

  const Card = ({ e }) => (
    <Link to={`/events/${e._id}`} className="card group flex flex-col h-full bg-white dark:bg-white/5 border border-black/5 dark:border-white/10 hover:scale-[1.02] transition-all duration-500 shadow-xl dark:shadow-none">
      <div className="event-card-img-wrap aspect-[4/5] mb-6 overflow-hidden rounded-[2rem] relative">
        <img
          src={e.posterUrl || '/placeholder.svg'}
          alt="poster"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = '/placeholder.svg'; }}
          loading="lazy"
        />
        <div className="absolute top-4 left-4">
          <Badge status={e.status} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>
      
      <div className="flex-1 flex flex-col px-2">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-2xl font-funky tracking-tighter text-black dark:text-white group-hover:text-[#7c3aed] transition-colors line-clamp-1 uppercase">
            {e.title}
          </h3>
          <span className="text-[10px] font-black text-[#7c3aed] uppercase tracking-widest mt-2">
            {e.category}
          </span>
        </div>
        
        <p className="text-sm text-black/50 dark:text-white/40 line-clamp-2 flex-1 font-medium mb-6 leading-relaxed">
          {e.description}
        </p>
        
        <div className="pt-5 border-t border-black/5 dark:border-white/5 flex justify-between items-center">
          <div className="space-y-1">
            <div className="text-[10px] font-black text-[#7c3aed] uppercase tracking-[0.2em]">
              {new Date(e.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            </div>
            <div className="text-[11px] font-bold text-black/30 dark:text-white/30 uppercase tracking-wide">{e.location}</div>
          </div>
          <div className="bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-black dark:text-white px-3 py-1 rounded-lg font-bold text-[11px]">
            ⭐ {e.averageRating?.toFixed?.(1) || '0.0'}
          </div>
        </div>
      </div>
    </Link>
  );

  const Skeleton = () => (
    <div className="card animate-pulse opacity-50 bg-black/5 dark:bg-white/5">
      <div className="aspect-[4/5] w-full bg-black/10 dark:bg-white/5 rounded-[2rem] mb-6" />
      <div className="space-y-4 px-2">
        <div className="h-6 bg-black/10 dark:bg-white/5 w-3/4 rounded-lg" />
        <div className="h-4 bg-black/10 dark:bg-white/5 w-full rounded-lg" />
        <div className="h-10 bg-black/10 dark:bg-white/5 w-full rounded-2xl mt-4" />
      </div>
    </div>
  );

  return (
    <div className="space-y-20 py-10 transition-colors duration-500">
      {/* Search & Filter Bar */}
      <div className="flex flex-col lg:flex-row items-center gap-6 bg-white dark:bg-white/5 backdrop-blur-xl p-4 rounded-[2.5rem] border border-black/5 dark:border-white/10 shadow-2xl transition-all">
        <div className="relative w-full lg:w-1/3">
          <input 
            className="input !bg-transparent !border-none !ring-0 !px-8 text-black dark:text-white placeholder:text-black/30 dark:placeholder:text-white/30" 
            placeholder="Search events, workshops, vibez..." 
            value={q} 
            onChange={(e) => setQ(e.target.value)} 
          />
        </div>
        
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map(c => {
            const active = (c === 'All' && !category) || c === category;
            return (
              <button
                key={c}
                className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                  active
                    ? 'bg-[#7c3aed] text-white shadow-lg shadow-purple-500/20 scale-105'
                    : 'bg-black/5 dark:bg-white/5 text-black/50 dark:text-white/50 hover:bg-black/10 dark:hover:bg-white/10 hover:text-black dark:hover:text-white'
                }`}
                onClick={() => {
                  const next = c === 'All' ? '' : c;
                  setCategory(next);
                  fetchEvents({ category: next });
                }}
              >
                {c}
              </button>
            );
          })}
        </div>
        <button className="btn !py-3 !px-10 lg:ml-auto !bg-black dark:!bg-white !text-white dark:!text-black" onClick={() => fetchEvents()}>EXPLORE</button>
      </div>

      {/* Recommended Section */}
      {recs.length > 0 && (
        <section className="space-y-10">
          <div className="flex items-center gap-6">
            <h2 className="text-4xl font-funky tracking-tighter text-black dark:text-white uppercase">FOR <span className="text-[#7c3aed]">YOU</span></h2>
            <div className="h-px flex-1 bg-gradient-to-r from-black/10 dark:from-white/10 to-transparent"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {recs.map((e) => <Card key={e._id} e={e} />)}
          </div>
        </section>
      )}

      {/* Main Grid */}
      <section className="space-y-10">
        <div className="flex items-center gap-6">
          <h2 className="text-4xl font-funky tracking-tighter text-black dark:text-white uppercase">ALL <span className="text-black/20 dark:text-white/20">EVENTS</span></h2>
          <div className="h-px flex-1 bg-gradient-to-r from-black/10 dark:from-white/10 to-transparent"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {loading 
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} />) 
            : events.map((e) => <Card key={e._id} e={e} />)
          }
        </div>
      </section>

      {/* Stats Dashboard */}
      {(dash.categories.length > 0 || dash.upcomingByMonth.length > 0) && (
        <div className="card !bg-slate-50 dark:!bg-black !p-10 relative overflow-hidden border-black/5 dark:border-white/5 transition-all">
          <div className="glow-mesh absolute top-0 right-0 w-96 h-96 opacity-10 dark:opacity-30" />
          <h2 className="text-3xl font-funky tracking-tighter mb-10 flex items-center gap-4 relative z-10 text-black dark:text-white uppercase">
            <span className="w-10 h-10 bg-[#7c3aed]/20 rounded-xl flex items-center justify-center text-sm">📈</span>
            PLATFORM PULSE
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
            <div className="bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-black/5 dark:border-white/5 hover:border-[#7c3aed]/20 transition-colors shadow-sm dark:shadow-none">
              <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-black/30 dark:text-white/30">Hottest Categories</div>
              <ul className="space-y-4">
                {dash.categories.map((c) => (
                  <li key={c._id} className="flex items-center justify-between font-bold text-sm">
                    <span className="text-black/70 dark:text-white/70 tracking-tight">{c._id || 'General'}</span>
                    <span className="text-[#7c3aed] font-mono">{c.count} Events</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white dark:bg-white/5 p-8 rounded-[2rem] border border-black/5 dark:border-white/5 hover:border-[#7c3aed]/20 transition-colors shadow-sm dark:shadow-none">
              <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-black/30 dark:text-white/30">Event Timeline</div>
              <ul className="space-y-4">
                {dash.upcomingByMonth.map((m) => (
                  <li key={m._id} className="flex items-center justify-between font-bold text-sm">
                    <span className="text-black/70 dark:text-white/70 tracking-tight">{m._id}</span>
                    <span className="px-3 py-1 bg-black/5 dark:bg-white/5 rounded-lg text-black dark:text-white font-mono">{m.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Leaderboard() {
  const [rows, setRows] = useState([]);
  useEffect(() => { (async () => { const r = await axios.get('/api/stats/leaderboard'); setRows(r.data.leaderboard || []); })(); }, []);
  return (
    <ul className="space-y-4">
      {rows.map((r, idx) => (
        <li key={r._id || idx} className="flex items-center justify-between p-5 rounded-2xl bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 hover:border-[#7c3aed]/30 transition-all group shadow-sm dark:shadow-none">
          <div className="flex items-center gap-5">
            <span className="text-xl font-funky text-black/10 dark:text-white/20 group-hover:text-[#7c3aed] transition-colors">0{idx + 1}</span>
            <span className="font-bold text-sm tracking-tight text-black/70 dark:text-white/80 uppercase">{r.name}</span>
          </div>
          <span className="text-[10px] font-black text-[#7c3aed] bg-[#7c3aed]/10 px-4 py-1.5 rounded-full tracking-widest">{r.points} XP</span>
        </li>
      ))}
    </ul>
  );
}