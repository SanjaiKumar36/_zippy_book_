import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Target, Eye, Quote, Heart, Users, Zap, Award, Sparkles, ArrowRight, User, Globe, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const About: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="pt-32 pb-32">
       {/* Hero Section */}
       <section className="section-container mb-32 relative text-center lg:text-left">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-purple/5 blur-[120px] rounded-full -mr-48 -mt-48" />
          
          <div className="grid lg:grid-cols-2 gap-20 items-center">
             <div>
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="inline-flex items-center gap-2 bg-brand-purple/5 px-4 py-1.5 rounded-full mb-8 border border-brand-purple/10"
                >
                  <Sparkles size={14} className="text-brand-purple" />
                  <span className="text-[11px] font-bold uppercase tracking-tight text-brand-purple">Establishing Excellence since 2024</span>
                </motion.div>
                
                <h1 className="text-6xl md:text-8xl xl:text-9xl font-display font-extrabold tracking-tight text-brand-dark leading-[0.9] mb-8">
                  Redefining <br/> <span className="text-brand-purple">Learning.</span>
                </h1>
                
                <p className="text-xl text-brand-dark/40 font-medium leading-relaxed max-w-xl mx-auto lg:mx-0">
                  ZippyBooks is the world's most agile repository for niche expertise and creative blueprints. We bridge the gap between mastery and acquisition.
                </p>
             </div>
             
             <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative"
             >
                <div className="aspect-square bg-white rounded-[64px] shadow-premium p-12 relative overflow-hidden group">
                   <div className="absolute inset-0 bg-brand-purple/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                   <div className="grid grid-cols-2 gap-4 h-full">
                      <div className="bg-brand-purple rounded-3xl p-8 flex flex-col justify-end text-white">
                         <Zap size={32} className="mb-4" />
                         <p className="text-4xl font-display font-bold">0ms</p>
                         <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">Latency</p>
                      </div>
                      <div className="bg-brand-gold rounded-3xl p-8 flex flex-col justify-end text-brand-dark">
                         <Users size={32} className="mb-4" />
                         <p className="text-4xl font-display font-bold">180K</p>
                         <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">Active Nodes</p>
                      </div>
                      <div className="col-span-2 bg-brand-dark rounded-3xl p-8 flex items-center justify-between text-white">
                         <div>
                            <p className="text-4xl font-display font-bold">99.9%</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">Integrity Verified</p>
                         </div>
                         <ShieldCheck size={48} className="text-brand-purple" />
                      </div>
                   </div>
                </div>
                {/* Float elements */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-gold/10 blur-3xl" />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-brand-purple/10 blur-3xl" />
             </motion.div>
          </div>
       </section>

       {/* Story Section */}
       <section className="bg-white py-32 md:py-48">
          <div className="section-container">
             <div className="max-w-4xl mx-auto text-center lg:text-left">
                <span className="text-[11px] font-bold text-brand-purple uppercase tracking-[0.3em] mb-6 block">The Genesis Protocol</span>
                <h2 className="text-4xl md:text-6xl font-display font-extrabold tracking-tight text-brand-dark mb-10 leading-none">Clarifying the Chaos of Information.</h2>
                
                <div className="grid md:grid-cols-2 gap-12 text-lg font-medium text-brand-dark/50 leading-relaxed italic">
                   <p>
                     In an era of information overload, clarity is the ultimate luxury. ZippyBooks began as a mission to distill complex disciplines into actionable, high-speed learning protocols. 
                   </p>
                   <p>
                     By empowering authors to publish directly and readers to access instantly, ZippyBooks bypasses the bloat of traditional media. We are a node for intellectual transcendence.
                   </p>
                </div>
             </div>
          </div>
       </section>

       {/* Quote Section */}
       <section className="section-container mb-40">
          <div className="bg-brand-dark rounded-[64px] p-12 md:p-24 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 p-12 opacity-5">
                 <Quote size={200} className="text-white" />
              </div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="relative z-10"
              >
                 <h2 className="text-3xl md:text-5xl font-display font-extrabold text-brand-gold tracking-tight mb-12 leading-tight max-w-4xl mx-auto">
                   "கற்க கசடறக் கற்பவை கற்றபின் <br className="hidden md:block"/> நிற்க அதற்குத் தக"
                 </h2>
                 <p className="text-2xl text-white/70 italic font-medium max-w-3xl mx-auto mb-12">
                   "Learn deeply and without error; then act according to what you have learned."
                 </p>
                 <div className="inline-flex items-center gap-2 text-brand-purple font-bold text-xs uppercase tracking-widest">
                    Thiruvalluvar <div className="w-8 h-px bg-current" /> Thirukkural 391
                 </div>
              </motion.div>
          </div>
       </section>

       {/* Founder Section */}
       <section className="section-container mb-40">
          <div className="grid lg:grid-cols-2 gap-24 items-center">
             <div className="order-2 lg:order-1">
                <span className="text-[11px] font-bold text-brand-purple uppercase tracking-[0.3em] mb-6 block">The Architect</span>
                <h2 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-brand-dark mb-8 leading-[0.9]">
                   Sanjai <br/> <span className="text-brand-purple">Kumar.</span>
                </h2>
                <p className="text-xl text-brand-dark/40 font-medium leading-relaxed mb-10 max-w-lg italic">
                   Sanjai established ZippyBooks with a focus on democratizing elite expertise. He views learning materials as "spatial blueprints" for the architecture of the mind.
                </p>
                
                <div className="flex gap-12 border-t border-brand-purple/5 pt-10">
                   <div>
                      <p className="text-3xl font-display font-extrabold text-brand-dark uppercase tracking-tighter">2024</p>
                      <p className="text-[10px] font-bold text-brand-dark/30 uppercase tracking-widest">Founded</p>
                   </div>
                   <div>
                      <p className="text-3xl font-display font-extrabold text-brand-dark uppercase tracking-tighter">100%</p>
                      <p className="text-[10px] font-bold text-brand-dark/30 uppercase tracking-widest">Growth Node</p>
                   </div>
                </div>
             </div>
             
             <motion.div 
               initial={{ opacity: 0, x: 20 }}
               whileInView={{ opacity: 1, x: 0 }}
               viewport={{ once: true }}
               className="order-1 lg:order-2"
             >
                <div className="relative group">
                   <div className="absolute -inset-4 bg-brand-purple/5 rounded-[64px] blur-2xl group-hover:bg-brand-purple/10 transition-all" />
                   <div className="relative aspect-[4/5] bg-white rounded-[48px] overflow-hidden shadow-premium border-8 border-white p-4">
                      <img 
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=2574&auto=format&fit=crop" 
                        alt="Sanjai Kumar" 
                        className="w-full h-full object-cover rounded-[32px] grayscale group-hover:grayscale-0 transition-all duration-700" 
                      />
                   </div>
                </div>
             </motion.div>
          </div>
       </section>

       {/* Values Grid */}
       <section className="bg-brand-purple/5 py-32 rounded-[64px] mx-6">
          <div className="section-container">
             <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
                {[
                  { icon: <Target className="text-brand-purple" />, title: 'Mission', desc: 'Building infrastructure for the next generation of polymaths.' },
                  { icon: <Eye className="text-brand-gold" />, title: 'Vision', desc: 'A world where knowledge is as liquid as currency.' },
                  { icon: <Zap className="text-brand-purple" />, title: 'Velocity', desc: 'Speed of learning is the only sustainable competitive edge.' },
                  { icon: <ShieldCheck className="text-brand-gold" />, title: 'Integrity', desc: 'Verified blueprints established by technical masters.' }
                ].map((val, i) => (
                  <div key={i} className="space-y-6">
                     <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                        {val.icon}
                     </div>
                     <h4 className="text-2xl font-display font-extrabold tracking-tight text-brand-dark">{val.title}</h4>
                     <p className="text-brand-dark/40 font-medium leading-relaxed italic">{val.desc}</p>
                  </div>
                ))}
             </div>
          </div>
       </section>

       {/* Final CTA */}
       <section className="section-container mt-40 text-center">
          <h2 className="text-4xl md:text-6xl font-display font-extrabold tracking-tight mb-12">Ready to Synchronize?</h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
             <button onClick={() => navigate('/browse')} className="premium-button-purple h-20 px-12 text-lg shadow-premium">
                Explore The Vault <ArrowRight className="ml-2" />
             </button>
             <button onClick={() => navigate('/become-author')} className="h-20 px-12 rounded-3xl border border-brand-purple/10 font-bold text-brand-dark hover:bg-brand-purple/5 transition-all text-lg">
                Publish Manuscript
             </button>
          </div>
       </section>
    </div>
  );
};

export default About;
