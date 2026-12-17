import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

const SplashScreen = ({ onDone }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setExiting(true), 750);
    const doneTimer = setTimeout(() => onDone(), 1080);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#070913] text-white select-none pointer-events-auto"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(99, 102, 241, 0.18) 0%, rgba(14, 165, 233, 0.06) 35%, transparent 70%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center px-6"
      >
        {/* Clean Brand Mark */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 p-[1.5px] shadow-[0_12px_40px_rgba(99,102,241,0.35)] mb-5">
          <div className="w-full h-full rounded-[calc(1rem-1.5px)] bg-[#0b0f1c] flex items-center justify-center">
            <Activity size={28} strokeWidth={2.4} className="text-cyan-400" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
          Price<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Pulse</span>
        </h1>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400 mt-2">
          Live Price Intelligence
        </p>

        {/* Smooth GPU-composited progress bar */}
        <div className="w-48 h-1 rounded-full bg-white/10 overflow-hidden mt-7">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full origin-left bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 rounded-full"
          />
        </div>

        {/* Developer Attribution */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="mt-6 text-xs font-semibold tracking-wide text-slate-300"
        >
          Developed by <span className="text-cyan-400 font-bold">Nirmal Gupta</span>
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

export default SplashScreen;
