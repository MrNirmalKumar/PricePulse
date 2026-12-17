import React, { useState, useEffect } from 'react';
import { Activity, Crown, MessageCircle, Instagram, ShieldCheck, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrice } from '../context/PriceContext';

const DEVELOPER = {
  name: 'Nirmal Gupta',
  wa: 'https://wa.me/919060067232',
  ig: 'https://instagram.com/nirmalgupta.vx',
};

export default function Footer() {
  const [infoModal, setInfoModal] = useState(null);
  const { theme } = usePrice();
  const isDark = theme === 'dark';

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && infoModal) setInfoModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoModal]);

  const INFO_CONTENT = {
    About: 'PricePulse tracks community-submitted store prices in real time across cities, helping shoppers compare fair ranges, volatility, and best store deals.',
    'How It Works': 'Search or select any product to view its community average, price spread chart, and ranked store list — or click Add Price to report a real price you paid.',
  };

  return (
    <footer className="mt-10">
      <div className="glass-panel rounded-2xl px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-white
                ${isDark ? 'bg-cyan-500 text-slate-950' : 'bg-indigo-600'}`}
            >
              <Activity size={15} strokeWidth={2.5} />
            </div>
            <span className={`text-sm font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              PricePulse
            </span>
          </div>

          <span className={isDark ? 'text-white/15' : 'text-slate-300'}>·</span>

          <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <Crown size={13} className={isDark ? 'text-cyan-400' : 'text-indigo-600'} />
            Developed by <strong className={isDark ? 'text-white' : 'text-slate-900'}>{DEVELOPER.name}</strong>
          </span>

          <span className={`hidden sm:inline-flex items-center gap-1 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            <ShieldCheck size={13} className="text-emerald-500" /> Live MySQL Ledger
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
          {Object.keys(INFO_CONTENT).map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => setInfoModal({ title: label, body: INFO_CONTENT[label] })}
              className={`transition-colors cursor-pointer ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
            >
              {label}
            </button>
          ))}
          <a
            href={DEVELOPER.wa}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 transition-colors ${isDark ? 'text-emerald-400 hover:text-emerald-300' : 'text-emerald-600 hover:text-emerald-700'}`}
          >
            <MessageCircle size={13} /> WhatsApp
          </a>
          <a
            href={DEVELOPER.ig}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 transition-colors ${isDark ? 'text-rose-400 hover:text-rose-300' : 'text-rose-600 hover:text-rose-700'}`}
          >
            <Instagram size={13} /> Instagram
          </a>
        </div>
      </div>

      <AnimatePresence>
        {infoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInfoModal(null)}
            className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.14 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl
                ${isDark ? 'bg-[#0f131d] border-white/10 text-slate-200' : 'bg-white border-slate-200 text-slate-700'}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`inline-flex items-center gap-2 text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  <Sparkles size={15} className={isDark ? 'text-cyan-400' : 'text-indigo-600'} /> {infoModal.title}
                </span>
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
                >
                  <X size={16} />
                </button>
              </div>
              <p className="text-sm leading-relaxed">{infoModal.body}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
