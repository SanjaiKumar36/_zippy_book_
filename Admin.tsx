import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Plus, Trash2, Check, X, ShieldCheck, Search, Database, Clock, Zap, AlertCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { Book } from '../types';

const Admin: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [pendingBooks, setPendingBooks] = useState<Book[]>([]);
  const [activeTab, setActiveTab] = useState<'approved' | 'pending'>('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchBooks(), fetchPendingBooks()]);
    setLoading(false);
  };

  const fetchBooks = async () => {
    try {
      const snap = await getDocs(collection(db, 'books'));
      const bks: Book[] = [];
      snap.forEach(d => bks.push({ id: d.id, ...d.data() } as Book));
      setBooks(bks);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'books');
    }
  };

  const fetchPendingBooks = async () => {
    try {
      const snap = await getDocs(collection(db, 'pending_books'));
      const bks: Book[] = [];
      snap.forEach(d => bks.push({ id: d.id, ...d.data() } as Book));
      setPendingBooks(bks);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'pending_books');
    }
  };

  const approveBook = async (book: Book) => {
    try {
      const { id, ...data } = book;
      await setDoc(doc(db, 'books', id), {
        ...data,
        status: 'approved',
        isPublished: true
      });
      await deleteDoc(doc(db, 'pending_books', id));
      setPendingBooks(prev => prev.filter(b => b.id !== id));
      setBooks(prev => [...prev, { ...book, status: 'approved' }]);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `books/${book.id}`);
    }
  };

  const rejectBook = async (id: string) => {
    if (!window.confirm('Confirm Rejection: This asset will be marked as rejected.')) return;
    try {
      await setDoc(doc(db, 'pending_books', id), {
        status: 'rejected'
      }, { merge: true });
      setPendingBooks(prev => prev.map(b => b.id === id ? { ...b, status: 'rejected' } : b));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `pending_books/${id}`);
    }
  };

  const deleteBook = async (id: string) => {
    if (!window.confirm('Delete Permanently: Remove this asset from the live repository?')) return;
    try {
      await deleteDoc(doc(db, 'books', id));
      setBooks(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `books/${id}`);
    }
  };

  return (
    <div className="section-container pt-32 pb-32">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16 animate-fade-in">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-brand-dark rounded-2xl flex items-center justify-center text-white shadow-xl">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight">Admin Dashboard.</h1>
            <p className="text-brand-dark/40 font-medium">Manage library catalog, verify new eBooks, and oversee platform activity.</p>
          </div>
        </div>
        
        <div className="flex gap-2 bg-white/50 p-1.5 rounded-2xl border border-brand-purple/5">
          <button 
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'pending' ? 'bg-brand-purple text-white shadow-lg' : 'text-brand-dark/40 hover:text-brand-dark'}`}
          >
            Pending <span className="px-1.5 py-0.5 rounded-md bg-white/20">{pendingBooks.length}</span>
          </button>
          <button 
            onClick={() => setActiveTab('approved')}
            className={`px-6 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'approved' ? 'bg-brand-purple text-white shadow-lg' : 'text-brand-dark/40 hover:text-brand-dark'}`}
          >
            Approved <span className="px-1.5 py-0.5 rounded-md bg-white/20">{books.length}</span>
          </button>
        </div>
      </div>

      {/* Main Panel */}
      <div className="glass-card overflow-hidden !rounded-[40px] border-brand-purple/5 bg-white/80">
        <div className="px-10 py-8 border-b border-brand-purple/5 flex items-center justify-between bg-white/50">
           <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${activeTab === 'pending' ? 'bg-brand-gold animate-pulse' : 'bg-green-500'}`} />
              <h3 className="font-display font-bold text-lg">{activeTab === 'pending' ? 'Review Queue' : 'Library Catalog'}</h3>
           </div>
           <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/20" size={16} />
                <input 
                  type="text" 
                  placeholder="Filter books..." 
                  className="bg-white/50 border border-brand-purple/5 rounded-xl pl-10 pr-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-purple/10"
                />
              </div>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-brand-purple/[0.02] border-b border-brand-purple/5">
                <th className="px-10 py-6 text-[10px] font-bold text-brand-dark/40 uppercase tracking-widest">Book Details</th>
                <th className="px-10 py-6 text-[10px] font-bold text-brand-dark/40 uppercase tracking-widest">Pricing</th>
                <th className="px-10 py-6 text-[10px] font-bold text-brand-dark/40 uppercase tracking-widest">Book Identifier</th>
                <th className="px-10 py-6 text-right text-[10px] font-bold text-brand-dark/40 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-purple/5">
              <AnimatePresence mode="popLayout">
                {(activeTab === 'pending' ? pendingBooks : books).map((b, i) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    key={b.id} 
                    className="hover:bg-brand-purple/5 transition-colors group"
                  >
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-20 bg-brand-purple/5 rounded-xl overflow-hidden shrink-0 border border-brand-purple/10">
                          <img src={b.coverUrl} className="w-full h-full object-cover" alt="" />
                        </div>
                        <div>
                          <p className="font-bold text-brand-dark leading-tight mb-1 group-hover:text-brand-purple transition-colors">{b.title}</p>
                          <p className="text-xs font-medium text-brand-dark/40">{b.authorName} • {b.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                       <span className="font-display font-bold text-brand-dark">₹{b.price}</span>
                       <p className="text-[10px] font-bold text-green-500 uppercase tracking-tighter">Official Edition</p>
                    </td>
                    <td className="px-10 py-8 font-mono text-[11px] text-brand-purple/40 group-hover:text-brand-purple transition-colors">{b.id}</td>
                    <td className="px-10 py-8">
                      <div className="flex justify-end gap-2 px-10">
                        {activeTab === 'pending' ? (
                          <>
                            <button 
                              onClick={() => approveBook(b)} 
                              className="w-11 h-11 bg-green-500 text-white rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-lg shadow-green-200"
                              title="Approve Asset"
                            >
                              <Check size={18} />
                            </button>
                            <button 
                              onClick={() => rejectBook(b.id)} 
                              className="w-11 h-11 bg-white border border-brand-purple/10 text-red-500 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center shadow-sm"
                              title="Reject Asset"
                            >
                              <X size={18} />
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => deleteBook(b.id)} 
                            className="w-11 h-11 bg-white border border-brand-purple/10 text-brand-dark/20 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center shadow-sm"
                            title="Delete Asset"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {(activeTab === 'pending' ? pendingBooks : books).length === 0 && !loading && (
            <div className="py-32 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-brand-purple/5 rounded-full flex items-center justify-center text-brand-purple/20 mb-6">
                <Database size={32} />
              </div>
              <p className="text-xl font-display font-extrabold text-brand-dark mb-1">Queue Empty.</p>
              <p className="text-sm font-medium text-brand-dark/40">No pending eBooks awaiting review at this time.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer Meta */}
      <div className="mt-12 flex items-center justify-between px-4">
         <div className="flex items-center gap-6 text-[11px] font-bold uppercase tracking-wider text-brand-dark/30">
            <span className="flex items-center gap-2"><Zap size={12} className="text-brand-purple" /> System Status: Online</span>
            <span className="flex items-center gap-2"><ShieldCheck size={12} className="text-green-500" /> Catalog Security: Active</span>
         </div>
         <p className="text-[11px] font-bold text-brand-dark/20 uppercase tracking-[0.3em]">SECURE_ADMIN_LOG_V1.0</p>
      </div>
    </div>
  );
};

export default Admin;
