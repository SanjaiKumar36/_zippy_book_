import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Star as StarIcon, ShoppingCart, Heart, Sparkles, BookOpen, Lock, Zap, ShieldCheck, MessageSquare, ChevronRight, Globe, Layers } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { Book, Review } from '../types';

const BookDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const { addToCart, wishlist, toggleWishlist, myPurchases } = useCart();
  const { user } = useAuth();
  const isPurchased = myPurchases.some(p => p.id === id);

  useEffect(() => {
    if (id) {
      fetchBook();
      const q = query(collection(db, 'reviews'), where('bookId', '==', id));
      return onSnapshot(q, (snap) => {
        const revs: Review[] = [];
        snap.forEach(d => revs.push({ id: d.id, ...d.data() } as Review));
        setReviews(revs.sort((a,b) => b.createdAt?.seconds - a.createdAt?.seconds));
      });
    }
  }, [id]);

  const fetchBook = async () => {
    try {
      const response = await fetch(`/api/books/${id}`);
      if (!response.ok) {
        const text = await response.text();
        console.error(`API error (${response.status}):`, text.slice(0, 500));
        throw new Error('Not found');
      }
      const data = await response.json();
      setBook(data);
    } catch (err) {
      console.error('Fetch error:', err);
      const docRef = doc(db, 'books', id!);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setBook({ id: docSnap.id, ...docSnap.data() } as Book);
      }
    }
  };

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to leave a review');
      return;
    }
    if (!comment.trim()) return;

    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        bookId: id,
        userId: user.uid,
        userName: user.displayName || 'Anonymous Reader',
        rating,
        comment,
        createdAt: serverTimestamp()
      });
      setComment('');
      setRating(5);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reviews');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!book) return (
    <div className="section-container flex flex-col items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-brand-purple/10 border-t-brand-purple rounded-full animate-spin mb-6" />
      <p className="text-brand-dark/40 font-bold uppercase tracking-widest text-[10px]">Loading eBook Details...</p>
    </div>
  );

  return (
    <div className="pt-32 pb-32 overflow-hidden">
      <div className="section-container">
        {/* Breadcrumb / Back */}
        <button 
          onClick={() => navigate('/browse')}
          className="mb-12 flex items-center gap-2 text-brand-dark/40 hover:text-brand-dark transition-colors font-bold text-xs uppercase tracking-widest group"
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back to Browse
        </button>

        <div className="grid lg:grid-cols-12 gap-16 lg:gap-24 items-start">
          {/* Left: Sticky Image Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="relative glass-card !p-4 rounded-[48px] border-brand-purple/10 group shadow-premium"
             >
                <div className="aspect-[3/4.2] rounded-[36px] overflow-hidden shadow-2xl relative">
                  <img src={book.coverUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt={book.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/40 to-transparent opacity-60" />
                  
                  <button 
                    onClick={() => toggleWishlist(book)}
                    className={`absolute top-6 right-6 w-14 h-14 rounded-2xl transition-all flex items-center justify-center border border-white/20 backdrop-blur-xl ${wishlist.includes(book.id) ? 'bg-brand-gold text-brand-dark border-brand-gold' : 'bg-white/10 text-white hover:bg-white hover:text-brand-purple shadow-lg'}`}
                  >
                    <Heart size={20} fill={wishlist.includes(book.id) ? "currentColor" : "none"} />
                  </button>
                </div>
                
                <div className="mt-8 flex items-center justify-between px-4 pb-4">
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => <StarIcon key={i} size={14} fill={i <= 4 ? "#facc15" : "none"} className={i <= 4 ? "text-brand-gold" : "text-brand-dark/10"} />)}
                  </div>
                  <span className="text-[10px] font-bold text-brand-dark/30 uppercase tracking-widest">eBook ID: {book.id}</span>
                </div>
             </motion.div>
             
             <div className="mt-12 grid grid-cols-3 gap-4">
                {[
                  { label: 'Access', value: 'Instant', icon: <Zap size={14} /> },
                  { label: 'Original', value: '100%', icon: <ShieldCheck size={14} /> },
                  { label: 'Secure', value: 'PAYMENT+', icon: <Lock size={14} /> }
                ].map((item, i) => (
                  <div key={i} className="glass-card !p-6 flex flex-col items-center justify-center text-center gap-2 border-brand-purple/5">
                     <span className="text-brand-purple/40">{item.icon}</span>
                     <p className="text-[10px] font-bold text-brand-dark/30 uppercase tracking-tight">{item.label}</p>
                     <p className="text-xs font-extrabold text-brand-dark">{item.value}</p>
                  </div>
                ))}
             </div>
          </div>

          {/* Right: Content Details */}
          <div className="lg:col-span-7 animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-brand-purple/5 px-4 py-2 rounded-xl text-brand-purple font-bold text-xs uppercase tracking-tight border border-brand-purple/10 mb-8">
              <BookOpen size={16} /> {book.category} eBook
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-brand-dark leading-[0.95] mb-6">
              {book.title}
            </h1>
            
            <div className="flex items-center gap-4 mb-10">
              <p className="text-xl md:text-2xl font-medium text-brand-dark/40 italic">by <span className="text-brand-dark NOT-italic font-bold">{book.authorName}</span></p>
              <div className="w-1.5 h-1.5 rounded-full bg-brand-gold animate-pulse mt-1" />
            </div>

            <div className="flex items-baseline gap-4 mb-12">
              <span className="text-6xl md:text-8xl font-display font-extrabold text-brand-dark tracking-tighter">₹{book.price}</span>
              <span className="text-brand-purple font-bold text-sm tracking-tight px-4 py-1.5 bg-brand-purple/5 rounded-full border border-brand-purple/10">Official Price</span>
            </div>

            <div className="glass-card !p-10 md:!p-14 border-brand-purple/10 mb-12 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-brand-purple/5 blur-[60px] rounded-full" />
               <h4 className="text-[10px] font-bold text-brand-purple uppercase tracking-widest mb-6 flex items-center gap-2">
                 <Sparkles size={14} /> Book Description
               </h4>
               <p className="text-lg md:text-xl font-medium text-brand-dark/70 leading-relaxed italic">"{book.description}"</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-16">
              {isPurchased ? (
                <button 
                  onClick={() => navigate(`/reader/${book.id}`)}
                  className="premium-button-gold grow !h-20 text-lg sm:text-xl shadow-premium group"
                >
                  Read eBook <ChevronRight className="transition-transform group-hover:translate-x-1" />
                </button>
              ) : (
                <button 
                  onClick={() => addToCart(book)}
                  className="premium-button-purple grow !h-20 text-lg sm:text-xl shadow-premium border-b-4 border-brand-dark/10"
                >
                  <ShoppingCart size={24} /> Buy Now
                </button>
              )}
            </div>

            {/* Features List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-32">
               {[
                 { title: 'Instant Delivery', text: 'Proprietary delivery engine ensures your eBooks are ready to read immediately after purchase.', icon: <Zap /> },
                 { title: 'Secure Reading', text: 'Identity verified login ensures your library is for your eyes only.', icon: <ShieldCheck /> },
                 { title: 'Official Editions', text: 'Verified original manuscripts directly from the authors.', icon: <Lock /> },
                 { title: 'Read Anywhere', text: 'Optimized for high-performance reading on any screen size.', icon: <Globe /> }
               ].map((f, i) => (
                 <div key={i} className="flex gap-5 px-4">
                    <div className="shrink-0 w-12 h-12 bg-brand-purple/5 rounded-2xl flex items-center justify-center text-brand-purple">
                      {f.icon}
                    </div>
                    <div>
                      <h5 className="font-bold text-brand-dark tracking-tight mb-1">{f.title}</h5>
                      <p className="text-xs text-brand-dark/40 font-medium leading-relaxed">{f.text}</p>
                    </div>
                 </div>
               ))}
            </div>

            {/* Reviews Section */}
            <section className="pt-20 border-t border-brand-purple/5">
               <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                  <div>
                    <h3 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mb-2 text-brand-dark">Reader Reviews.</h3>
                    <p className="text-brand-dark/40 font-medium">Honest feedback from our lifelong learning community.</p>
                  </div>
                  <div className="flex items-center gap-4 bg-white p-2 pr-6 rounded-2xl shadow-sm border border-brand-purple/5">
                     <div className="w-12 h-12 bg-brand-purple rounded-xl flex items-center justify-center font-display font-bold text-white text-xl">
                       {reviews.length}
                     </div>
                     <span className="text-xs font-bold text-brand-dark/30 uppercase tracking-widest">Reviews Posted</span>
                  </div>
               </div>

               {/* Add Review */}
               {user && (
                 <form onSubmit={submitReview} className="glass-card !p-10 mb-12 border-brand-purple/10">
                   <div className="flex flex-col sm:flex-row items-center justify-between gap-8 mb-8">
                      <div>
                        <p className="font-bold text-brand-dark tracking-tight mb-1">Post Reader Review</p>
                        <p className="text-xs text-brand-dark/40 font-medium tracking-tight">Share your thoughts with other students and readers.</p>
                      </div>
                      <div className="flex items-center gap-1 bg-brand-purple/5 p-2 rounded-xl">
                        {[1,2,3,4,5].map(i => (
                          <button 
                            key={i} 
                            type="button" 
                            onClick={() => setRating(i)}
                            className={`${i <= rating ? 'text-brand-gold' : 'text-brand-dark/10'} hover:scale-110 transition-transform p-1`}
                          >
                            <StarIcon size={18} fill={i <= rating ? "currentColor" : "none"} />
                          </button>
                        ))}
                      </div>
                   </div>
                   <textarea 
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience..."
                      className="w-full bg-brand-purple/5 border border-brand-purple/10 rounded-[28px] p-6 text-brand-dark min-h-[140px] focus:outline-none focus:ring-4 focus:ring-brand-purple/5 font-medium text-lg leading-relaxed mb-6"
                      required
                   />
                   <button 
                    disabled={submittingReview}
                    className="premium-button-purple w-full !h-16"
                   >
                     {submittingReview ? 'Posting...' : 'Post Review'}
                   </button>
                 </form>
               )}

               {/* Reviews List */}
               <div className="grid grid-cols-1 gap-6">
                  <AnimatePresence mode="popLayout">
                    {reviews.length === 0 ? (
                      <div className="py-24 text-center bg-brand-purple/5 rounded-[48px] border-2 border-dashed border-brand-purple/10">
                        <MessageSquare size={40} className="text-brand-purple/10 mb-6 mx-auto" />
                        <p className="text-brand-dark/30 font-bold uppercase tracking-widest text-xs italic">Awaiting critical validation signals...</p>
                      </div>
                    ) : reviews.map((rev, i) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={rev.id} 
                        className="glass-card !p-10 border-brand-purple/5 group"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-brand-purple rounded-2xl flex items-center justify-center font-display font-bold text-white text-xl shadow-lg shadow-brand-purple/20">
                              {rev.userName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                               <p className="font-bold text-brand-dark tracking-tight text-lg mb-1">{rev.userName}</p>
                               <div className="flex items-center gap-2">
                                 <ShieldCheck size={14} className="text-green-500" />
                                 <span className="text-[10px] font-bold text-brand-dark/20 uppercase tracking-widest">Verified Reader</span>
                               </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 px-4 py-2 bg-brand-gold/10 text-brand-gold rounded-full border border-brand-gold/10">
                             {[1,2,3,4,5].map(j => <StarIcon key={j} size={12} fill={j <= rev.rating ? "currentColor" : "none"} className={j <= rev.rating ? "text-brand-gold" : "text-brand-gold/20"} />)}
                          </div>
                        </div>
                        <p className="text-lg text-brand-dark/70 font-medium italic leading-relaxed border-l-4 border-brand-purple/10 pl-6">"{rev.comment}"</p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
               </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
