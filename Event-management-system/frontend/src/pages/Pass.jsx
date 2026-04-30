import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Pass() {
  const [regs, setRegs] = useState([]);
  
  useEffect(() => { 
    (async () => { 
      try {
        const r = await axios.get('/api/registrations/me'); 
        setRegs(r.data.registrations || []); 
      } catch (err) {
        console.error("Failed to fetch passes", err);
      }
    })(); 
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <header className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-block px-3 py-1 rounded-full border border-[#7c3aed]/30 bg-[#7c3aed]/10 text-[#7c3aed] dark:text-[#a78bfa] text-[10px] font-black uppercase tracking-[0.2em] mb-4">
              Your Collection
            </div>
            <h1 className="text-5xl md:text-7xl font-funky tracking-tighter leading-none text-black dark:text-white">
              ACCESS <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7c3aed] to-[#a78bfa]">PASSES</span>
            </h1>
          </div>
          
          {/* Status Badge: Theme-aware glassmorphism */}
          <div className="flex items-center gap-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 px-6 py-3 rounded-2xl backdrop-blur-md">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.1em] text-black/60 dark:text-white/70">Offline Ready • Entry Validated</p>
          </div>
        </div>
      </header>

      {regs.length === 0 ? (
        <div className="card py-32 text-center group border-dashed border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5">
          <div className="text-6xl mb-6 grayscale group-hover:grayscale-0 transition-all duration-500">🎫</div>
          <p className="font-bold text-xl text-black/20 dark:text-white/40 uppercase tracking-widest italic">
            No active passes found. 
          </p>
          <p className="text-sm text-black/10 dark:text-white/20 mt-2">Go register for an event to see your tickets here.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
          {regs.map(r => (
            <div key={r._id} className="card group relative flex flex-col p-0 overflow-hidden bg-white dark:bg-[#111] border border-black/5 dark:border-white/10 shadow-xl dark:shadow-2xl transition-all duration-500 hover:scale-[1.02]">
              
              {/* Top Section */}
              <div className="p-8 pb-4">
                <div className="flex justify-between items-start mb-6">
                  <div className="bg-black/5 dark:bg-white/10 border border-black/5 dark:border-white/10 px-3 py-1 rounded-lg text-[9px] font-black tracking-widest text-black/60 dark:text-white/80">
                    PREMIUM ACCESS
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase text-black/20 dark:text-white/30 tracking-widest leading-none">TICKET NO.</p>
                    <p className="text-xs font-mono font-bold text-[#7c3aed]">{r._id.slice(-8).toUpperCase()}</p>
                  </div>
                </div>

                <h3 className="text-3xl font-funky tracking-tighter leading-tight text-black dark:text-white group-hover:text-[#7c3aed] dark:group-hover:text-[#a78bfa] transition-colors mb-2 uppercase">
                  {r.event?.title}
                </h3>
                <p className="text-xs font-bold text-black/30 dark:text-white/40 uppercase tracking-widest">{r.event?.category}</p>
              </div>

              {/* QR Section - White background remains for scannability */}
              <div className="px-8 py-6 flex flex-col items-center">
                <div className="bg-white p-4 rounded-[2rem] border border-black/5 shadow-[0_10px_40px_rgba(0,0,0,0.05)] dark:shadow-[0_0_40px_rgba(124,58,237,0.15)] group-hover:dark:shadow-[0_0_60px_rgba(124,58,237,0.3)] transition-all duration-500">
                  {r.qrCodeDataUrl ? (
                    <img 
                      src={r.qrCodeDataUrl} 
                      alt="Entry QR" 
                      className="w-48 h-48 object-contain rounded-xl" 
                    />
                  ) : (
                    <div className="w-48 h-48 flex items-center justify-center italic text-black/20 text-xs font-bold bg-slate-50 rounded-xl uppercase">
                      GENERATING...
                    </div>
                  )}
                </div>
                <div className="mt-6 font-mono text-[9px] tracking-[0.4em] font-black text-black/10 dark:text-white/20 uppercase">
                  UNIVENT • SECURE • ENTRANCE
                </div>
              </div>

              {/* Bottom Section - Contrast footer */}
              <div className="mt-auto p-8 pt-4 border-t border-black/5 dark:border-white/5 bg-slate-50/50 dark:bg-black/40 backdrop-blur-sm flex justify-between items-center text-black dark:text-white">
                <div className="flex gap-6">
                  <div>
                    <p className="text-[8px] font-black text-black/20 dark:text-white/30 uppercase tracking-widest mb-1">DATE</p>
                    <p className="text-xs font-bold">{new Date(r.event?.date).toLocaleDateString('en-GB')}</p>
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-black/20 dark:text-white/30 uppercase tracking-widest mb-1">TIME</p>
                    <p className="text-xs font-bold">{new Date(r.event?.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-black text-black/20 dark:text-white/30 uppercase tracking-widest mb-1">LOCATION</p>
                  <p className="text-xs font-bold text-[#7c3aed] dark:text-[#a78bfa] italic">{r.event?.location}</p>
                </div>
              </div>

              {/* Decorative Glow */}
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#7c3aed]/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}