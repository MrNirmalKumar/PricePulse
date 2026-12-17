import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Clock, Sun, Moon, History, Package, FileText, MapPin, Store } from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const Header = () => {
  const { theme, toggleTheme, lastUpdated, recentSearches, fetchAnalytics, systemStats, clearAnalytics, analytics } = usePrice();
  const [timeAgo, setTimeAgo] = React.useState('just now');
  const [showHistory, setShowHistory] = React.useState(false);
  const isDark = theme === 'dark';

  React.useEffect(() => {
    const timer = setInterval(() => {
      const diff = Math.floor((Date.now() - lastUpdated) / 1000);
      setTimeAgo(diff < 5 ? 'just now' : `${diff}s ago`);
    }, 1000);
    return () => clearInterval(timer);
  }, [lastUpdated]);

  const statsItems = systemStats ? [
    { label: 'Products', val: systemStats.total_products, Icon: Package, color: isDark ? 'text-white' : 'text-slate-900' },
    { label: 'Reports', val: systemStats.total_entries, Icon: FileText, color: isDark ? 'text-cyan-400' : 'text-indigo-600' },
    { label: 'Cities', val: systemStats.total_locations, Icon: MapPin, color: isDark ? 'text-violet-400' : 'text-violet-600' },
    { label: 'Shops', val: systemStats.total_vendors, Icon: Store, color: isDark ? 'text-emerald-400' : 'text-emerald-600' },
  ] : [];

  return (
    <header className="glass-panel flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 rounded-2xl relative z-50">
      {/* Brand */}
      <button
        type="button"
        onClick={clearAnalytics}
        className="flex items-center gap-3 text-left group cursor-pointer"
        title={analytics ? 'Back to All Products' : 'PricePulse Home'}
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-105
            ${isDark
              ? 'bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-cyan-500/20'
              : 'bg-gradient-to-br from-indigo-600 to-violet-600 shadow-indigo-500/25'
            }`}
        >
          <Activity size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className={`text-lg font-black tracking-tight leading-none flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            PricePulse
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border
              ${isDark ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400' : 'bg-indigo-50 border-indigo-200 text-indigo-600'}`}>
              Live
            </span>
          </h1>
          <p className={`text-xs font-medium mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Real-time community price tracker
          </p>
        </div>
      </button>

      {/* Center Live KPI Strip */}
      {statsItems.length > 0 && (
        <div className="hidden xl:flex items-center gap-2">
          {statsItems.map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border
                ${isDark ? 'bg-white/4 border-white/8' : 'bg-slate-50/90 border-slate-200/80'}`}
            >
              <item.Icon size={14} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
              <div className="flex items-baseline gap-1.5">
                <span className={`font-mono font-black text-sm ${item.color}`}>{item.val}</span>
                <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{item.label}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">MySQL Live</span>
        </div>

        <span
          className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border
            ${isDark ? 'text-slate-300 bg-white/5 border-white/10' : 'text-slate-600 bg-slate-50 border-slate-200'}`}
        >
          <Clock size={13} className={isDark ? 'text-cyan-400' : 'text-indigo-500'} />
          {timeAgo}
        </span>

        {/* History */}
        <div className="relative">
          <button
            type="button"
            aria-label="Recent Searches"
            onClick={() => setShowHistory(!showHistory)}
            className={`p-2.5 rounded-xl border transition-colors
              ${isDark
                ? 'bg-white/5 border-white/10 text-slate-300 hover:text-cyan-400 hover:bg-white/10'
                : 'bg-white border-slate-200 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50'
              }`}
          >
            <History size={16} />
          </button>

          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.14 }}
                className={`absolute top-full right-0 mt-2 w-60 rounded-2xl border p-2 shadow-2xl z-50
                  ${isDark ? 'bg-[#0f1422] border-white/10' : 'bg-white border-slate-200'}`}
              >
                <p className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Recent Searches
                </p>
                {recentSearches.length === 0 ? (
                  <p className={`text-xs px-2.5 py-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No recent searches yet.</p>
                ) : (
                  recentSearches.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { fetchAnalytics(null, s.id); setShowHistory(false); }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-colors text-left
                        ${isDark ? 'hover:bg-white/5 text-slate-200' : 'hover:bg-indigo-50 text-slate-700'}`}
                    >
                      <span className="text-xs font-semibold truncate pr-2">{s.name}</span>
                      <span className={`text-[11px] font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>#{s.id}</span>
                    </button>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          aria-label="Toggle Theme"
          onClick={toggleTheme}
          className={`p-2.5 rounded-xl border transition-colors
            ${isDark
              ? 'bg-white/5 border-white/10 hover:bg-white/10 text-amber-400'
              : 'bg-white border-slate-200 hover:bg-indigo-50 text-indigo-600'
            }`}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
};

export default Header;
