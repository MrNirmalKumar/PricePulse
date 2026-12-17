import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Sun, Moon, History, Search, Plus, X, ChevronRight, Tag, Loader2
} from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const Header = () => {
  const {
    theme, toggleTheme, searchId, setSearchId, fetchAnalytics, clearAnalytics,
    analytics, isSearching, recentSearches, productsList, openAddDrawer
  } = usePrice();
  const [showHistory, setShowHistory] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const searchInputRef = useRef(null);
  const searchWrapRef = useRef(null);
  const isDark = theme === 'dark';

  const updateDropdownPos = () => {
    if (!searchInputRef.current) return;
    const rect = searchInputRef.current.getBoundingClientRect();
    setDropdownStyle({ position: 'fixed', top: rect.bottom + 6, left: rect.left, width: rect.width, zIndex: 99999 });
  };

  // Cmd/Ctrl+K or '/' focuses search bar
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const q = searchId.trim().toLowerCase();
  const instantSuggestions = q.length >= 1
    ? productsList.filter(p => p.name.toLowerCase().includes(q) || String(p.id).includes(q)).slice(0, 7)
    : [];

  const handlePickProduct = (id) => {
    setShowSuggestions(false);
    fetchAnalytics(null, String(id));
  };

  const dropdown = showSuggestions && instantSuggestions.length > 0 && (
    <div
      style={dropdownStyle}
      className={`rounded-2xl shadow-2xl border overflow-hidden
        ${isDark ? 'bg-[#121726] border-white/12' : 'bg-white border-slate-200'}`}
    >
      {instantSuggestions.map((s) => (
        <button
          key={s.id}
          type="button"
          onMouseDown={(e) => { e.preventDefault(); handlePickProduct(s.id); }}
          className={`w-full text-left px-4 py-2.5 border-b last:border-0 flex items-center justify-between transition-colors
            ${isDark ? 'border-white/5 hover:bg-white/5 text-white' : 'border-slate-100 hover:bg-slate-50 text-slate-800'}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md
              ${isDark ? 'bg-white/8 text-cyan-400' : 'bg-indigo-50 text-indigo-600'}`}>
              #{s.id}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{s.name}</p>
              <p className={`text-xs flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <Tag size={10} /> {s.category} · Avg ₹{parseFloat(s.average_price || 0).toFixed(0)}
              </p>
            </div>
          </div>
          <ChevronRight size={15} className="text-slate-400 shrink-0" />
        </button>
      ))}
    </div>
  );

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors
        ${isDark ? 'bg-[#090b10]/90 border-white/8' : 'bg-white/90 border-slate-200/90'}`}
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={clearAnalytics}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
          title={analytics ? 'Back to Market Overview' : 'PricePulse'}
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center text-white transition-transform group-hover:scale-105
              ${isDark ? 'bg-gradient-to-br from-cyan-500 to-indigo-600' : 'bg-gradient-to-br from-indigo-600 to-violet-600'}`}
          >
            <Activity size={18} strokeWidth={2.5} />
          </div>
          <div className="text-left hidden sm:block">
            <span className={`text-base font-black tracking-tight block leading-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
              PricePulse
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-500 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Live
            </span>
          </div>
        </button>

        {/* Center Command Search Bar */}
        <div ref={searchWrapRef} className="flex-1 max-w-xl relative">
          <form onSubmit={(e) => { setShowSuggestions(false); fetchAnalytics(e); }}>
            <Search size={16} className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${isDark ? 'text-slate-400' : 'text-slate-400'}`} />
            <input
              ref={searchInputRef}
              type="text"
              aria-label="Search products"
              value={searchId}
              onChange={(e) => {
                setSearchId(e.target.value);
                setShowSuggestions(true);
                updateDropdownPos();
              }}
              onFocus={() => { setShowSuggestions(true); updateDropdownPos(); }}
              placeholder="Search any product (Dettol, Milk, Atta, #107)..."
              className={`input-field w-full rounded-xl py-2 pl-10 pr-20 text-sm font-medium border transition-colors
                ${isDark
                  ? 'bg-white/6 border-white/10 text-white placeholder-slate-400'
                  : 'bg-slate-100/80 border-slate-200 text-slate-900 placeholder-slate-500 focus:bg-white'
                }`}
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {isSearching && <Loader2 size={14} className="animate-spin text-indigo-500" />}
              {searchId ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={clearAnalytics}
                  className={`p-1 rounded-md ${isDark ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}
                >
                  <X size={13} />
                </button>
              ) : (
                <kbd className={`hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold rounded border
                  ${isDark ? 'bg-white/5 border-white/10 text-slate-400' : 'bg-white border-slate-200 text-slate-400'}`}>
                  Ctrl K
                </kbd>
              )}
            </div>
          </form>
          {ReactDOM.createPortal(dropdown, document.body)}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Recent Searches */}
          <div className="relative">
            <button
              type="button"
              aria-label="Recent Searches"
              onClick={() => setShowHistory(!showHistory)}
              className={`p-2 rounded-xl border transition-colors
                ${isDark
                  ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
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
                  className={`absolute top-full right-0 mt-2 w-64 rounded-2xl border p-2 shadow-2xl z-50
                    ${isDark ? 'bg-[#121726] border-white/10' : 'bg-white border-slate-200'}`}
                >
                  <p className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Recent Searches
                  </p>
                  {recentSearches.length === 0 ? (
                    <p className={`text-xs px-2.5 py-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No recent searches yet.</p>
                  ) : (
                    recentSearches.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => { fetchAnalytics(null, s.id); setShowHistory(false); }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-colors text-left
                          ${isDark ? 'hover:bg-white/5 text-slate-200' : 'hover:bg-slate-50 text-slate-700'}`}
                      >
                        <span className="text-xs font-semibold truncate pr-2">{s.name}</span>
                        <span className="text-[11px] font-mono text-slate-400">#{s.id}</span>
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
            className={`p-2 rounded-xl border transition-colors
              ${isDark
                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-amber-400'
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Primary CTA: Add Price Drawer */}
          <button
            type="button"
            onClick={() => openAddDrawer(analytics)}
            className={`btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm
              ${isDark
                ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span className="hidden sm:inline">Add Price</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
