import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [toast, setToast] = useState({ open: false, type: 'info', message: '' });

  const showToast = (type, message) => {
    setToast({ open: true, type, message });
    setTimeout(() => setToast({ open: false, type: 'info', message: '' }), 5000);
  };

  useEffect(() => {
    load();
  }, [id, user]);

  async function load() {
    try {
      const [e, r] = await Promise.all([
        axios.get(`/api/events/${id}`),
        axios.get(`/api/reviews/${id}`),
      ]);
      setEvent(e.data.event);
      setReviews(r.data.reviews || []);
      
      if (user) {
        const userReview = r.data.reviews?.find(review => review.user?._id === user.id);
        setHasReviewed(!!userReview);
      }
    } catch (err) {
      showToast('error', 'Could not load event details.');
    }
  }

  async function register() {
    try {
      await axios.post(`/api/registrations/${id}/register`);
      showToast('success', 'ACCESS GRANTED. Check your email for the pass.');
    } catch (err) {
      showToast('error', 'Registration failed. Slots might be full!');
    }
  }

  function shareEvent() {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: event.title, text: event.description, url }).catch(()=>{});
    } else {
      navigator.clipboard.writeText(url); 
      showToast('info', 'Link copied to clipboard!');
    }
  }

  function downloadIcs() {
    const start = new Date(event.date);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Univent//EN\nBEGIN:VEVENT\nUID:${event._id}@campus\nDTSTAMP:${start.toISOString().replace(/[-:]/g,'').split('.')[0]}Z\nDTSTART:${start.toISOString().replace(/[-:]/g,'').split('.')[0]}Z\nDTEND:${end.toISOString().replace(/[-:]/g,'').split('.')[0]}Z\nSUMMARY:${event.title}\nDESCRIPTION:${event.description}\nLOCATION:${event.location}\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${event.title}.ics`; a.click(); URL.revokeObjectURL(url);
  }

  async function submitReview() {
    try {
      await axios.post(`/api/reviews/${id}`, { rating, comment });
      showToast('success', 'Review synchronized! Thanks for the feedback.');
      setComment('');
      await load();
    } catch (error) {
      showToast('error', 'Failed to transmit review.');
    }
  }

  if (!event) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-pulse font-funky text-3xl text-black/10 dark:text-white/20 tracking-widest uppercase">Initializing...</div>
    </div>
  );

  return (
    <div className="space-y-16 max-w-6xl mx-auto py-12 px-6 transition-colors duration-500">
      {/* Premium Minimalist Toast */}
      {toast.open && (
        <div className={`fixed top-8 right-8 z-[100] px-8 py-5 rounded-[2rem] backdrop-blur-2xl border flex items-center gap-5 animate-in slide-in-from-top-4 duration-500 font-bold text-xs tracking-widest shadow-2xl
          ${toast.type==='success'?'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400':toast.type==='error'?'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400':'bg-[#7c3aed]/10 border-[#7c3aed]/30 text-[#7c3aed] dark:text-[#a78bfa]'}`}>
          <div className="h-2 w-2 rounded-full bg-current animate-ping" />
          {toast.message}
          <button className="ml-6 opacity-40 hover:opacity-100 transition-opacity" onClick={()=>setToast({ ...toast, open:false })}>✕</button>
        </div>
      )}

      {/* Hero Section */}
      <div className="grid lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 card !p-0 overflow-hidden group rounded-[3rem] shadow-2xl dark:shadow-none border border-black/5 dark:border-white/10">
          <div className="aspect-[4/5] lg:aspect-video overflow-hidden">
             <img src={event.posterUrl || '/placeholder.svg'} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt="Event" />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <span className="inline-block px-4 py-1.5 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-black/40 dark:text-white/50 font-black uppercase text-[9px] tracking-[0.3em]">
              {event.category}
            </span>
            <h1 className="text-5xl md:text-6xl font-funky tracking-tighter leading-[0.9] text-black dark:text-white uppercase">
              {event.title}
            </h1>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-black/5 dark:bg-white/5 p-4 rounded-2xl border border-black/5 dark:border-white/5">
                <p className="text-[8px] font-black text-black/20 dark:text-white/20 uppercase tracking-widest mb-1">Location</p>
                <p className="text-sm font-bold text-[#7c3aed] dark:text-[#a78bfa] italic uppercase">{event.location}</p>
             </div>
             <div className="bg-black/5 dark:bg-white/5 p-4 rounded-2xl border border-black/5 dark:border-white/5">
                <p className="text-[8px] font-black text-black/20 dark:text-white/20 uppercase tracking-widest mb-1">Date & Time</p>
                <p className="text-sm font-bold text-black/80 dark:text-white/80">
                  {new Date(event.date).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
             </div>
          </div>

          <p className="text-lg leading-relaxed text-black/60 dark:text-white/40 font-medium tracking-tight uppercase">
            {event.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <button className="btn !py-5 !px-12 text-sm font-black flex-1 !bg-[#7c3aed] !text-white hover:scale-[1.02] active:scale-95 transition-all" onClick={register} disabled={!user}>
              GET ACCESS PASS
            </button>
            <div className="flex gap-4">
              <button className="bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 p-5 rounded-2xl transition-all" onClick={shareEvent} title="Share">🔗</button>
              <button className="bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 p-5 rounded-2xl transition-all" onClick={downloadIcs} title="Add to Calendar">📅</button>
            </div>
          </div>
          {!user && <p className="text-[10px] font-black text-rose-500/80 dark:text-rose-500/60 uppercase tracking-[0.2em] text-center sm:text-left">Authorization required to secure a pass*</p>}
        </div>
      </div>

      {/* Review Section */}
      <section className="space-y-10">
        <div className="flex items-center gap-6">
          <h2 className="text-4xl font-funky tracking-tighter uppercase text-black dark:text-white">COMMUNITY <span className="text-black/10 dark:text-white/20">VOICES</span></h2>
          <div className="h-px flex-1 bg-gradient-to-r from-black/10 dark:from-white/10 to-transparent"></div>
        </div>

        <div className="space-y-8">
          {user && !hasReviewed && (
            <div className="bg-slate-50 dark:bg-white/5 border border-black/5 dark:border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
              <div className="grid md:grid-cols-4 gap-6 items-end">
                <div className="md:col-span-1">
                  <label className="text-[9px] font-black uppercase text-black/30 dark:text-white/30 tracking-[0.2em] mb-2 block ml-1">Rating</label>
                  <select className="input !bg-white dark:!bg-black/40 text-black dark:text-white" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                    {[5,4,3,2,1].map(n => <option key={n} value={n} className="bg-white dark:bg-black">{n} Stars</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-[9px] font-black uppercase text-black/30 dark:text-white/30 tracking-[0.2em] mb-2 block ml-1">Your Feedback</label>
                  <input className="input !bg-white dark:!bg-black/40 text-black dark:text-white" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience..." />
                </div>
                <button className="btn !py-4 md:col-span-1 text-xs !bg-black dark:!bg-white !text-white dark:!text-black" onClick={submitReview} disabled={!comment.trim()}>SUBMIT REVIEW</button>
              </div>
            </div>
          )}

          {user && hasReviewed && (
            <div className="bg-[#7c3aed]/5 border border-[#7c3aed]/20 p-6 rounded-[2rem] text-center">
              <p className="text-xs font-bold text-[#7c3aed] dark:text-[#a78bfa] tracking-widest uppercase italic">
                Your experience has been logged. Thank you for contributing! 🤟
              </p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {reviews.length === 0 ? (
                <div className="col-span-2 text-center py-20 bg-black/5 dark:bg-white/5 rounded-[3rem] border border-dashed border-black/10 dark:border-white/10">
                  <p className="text-black/20 dark:text-white/20 font-bold tracking-[0.3em] uppercase italic">Awaiting first transmission...</p>
                </div>
            ) : (
              reviews.map((r) => (
                <div key={r._id} className="p-8 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-[2.5rem] hover:border-[#7c3aed]/30 transition-all group shadow-sm dark:shadow-none">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-black dark:text-white uppercase tracking-widest">{r.user?.name}</span>
                      <span className="text-[9px] text-black/30 dark:text-white/30 font-bold uppercase tracking-tighter">
                        {new Date(r.createdAt).toLocaleDateString('en-GB')}
                      </span>
                    </div>
                    <div className="bg-[#7c3aed]/10 dark:bg-[#7c3aed]/20 text-[#7c3aed] dark:text-[#a78bfa] px-3 py-1 rounded-lg font-black text-[10px] border border-[#7c3aed]/20">
                      STARS: {r.rating}.0
                    </div>
                  </div>
                  <p className="text-black/70 dark:text-white/60 font-medium text-lg leading-relaxed italic group-hover:text-black dark:group-hover:text-white/80 transition-colors">
                    "{r.comment}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}