import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import EventTicket from '../components/EventTicket.jsx';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function Dashboard() {
  const { user, logout } = useAuth();
  
  const [mine, setMine] = useState([]);
  const [pending, setPending] = useState([]);
  const [formData, setFormData] = useState({
    title: '', date: '', location: '', category: 'Tech', description: ''
  });
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [toast, setToast] = useState({ open: false, type: 'info', message: '' });

  const downloadActionRef = useRef(null);

  const showToast = useCallback((type, message) => {
    setToast({ open: true, type, message });
    setTimeout(() => setToast({ open: false, type: 'info', message: '' }), 3000);
  }, []);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token'); 
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (user.role === 'customer') {
        const res = await axios.get('/api/registrations/me', config);
        setMine(res.data.registrations || []);
      } else {
        const params = user.role === 'organizer' ? { organizer: user.id } : { status: 'pending' };
        const res = await axios.get('/api/events', { ...config, params });
        if (user.role === 'organizer') setMine(res.data.events || []);
        else setPending(res.data.events || []);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
      if (err.response?.status === 401) showToast('error', 'Session expired.');
    }
  }, [user, showToast]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const createEvent = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/events', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('success', 'Event Published');
      loadData();
    } catch (err) {
      showToast('error', 'Failed to create event');
    }
  };

