import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight, Package, FileText, MapPin, Store, ArrowUpDown, Plus,
  LayoutGrid, ListFilter
} from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const MarketExplorer = () => {
  const { productsList, systemStats, searchId, isLoadingProducts, fetchAnalytics, setSearchId, openAddDrawer, theme } = usePrice();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('samples');
  const [viewMode, setViewMode] = useState('grid');
  const isDark = theme === 'dark';

  const categories = useMemo(() => {
    const cats = new Set(productsList.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [productsList]);

  const filtered = useMemo(() => {
    const q = searchId.trim().toLowerCase();
    let base = selectedCategory === 'All'
      ? [...productsList]
      : productsList.filter((p) => p.category === selectedCategory);

    if (q) {
      base = base.filter((p) => p.name.toLowerCase().includes(q) || String(p.id).includes(q) || (p.category || '').toLowerCase().includes(q));
    }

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
  }, [productsList, selectedCategory, sortBy, searchId]);

  const handleOpenProduct = (id) => {
    setSearchId(String(id));
    fetchAnalytics(null, String(id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const kpis = systemStats ? [
    { label: 'Tracked Products', val: systemStats.total_products, Icon: Package, accent: isDark ? 'text-white' : 'text-slate-900' },
    { label: 'Verified Reports', val: systemStats.total_entries, Icon: FileText, accent: isDark ? 'text-cyan-400' : 'text-indigo-600' },
    { label: 'Cities Covered', val: systemStats.total_locations, Icon: MapPin, accent: isDark ? 'text-violet-400' : 'text-violet-600' },
    { label: 'Active Stores', val: systemStats.total_vendors, Icon: Store, accent: isDark ? 'text-emerald-400' : 'text-emerald-600' },
  ] : [];

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      {kpis.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((item) => (
            <div key={item.label} className="glass-panel rounded-2xl px-5 py-4 flex items-center justify-between">
              <div>
                <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{item.label}</p>
                <p className={`text-2xl sm:text-3xl font-black tabular-nums mt-1 ${item.accent}`}>{item.val}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border
                ${isDark ? 'bg-white/5 border-white/8 text-slate-300' : 'bg-slate-50 border-slate-200/80 text-slate-500'}`}>
                <item.Icon size={18} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Market Overview
          </h2>
          <p className={`text-sm mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {searchId.trim()
              ? `Showing ${filtered.length} matching products for "${searchId.trim()}"`
              : 'Click any product to open full price analytics, distribution curve, and store rankings.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Category Segmented Control */}
          <div className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border
            ${isDark ? 'bg-[#0f131d] border-white/10' : 'bg-slate-100 border-slate-200/80'}`}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer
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

          {/* Sort */}
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold
            ${isDark ? 'bg-[#0f131d] border-white/10 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
            <ArrowUpDown size={13} className="text-slate-400" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent outline-none cursor-pointer font-semibold"
            >
              <option value="samples" className={isDark ? 'bg-[#0f131d]' : ''}>Most Reported</option>
              <option value="low" className={isDark ? 'bg-[#0f131d]' : ''}>Lowest Avg</option>
              <option value="high" className={isDark ? 'bg-[#0f131d]' : ''}>Highest Avg</option>
              <option value="spread" className={isDark ? 'bg-[#0f131d]' : ''}>Highest Spread</option>
            </select>
          </div>

          {/* View Switcher */}
          <div className={`inline-flex items-center p-1 rounded-xl border
            ${isDark ? 'bg-[#0f131d] border-white/10' : 'bg-white border-slate-200'}`}>
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer
                ${viewMode === 'grid'
                  ? isDark ? 'bg-white/12 text-white' : 'bg-slate-100 text-slate-900'
                  : 'text-slate-400 hover:text-slate-600'
                }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              aria-label="Table view"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer
                ${viewMode === 'table'
                  ? isDark ? 'bg-white/12 text-white' : 'bg-slate-100 text-slate-900'
                  : 'text-slate-400 hover:text-slate-600'
                }`}
            >
              <ListFilter size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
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
            No matching products found
          </p>
          <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Submit the first price report for this item to track it live.
          </p>
          <button
            type="button"
            onClick={() => openAddDrawer(searchId.trim() ? { name: searchId.trim() } : null)}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Plus size={14} /> Add Price Report
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b text-[11px] font-bold uppercase tracking-wider
                  ${isDark ? 'border-white/8 text-slate-400 bg-white/3' : 'border-slate-200 text-slate-500 bg-slate-50/80'}`}>
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4 text-right">Lowest</th>
                  <th className="py-3.5 px-4 text-right">Average</th>
                  <th className="py-3.5 px-4 text-right">Highest</th>
                  <th className="py-3.5 px-4 text-right">Reports</th>
                  <th className="py-3.5 px-5 text-right"></th>
                </tr>
              </thead>
              <tbody className={`divide-y text-sm ${isDark ? 'divide-white/6' : 'divide-slate-100'}`}>
                {filtered.map((prod) => (
                  <tr
                    key={prod.id}
                    onClick={() => handleOpenProduct(prod.id)}
                    className={`cursor-pointer transition-colors group
                      ${isDark ? 'hover:bg-white/4' : 'hover:bg-slate-50/90'}`}
                  >
                    <td className="py-3.5 px-5 font-bold">
                      <span className={isDark ? 'text-white' : 'text-slate-900'}>{prod.name}</span>
                      <span className="ml-2 text-xs font-mono font-normal text-slate-400">#{prod.id}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border
                        ${isDark ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-100 border-slate-200/80 text-slate-600'}`}>
                        {prod.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      ₹{parseFloat(prod.min_price || 0).toFixed(2)}
                    </td>
                    <td className={`py-3.5 px-4 text-right font-mono font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      ₹{parseFloat(prod.average_price || 0).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-rose-600 dark:text-rose-400 font-semibold">
                      ₹{parseFloat(prod.max_price || 0).toFixed(2)}
                    </td>
                    <td className={`py-3.5 px-4 text-right tabular-nums ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {prod.total_samples}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <ArrowUpRight size={16} className="inline-block text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-cyan-400 transition-colors" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border
                      ${isDark ? 'bg-white/5 border-white/8 text-slate-300' : 'bg-slate-100 border-slate-200/70 text-slate-600'}`}>
                      {prod.category}
                    </span>
                    <span className={`text-xs font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                      #{prod.id}
                    </span>
                  </div>

                  <h3 className={`text-[15px] font-bold leading-snug line-clamp-2 min-h-[2.6rem] ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {prod.name}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className={`text-[11px] font-semibold block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Community Avg
                      </span>
                      <span className={`text-2xl font-black tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {avg > 0 ? `₹${avg.toFixed(2)}` : '—'}
                      </span>
                    </div>
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors border
                      ${isDark
                        ? 'bg-white/5 border-white/8 text-slate-400 group-hover:bg-cyan-500 group-hover:text-slate-950 group-hover:border-cyan-400'
                        : 'bg-slate-50 border-slate-200 text-slate-500 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600'
                      }`}>
                      <ArrowUpRight size={15} />
                    </span>
                  </div>

                  {/* Clean Restrained Range Track */}
                  <div>
                    <div className={`relative h-1.5 rounded-full ${isDark ? 'bg-white/10' : 'bg-slate-100'}`}>
                      <div
                        className={`absolute inset-y-0 left-0 rounded-full ${isDark ? 'bg-cyan-500/35' : 'bg-indigo-200'}`}
                        style={{ width: `${posPct}%` }}
                      />
                      <span
                        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border-2 shadow-sm
                          ${isDark ? 'bg-cyan-400 border-[#0f131d]' : 'bg-indigo-600 border-white'}`}
                        style={{ left: `${posPct}%` }}
                      />
                    </div>
                    <div className={`flex items-center justify-between text-[11px] tabular-nums mt-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      <span>₹{minP.toFixed(0)}</span>
                      <span>{prod.total_samples} reports</span>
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
