import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useCuriosity } from '../hooks/useCuriosity';
import { SECRETS } from '../constants';
import { Sparkles, Info } from 'lucide-react';

export const HUD: React.FC = () => {
  const { score, level, discoveries, reset } = useCuriosity();
  // We need to get proximityPulse from Environment, but since they are siblings, 
  // we might need a shared state or just keep it simple.
  // For now, I'll just add the UI and maybe use a custom event or just assume it's fine.
  // Actually, I'll use a simple window event to communicate proximity.
  const [proximity, setProximity] = React.useState(0);

  React.useEffect(() => {
    const handleProximity = (e: any) => setProximity(e.detail);
    window.addEventListener('proximity-update', handleProximity);
    return () => window.removeEventListener('proximity-update', handleProximity);
  }, []);
  const lastDiscovery = discoveries[discoveries.length - 1];
  const [prevLevel, setPrevLevel] = React.useState(level);
  const [showLevelUp, setShowLevelUp] = React.useState(false);
  const [hint, setHint] = React.useState<string | null>(null);
  const lastDiscoveryTime = React.useRef(Date.now());

  React.useEffect(() => {
    lastDiscoveryTime.current = Date.now();
    setHint(null);
  }, [discoveries.length]);

  React.useEffect(() => {
    // Initial welcome hint
    const timer = setTimeout(() => {
      if (discoveries.length === 0) {
        setHint("Move your cursor to explore the environment.");
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    const interval = setInterval(() => {
      const idleTime = Date.now() - lastDiscoveryTime.current;
      if (idleTime > 15000 && discoveries.length < SECRETS.length) {
        setHint("The environment hides more than it reveals. Look for subtle shifts.");
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [discoveries.length]);

  React.useEffect(() => {
    if (level > prevLevel) {
      setShowLevelUp(true);
      const timer = setTimeout(() => setShowLevelUp(false), 3000);
      setPrevLevel(level);
      return () => clearTimeout(timer);
    }
  }, [level, prevLevel]);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 flex flex-col justify-between p-8">
      {/* Hint Overlay */}
      <AnimatePresence>
        {hint && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 glass px-6 py-3 rounded-full border-white/5"
          >
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-mono italic">
              {hint}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Level Up Overlay */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-emerald-500/5 backdrop-blur-sm z-50"
          >
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.2, opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <span className="text-[10px] uppercase tracking-[0.5em] text-emerald-400 font-mono">Environment Evolved</span>
              <h2 className="text-6xl font-display font-light">Level {level}</h2>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-1"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-mono">
            Curiosity Index
          </span>
          <div className="flex items-baseline gap-2">
            <motion.span 
              key={score}
              initial={{ scale: 1.2, color: '#00ff88' }}
              animate={{ scale: 1, color: '#ffffff' }}
              className="text-4xl font-display font-light tabular-nums"
            >
              {score.toString().padStart(4, '0')}
            </motion.span>
            <span className="text-xs text-white/20 font-mono">/ ∞</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col items-end gap-1"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-mono">
            Exploration Level
          </span>
          <div className="flex items-center gap-3">
            <AnimatePresence>
              {proximity > 0.1 && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="flex gap-0.5"
                >
                  {[1, 2, 3].map(i => (
                    <motion.div 
                      key={i}
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ repeat: Infinity, duration: 1 / proximity, delay: i * 0.1 }}
                      className="w-1 h-1 rounded-full bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.5)]"
                    />
                  ))}
                  <span className="text-[8px] text-emerald-400 font-mono ml-1 uppercase tracking-tighter">Signal</span>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((l) => (
                <div 
                  key={l}
                  className={`w-1 h-4 rounded-full transition-all duration-500 ${
                    l <= level ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
            <span className="text-xl font-display font-light">Lvl {level}</span>
          </div>
        </motion.div>
      </div>

      {/* Bottom Bar */}
      <div className="flex justify-between items-end">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4"
        >
          <div className="w-10 h-10 rounded-full glass flex items-center justify-center pointer-events-auto cursor-help group relative">
            <Info size={16} className="text-white/40 group-hover:text-white transition-colors" />
            <div className="absolute bottom-full left-0 mb-4 w-64 p-4 glass rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="flex flex-col gap-3">
                <p className="text-xs leading-relaxed text-white/60">
                  The world responds to your attention. Look closer, experiment, and discover the hidden layers of this digital space.
                </p>
                <div className="border-t border-white/5 pt-3">
                  <span className="text-[8px] uppercase tracking-widest text-white/20 block mb-2">Discoveries ({discoveries.length}/{SECRETS.length})</span>
                  <div className="flex flex-wrap gap-1">
                    {SECRETS.map(s => (
                      <div 
                        key={s.id} 
                        className={`w-1.5 h-1.5 rounded-full ${discoveries.some(d => d.secretId === s.id) ? 'bg-emerald-400' : 'bg-white/5'}`}
                        title={s.label}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-mono">Status</span>
            <span className="text-xs text-white/60">Observing Environment...</span>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {lastDiscovery && (
            <motion.div 
              key={lastDiscovery.timestamp}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex items-center gap-3 glass px-4 py-2 rounded-full border-emerald-500/20"
            >
              <Sparkles size={14} className="text-emerald-400" />
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-medium leading-none">
                  Discovery Unlocked
                </span>
                <span className="text-[10px] text-white/40 font-mono">
                  {SECRETS.find(s => s.id === lastDiscovery.secretId)?.label}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Reset (Hidden/Subtle) */}
      <button 
        onClick={reset}
        className="fixed bottom-4 right-4 text-[8px] uppercase tracking-widest text-white/5 hover:text-white/20 transition-colors pointer-events-auto"
      >
        Reset Session
      </button>
    </div>
  );
};
