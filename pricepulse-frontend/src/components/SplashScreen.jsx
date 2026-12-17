import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const SplashScreen = ({ onDone }) => {
  const { theme } = usePrice();
  const isDark = theme === 'dark';
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setExiting(true), 460);
    const doneTimer = setTimeout(() => onDone(), 680);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center select-none pointer-events-auto
        ${isDark ? 'bg-[#07090f] text-white' : 'bg-[#f8fafc] text-slate-900'}`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center px-6"
      >
        <div
          className={`w-13 h-13 rounded-2xl flex items-center justify-center text-white shadow-lg mb-4
            ${isDark
              ? 'bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-cyan-500/20'
              : 'bg-gradient-to-br from-indigo-600 to-violet-600 shadow-indigo-500/25'
            }`}
        >
          <Activity size={24} strokeWidth={2.5} />
        </div>

        <h1 className="text-3xl font-black tracking-tight">
          Price<span className={isDark ? 'text-cyan-400' : 'text-indigo-600'}>Pulse</span>
        </h1>

        <div className={`w-36 h-1 rounded-full overflow-hidden mt-4 ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
            className={`h-full w-full origin-left rounded-full ${isDark ? 'bg-cyan-400' : 'bg-indigo-600'}`}
          />
        </div>

        <p className={`mt-3.5 text-xs font-medium tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Developed by <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Nirmal Gupta</span>
        </p>
      </motion.div>
    </motion.div>
  );
};

export default SplashScreen;