const downloadTicketDirect = async (registration) => {
  try {
    const isDark = document.documentElement.classList.contains('dark');
    
    let qrBase64 = registration.qrCodeDataUrl;
    if (qrBase64.startsWith('http')) {
      const response = await fetch(qrBase64);
      const blob = await response.blob();
      qrBase64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    }

    const tempDiv = document.createElement('div');
    tempDiv.style.cssText = `position: fixed; top: 0; left: 0; z-index: -1; opacity: 0; pointer-events: none;`;
    
    const event = registration.event;
    const eventDate = new Date(event?.date);
    const textColor = isDark ? '#ffffff' : '#09090b';
    const secondaryText = isDark ? 'rgba(255,255,255,0.4)' : '#71717a';
    const borderColor = isDark ? '#27272a' : '#e4e4e7';
    const stubBg = isDark ? '#18181b' : '#fafafa';
    const pageBg = isDark ? '#09090b' : '#ffffff';

    tempDiv.innerHTML = `
      <div id="capture-node" style="width: 920px; padding: 60px; background: ${pageBg}; font-family: ui-sans-serif, system-ui, sans-serif;">
        <div style="display: flex; border: 1px solid ${borderColor}; border-radius: 48px; overflow: hidden; background: ${pageBg}; min-height: 360px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.1);">
          
          <div style="flex: 1; padding: 48px; display: flex; flex-direction: column; justify-content: space-between; position: relative;">
            <div style="position: absolute; top: -50px; left: -50px; width: 300px; height: 300px; background: #8b5cf610; filter: blur(80px); border-radius: 50%;"></div>
            
            <div style="position: relative; z-index: 10;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px;">
                <div style="background: #8b5cf615; color: #8b5cf6; border: 1px solid #8b5cf630; padding: 8px 16px; border-radius: 99px; font-size: 10px; font-weight: 900; letter-spacing: 2px;">VERIFIED DIGITAL ACCESS</div>
                <div style="text-align: right;">
                  <p style="font-size: 10px; font-weight: 900; color: ${secondaryText}; letter-spacing: 1px; margin: 0;">ENTRY UID</p>
                  <p style="font-family: monospace; font-size: 14px; font-weight: 700; color: ${textColor}; margin: 0;">#${registration._id?.slice(-12).toUpperCase()}</p>
                </div>
              </div>
              <h1 style="font-size: 64px; font-weight: 900; letter-spacing: -3px; line-height: 0.8; margin: 0 0 16px 0; color: ${textColor}; font-style: italic; text-transform: uppercase;">${event?.title}</h1>
              <p style="color: #8b5cf6; font-weight: 800; font-size: 20px; margin: 0; font-style: italic; text-transform: uppercase;">${event?.category} // ${event?.location}</p>
            </div>

            <div style="display: flex; gap: 56px; position: relative; z-index: 10;">
              <div>
                <p style="font-size: 10px; font-weight: 900; color: ${secondaryText}; letter-spacing: 1px; margin: 0 0 4px 0;">EVENT DATE</p>
                <p style="font-size: 28px; font-weight: 900; color: ${textColor}; margin: 0; font-style: italic;">${eventDate.toLocaleDateString('en-GB')}</p>
              </div>
              <div>
                <p style="font-size: 10px; font-weight: 900; color: ${secondaryText}; letter-spacing: 1px; margin: 0 0 4px 0;">CHECK-IN</p>
                <p style="font-size: 28px; font-weight: 900; color: ${textColor}; margin: 0; font-style: italic;">${eventDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
              </div>
            </div>
          </div>

          <div style="width: 1px; background: ${borderColor}; position: relative;">
             <div style="position: absolute; top: -16px; left: -16px; width: 32px; height: 32px; background: ${pageBg}; border-radius: 50%; border: 1px solid ${borderColor};"></div>
             <div style="position: absolute; bottom: -16px; left: -16px; width: 32px; height: 32px; background: ${pageBg}; border-radius: 50%; border: 1px solid ${borderColor};"></div>
          </div>

          <div style="width: 340px; background: ${stubBg}; padding: 48px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
            <div style="background: white; padding: 16px; border-radius: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); margin-bottom: 24px;">
               <img src="${qrBase64}" id="final-qr-image" style="width: 140px; height: 140px; display: block;" />
            </div>
            <div>
              <p style="font-size: 10px; font-weight: 900; color: ${secondaryText}; letter-spacing: 2px; margin: 0 0 4px 0; text-transform: uppercase;">Authorized User</p>
              <p style="font-size: 22px; font-weight: 900; color: #8b5cf6; margin: 0; font-style: italic; text-transform: uppercase;">${user?.name}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(tempDiv);
    
    const img = document.getElementById('final-qr-image');
    if (img.decode) {
        await img.decode(); 
    }
    await new Promise(r => setTimeout(r, 500)); 
    const canvas = await html2canvas(document.getElementById('capture-node'), {
      scale: 3, 
      useCORS: true,
      backgroundColor: null, 
      logging: false
    });

    const pdf = new jsPDF('l', 'mm', 'a4');
    const imgWidth = 280;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    // Center it on the PDF page
    const yPos = (210 - imgHeight) / 2;
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 8, yPos, imgWidth, imgHeight);
    pdf.save(`${event?.title}_VibeHub_Pass.pdf`);

    document.body.removeChild(tempDiv);
    showToast('success', 'DOWNLOAD SUCCESSFUL');
  } catch (error) {
    console.error("Download Error:", error);
    showToast('error', 'Capture failed. Please try again.');
  }
};

  const analytics = useMemo(() => mine.reduce((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1;
    return acc;
  }, {}), [mine]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 p-6 lg:p-12 transition-colors duration-300">
      {toast.open && (
        <div className={`fixed top-10 right-10 z-[300] px-6 py-4 rounded-2xl border backdrop-blur-xl shadow-2xl ${toast.type === 'error' ? 'bg-red-500/10 border-red-500/50 text-red-600' : 'bg-emerald-500/10 border-emerald-500/50 text-emerald-600'}`}>
          <p className="text-[10px] font-black uppercase tracking-widest">{toast.message}</p>
        </div>
      )}

      <header className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8 border-b border-zinc-200 dark:border-white/5 pb-10">
        <div>
          <h1 className="text-6xl font-black italic tracking-tighter uppercase">VIBE<span className="text-purple-600">HUB</span></h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-[0.4em] mt-2 italic">User: {user?.name} // {user?.role}</p>
        </div>
        <button onClick={logout} className="px-8 py-3 rounded-xl border border-zinc-200 dark:border-white/10 hover:bg-red-500 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest">Logout</button>
      </header>

      <main className="max-w-7xl mx-auto">
        {user?.role === 'customer' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {mine.map(reg => (
              <div key={reg._id} className="bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/5 p-8 rounded-[2.5rem] shadow-sm">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-3xl font-bold uppercase italic">{reg.event?.title}</h3>
                  <span className="text-[9px] bg-purple-100 dark:bg-purple-500/20 text-purple-600 px-3 py-1 rounded-full font-black uppercase">{reg.status}</span>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setSelectedTicket(reg)} className="flex-1 bg-zinc-900 dark:bg-white text-white dark:text-black py-3 rounded-xl font-black text-[10px] uppercase">Preview</button>
                  <button onClick={() => downloadTicketDirect(reg)} className="flex-1 bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 py-3 rounded-xl font-black text-[10px] uppercase">Download</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <form onSubmit={createEvent} className="bg-white dark:bg-white/5 p-10 rounded-[3rem] border border-zinc-200 dark:border-white/5 space-y-4">
                <h2 className="text-2xl font-black uppercase italic mb-6 text-purple-600">Host New Event</h2>
                <input name="title" className="w-full bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 p-4 rounded-xl" placeholder="TITLE" onChange={handleInputChange} value={formData.title} required />
                <input name="date" type="datetime-local" className="w-full bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 p-4 rounded-xl" onChange={handleInputChange} value={formData.date} required />
                <input name="location" className="w-full bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 p-4 rounded-xl" placeholder="LOCATION" onChange={handleInputChange} value={formData.location} required />
                <textarea name="description" className="w-full bg-zinc-50 dark:bg-black/40 border border-zinc-200 dark:border-white/10 p-4 rounded-xl h-32" placeholder="DESCRIPTION" onChange={handleInputChange} value={formData.description} />
                <button type="submit" className="w-full bg-purple-600 text-white py-4 rounded-xl font-black text-[11px] uppercase tracking-widest">Publish</button>
              </form>
            </div>
          </div>
        )}
      </main>

      {selectedTicket && (
        <div className="fixed inset-0 z-[200] bg-zinc-950/90 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-950 border border-white/10 rounded-[3rem] w-full max-w-5xl overflow-hidden shadow-2xl">
            <div className="p-8 flex justify-between items-center border-b border-white/5">
              <p className="font-black text-[10px] uppercase tracking-widest text-purple-500">Digital Pass Validation</p>
              <button onClick={() => setSelectedTicket(null)} className="text-xl">✕</button>
            </div>
            <div className="p-12 flex flex-col items-center">
                <EventTicket 
                  registration={selectedTicket} 
                  user={user} 
                  onReady={(fn) => { downloadActionRef.current = fn; }} 
                />
              <button onClick={() => downloadActionRef.current?.()} className="mt-10 bg-purple-600 text-white px-12 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em]">Sync to Device</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}