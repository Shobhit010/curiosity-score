import React, { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'motion/react';
import { useCuriosity } from '../hooks/useCuriosity';
import { SECRETS } from '../constants';

interface SecretObjectProps {
  id: string;
  type: 'hover' | 'click' | 'drag' | 'hold' | 'sequence' | 'proximity';
  initialX: number;
  initialY: number;
  children: React.ReactNode;
  points: number;
}

export const SecretObject: React.FC<SecretObjectProps> = ({ 
  id, 
  type, 
  initialX, 
  initialY, 
  children,
  points 
}) => {
  const { discover, isDiscovered } = useCuriosity();
  const [isHolding, setIsHolding] = useState(false);
  const holdTimer = useRef<NodeJS.Timeout | null>(null);
  const discovered = isDiscovered(id);

  const handleHover = () => {
    if (type === 'hover') discover(id);
  };

  const handleClick = () => {
    if (type === 'click') discover(id);
  };

  const handleMouseDown = () => {
    if (type === 'hold') {
      setIsHolding(true);
      holdTimer.current = setTimeout(() => {
        discover(id);
        setIsHolding(false);
      }, 2000);
    }
  };

  const handleMouseUp = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      setIsHolding(false);
    }
  };

  return (
    <motion.div
      drag={type === 'drag'}
      dragConstraints={{ left: -100, right: 100, top: -100, bottom: 100 }}
      onDragEnd={() => type === 'drag' && discover(id)}
      onMouseEnter={handleHover}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      initial={{ opacity: 0, scale: 0.8 }}
      whileHover={{ scale: 1.1 }}
      animate={{ 
        opacity: 1, 
        scale: isHolding ? 1.2 : 1,
        filter: discovered ? 'drop-shadow(0 0 15px rgba(0, 255, 136, 0.4))' : 'none',
        borderColor: discovered ? 'rgba(0, 255, 136, 0.4)' : 'rgba(255, 255, 255, 0.1)'
      }}
      className="absolute cursor-pointer flex items-center justify-center p-4"
      style={{ left: `${initialX}%`, top: `${initialY}%`, transform: 'translate(-50%, -50%)' }}
    >
      {children}
      {isHolding && (
        <motion.div 
          className="absolute inset-0 rounded-full border-2 border-emerald-400"
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 2 }}
        />
      )}
    </motion.div>
  );
};

