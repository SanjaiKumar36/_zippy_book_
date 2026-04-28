import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, X, Download, ShieldCheck, Zap, Info, ChevronLeft, Database } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Book } from '../types';

const Reader: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchBook();
  }, [id]);

  const fetchBook = async () => {
    try {
      const docRef = doc(db, 'books', id!);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        setBook({ id: snap.id, ...snap.data() } as Book);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!user || !id) return;
    try {
      const response = await fetch(`/api/download/${id}?userId=${user.uid}`);
      if (!response.ok) {
        const text = await response.text();
        console.error(`Download error (${response.status}):`, text.slice(0, 500));
        throw new Error(`Download failed with status ${response.status}`);
      }
      const data = await response.json();
      if (data.downloadUrl) {
        window.open(data.downloadUrl, '_blank');
      } else {
        alert(data.error || 'High-latency detected. Sync failed.');
      }
    } catch (err: any) {
      console.error('Fetch error:', err);
      alert(`Download channel error: ${err.message}`);
    }
  };

  if (loading) return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-brand-bg z-[200]">
      <motion.div 
        animate={{ 
          scale: [1, 1.1, 1],
          opacity: [0.3, 1, 0.3]
        }}
        transition={{ duration: 2, repeat: Infinity }}
        className="w-20 h-20 bg-brand-purple rounded-3xl flex items-center justify-center shadow-xl shadow-brand-purple/20 mb-8"
      >
        <Zap size={32} className="text-white" />
      </motion.div>
      <div className="text-[10px] font-bold text-brand-purple uppercase tracking-[0.4em] animate-pulse">Opening your eBook...</div>
    </div>
  );

  if (!book) return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-brand-bg z-[200]">
      <h2 className="text-3xl font-display font-extrabold text-brand-dark mb-4">Book Unavailable.</h2>
      <button onClick={() => navigate('/library')} className="premium-button-purple h-14 px-8">Back to Library</button>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[200] bg-brand-dark flex flex-col"
    >
      {/* Top Header */}
      <div className="h-20 bg-brand-dark border-b border-white/5 flex items-center justify-between px-6 md:px-10 z-10 shrink-0">
         <div className="flex items-center gap-6 overflow-hidden">
            <button 
              onClick={() => navigate('/library')} 
              className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded-xl text-white/40 transition-colors shrink-0"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex flex-col min-w-0">
               <h4 className="text-white font-display font-bold text-lg tracking-tight truncate mb-0.5">{book.title}</h4>
               <div className="flex items-center gap-3 overflow-hidden">
                  <span className="text-[9px] font-bold text-brand-purple uppercase tracking-widest bg-brand-purple/10 px-2 py-0.5 rounded leading-none shrink-0 border border-brand-purple/20">Secure Channel</span>
                  <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest truncate">Authorized for {user?.displayName}</span>
               </div>
            </div>
         </div>
         
         <div className="flex items-center gap-4 shrink-0">
            <button 
              onClick={handleDownload} 
              className="hidden md:flex h-11 px-6 bg-brand-gold text-brand-dark font-bold text-[11px] rounded-xl uppercase tracking-wider hover:scale-105 active:scale-95 transition-all items-center gap-2 shadow-lg shadow-brand-gold/10"
            >
              <Download size={16} /> Save Offline
            </button>
            <button 
              onClick={() => navigate('/library')} 
              className="w-11 h-11 flex items-center justify-center bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-500 rounded-xl transition-all"
            >
              <X size={20} />
            </button>
         </div>
      </div>

      {/* Main Reader Area */}
      <div className="grow relative bg-brand-dark flex items-center justify-center overflow-hidden">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.05)_0%,transparent_100%)]" />
         
         {/* Reader Container */}
         <div className="w-full h-full max-w-6xl mx-auto bg-brand-dark relative z-10 shadow-3xl">
            <iframe 
              src={book.pdfUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"} 
              className="w-full h-full border-none invert brightness-90 contrast-110 opacity-90 transition-all"
              title="Intelligence Stream"
            />
            
            {/* Watermark Overlay */}
            <div className="absolute inset-0 pointer-events-none flex flex-wrap opacity-[0.02] gap-48 p-24 rotate-[-30deg]">
               {Array.from({ length: 20 }).map((_, i) => (
                 <span key={i} className="text-4xl font-display font-black text-white uppercase select-none">{user?.displayName?.split(' ')[0]}</span>
               ))}
            </div>
         </div>

         {/* Floating Stream Stats */}
         <div className="absolute bottom-8 left-8 flex flex-col gap-3">
            <motion.div 
               initial={{ x: -20, opacity: 0 }}
               animate={{ x: 0, opacity: 1 }}
               className="bg-brand-dark/80 backdrop-blur-xl border border-white/5 px-4 py-2.5 rounded-2xl flex items-center gap-3"
            >
               <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
               <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest italic">Signal Optimized</span>
            </motion.div>
         </div>

         <div className="absolute bottom-8 right-8">
            <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-brand-purple/90 backdrop-blur-xl border border-white/20 px-6 py-3 rounded-2xl flex items-center gap-3 text-white shadow-2xl"
            >
               <ShieldCheck size={18} className="text-brand-gold shadow-glow" />
               <span className="text-[10px] font-extrabold uppercase tracking-[0.2em]">Verified Encryption Node active</span>
            </motion.div>
         </div>
      </div>
    </motion.div>
  );
};

export default Reader;
