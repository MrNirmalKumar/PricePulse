import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

const SplashScreen = ({ onDone }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setExiting(true), 520);
    const doneTimer = setTimeout(() => onDone(), 760);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#080b14] text-white select-none pointer-events-auto"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(99, 102, 241, 0.16) 0%, transparent 65%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center px-6"
      >
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 p-[1.5px] shadow-lg shadow-indigo-500/25 mb-4">
          <div className="w-full h-full rounded-[calc(1rem-1.5px)] bg-[#0b0f1c] flex items-center justify-center">
            <Activity size={26} strokeWidth={2.4} className="text-cyan-400" />
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          Price<span className="text-cyan-400">Pulse</span>
        </h1>

        <div className="w-40 h-1 rounded-full bg-white/10 overflow-hidden mt-5">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full origin-left bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
          />
        </div>

        <p className="mt-4 text-xs font-semibold tracking-wide text-slate-300">
          Developed by <span className="text-cyan-400 font-bold">Nirmal Gupta</span>
        </p>
      </motion.div>
    </motion.div>
  );
};

export default SplashScreen;
