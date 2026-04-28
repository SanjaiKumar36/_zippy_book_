import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Book as BookIcon, ShoppingCart, Zap, Star as StarIcon, Plus, Trash2, ArrowRight, Sparkles, Clock, CheckCircle, AlertCircle, BarChart3 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { Book } from '../types';

const AuthorDashboard: React.FC = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [authorBooks, setAuthorBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && profile?.role === 'author') {
      fetchAuthorBooks();
    }
  }, [user, profile]);

  const fetchAuthorBooks = async () => {
    if (!user) return;
    try {
      // Fetch Approved Books
      const qApproved = query(collection(db, 'books'), where('authorId', '==', user.uid));
      const snapApproved = await getDocs(qApproved);
      const bksApproved = snapApproved.docs.map(d => ({ id: d.id, ...d.data(), status: 'approved' }));

      // Fetch Pending Books
      const qPending = query(collection(db, 'pending_books'), where('authorId', '==', user.uid));
      const snapPending = await getDocs(qPending);
      const bksPending = snapPending.docs.map(d => ({ id: d.id, ...d.data() }));

      setAuthorBooks([...bksApproved, ...bksPending] as Book[]);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'books');
    } finally {
      setLoading(false);
    }
  };

  const deleteBook = async (id: string, status?: string) => {
    if (!window.confirm('Permanent Delete: This action cannot be reversed.')) return;
    try {
      const collectionName = status === 'approved' ? 'books' : 'pending_books';
      await deleteDoc(doc(db, collectionName, id));
      setAuthorBooks(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `assets/${id}`);
    }
  };

  if (authLoading) {
    return (
      <div className="section-container flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-brand-purple/10 border-t-brand-purple rounded-full animate-spin mb-6" />
        <p className="text-brand-dark/40 font-bold uppercase tracking-widest text-[10px]">Loading Dashboard...</p>
      </div>
    );
  }

  if (!user || profile?.role !== 'author') {
    return (
      <div className="section-container flex flex-col items-center justify-center min-h-[70vh] text-center animate-fade-in">
        <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center text-red-500 mb-8 mx-auto">
          <AlertCircle size={40} />
        </div>
        <h2 className="text-4xl font-display font-extrabold text-brand-dark mb-4">Unauthorized Access.</h2>
        <p className="text-brand-dark/40 max-w-sm mx-auto mb-10 font-medium">You must be a verified author to access this dashboard.</p>
        <button onClick={() => navigate('/become-author')} className="premium-button-purple h-16 px-10">
          Apply to Publish
        </button>
      </div>
    );
  }

  return (
    <div className="section-container pt-32 pb-32">
      {/* Header Profile Section */}
      <div className="mb-16 animate-fade-in">
        <div className="glass-card !rounded-[48px] p-8 md:p-12 border-brand-purple/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-purple/5 blur-[100px] rounded-full -mr-48 -mt-48 transition-transform group-hover:scale-110 duration-1000" />
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-28 h-28 rounded-3xl border-4 border-white p-1 shadow-premium bg-white group-hover:rotate-3 transition-transform">
                <img src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || '')}`} alt="" className="w-full h-full rounded-2xl object-cover" />
              </div>
              <div className="text-center md:text-left">
                <div className="inline-flex items-center gap-2 bg-brand-gold/10 px-3 py-1 rounded-full mb-3 border border-brand-gold/20">
                  <Sparkles size={12} className="text-brand-gold" />
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-gold">Verified Author</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight text-brand-dark leading-tight">{user.displayName}</h2>
                <p className="text-brand-dark/40 font-medium mt-1">Author Dashboard • Manage your publications</p>
              </div>
            </div>
            <button onClick={() => navigate('/publish')} className="premium-button-purple shrink-0 h-16 px-10">
              <Plus size={20} /> Publish New eBook
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
        {[
          { label: 'Published Books', value: authorBooks.filter(b => b.status === 'approved').length, icon: <CheckCircle size={20} />, color: 'text-green-500', bg: 'bg-green-50' },
          { label: 'Pending Approval', value: authorBooks.filter(b => !b.status || b.status === 'pending').length, icon: <Clock size={20} />, color: 'text-brand-gold', bg: 'bg-brand-gold/5' },
          { label: 'Revenue (Q2)', value: '₹0.00', icon: <Zap size={20} />, color: 'text-brand-purple', bg: 'bg-brand-purple/5' },
          { label: 'Reader Rating', value: '5.0', icon: <StarIcon size={20} />, color: 'text-brand-purple', bg: 'bg-brand-purple/5' }
        ].map((stat, i) => (
          <motion.div 
            key={stat.label} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card hover:bg-white border-brand-purple/5 !p-8 group hover:shadow-premium"
          >
            <div className={`${stat.bg} ${stat.color} w-12 h-12 flex items-center justify-center rounded-2xl mb-6 transition-transform group-hover:scale-110 duration-500`}>
              {stat.icon}
            </div>
            <p className="text-brand-dark/40 text-[11px] font-bold uppercase tracking-wider mb-2">{stat.label}</p>
            <p className="text-4xl font-display font-extrabold text-brand-dark tracking-tight">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Books Management */}
      <section className="animate-fade-in">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-display font-extrabold tracking-tight">Your eBooks</h3>
            <div className="w-2 h-2 rounded-full bg-brand-purple animate-pulse" />
          </div>
          <p className="text-[11px] font-bold text-brand-dark/20 uppercase tracking-widest hidden md:block">Library Management v1.0</p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence mode="popLayout">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 bg-brand-purple/5 rounded-[32px] animate-pulse" />
              ))
            ) : authorBooks.length > 0 ? authorBooks.map((book, i) => (
              <motion.div 
                layout 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                key={book.id} 
                className="glass-card border-brand-purple/5 !p-6 flex flex-col md:flex-row items-center gap-8 group hover:bg-white hover:shadow-premium no-scrollbar overflow-x-auto md:overflow-visible"
              >
                <div className="w-20 aspect-[3/4] rounded-2xl overflow-hidden shrink-0 shadow-lg border border-brand-purple/5 group-hover:scale-105 transition-transform duration-500">
                  <img src={book.coverUrl} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="grow text-center md:text-left min-w-[200px]">
                  <h4 className="font-display font-extrabold text-2xl text-brand-dark tracking-tight mb-3 group-hover:text-brand-purple transition-colors">{book.title}</h4>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        book.status === 'approved' ? 'bg-green-500' : 
                        book.status === 'rejected' ? 'bg-red-500' : 'bg-brand-gold animate-pulse'
                      }`} />
                      <span className="text-xs font-bold text-brand-dark/60 uppercase tracking-tight">
                        {book.status || 'Pending Review'}
                      </span>
                    </div>
                    <span className="w-1 h-1 bg-brand-purple/10 rounded-full" />
                    <span className="text-brand-purple font-display font-bold text-xl">₹{book.price}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                   <button className="h-14 px-8 bg-brand-purple/5 text-brand-purple rounded-2xl font-bold text-xs hover:bg-brand-purple hover:text-white transition-all border border-brand-purple/10 flex items-center gap-2">
                     <BarChart3 size={16} /> Analytics
                   </button>
                   <button 
                    onClick={() => deleteBook(book.id, book.status)} 
                    className="w-14 h-14 rounded-2xl bg-white border border-brand-purple/10 text-brand-dark/20 hover:text-red-500 hover:bg-red-50 transition-all flex items-center justify-center hover:border-red-100 shadow-sm"
                   >
                     <Trash2 size={20} />
                   </button>
                </div>
              </motion.div>
            )) : (
              <div className="py-32 flex flex-col items-center justify-center border-4 border-dashed border-brand-purple/5 rounded-[64px] bg-brand-purple/[0.02]">
                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-brand-purple/20 mb-8 shadow-sm">
                  <BookIcon size={40} />
                </div>
                <h3 className="text-2xl font-display font-extrabold text-brand-dark mb-2 tracking-tight">No Published Books.</h3>
                <p className="text-brand-dark/40 max-w-xs text-center font-medium mb-10">Start by publishing your first eBook to our global library.</p>
                <Link to="/publish" className="premium-button-purple h-16 px-10">
                  <Plus size={20} /> Publish First Book
                </Link>
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};

export default AuthorDashboard;
