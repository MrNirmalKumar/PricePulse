import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, Loader2, Tag, History, ChevronRight, LayoutGrid } from 'lucide-react';
import { usePrice } from '../context/PriceContext';
import axios from 'axios';

const QueryEngine = () => {
  const {
    searchId, setSearchId, fetchAnalytics, clearAnalytics,
    isSearching, analytics, recentSearches, productsList, IMAGE_BASE, theme
  } = usePrice();
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const isDark = theme === 'dark';

  const updateDropdownPosition = () => {
    if (!inputRef.current) return;
    const rect = inputRef.current.getBoundingClientRect();
    setDropdownStyle({ position: 'fixed', top: rect.bottom + 6, left: rect.left, width: rect.width, zIndex: 99999 });
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (showSuggestions) {
      updateDropdownPosition();
      window.addEventListener('scroll', updateDropdownPosition, true);
      window.addEventListener('resize', updateDropdownPosition);
      return () => {
        window.removeEventListener('scroll', updateDropdownPosition, true);
        window.removeEventListener('resize', updateDropdownPosition);
      };
    }
  }, [showSuggestions]);

  useEffect(() => {
    const q = searchId?.trim();
    if (!q || q.length < 2) return;
    const t = setTimeout(async () => {
      try {
        const res = await axios.get(`${IMAGE_BASE}/api/suggestions?q=${encodeURIComponent(q)}`);
        setSuggestions(res.data);
      } catch { /* silent */ }
    }, 180);
    return () => clearTimeout(t);
  }, [searchId, IMAGE_BASE]);

  const handleSuggestionClick = (id) => {
    setSearchId(id.toString());
    setShowSuggestions(false);
    fetchAnalytics(null, id.toString());
  };

  const quickPicks = productsList.slice(0, 5);

  const dropdown = (
    <AnimatePresence>
      {showSuggestions && suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.12 }}
          style={dropdownStyle}
          className={`rounded-2xl shadow-2xl overflow-hidden border
            ${isDark ? 'bg-[#111625] border-white/10' : 'bg-white border-indigo-100'}`}
        >
          {suggestions.map((sugg) => (
            <button
              key={sugg.id}
              type="button"
              aria-label={`Suggest: ${sugg.name}`}
              onMouseDown={(e) => { e.preventDefault(); handleSuggestionClick(sugg.id); }}
              className={`w-full text-left px-4 py-3 border-b last:border-0 flex items-center justify-between group transition-colors
                ${isDark
                  ? 'border-white/5 hover:bg-white/5 text-white'
                  : 'border-slate-100 hover:bg-indigo-50 text-slate-800'
                }`}
            >
              <div>
                <p className="text-sm font-semibold">{sugg.name}</p>
                <p className={`text-xs flex items-center gap-1 mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  <Tag size={10} /> {sugg.category} · #{sugg.id}
                </p>
              </div>
              <ChevronRight size={15} className={`group-hover:translate-x-0.5 transition-transform ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="space-y-4">
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3.5">
          <p className={`text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>
            <Search size={14} /> Search Products
          </p>
          {analytics && (
            <button
              type="button"
              onClick={clearAnalytics}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors
                ${isDark
                  ? 'border-white/10 text-slate-300 hover:bg-white/10'
                  : 'border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'
                }`}
            >
              <LayoutGrid size={12} /> All Products
            </button>
          )}
        </div>

        <div ref={wrapperRef} className="relative">
          <form onSubmit={(e) => { setShowSuggestions(false); fetchAnalytics(e); }} className="relative">
            <input
              ref={inputRef}
              type="text"
              aria-label="Search by name or ID"
              value={searchId}
              onChange={(e) => {
                const val = e.target.value;
                setSearchId(val);
                if (val.trim().length < 2) {
                  setSuggestions([]);
                  setShowSuggestions(false);
                } else {
                  setShowSuggestions(true);
                  updateDropdownPosition();
                }
              }}
              onFocus={() => { if (suggestions.length > 0) { setShowSuggestions(true); updateDropdownPosition(); } }}
              placeholder="Search e.g. Dettol, Milk, 107..."
              className={`input-field w-full rounded-xl py-3.5 pl-4 pr-14 outline-none text-sm font-medium transition-all
                ${isDark
                  ? 'bg-white/5 border border-white/12 text-white placeholder-slate-500'
                  : 'bg-white border border-slate-200 text-slate-800 placeholder-slate-400 shadow-sm'
                }`}
            />
            <button
              type="submit"
              aria-label="Submit search"
              disabled={isSearching}
              className={`absolute right-2 top-2 bottom-2 aspect-square text-white rounded-lg flex items-center justify-center transition-all shadow-md disabled:opacity-50
                ${isDark
                  ? 'bg-gradient-to-br from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500'
                  : 'bg-gradient-to-br from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500'
                }`}
            >
              {isSearching ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} strokeWidth={2.5} />}
            </button>
          </form>
          {ReactDOM.createPortal(dropdown, document.body)}
        </div>

        {/* Quick-Pick Products */}
        {quickPicks.length > 0 && (
          <div className="mt-4">
            <p className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Popular Products
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickPicks.map((p) => {
                const isActive = String(analytics?.product_id) === String(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSuggestionClick(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border
                      ${isActive
                        ? isDark
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                          : 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                        : isDark
                          ? 'bg-white/5 border-white/10 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                      }`}
                  >
                    {p.name.split('(')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent searches */}
        {recentSearches.length > 0 && (
          <div className="mt-3.5 pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold mr-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              <History size={12} /> Recent:
            </span>
            {recentSearches.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSuggestionClick(s.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors border
                  ${isDark
                    ? 'bg-white/4 border-white/10 text-slate-300 hover:border-cyan-500/40'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
              >
                {s.name.split('(')[0].trim()}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active Product Pill */}
      {analytics && (
        <div className="glass-panel rounded-xl px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className={`text-[11px] font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <Tag size={11} /> Selected Product
            </p>
            <p className={`font-bold text-sm truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {analytics.product_name}
              <span className={`font-mono text-xs ml-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                #{analytics.product_id || searchId}
              </span>
            </p>
          </div>
          <span className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 border
            ${isDark
              ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400'
              : 'bg-indigo-50 border-indigo-200 text-indigo-600'
            }`}>
            {analytics.category || 'General'}
          </span>
        </div>
      )}
    </div>
  );
};

export default QueryEngine;