export const Environment: React.FC = () => {
  const { level, score, discover, isDiscovered } = useCuriosity();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 100, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 100, damping: 30 });
  
  const [sequence, setSequence] = useState<number[]>([]);
  const sequenceTarget = [0, 1, 2];
  const [proximityPulse, setProximityPulse] = useState(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleCanvasClick = (e: React.MouseEvent) => {
    const id = Date.now();
    setRipples(prev => [...prev, { id, x: e.clientX, y: e.clientY }]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== id));
    }, 1000);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      // Proximity detection for Level 3
      if (level >= 3 && !isDiscovered('void-proximity')) {
        const dx = e.clientX - window.innerWidth / 2;
        const dy = e.clientY - window.innerHeight / 2;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Pulse effect based on distance
        if (dist < 300) {
          const p = Math.max(0, 1 - dist / 300);
          setProximityPulse(p);
          window.dispatchEvent(new CustomEvent('proximity-update', { detail: p }));
        } else {
          setProximityPulse(0);
          window.dispatchEvent(new CustomEvent('proximity-update', { detail: 0 }));
        }

        if (dist < 50) {
          discover('void-proximity');
        }
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY, level, isDiscovered, discover]);

  const handleSequenceClick = (index: number) => {
    const newSequence = [...sequence, index];
    if (newSequence.length > sequenceTarget.length) {
      setSequence([index]);
    } else {
      setSequence(newSequence);
      if (newSequence.join(',') === sequenceTarget.join(',')) {
        discover('constellation-sequence');
      }
    }
  };

  return (
    <div 
      className="relative w-full h-screen overflow-hidden bg-[#050505]"
      onClick={handleCanvasClick}
    >
      {/* Ripples */}
      <AnimatePresence>
        {ripples.map(ripple => (
          <motion.div
            key={ripple.id}
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute w-10 h-10 border border-white/20 rounded-full pointer-events-none z-0"
            style={{ left: ripple.x, top: ripple.y, translateX: '-50%', translateY: '-50%' }}
          />
        ))}
      </AnimatePresence>

      {/* Cursor Follower */}
      <motion.div 
        className="absolute w-4 h-4 rounded-full border border-white/20 pointer-events-none z-50"
        style={{ x: springX, y: springY, translateX: '-50%', translateY: '-50%' }}
      >
        <div className="absolute inset-0 rounded-full bg-emerald-400/10 blur-sm" />
      </motion.div>

      {/* Background Atmosphere */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${springX}px ${springY}px, rgba(0, 255, 136, ${0.15 + proximityPulse * 0.2}) 0%, transparent 50%)`
        }}
        animate={{
          opacity: [0.3, 0.3 + proximityPulse * 0.5, 0.3]
        }}
        transition={{
          duration: 2 - proximityPulse * 1.5,
          repeat: Infinity
        }}
      />

      {/* Scan Effect */}
      <motion.div 
        initial={{ y: '-100%' }}
        animate={{ y: '200%' }}
        transition={{ duration: 4, repeat: Infinity, repeatDelay: 10, ease: "linear" }}
        className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent z-10 pointer-events-none"
      />

      {/* Grid Lines (Evolve with Level) */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="w-full h-full" style={{ 
          backgroundImage: 'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: `${100 / (level + 1)}px ${100 / (level + 1)}px`
        }} />
      </div>

      {/* Interactive Objects */}
      <div className="relative w-full h-full z-20">
        {/* Level 1 Objects */}
        <SecretObject id="hidden-sphere-click" type="click" initialX={70} initialY={60} points={25}>
          <div className="w-16 h-16 rounded-full border border-white/20 flex items-center justify-center group overflow-hidden">
            <motion.div 
              animate={{ y: [0, -5, 0], scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-white/30 transition-colors" 
            />
          </div>
        </SecretObject>

        <SecretObject id="floating-cube-hover" type="hover" initialX={20} initialY={30} points={10}>
          <div className="w-12 h-12 border border-white/30 rotate-45 flex items-center justify-center group">
            <div className="w-4 h-4 bg-white/20 group-hover:bg-emerald-400/40 transition-colors" />
          </div>
        </SecretObject>

        {/* New Level 1 Object */}
        <SecretObject id="corner-glitch" type="hover" initialX={5} initialY={90} points={15}>
          <div className="w-4 h-4 bg-white/10 hover:bg-white/40 transition-colors blur-[2px] hover:blur-none" />
        </SecretObject>

        {/* Level 2 Objects (Unlock at Level 2) */}
        {level >= 2 && (
          <>
            <SecretObject id="particle-trail-drag" type="drag" initialX={40} initialY={70} points={50}>
              <div className="flex gap-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-2 h-2 rounded-full bg-white/20" />
                ))}
              </div>
            </SecretObject>

            <SecretObject id="monolith-hold" type="hold" initialX={80} initialY={20} points={100}>
              <div className="w-8 h-32 glass border-white/10 flex flex-col justify-end p-2 group">
                <div className="w-full h-1/3 bg-white/5 group-hover:bg-emerald-400/20 transition-colors" />
              </div>
            </SecretObject>
          </>
        )}

        {/* Level 3 Objects */}
        {level >= 3 && (
          <>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <div className="w-64 h-64 rounded-full border border-dashed border-white/5 animate-spin-slow flex items-center justify-center">
                <motion.div 
                  animate={{ 
                    scale: isDiscovered('void-proximity') ? [1, 1.2, 1] : 1, 
                    opacity: isDiscovered('void-proximity') ? 1 : 0.2,
                    boxShadow: isDiscovered('void-proximity') ? '0 0 40px rgba(0, 255, 136, 0.4)' : 'none'
                  }}
                  transition={{ repeat: Infinity, duration: 4 }}
                  className="w-4 h-4 rounded-full bg-emerald-400" 
                />
                {/* Orbital rings */}
                <div className="absolute inset-0 rounded-full border border-white/5 scale-75" />
                <div className="absolute inset-0 rounded-full border border-white/5 scale-50" />
              </div>
            </div>

            <div className="absolute left-[15%] top-[70%] flex gap-4">
              {[0, 1, 2].map(i => (
                <button 
                  key={i}
                  onClick={() => handleSequenceClick(i)}
                  className={`w-6 h-6 rounded-sm border border-white/10 transition-all ${
                    sequence.includes(i) ? 'bg-emerald-400/20 border-emerald-400/40' : 'hover:border-white/30'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Floating Particles */}
      <AnimatePresence>
        {Array.from({ length: 20 + level * 10 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight,
              opacity: 0 
            }}
            animate={{ 
              y: [null, Math.random() * -100],
              opacity: [0, 0.3, 0]
            }}
            transition={{ 
              duration: 5 + Math.random() * 10, 
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute w-1 h-1 bg-white rounded-full pointer-events-none"
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
