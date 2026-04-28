import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import Home from './pages/Home';
import Browse from './pages/Browse';
import BookDetails from './pages/BookDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Success from './pages/Success';
import Orders from './pages/Orders';
import Wishlist from './pages/Wishlist';
import Login from './pages/Login';
import BecomeAuthor from './pages/BecomeAuthor';
import AuthorDashboard from './pages/AuthorDashboard';
import PublishBook from './pages/PublishBook';
import Reader from './pages/Reader';
import About from './pages/About';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Admin from './pages/Admin';
import ProtectedRoute from './components/ProtectedRoute';
import { isFirestoreOffline } from './lib/firebase';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [showOfflineWarning, setShowOfflineWarning] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
      if (isFirestoreOffline) {
        setShowOfflineWarning(true);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center overflow-hidden relative">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="z-10 text-center"
        >
          <div className="w-28 h-28 bg-brand-purple rounded-[30px] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-purple-200 relative group">
             <div className="absolute inset-0 bg-brand-purple blur-2xl opacity-20" />
             <img src="/zippy_logo.png" alt="ZippyBooks Logo" className="w-16 h-16 relative z-10" />
          </div>
          <h1 className="text-4xl font-black text-brand-dark italic tracking-tighter mb-4 uppercase leading-none">ZIPPY<span className="text-brand-purple">BOOKS</span></h1>
          <div className="w-32 h-1 bg-brand-purple/10 mx-auto rounded-full overflow-hidden">
             <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-full bg-brand-purple"
             />
          </div>
        </motion.div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-purple/5 blur-[100px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-gold/5 blur-[100px] rounded-full" />
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {showOfflineWarning && (
          <motion.div 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[1000] w-[90%] max-w-lg"
          >
            <div className="bg-red-600 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-white/20 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <AlertCircle size={20} />
                <div className="text-left">
                  <p className="text-xs font-bold uppercase tracking-widest">Firestore Offline</p>
                  <p className="text-[10px] opacity-80 font-medium">Please check your Firebase configuration or internet connection.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowOfflineWarning(false)}
                className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <Routes location={location}>
        <Route path="/" element={<Layout />}>
          <Route index element={<LandingPage />} />
          <Route path="home" element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } />
          <Route path="about" element={<About />} />
          <Route path="terms" element={<Terms />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="browse" element={<Browse />} />
          <Route path="book/:id" element={<BookDetails />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />
          <Route path="success" element={<Success />} />
          <Route path="login" element={<Login />} />
          
          <Route path="library" element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          } />
          
          <Route path="wishlist" element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          } />
          
          <Route path="become-author" element={
            <ProtectedRoute>
              <BecomeAuthor />
            </ProtectedRoute>
          } />
          
          <Route path="author/dashboard" element={
            <ProtectedRoute requireAuthor>
              <AuthorDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="publish" element={
            <ProtectedRoute requireAuthor>
              <PublishBook />
            </ProtectedRoute>
          } />
          
          <Route path="admin" element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          } />
        </Route>
        
        <Route path="reader/:id" element={
          <ProtectedRoute>
            <Reader />
          </ProtectedRoute>
        } />
      </Routes>
    </AnimatePresence>
    </>
  );
}
