import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Environment } from './components/Environment';
import { HUD } from './components/HUD';
import { useCuriosity } from './hooks/useCuriosity';
import { Eye, ChevronRight } from 'lucide-react';

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const { score } = useCuriosity();

  return (
    <div className="relative w-full h-screen bg-[#050505] font-sans selection:bg-emerald-500/30">
      <div className="noise" />
      
      <AnimatePresence mode="wait">
        {!hasStarted ? (
          <motion.div 
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-8 bg-[#050505]"
          >
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center gap-8 max-w-md text-center"
            >
              <div className="w-20 h-20 rounded-full border border-white/10 flex items-center justify-center relative">
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl"
                />
                <Eye size={32} className="text-white/80" />
              </div>

              <div className="space-y-4">
                <h1 className="text-5xl font-display font-light tracking-tight">
                  Curiosity <span className="text-white/40 italic">Score</span>
                </h1>
                <p className="text-sm text-white/40 leading-relaxed font-light">
                  Attention is the only currency here. Explore the silence, experiment with the unknown, and discover what lies beneath the surface.
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={{ 
                  borderColor: ['rgba(255, 255, 255, 0.1)', 'rgba(0, 255, 136, 0.3)', 'rgba(255, 255, 255, 0.1)'],
                  boxShadow: ['0 0 0px rgba(0, 255, 136, 0)', '0 0 20px rgba(0, 255, 136, 0.1)', '0 0 0px rgba(0, 255, 136, 0)']
                }}
                transition={{ repeat: Infinity, duration: 3 }}
                onClick={() => setHasStarted(true)}
                className="group flex items-center gap-3 px-8 py-4 rounded-full glass border-white/10 hover:border-emerald-500/40 transition-all pointer-events-auto"
              >
                <span className="text-xs uppercase tracking-[0.3em] font-medium">Begin Observation</span>
                <ChevronRight size={16} className="text-white/40 group-hover:translate-x-1 transition-transform" />
              </motion.button>

              <div className="pt-12 flex gap-8">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] uppercase tracking-widest text-white/20 font-mono">Persistence</span>
                  <span className="text-xs text-white/40">{score > 0 ? 'Active Session' : 'New Journey'}</span>
                </div>
                <div className="w-px h-8 bg-white/5" />
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] uppercase tracking-widest text-white/20 font-mono">Version</span>
                  <span className="text-xs text-white/40">1.0.4-beta</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.main 
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0"
          >
            <HUD />
            <Environment />
          </motion.main>
        )}
      </AnimatePresence>

      {/* Global Vignette */}
      <div className="fixed inset-0 pointer-events-none z-30 shadow-[inset_0_0_150px_rgba(0,0,0,0.8)]" />
    </div>
  );
}
