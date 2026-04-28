import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, ArrowRight, ShieldCheck, Zap, Upload, Image, FileText, ChevronLeft, Sparkles, Database, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CATEGORIES } from '../constants/categories';

const PublishBook: React.FC = () => {
  const { user, profile } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  const [newBook, setNewBook] = useState({
    title: '',
    description: '',
    price: 0,
    category: CATEGORIES[0].name,
    coverUrl: '',
    pdfUrl: ''
  });
  const navigate = useNavigate();

  const handleFileUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      return data.url;
    } catch (err) {
      console.error(err);
      setFormError('File upload failed. Please check your connection.');
      return null;
    }
  };

  const publishBook = async () => {
    setFormError('');
    if (!user || profile?.role !== 'author') {
       setFormError('Authorization Error: Author credentials not found.');
       return;
    }
    
    if (!newBook.title.trim()) {
      setFormError('Book title is required.');
      return;
    }

    if (!newBook.description.trim() || newBook.description.length < 50) {
      setFormError('Description too short. Minimum 50 chars for review.');
      return;
    }

    if (newBook.price <= 0) {
       setFormError('Price must be greater than zero.');
       return;
    }

    if (!newBook.coverUrl || !newBook.pdfUrl) {
      setFormError('Missing required files. Cover image and eBook PDF required.');
      return;
    }

    setIsProcessing(true);
    try {
      const bookData = {
        ...newBook,
        authorId: user.uid,
        authorName: user.displayName || 'Verified Author',
        isPublished: true,
        status: 'pending',
        createdAt: serverTimestamp()
      };
      await addDoc(collection(db, 'pending_books'), bookData);
      setFormSuccess(true);
      setTimeout(() => navigate('/author/dashboard'), 2000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'pending_books');
    } finally {
      setIsProcessing(false);
    }
  };

  if (formSuccess) {
    return (
      <div className="section-container flex flex-col items-center justify-center min-h-[80vh] text-center animate-fade-in">
        <div className="w-24 h-24 bg-brand-purple rounded-[32px] flex items-center justify-center text-white mb-8 shadow-xl shadow-brand-purple/20">
           <Database size={48} />
        </div>
        <h2 className="text-5xl font-display font-extrabold text-brand-dark mb-4 tracking-tight">eBook Submitted!</h2>
        <p className="text-xl text-brand-dark/40 font-medium mb-12">Your book has been forwarded to our team for review.</p>
      </div>
    );
  }

  return (
    <div className="section-container pt-32 pb-32">
       {/* Header */}
       <div className="mb-16 animate-fade-in text-center md:text-left">
        <button 
          onClick={() => navigate('/author/dashboard')}
          className="mb-8 flex items-center gap-2 text-brand-dark/40 hover:text-brand-dark transition-colors font-bold text-xs uppercase tracking-widest group"
        >
          <ChevronLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Dashboard
        </button>
        <div className="inline-flex items-center gap-2 bg-brand-purple/5 px-4 py-1.5 rounded-full mb-6 border border-brand-purple/10">
          <Zap size={14} className="text-brand-purple" />
          <span className="text-[11px] font-bold uppercase tracking-tight text-brand-purple">New eBook Submission</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-brand-dark leading-[0.9] mb-4">
          Publish a New <span className="text-brand-purple">Book.</span>
        </h1>
        <p className="text-brand-dark/40 max-w-xl font-medium">Share your knowledge and creativity with our community of readers.</p>
      </div>

      <div className="max-w-4xl mx-auto">
         <form onSubmit={(e) => { e.preventDefault(); publishBook(); }} className="glass-card !p-10 md:!p-16 border-brand-purple/5 shadow-premium">
            {formError && (
              <div className="mb-10 p-5 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold animate-fade-in flex items-center gap-3">
                <AlertCircle size={18} /> {formError}
              </div>
            )}

            <div className="space-y-12">
               {/* Basic Info */}
                <section className="space-y-8">
                  <div>
                    <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Book Title</label>
                    <input 
                      type="text" 
                      value={newBook.title}
                      onChange={(e) => setNewBook({...newBook, title: e.target.value})}
                      placeholder="e.g. Mastering Mathematics"
                      className="w-full h-16 bg-brand-purple/[0.03] border border-brand-purple/5 rounded-2xl px-6 text-brand-dark font-medium focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Book Description</label>
                    <textarea 
                      value={newBook.description}
                      onChange={(e) => setNewBook({...newBook, description: e.target.value})}
                      placeholder="Provide a detailed summary of your book..."
                      className="w-full min-h-[160px] bg-brand-purple/[0.03] border border-brand-purple/5 rounded-[32px] p-8 text-brand-dark font-medium focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-lg leading-relaxed italic"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Book Price (₹)</label>
                      <input 
                        type="number" 
                        value={newBook.price}
                        onChange={(e) => setNewBook({...newBook, price: Number(e.target.value)})}
                        className="w-full h-16 bg-brand-purple/[0.03] border border-brand-purple/5 rounded-2xl px-6 text-brand-dark font-display font-extrabold focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-2xl"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest mb-3 ml-4">Category</label>
                      <div className="relative">
                        <select 
                          value={newBook.category}
                          onChange={(e) => setNewBook({...newBook, category: e.target.value})}
                          className="w-full h-16 bg-brand-purple/[0.03] border border-brand-purple/5 rounded-2xl px-6 text-brand-dark font-medium focus:outline-none focus:ring-4 focus:ring-brand-purple/5 transition-all text-lg appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:20px] bg-[right_1.5rem_center] bg-no-repeat"
                        >
                          {CATEGORIES.map(cat => (
                            <option key={cat.id} value={cat.name}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
               </section>

               {/* Asset Uploads */}
               <section className="space-y-8 pt-8 border-t border-brand-purple/5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-4">
                        <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest ml-4 inline-flex items-center gap-2">
                           <Image size={14} /> Book Cover Image
                        </label>
                        <div className="flex flex-col items-center gap-6 bg-brand-purple/[0.03] p-8 rounded-3xl border border-brand-purple/5 border-dashed relative group/cover">
                           <div className="w-24 aspect-[3/4] bg-white rounded-xl shadow-sm border border-brand-purple/5 flex items-center justify-center overflow-hidden transition-transform group-hover/cover:scale-105 duration-500">
                             {newBook.coverUrl ? <img src={newBook.coverUrl} className="w-full h-full object-cover" alt="" /> : <Plus className="text-brand-purple/20" size={32} />}
                           </div>
                           <input 
                            type="file" 
                            onChange={async (e) => {
                               if (e.target.files?.[0]) {
                                 const url = await handleFileUpload(e.target.files[0]);
                                 if (url) setNewBook({...newBook, coverUrl: url});
                               }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                           />
                           <p className="text-[10px] font-bold text-brand-purple uppercase tracking-tight text-center">Click to upload cover</p>
                        </div>
                     </div>

                     <div className="space-y-4">
                        <label className="block text-[11px] font-bold text-brand-dark/40 uppercase tracking-widest ml-4 inline-flex items-center gap-2">
                           <FileText size={14} /> eBook File (PDF)
                        </label>
                        <div className="flex flex-col items-center justify-center gap-6 bg-brand-purple/[0.03] p-8 rounded-3xl border border-brand-purple/5 border-dashed relative min-h-[180px] group/pdf">
                           <Upload size={32} className={`${newBook.pdfUrl ? 'text-green-500' : 'text-brand-purple/20'} transition-colors`} />
                           <input 
                            type="file" 
                            onChange={async (e) => {
                               if (e.target.files?.[0]) {
                                 const url = await handleFileUpload(e.target.files[0]);
                                 if (url) setNewBook({...newBook, pdfUrl: url});
                               }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                           />
                           <p className="text-[10px] font-bold text-brand-purple uppercase tracking-tight text-center">
                              {newBook.pdfUrl ? 'RE-UPLOAD PDF' : 'UPLOAD EBOOK FILE'}
                           </p>
                           {newBook.pdfUrl && (
                             <div className="inline-flex items-center gap-2 bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-[9px] font-bold">
                               <ShieldCheck size={12} /> FILE_UPLOADED
                             </div>
                           )}
                        </div>
                     </div>
                  </div>
               </section>

               <div className="pt-8">
                  <button 
                    onClick={publishBook}
                    disabled={isProcessing}
                    className="premium-button-purple w-full !h-24 text-2xl font-display !rounded-[40px] shadow-premium relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-white/5 opacity-0 hover:opacity-10 transition-opacity" />
                    {isProcessing ? 'Uploading...' : 'Submit for Review'}
                    <ArrowRight size={24} className="ml-2" />
                  </button>
                  <div className="mt-8 flex items-center justify-center gap-3 text-[10px] font-bold text-brand-dark/20 uppercase tracking-[0.3em]">
                     <Lock size={12} /> SECURE EBOOK SUBMISSION ACTIVE
                  </div>
               </div>
            </div>
         </form>
      </div>
    </div>
  );
};

export default PublishBook;
