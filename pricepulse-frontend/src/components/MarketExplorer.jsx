import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight, Package, FileText, MapPin, Store, ArrowUpDown, Plus
} from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const MarketExplorer = () => {
  const { productsList, systemStats, isLoadingProducts, fetchAnalytics, setSearchId, openAddDrawer, theme } = usePrice();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('samples');
  const isDark = theme === 'dark';

  const categories = useMemo(() => {
    const cats = new Set(productsList.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [productsList]);

  const filtered = useMemo(() => {
    const base = selectedCategory === 'All'
      ? [...productsList]
      : productsList.filter((p) => p.category === selectedCategory);

    if (sortBy === 'low') return base.sort((a, b) => parseFloat(a.average_price || 0) - parseFloat(b.average_price || 0));
    if (sortBy === 'high') return base.sort((a, b) => parseFloat(b.average_price || 0) - parseFloat(a.average_price || 0));
    if (sortBy === 'spread') {
      return base.sort((a, b) => {
        const sA = parseFloat(a.max_price || 0) - parseFloat(a.min_price || 0);
        const sB = parseFloat(b.max_price || 0) - parseFloat(b.min_price || 0);
        return sB - sA;
      });
    }
    return base.sort((a, b) => Number(b.total_samples || 0) - Number(a.total_samples || 0));
  }, [productsList, selectedCategory, sortBy]);

  const handleOpenProduct = (id) => {
    setSearchId(String(id));
    fetchAnalytics(null, String(id));
  };

  const kpis = systemStats ? [
    { label: 'Tracked Products', val: systemStats.total_products, Icon: Package, accent: isDark ? 'text-white' : 'text-slate-900' },
    { label: 'Verified Reports', val: systemStats.total_entries, Icon: FileText, accent: isDark ? 'text-cyan-400' : 'text-indigo-600' },
    { label: 'Cities Covered', val: systemStats.total_locations, Icon: MapPin, accent: isDark ? 'text-violet-400' : 'text-violet-600' },
    { label: 'Active Stores', val: systemStats.total_vendors, Icon: Store, accent: isDark ? 'text-emerald-400' : 'text-emerald-600' },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Top 4-Card KPI Strip */}
      {kpis.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((item) => (
            <div key={item.label} className="glass-panel rounded-2xl px-5 py-4 flex items-center justify-between">
              <div>
                <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{item.label}</p>
                <p className={`text-2xl sm:text-3xl font-black font-mono mt-1 ${item.accent}`}>{item.val}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border
                ${isDark ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                <item.Icon size={18} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar: Heading + Category Tabs + Sort */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Live Market Directory
          </h2>
          <p className={`text-sm mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Select any product to inspect real-time price distribution, fair range, and store rankings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Category Segmented Control */}
          <div className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border
            ${isDark ? 'bg-[#111521] border-white/10' : 'bg-slate-100/90 border-slate-200'}`}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors
                  ${selectedCategory === cat
                    ? isDark
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : 'bg-white text-slate-900 shadow-sm'
                    : isDark
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort Select */}
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold
            ${isDark ? 'bg-[#111521] border-white/10 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
            <ArrowUpDown size={13} className="text-slate-400" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent outline-none cursor-pointer font-semibold"
            >
              <option value="samples" className={isDark ? 'bg-[#111521]' : ''}>Most Reported</option>
              <option value="low" className={isDark ? 'bg-[#111521]' : ''}>Price: Low to High</option>
              <option value="high" className={isDark ? 'bg-[#111521]' : ''}>Price: High to Low</option>
              <option value="spread" className={isDark ? 'bg-[#111521]' : ''}>Highest Spread</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {isLoadingProducts ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-5 h-44 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <Package size={32} className="mx-auto mb-3 text-slate-400" />
          <p className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            No products in {selectedCategory}
          </p>
          <button
            type="button"
            onClick={() => openAddDrawer()}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Plus size={14} /> Add First Price
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((prod) => {
            const avg = parseFloat(prod.average_price || 0);
            const minP = parseFloat(prod.min_price || 0);
            const maxP = parseFloat(prod.max_price || 0);
            const posPct = maxP > minP ? Math.max(8, Math.min(92, ((avg - minP) / (maxP - minP)) * 100)) : 50;

            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => handleOpenProduct(prod.id)}
                className="glass-panel card-hover rounded-2xl p-5 text-left group flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border
                      ${isDark ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-100 border-slate-200/80 text-slate-600'}`}>
                      {prod.category}
                    </span>
                    <span className={`text-xs font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                      #{prod.id}
                    </span>
                  </div>

                  <h3 className={`text-base font-bold leading-snug line-clamp-2 min-h-[2.75rem] ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {prod.name}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className={`text-[11px] font-semibold uppercase tracking-wider block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Community Avg
                      </span>
                      <span className={`text-2xl font-black font-mono ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {avg > 0 ? `₹${avg.toFixed(2)}` : '—'}
                      </span>
                    </div>
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors border
                      ${isDark
                        ? 'bg-white/5 border-white/10 text-slate-400 group-hover:bg-cyan-500 group-hover:text-slate-950 group-hover:border-cyan-400'
                        : 'bg-slate-50 border-slate-200 text-slate-500 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600'
                      }`}>
                      <ArrowUpRight size={15} />
                    </span>
                  </div>

                  {/* Mini Range Spectrum */}
                  <div>
                    <div className={`relative h-1.5 rounded-full ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}>
                      <div
                        className="absolute inset-y-0 left-0 right-0 rounded-full opacity-60"
                        style={{ background: 'linear-gradient(90deg, #10b981, #f59e0b, #ef4444)' }}
                      />
                      <span
                        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border-2 border-white shadow
                          ${isDark ? 'bg-cyan-400' : 'bg-indigo-600'}`}
                        style={{ left: `${posPct}%` }}
                      />
                    </div>
                    <div className={`flex items-center justify-between text-[11px] font-mono mt-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      <span>₹{minP.toFixed(0)}</span>
                      <span className="font-sans font-medium">{prod.total_samples} reports</span>
                      <span>₹{maxP.toFixed(0)}</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MarketExplorer;
