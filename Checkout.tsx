/// <reference types="vite/client" />
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, ArrowRight, CreditCard, Lock, Zap, ChevronLeft, Globe, Database } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Checkout: React.FC = () => {
  const { cart, cartTotal, clearCart, fetchPurchases } = useCart();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsProcessing(true);
    try {
      // 1. Create Order via API
      const orderRes = await fetch('/api/payment/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: cartTotal,
          userId: user.uid,
          receipt: `receipt_${Date.now()}`,
          items: cart.map(i => i.id)
        })
      });

      if (!orderRes.ok) {
        const text = await orderRes.text();
        console.error(`API error (${orderRes.status}):`, text.slice(0, 500));
        throw new Error(`Order creation failed with status ${orderRes.status}`);
      }

      const orderData = await orderRes.json();
      if (orderData.error) throw new Error(orderData.error);

      // 2. Open Razorpay Modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ZippyBooks',
        description: 'Elite Knowledge Acquisition',
        image: '/zippy_logo.png',
        order_id: orderData.id,
        handler: async (response: any) => {
          try {
            // 3. Verify Payment
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                userId: user.uid
              })
            });

            if (!verifyRes.ok) {
              const text = await verifyRes.text();
              console.error(`API error (${verifyRes.status}):`, text.slice(0, 500));
              throw new Error(`Verification failed with status ${verifyRes.status}`);
            }

            const verifyData = await verifyRes.json();
            if (verifyData.status === 'ok') {
              clearCart();
              await fetchPurchases();
              navigate('/success');
            } else {
              throw new Error(verifyData.error || 'Verification failed');
            }
          } catch (err: any) {
            alert(`Payment verification failed: ${err.message}`);
          }
        },
        prefill: {
          name: user.displayName || '',
          email: user.email || '',
        },
        theme: {
          color: '#7c3aed',
        },
      };

      if (!(window as any).Razorpay) {
        throw new Error('Payment gateway not ready. Please check your connection or wait 2 seconds.');
      }
      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        alert(`Payment failed: ${response.error.description}`);
      });
      rzp.open();
    } catch (err: any) {
      console.error(err);
      alert(`Checkout failed: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="section-container flex flex-col items-center justify-center min-h-[80vh] text-center">
        <div className="w-16 h-16 bg-brand-purple/5 rounded-full flex items-center justify-center text-brand-purple/20 mb-8">
           <Database size={32} />
        </div>
        <h2 className="text-2xl font-display font-extrabold text-brand-dark mb-2">Cart is Empty.</h2>
        <p className="text-brand-dark/40 font-medium mb-10">Your shopping cart is currently empty.</p>
        <button onClick={() => navigate('/browse')} className="premium-button-purple h-16 px-10">Explore Books</button>
      </div>
    );
  }

  return (
    <div className="section-container pt-32 pb-32">
      <button 
        onClick={() => navigate('/cart')}
        className="mb-12 flex items-center gap-2 text-brand-dark/40 hover:text-brand-dark transition-colors font-bold text-xs uppercase tracking-widest group"
      >
        <ChevronLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Back to Cart
      </button>

      <div className="grid lg:grid-cols-12 gap-16 lg:gap-24 items-start">
        {/* Left: Summary */}
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="mb-10">
            <h2 className="text-3xl font-display font-extrabold text-brand-dark mb-2">Order Summary.</h2>
            <p className="text-brand-dark/40 font-medium">Verify your selected eBooks.</p>
          </div>
          
          <div className="space-y-4 mb-12">
            {cart.map(item => (
              <div key={item.id} className="glass-card !p-5 flex items-center gap-6 border-brand-purple/5">
                <div className="w-14 aspect-[3/4] rounded-xl overflow-hidden shrink-0 shadow-sm border border-brand-purple/5">
                  <img src={item.coverUrl} className="w-full h-full object-cover" alt="" />
                </div>
                <div className="grow">
                  <h4 className="font-bold text-brand-dark tracking-tight leading-tight mb-1">{item.title}</h4>
                  <p className="text-[10px] font-bold text-brand-dark/30 uppercase tracking-widest">{item.authorName}</p>
                </div>
                <div className="text-lg font-display font-bold text-brand-purple italic">₹{item.price}</div>
              </div>
            ))}
          </div>

          <div className="glass-card !p-10 border-brand-purple/5 bg-brand-purple/[0.01]">
             <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-brand-dark/40">Item Total</span>
                  <span className="text-brand-dark">₹{cartTotal}</span>
                </div>
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-brand-dark/40">Delivery</span>
                  <span className="text-green-500 font-bold">FREE</span>
                </div>
                <div className="h-px bg-brand-purple/5 my-4" />
                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-brand-dark font-bold">Total Amount</span>
                  <span className="text-5xl font-display font-extrabold text-brand-purple tracking-tighter">₹{cartTotal}</span>
                </div>
             </div>
             
             <div className="flex items-center gap-3 text-xs font-medium text-brand-dark/30 italic">
                <ShieldCheck size={14} className="text-brand-gold" />
                <span>Verified Transaction Security Active</span>
             </div>
          </div>
        </div>

        {/* Right: Payment Authorization */}
        <div className="lg:col-span-7 order-1 lg:order-2">
          <div className="glass-card !p-10 md:!p-16 border-brand-purple/5 shadow-premium relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-96 h-96 bg-brand-purple/5 blur-[100px] rounded-full -mr-48 -mt-48 transition-transform group-hover:scale-110 duration-1000" />
            
            <div className="flex items-center gap-6 mb-12 relative z-10">
              <div className="w-16 h-16 bg-brand-purple rounded-2xl flex items-center justify-center text-white shadow-xl shadow-brand-purple/20">
                <Lock size={32} />
              </div>
              <div>
                <h3 className="text-3xl font-display font-extrabold text-brand-dark leading-tight uppercase tracking-tight">Complete Purchase.</h3>
                <p className="text-sm font-medium text-brand-dark/40">Secure Payment Gateway active.</p>
              </div>
            </div>

            <form onSubmit={handlePayment} className="relative z-10 space-y-12">
               <div className="space-y-8">
                  <div className="p-8 bg-brand-purple/5 rounded-[32px] border border-brand-purple/5 flex items-center justify-between">
                     <div className="flex items-center gap-5">
                       <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-brand-purple">
                          <Globe size={24} />
                       </div>
                       <div>
                         <p className="font-bold text-brand-dark">Razorpay Secure Network</p>
                         <p className="text-xs text-brand-dark/40 font-medium">Primary Payment Gateway</p>
                       </div>
                     </div>
                     <div className="flex gap-2">
                        <div className="w-8 h-5 bg-white/50 rounded border border-brand-purple/5" />
                        <div className="w-8 h-5 bg-white/50 rounded border border-brand-purple/5" />
                     </div>
                  </div>
                  
                  <div className="flex items-center gap-4 p-6 bg-brand-gold/5 border border-brand-gold/10 rounded-2xl">
                    <Zap size={20} className="text-brand-gold shrink-0" />
                    <p className="text-xs font-medium text-brand-gold leading-relaxed">Your eBooks will be available in your library immediately after successful payment.</p>
                  </div>
               </div>

               <div className="space-y-6">
                 <button 
                  type="submit"
                  disabled={isProcessing}
                  className="premium-button-purple w-full !h-20 text-xl font-display"
                 >
                   {isProcessing ? 'PROCESSING...' : `Pay ₹${cartTotal}`}
                   <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                 </button>
                 
                 <div className="flex items-center justify-center gap-4 text-[10px] font-bold text-brand-dark/20 uppercase tracking-[0.3em]">
                    <ShieldCheck size={14} />
                    <span>256-Bit SSL ENCRYPTED GATEWAY</span>
                 </div>
               </div>
            </form>
          </div>
          
          <div className="mt-12 grid grid-cols-2 gap-6">
             <div className="p-8 glass-card border-brand-purple/5 text-center">
                <CreditCard size={24} className="text-brand-purple mx-auto mb-4" />
                <p className="text-[10px] font-bold text-brand-dark/30 uppercase tracking-widest">Universal Acceptance</p>
             </div>
             <div className="p-8 glass-card border-brand-purple/5 text-center">
                <Zap size={24} className="text-brand-gold mx-auto mb-4" />
                <p className="text-[10px] font-bold text-brand-dark/30 uppercase tracking-widest">Instant Fulfillment</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
