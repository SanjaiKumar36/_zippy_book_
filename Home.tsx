import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Sparkles, TrendingUp, BookOpen, Clock, ChevronRight, Zap, Star, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES } from '../constants/categories';
import { Book } from '../types';

const Home: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch('/api/books');
      if (!response.ok) {
        const text = await response.text();
        console.error(`API error (${response.status}):`, text.slice(0, 500));
        return;
      }
      const data = await response.json();
      if (Array.isArray(data)) setBooks(data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const topPicks = books.slice(0, 4);
  const recommendations = books.slice(4, 9);

  return (
    <div className="section-container pt-32 pb-32">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-12 mb-20 animate-fade-in">
        <div className="max-w-2xl">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 bg-brand-purple/5 px-4 py-1.5 rounded-full mb-6 border border-brand-purple/10"
          >
            <Sparkles size={14} className="text-brand-purple" />
            <span className="text-[11px] font-bold uppercase tracking-tight text-brand-purple">Personalized Reading Feed</span>
          </motion.div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-extrabold tracking-tight text-brand-dark leading-[0.9]">
            Welcome back, <br/>
            <span className="text-gradient">{user?.displayName?.split(' ')[0] || 'Reader'}.</span>
          </h1>
          <p className="text-brand-dark/30 font-medium mt-4 italic tracking-widest text-sm">"கற்க கசடற கற்பவை கற்பின் நிற்க அதற்குத் தக."</p>
        </div>
        
        <div className="w-full lg:max-w-md relative group">
          <div className="absolute inset-0 bg-brand-purple/5 blur-2xl group-focus-within:bg-brand-purple/10 transition-all" />
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-dark/20 group-focus-within:text-brand-purple transition-all" size={20} />
          <input 
            type="text" 
            placeholder="Search books, authors, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/browse?q=${searchQuery}`)}
            className="w-full h-16 bg-white border border-brand-purple/5 rounded-2xl pl-16 pr-6 text-brand-dark font-medium placeholder:text-brand-dark/20 focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all shadow-sm relative z-10"
          />
        </div>
      </div>

      {/* Domain Quick Access */}
      <div className="mb-24">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-display font-extrabold text-lg flex items-center gap-2">
             Explore Categories <div className="w-1.5 h-1.5 rounded-full bg-brand-gold" />
          </h3>
          <button onClick={() => navigate('/browse')} className="text-xs font-bold text-brand-purple hover:underline">View All Categories</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {CATEGORIES.slice(0, 7).map((cat) => (
            <button 
              key={cat.id}
              onClick={() => navigate(`/browse?cat=${cat.name}`)}
              className="glass-card hover:bg-white !p-6 flex flex-col items-center justify-center gap-4 group hover:shadow-premium border-white/40"
            >
              <div className="w-12 h-12 bg-brand-purple/5 rounded-2xl flex items-center justify-center text-brand-purple group-hover:bg-brand-purple group-hover:text-white transition-all transform group-hover:rotate-12 duration-500">
                 <cat.icon size={22} />
              </div>
              <span className="text-[11px] font-bold text-brand-dark/60 tracking-tight text-center leading-tight">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 mb-24">
        {/* Main Hero Card */}
        <div className="lg:col-span-8 group relative overflow-hidden bg-brand-dark rounded-[40px] p-10 md:p-16 flex flex-col justify-between min-h-[480px]">
          <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_100%_0%,rgba(124,58,237,0.2)_0%,transparent_60%)]" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 bg-white/10 px-4 py-2 rounded-xl mb-8 backdrop-blur-md border border-white/10">
              <TrendingUp className="text-brand-gold" size={16} />
              <span className="text-brand-gold text-[11px] font-bold uppercase tracking-wider">Top Recommended Books</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-display font-extrabold text-white leading-[0.9] tracking-tighter mb-8">
              Bestselling <br/> eBooks for <br/> <span className="text-brand-purple">Q2 2026.</span>
            </h2>
          </div>
          <div className="relative z-10 flex flex-wrap gap-4">
            <button onClick={() => navigate('/browse')} className="premium-button-purple !h-14">Browse Catalog</button>
            <button onClick={() => navigate('/library')} className="h-14 px-8 bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 transition-all border border-white/10">My Library</button>
          </div>
          
          <div className="absolute bottom-0 right-0 w-80 h-full flex flex-col gap-4 opacity-20 rotate-6 group-hover:rotate-3 transition-transform duration-1000 hidden md:flex translate-x-10">
             {topPicks.map((p, i) => (
                <div key={p.id} className={`w-full h-40 bg-white/10 rounded-3xl shrink-0 ${i % 2 === 0 ? '-translate-x-12' : 'translate-x-4'}`} />
             ))}
          </div>
        </div>

        {/* Small Progress Card */}
        <div className="lg:col-span-4 glass-card border-brand-purple/5 p-10 flex flex-col justify-between overflow-hidden relative">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-brand-purple/5 rounded-full blur-3xl" />
          <div>
            <div className="w-14 h-14 bg-brand-purple rounded-2xl flex items-center justify-center text-white mb-8 shadow-xl shadow-brand-purple/20">
              <Clock size={24} />
            </div>
            <h3 className="text-3xl font-display font-extrabold text-brand-dark leading-tight mb-3">Resume Reading</h3>
            <p className="text-sm font-medium text-brand-dark/40 mb-10">Pick up exactly where you left off in your last purchased eBook.</p>
          </div>
          <button 
            onClick={() => navigate('/library')}
            className="w-full h-16 bg-brand-purple text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:shadow-premium transition-all active:scale-95"
          >
            Open Library <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Featured Grid */}
      <section>
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-3xl font-display font-extrabold tracking-tight">Recommended for You.</h2>
          <button 
            onClick={() => navigate('/browse')}
            className="text-xs font-bold text-brand-purple hover:underline flex items-center gap-1 group"
          >
            Explore All Books <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {recommendations.map(book => (
            <motion.div 
              key={book.id}
              whileHover={{ y: -10 }}
              className="group cursor-pointer"
              onClick={() => navigate(`/book/${book.id}`)}
            >
              <div className="aspect-[3.2/4] rounded-[32px] overflow-hidden mb-6 shadow-sm group-hover:shadow-premium transition-all relative">
                <img src={book.coverUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={book.title} />
                <div className="absolute inset-0 bg-brand-dark/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-6 left-6 right-6 translate-y-12 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                   <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl flex items-center justify-between border border-white/20">
                      <span className="font-display font-bold text-brand-purple text-lg italic">₹{book.price}</span>
                      <BookOpen size={18} className="text-brand-purple" />
                   </div>
                </div>
              </div>
              <h4 className="text-lg font-bold text-brand-dark tracking-tight mb-1 truncate group-hover:text-brand-purple transition-colors">{book.title}</h4>
              <p className="text-[11px] font-bold text-brand-dark/40 uppercase tracking-wider">{book.authorName}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Author/Admin Callout */}
      {profile?.role !== 'admin' && (
        <section className="mt-32">
          <div className="bg-brand-gold/10 border border-brand-gold/10 p-10 md:p-16 rounded-[48px] flex flex-col md:flex-row items-center justify-between gap-12 group transition-all hover:bg-brand-gold/20">
            <div className="max-w-xl text-center md:text-left">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-gold mb-6 shadow-sm">
                <Zap size={20} />
              </div>
              <h3 className="text-3xl font-display font-extrabold text-brand-dark mb-4">Want to publish your own work?</h3>
              <p className="text-brand-dark/60 font-medium">Join our community of authors. Publish your eBooks and reach thousands of readers across the globe.</p>
            </div>
            <button 
              onClick={() => navigate(profile?.role === 'author' ? '/author/dashboard' : '/become-author')}
              className="premium-button-gold !h-16 !px-10 shrink-0"
            >
              {profile?.role === 'author' ? 'Author Dashboard' : 'Become an Author'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
