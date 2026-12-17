import React from 'react';
import { Store, MapPin, List } from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const ACCENT = {
  'Best Deal': 'accent-success',
  'Fair': 'accent-neutral',
  'Above Avg': 'accent-warning',
  'High': 'accent-danger',
};

const NodeLedger = () => {
  const { analytics, selectedLocation, setSelectedLocation, theme } = usePrice();
  const isDark = theme === 'dark';

  if (!analytics?.raw_data) return null;

  const locations = ['All Areas', ...new Set(analytics.raw_data.map(i => i.location).filter(Boolean))];
  const filteredItems = selectedLocation === 'All Areas'
    ? analytics.raw_data
    : analytics.raw_data.filter(n => n.location === selectedLocation);

  const avg = parseFloat(analytics.average_price);
  const high = parseFloat(analytics.fair_range?.high || 0);
  const low = parseFloat(analytics.fair_range?.low || 0);

  const getTag = (price) => {
    if (price >= avg * 1.25) return { text: 'High', cls: 'tag-danger' };
    if (price > high) return { text: 'Above Avg', cls: 'tag-warning' };
    if (price < low) return { text: 'Best Deal', cls: 'tag-success' };
    return { text: 'Fair', cls: 'tag-neutral' };
  };

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col h-full max-h-[460px]">
      <div className="flex justify-between items-center mb-4 gap-2 flex-wrap">
        <h2 className={`text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>
          <List size={15} /> Store Leaderboard ({filteredItems.length})
        </h2>

        {locations.length > 2 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {locations.map(loc => (
              <button
                key={loc}
                type="button"
                onClick={() => setSelectedLocation(loc)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg whitespace-nowrap transition-colors border
                  ${selectedLocation === loc
                    ? isDark
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                      : 'bg-indigo-600 text-white border-indigo-600'
                    : isDark
                      ? 'text-slate-400 border-white/10 hover:text-white'
                      : 'text-slate-600 border-slate-200 hover:text-indigo-600 bg-white'
                  }`}
              >
                {loc}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-1">
        {filteredItems.map((shop, idx) => {
          const price = parseFloat(shop.price);
          const tag = getTag(price);
          const accentClass = ACCENT[tag.text] || 'accent-neutral';
          const saving = avg - price;

          return (
            <div
              key={`${shop.id || idx}-${shop.store_name}`}
              className={`flex justify-between items-center px-3.5 py-3 rounded-xl border transition-colors ${accentClass}
                ${isDark
                  ? 'bg-white/3 border-white/8 hover:bg-white/6'
                  : 'bg-slate-50/60 border-slate-200/80 hover:bg-white'
                }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0
                  ${idx === 0
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : isDark ? 'bg-white/6 text-slate-400' : 'bg-slate-200/70 text-slate-600'
                  }`}>
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <p className={`font-bold text-sm truncate flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    <Store size={13} className="text-slate-400 shrink-0" />
                    <span className="truncate">{shop.store_name}</span>
                  </p>
                  <p className={`text-xs flex items-center gap-1 mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <MapPin size={11} /> {shop.location}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 ml-3 flex flex-col items-end gap-1">
                <p className={`font-mono text-base font-black leading-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  ₹{price.toFixed(2)}
                </p>
                <div className="flex items-center gap-1.5">
                  {Math.abs(saving) > 0.5 && (
                    <span className={`text-[11px] font-semibold ${saving > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {saving > 0 ? `Save ₹${saving.toFixed(0)}` : `+₹${Math.abs(saving).toFixed(0)}`}
                    </span>
                  )}
                  <span className={`${tag.cls} px-2 py-0.5 rounded-md text-[11px] font-bold`}>
                    {tag.text}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NodeLedger;
