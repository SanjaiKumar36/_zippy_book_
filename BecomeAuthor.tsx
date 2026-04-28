import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Zap, Award, User as UserIcon, Plus, ArrowRight, ShieldCheck, Globe, Star, BarChart3, ChevronRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { addDoc, collection, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

const BecomeAuthor: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [authorBio, setAuthorBio] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorPic, setAuthorPic] = useState('');
  const [authorCategory, setAuthorCategory] = useState('Development');
  const [authorExperience, setAuthorExperience] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  const navigate = useNavigate();

  const handleFileUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) {
        const text = await res.text();
        console.error(`Upload error (${res.status}):`, text.slice(0, 500));
        throw new Error('Upload failed');
      }
      const data = await res.json();
      return data.url;
    } catch (err) {
      console.error('Fetch error:', err);
      setFormError('Identity verification upload failed.');
      return null;
    }
  };

  const submitAuthorRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    
    if (!user) {
      setFormError('Authorization required. Login to initiate protocol.');
      return;
    }
    
    if (!authorName.trim()) {
      setFormError('Identifier name required.');
      return;
    }
    
    if (!authorBio.trim() || authorBio.length < 50) {
      setFormError('Narrative string too short. Minimum 50 chars required.');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('/api/become-author', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.uid,
          name: authorName,
          bio: authorBio,
          photoURL: authorPic || user.photoURL,
          experience: authorExperience,
          category: authorCategory
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error(`API error (${response.status}):`, text.slice(0, 500));
        throw new Error(`Author application failed with status ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        updateProfile({ 
          role: 'author', 
          displayName: authorName, 
          photoURL: authorPic || user.photoURL, 
          about_author: authorBio,
          authorExperience: authorExperience,
          authorCategory: authorCategory
        });
        setFormSuccess(true);
        setTimeout(() => navigate('/author/dashboard'), 2000);
      } else {
        throw new Error(data.error || 'Failed to result in author status');
      }
    } catch (err: any) {
      console.error(err);
      setFormError(`Protocol error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  if (formSuccess) {
    return (
      <div className="section-container flex flex-col items-center justify-center min-h-[80vh] text-center animate-fade-in">
        <div className="w-24 h-24 bg-green-500 rounded-[32px] flex items-center justify-center text-white mb-8 shadow-xl shadow-green-200">
           <ShieldCheck size={48} />
        </div>
        <h2 className="text-5xl font-display font-extrabold text-brand-dark mb-4 tracking-tight">Identity Verified.</h2>
        <p className="text-xl text-brand-dark/40 font-medium mb-12">Synchronizing your workspace environment...</p>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-32">
       {/* Hero Section */}
       <section className="section-container mb-32 relative text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand-purple/5 blur-[120px] rounded-full pointer-events-none" />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 bg-brand-gold/10 px-4 py-1.5 rounded-full mb-8 border border-brand-gold/20 relative z-10"
          >
            <Sparkles size={14} className="text-brand-gold" />
            <span className="text-[11px] font-bold uppercase tracking-tight text-brand-gold">Author Partnership Program</span>
          </motion.div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-display font-extrabold tracking-tight text-brand-dark leading-[0.9] mb-12 relative z-10">
            Write. Publish. <br/> <span className="text-brand-purple">Inspire.</span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-xl text-brand-dark/40 font-medium leading-relaxed mb-12 relative z-10 italic px-4">
            Join our community of talented authors and reach thousands of readers across the globe. Share your story or expertise today.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10 px-4">
             <button 
              onClick={() => document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' })}
              className="premium-button-purple !h-20 !px-12 text-lg shadow-premium"
             >
                Start Application Process <ChevronRight size={20} className="ml-1" />
             </button>
          </div>
       </section>

       {/* Social Proof Stats */}
       <section className="section-container mb-40 border-y border-brand-purple/5 py-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
             {[
               { label: 'Total Earnings Paid', value: '₹4.2M+', icon: <BarChart3 className="text-brand-purple" /> },
               { label: 'Active Readers', value: '180K+', icon: <Globe className="text-brand-gold" /> },
               { label: 'Author Royalties', value: '85%', icon: <Zap className="text-brand-purple" /> }
             ].map((stat, i) => (
               <div key={i} className="text-center group">
                  <div className="w-14 h-14 bg-brand-purple/5 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-transform group-hover:scale-110">
                    {stat.icon}
                  </div>
                  <p className="text-4xl md:text-5xl font-display font-extrabold text-brand-dark tracking-tighter mb-2">{stat.value}</p>
                  <p className="text-[11px] font-bold text-brand-dark/30 uppercase tracking-[0.2em]">{stat.label}</p>
               </div>
             ))}
          </div>
       </section>

       {/* Application Form */}
       <section id="apply" className="section-container max-w-4xl scroll-mt-32 px-4">
          <div className="mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mb-4">Author Application.</h2>
            <p className="text-brand-dark/40 font-medium italic">Tell us about yourself and your writing experience.</p>
          </div>

          <form onSubmit={submitAuthorRequest} className="glass-card !p-10 md:!p-16 border-brand-purple/5 shadow-premium">
             {formError && (
               <div className="mb-10 p-5 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold animate-fade-in flex items-center gap-3">
                 <AlertCircle size={18} /> {formError}
               </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="md:col-span-2">
                   <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Full Name / Pen Name</label>
                   <input 
                    type="text" 
                    value={authorName} 
                    onChange={(e) => setAuthorName(e.target.value)} 
                    placeholder="e.g. John Doe / Author123"
                    className="w-full h-16 bg-brand-purple/[0.03] border border-brand-purple/5 rounded-2xl px-6 text-brand-dark font-medium focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-lg"
                    required
                   />
                </div>

                <div className="md:col-span-2">
                   <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Profile Picture</label>
                   <div className="flex items-center gap-8 bg-brand-purple/[0.03] p-6 rounded-3xl border border-brand-purple/5">
                      <div className="w-20 h-20 bg-white rounded-2xl border border-brand-purple/5 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                         {authorPic ? <img src={authorPic} className="w-full h-full object-cover" alt="" /> : <UserIcon size={32} className="text-brand-purple/10" />}
                      </div>
                      <div className="grow">
                        <input 
                          type="file" 
                          onChange={async (e) => {
                             if (e.target.files?.[0]) {
                               const url = await handleFileUpload(e.target.files[0]);
                               if (url) setAuthorPic(url);
                             }
                          }}
                          className="w-full text-[10px] uppercase font-bold text-brand-dark/30 file:mr-6 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-[10px] file:font-bold file:bg-brand-purple file:text-white cursor-pointer"
                        />
                      </div>
                   </div>
                </div>

                <div className="md:col-span-2">
                   <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Author Biography</label>
                   <textarea 
                    value={authorBio} 
                    onChange={(e) => setAuthorBio(e.target.value)} 
                    placeholder="Share your background, expertise, and what you love to write about..."
                    className="w-full min-h-[160px] bg-brand-purple/[0.03] border border-brand-purple/5 rounded-[32px] p-8 text-brand-dark font-medium focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-lg leading-relaxed italic"
                    required
                   />
                </div>

                <div>
                   <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Primary Category</label>
                   <select 
                    value={authorCategory} 
                    onChange={(e) => setAuthorCategory(e.target.value)} 
                    className="w-full h-16 bg-brand-purple/[0.03] border border-brand-purple/5 rounded-2xl px-6 text-brand-dark font-medium focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-lg appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:20px] bg-[right_1.5rem_center] bg-no-repeat"
                   >
                     <option>Development</option>
                     <option>Design</option>
                     <option>Business</option>
                     <option>Marketing</option>
                     <option>Finance</option>
                   </select>
                </div>

                <div>
                   <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Experience Level</label>
                   <input 
                    type="text" 
                    value={authorExperience} 
                    onChange={(e) => setAuthorExperience(e.target.value)} 
                    placeholder="e.g. 5+ Published Books"
                    className="w-full h-16 bg-brand-purple/[0.03] border border-brand-purple/5 rounded-2xl px-6 text-brand-dark font-medium focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-lg"
                   />
                </div>
             </div>

             <div className="mt-16">
                <button 
                  type="submit" 
                  disabled={isProcessing}
                  className="premium-button-purple w-full !h-24 text-2xl font-display !rounded-[40px] shadow-premium"
                >
                  {isProcessing ? 'Processing Application...' : 'Submit Author Application'}
                  <ArrowRight size={24} className="ml-2" />
                </button>
             </div>

             <div className="mt-10 pt-10 border-t border-brand-purple/5 flex items-center justify-center gap-6 text-[10px] font-bold text-brand-dark/20 uppercase tracking-[0.3em] text-center">
                <span className="flex items-center gap-2">
                  <Lock size={12} /> Secure Submission
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck size={12} /> Verified Application
                </span>
             </div>
          </form>
       </section>

       {/* FAQ/Trust Section */}
       <section className="section-container mt-40 grid md:grid-cols-2 gap-16 px-4">
          <div className="glass-card bg-brand-purple/5 !p-14 border-brand-purple/10 min-h-[300px] flex flex-col justify-between">
             <div>
               <h4 className="text-3xl font-display font-extrabold text-brand-dark mb-6 tracking-tight">Full Creative Ownership.</h4>
               <p className="text-brand-dark/40 font-medium">You retain 100% ownership of your work. We provide the platform, distribution, and a global reader community.</p>
             </div>
             <div className="text-brand-purple">
               <Zap size={40} />
             </div>
          </div>
          <div className="glass-card bg-brand-gold/5 !p-14 border-brand-gold/10 min-h-[300px] flex flex-col justify-between">
             <div>
               <h4 className="text-3xl font-display font-extrabold text-brand-dark mb-6 tracking-tight">Fast Payments.</h4>
               <p className="text-brand-dark/40 font-medium">Enjoy fair royalty rates and secure bank transfers for every book sold to your readers.</p>
             </div>
             <div className="text-brand-gold">
               <Star size={40} />
             </div>
          </div>
       </section>
    </div>
  );
};

export default BecomeAuthor;
