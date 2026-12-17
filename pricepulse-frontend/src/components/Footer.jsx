import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Crown, X, MessageCircle, Instagram, ShieldCheck, Sparkles, ArrowUpRight
} from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const DEVELOPER = {
  name: 'Nirmal Gupta',
  role: 'Creator & Lead Developer',
  wa: 'https://wa.me/919060067232',
  ig: 'https://instagram.com/nirmalgupta.vx',
};

const TECH_STACK = ['React 19', 'Node.js', 'MySQL', 'Tailwind v4', 'Recharts'];

export default function Footer() {
  const [showContact, setShowContact] = useState(false);
  const [infoModal, setInfoModal] = useState(null);
  const { theme } = usePrice();
  const isDark = theme === 'dark';

  const INFO_CONTENT = {
    About: 'PricePulse is a live community-driven price intelligence platform that compares real store prices reported across cities so shoppers never overpay.',
    'How It Works': 'Search any product to view community averages, fair price bands, store-by-store comparisons, and volatility trends — or submit a price you paid to keep the market accurate.',
  };

  return (
    <footer className="mt-10 relative z-40">
      <div
        className={`rounded-2xl border px-6 py-7 sm:px-8 transition-colors
          ${isDark
            ? 'bg-[#0c101b]/95 border-white/10'
            : 'bg-white/90 border-slate-200/80 shadow-sm'
          }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Brand & Developer Credit */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md
                  ${isDark
                    ? 'bg-gradient-to-br from-cyan-500 to-indigo-600'
                    : 'bg-gradient-to-br from-indigo-600 to-violet-600'
                  }`}
              >
                <Activity size={20} />
              </div>
              <div>
                <h2 className={`text-lg font-black tracking-tight leading-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  PricePulse
                </h2>
                <p className={`text-xs font-medium mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Real-time community price intelligence
                </p>
              </div>
            </div>

            <div className={`hidden sm:block h-8 w-px ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />

            <div
              className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border w-fit
                ${isDark
                  ? 'bg-white/5 border-white/10 text-slate-200'
                  : 'bg-indigo-50/70 border-indigo-200/70 text-slate-700'
                }`}
            >
              <Crown size={15} className={isDark ? 'text-cyan-400' : 'text-indigo-600'} />
              <span className="text-xs font-semibold">
                Developed by <strong className={isDark ? 'text-white' : 'text-indigo-950'}>{DEVELOPER.name}</strong>
              </span>
            </div>
          </div>

          {/* Right: Tech Stack + Links */}
          <div className="flex flex-wrap items-center gap-3 justify-between lg:justify-end">
            <div className="flex flex-wrap gap-2">
              {TECH_STACK.map((tech) => (
                <span
                  key={tech}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border
                    ${isDark
                      ? 'bg-white/5 border-white/10 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-4">
              {Object.keys(INFO_CONTENT).map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setInfoModal({ title: label, body: INFO_CONTENT[label] })}
                  className={`text-xs font-semibold transition-colors
                    ${isDark ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-500 hover:text-indigo-600'}`}
                >
                  {label}
                </button>
              ))}
              <a
                href={DEVELOPER.wa}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors
                  ${isDark ? 'text-emerald-400 hover:text-emerald-300' : 'text-emerald-600 hover:text-emerald-700'}`}
              >
                WhatsApp <ArrowUpRight size={13} />
              </a>
              <a
                href={DEVELOPER.ig}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors
                  ${isDark ? 'text-rose-400 hover:text-rose-300' : 'text-rose-600 hover:text-rose-700'}`}
              >
                Instagram <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </div>

        <div className={`mt-5 pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-xs
          ${isDark ? 'border-white/10 text-slate-500' : 'border-slate-200/70 text-slate-400'}`}>
          <span>© 2026 PricePulse · Developed by Nirmal Gupta</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-emerald-500" /> Verified Live MySQL Community Ledger
          </span>
        </div>
      </div>

      {/* Floating Contact Button */}
      <div className="fixed bottom-6 right-6 z-[900] flex flex-col items-end gap-2.5">
        <AnimatePresence>
          {showContact && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.18 }}
              className={`w-72 rounded-2xl shadow-2xl border overflow-hidden
                ${isDark ? 'bg-[#0f1422] border-white/10' : 'bg-white border-slate-200'}`}
            >
              <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500" />
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {DEVELOPER.name}
                    </h4>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {DEVELOPER.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowContact(false)}
                    className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
                  >
                    <X size={15} />
                  </button>
                </div>
                <div className="flex gap-2">
                  <a
                    href={DEVELOPER.wa}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
                  >
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                  <a
                    href={DEVELOPER.ig}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
                  >
                    <Instagram size={14} /> Instagram
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          aria-label="Contact Developer"
          onClick={() => setShowContact(!showContact)}
          className={`w-13 h-13 rounded-2xl text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95
            ${isDark
              ? 'bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-cyan-500/25'
              : 'bg-gradient-to-br from-indigo-600 to-violet-600 shadow-indigo-500/30'
            }`}
        >
          {showContact ? <X size={22} /> : <MessageCircle size={22} />}
        </button>
      </div>

      {/* Info Modal */}
      <AnimatePresence>
        {infoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInfoModal(null)}
            className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl
                ${isDark ? 'bg-[#0f1422] border-white/10 text-slate-200' : 'bg-white border-slate-200 text-slate-700'}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-2 text-sm font-black">
                  <Sparkles size={15} className="text-indigo-500" /> {infoModal.title}
                </span>
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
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
