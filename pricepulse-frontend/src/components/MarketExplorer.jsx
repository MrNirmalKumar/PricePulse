import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Layers, Package, Sparkles, TrendingUp } from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const MarketExplorer = () => {
  const { productsList, isLoadingProducts, fetchAnalytics, setSearchId, theme } = usePrice();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const isDark = theme === 'dark';

  const categories = useMemo(() => {
    const cats = new Set(productsList.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [productsList]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return productsList;
    return productsList.filter((p) => p.category === selectedCategory);
  }, [productsList, selectedCategory]);

  const handleOpenProduct = (id) => {
    setSearchId(String(id));
    fetchAnalytics(null, String(id));
  };

  return (
    <div className="space-y-5">
      {/* Top Hero Strip */}
      <div className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border mb-3
              ${isDark ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400' : 'bg-indigo-50 border-indigo-200 text-indigo-600'}`}
          >
            <Sparkles size={13} /> Live Market Intelligence
          </span>
          <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Explore Real Community Prices
          </h2>
          <p className={`text-sm mt-1.5 max-w-2xl ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Click any tracked product below for instant price analytics, fair range insights, volatility chart, and store-by-store deals.
          </p>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border
                  ${selectedCategory === cat
                    ? isDark
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20'
                    : isDark
                      ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {isLoadingProducts ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-5 h-40 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <Package size={32} className="mx-auto mb-3 text-slate-400" />
          <p className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
            No products found in {selectedCategory}
          </p>
          <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Try another category or add a new price on the left.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((prod) => {
            const avg = parseFloat(prod.average_price || 0);
            const minP = parseFloat(prod.min_price || 0);
            const maxP = parseFloat(prod.max_price || 0);

            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => handleOpenProduct(prod.id)}
                className={`glass-panel card-hover rounded-2xl p-5 text-left group flex flex-col justify-between gap-4 cursor-pointer`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border mb-2
                        ${isDark ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}
                    >
                      <Layers size={10} /> {prod.category}
                    </span>
                    <h3 className={`text-base font-extrabold leading-snug line-clamp-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {prod.name}
                    </h3>
                  </div>
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors border
                      ${isDark
                        ? 'bg-white/5 border-white/10 text-slate-400 group-hover:bg-cyan-500 group-hover:text-slate-950 group-hover:border-cyan-400'
                        : 'bg-indigo-50 border-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white'
                      }`}
                  >
                    <ArrowUpRight size={17} />
                  </div>
                </div>

                <div className={`pt-3.5 border-t flex items-end justify-between gap-3
                  ${isDark ? 'border-white/8' : 'border-slate-200/70'}`}>
                  <div>
                    <p className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Avg Price
                    </p>
                    <p className={`text-2xl font-black font-mono leading-tight ${isDark ? 'text-cyan-400' : 'text-indigo-700'}`}>
                      {avg > 0 ? `₹${avg.toFixed(2)}` : '—'}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className={`text-xs font-semibold flex items-center justify-end gap-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      <TrendingUp size={12} className="text-emerald-500" />
                      {minP > 0 ? `₹${minP.toFixed(0)} – ₹${maxP.toFixed(0)}` : 'New'}
                    </p>
                    <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                      {prod.total_samples} reports · #{prod.id}
                    </p>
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
