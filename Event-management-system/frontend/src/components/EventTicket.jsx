import { useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function EventTicket({ registration, user, onDownload, onReady }) {
  const ticketRef = useRef(null);

  const downloadTicket = async () => {
    if (!ticketRef.current) return;
    try {
      const isDark = document.documentElement.classList.contains('dark');
      
      const images = ticketRef.current.getElementsByTagName('img');
      await Promise.all([...images].map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => { img.onload = resolve; img.onerror = resolve; });
      }));

      const canvas = await html2canvas(ticketRef.current, {
        scale: 3, 
        useCORS: true,
        allowTaint: true,
        backgroundColor: isDark ? '#09090b' : '#ffffff',
        scrollY: -window.scrollY 
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4'); 
      const imgWidth = 277;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 10, (210 - imgHeight) / 2, imgWidth, imgHeight);
      pdf.save(`${registration.event?.title || 'Ticket'}_Pass.pdf`);
      
      if (onDownload) onDownload();
    } catch (error) {
      console.error('PDF Error:', error);
    }
  };

  useEffect(() => {
    if (typeof onReady === 'function') onReady(downloadTicket);
  }, [onReady]);

  const event = registration.event;
  const eventDate = new Date(event?.date);

  return (
    <div className="relative py-8 overflow-x-auto no-scrollbar">
      <div
        ref={ticketRef}
        className="mx-auto flex flex-col md:flex-row rounded-[3rem] shadow-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 transition-colors duration-300"
        style={{ width: '920px', minHeight: '340px' }}
      >
        <div className="flex-1 p-12 relative flex flex-col justify-between">
          <div className="absolute top-[-50px] left-[-50px] w-80 h-80 bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-8">
              <div className="bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30 px-4 py-1.5 rounded-full font-black uppercase text-[9px] tracking-[0.3em]">
                Verified Digital Access
              </div>
              <div className="text-right">
                <p className="text-[9px] font-black uppercase text-zinc-400 dark:text-white/20 tracking-widest">Entry UID</p>
                <p className="text-xs font-mono font-bold text-zinc-600 dark:text-white/60">#{registration._id?.slice(-12).toUpperCase()}</p>
              </div>
            </div>

            <h1 className="text-6xl font-black tracking-tighter leading-[0.85] mb-4 text-zinc-900 dark:text-white uppercase italic">
              {event?.title}
            </h1>
            <p className="text-purple-600 dark:text-purple-400 font-bold text-lg uppercase italic tracking-tight">
              {event?.category} <span className="mx-2 opacity-20">//</span> {event?.location}
            </p>
          </div>

          <div className="relative z-10 mt-10 flex items-end justify-between">
            <div className="flex gap-12">
              <div>
                <p className="text-[9px] font-black uppercase text-zinc-400 dark:text-white/20 tracking-widest mb-1">Event Date</p>
                <p className="text-2xl font-black text-zinc-800 dark:text-white italic">{eventDate.toLocaleDateString('en-GB')}</p>
              </div>
              <div>
                <p className="text-[9px] font-black uppercase text-zinc-400 dark:text-white/20 tracking-widest mb-1">Check-in</p>
                <p className="text-2xl font-black text-zinc-800 dark:text-white italic">{eventDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="w-px bg-zinc-200 dark:bg-white/10 relative">
             <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 bg-zinc-50 dark:bg-black rounded-full -mt-4 border-b border-zinc-200" />
             <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-8 bg-zinc-50 dark:bg-black rounded-full -mb-4 border-t border-zinc-200" />
        </div>

        <div className="w-80 bg-zinc-50 dark:bg-white/5 p-12 flex flex-col items-center justify-between">
          <div className="text-center space-y-6">
             <div className="bg-white p-4 rounded-[2rem] shadow-xl inline-block">
                {registration.qrCodeDataUrl ? (
                  <img 
                    src={registration.qrCodeDataUrl} 
                    crossOrigin="anonymous" 
                    alt="QR" 
                    className="w-32 h-32" 
                  />
                ) : (
                  <div className="w-32 h-32 bg-zinc-100 flex items-center justify-center text-[10px] text-zinc-400 uppercase font-black">Awaiting</div>
                )}
             </div>
             <div>
                <p className="text-zinc-400 dark:text-white/20 font-black text-[10px] uppercase tracking-[0.25em]">Authorized User</p>
                <p className="text-purple-600 dark:text-purple-400 font-black italic text-xl uppercase">
                  {user?.name}
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}