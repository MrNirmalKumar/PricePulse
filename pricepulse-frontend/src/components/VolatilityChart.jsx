import React, { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { usePrice } from '../context/PriceContext';
import { TrendingUp, TrendingDown, Minus, BarChart2 } from 'lucide-react';

const CustomTooltip = ({ active, payload, isDark }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div
      className={`rounded-2xl px-4 py-3 shadow-2xl border text-left min-w-[150px]
        ${isDark ? 'bg-[#121828] border-white/15' : 'bg-white border-indigo-100'}`}
      style={{ pointerEvents: 'none' }}
    >
      <div className={`text-xs font-bold truncate max-w-[160px] ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
        {d.store}
      </div>
      <div className={`text-[11px] mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{d.location}</div>
      <div className={`text-2xl font-black leading-none ${isDark ? 'text-cyan-400' : 'text-indigo-700'}`}>
        ₹{d.price}
      </div>
      <div className={`mt-1.5 text-xs font-semibold ${d.price < d.avg ? 'text-emerald-500' : d.price > d.avg * 1.15 ? 'text-rose-500' : isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        {d.price < d.avg ? `₹${(d.avg - d.price).toFixed(2)} below avg` : d.price > d.avg * 1.15 ? `₹${(d.price - d.avg).toFixed(2)} above avg` : 'Near average'}
      </div>
    </div>
  );
};

const VolatilityChart = () => {
  const { analytics, theme } = usePrice();
  const isDark = theme === 'dark';

  const { chartData, avg, min, max, volatility, stability, trend } = useMemo(() => {
    if (!analytics?.raw_data?.length) return {};
    const avg = parseFloat(analytics.average_price);
    const min = parseFloat(analytics.min_price);
    const max = parseFloat(analytics.max_price);
    const volatility = avg > 0 ? ((max - min) / avg) * 100 : 0;
    const stability = Math.max(0, 100 - volatility);

    const chartData = [...analytics.raw_data]
      .sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
      .map((item, i) => ({
        index: i + 1,
        price: parseFloat(parseFloat(item.price).toFixed(2)),
        store: item.store_name || 'Unknown',
        location: item.location || '',
        label: `#${i + 1}`,
        avg,
      }));

    const sorted = [...analytics.raw_data].sort((a, b) => a.id - b.id);
    const mid = Math.floor(sorted.length / 2);
    const firstAvg = sorted.slice(0, mid).reduce((s, r) => s + parseFloat(r.price), 0) / (mid || 1);
    const secondAvg = sorted.slice(mid).reduce((s, r) => s + parseFloat(r.price), 0) / ((sorted.length - mid) || 1);
    const trendPct = firstAvg > 0 ? (((secondAvg - firstAvg) / firstAvg) * 100).toFixed(1) : '0.0';
    const trendDir = parseFloat(trendPct) > 1 ? 'up' : parseFloat(trendPct) < -1 ? 'down' : 'flat';
    const trend = { pct: trendPct, dir: trendDir };

    return { chartData, avg, min, max, volatility, stability, trend };
  }, [analytics]);

  if (!analytics || !chartData?.length) return null;

  const lineColor = isDark ? '#22d3ee' : '#4f46e5';
  const TrendIcon = trend?.dir === 'up' ? TrendingUp : trend?.dir === 'down' ? TrendingDown : Minus;
  const trendLabel = trend?.dir === 'up' ? 'Prices Going Up' : trend?.dir === 'down' ? 'Prices Coming Down' : 'Stable';
  const trendCls = trend?.dir === 'up' ? 'tag-danger' : trend?.dir === 'down' ? 'tag-success' : 'tag-neutral';

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col h-full">
      <div className="flex justify-between items-start mb-4 gap-3 flex-wrap">
        <div>
          <p className={`text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 mb-2 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>
            <BarChart2 size={14} /> Price Distribution
          </p>
          <div className="flex items-center gap-2">
            <span className={`${trendCls} flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-lg`}>
              <TrendIcon size={13} /> {trendLabel}
            </span>
            <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border
              ${isDark ? 'border-white/10 text-slate-300' : 'border-slate-200 text-slate-600'}`}>
              {parseFloat(trend?.pct) > 0 ? '+' : ''}{trend?.pct}%
            </span>
          </div>
        </div>

        <div className={`flex gap-4 px-4 py-2.5 rounded-xl border
          ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-right">
            <p className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Spread</p>
            <p className="font-mono text-sm font-black text-rose-500">{volatility.toFixed(1)}%</p>
          </div>
          <div className={`w-px ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />
          <div className="text-right">
            <p className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Consistency</p>
            <p className={`font-mono text-sm font-black ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>
              {stability.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { label: 'Low', val: min, cls: 'tag-success' },
          { label: 'Avg', val: avg, cls: 'tag-neutral' },
          { label: 'High', val: max, cls: 'tag-danger' },
          { label: `${chartData.length} reports`, val: null, plain: true },
        ].map(({ label, val, cls, plain }) => (
          <div key={label}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border
              ${plain
                ? isDark ? 'border-white/10 text-slate-400' : 'border-slate-200 text-slate-500 bg-slate-50'
                : cls
              }`}>
            <span className="opacity-75">{label}</span>
            {val !== null && <span className="font-mono font-black">₹{parseFloat(val).toFixed(0)}</span>}
          </div>
        ))}
      </div>

      <div style={{ height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 6, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={lineColor} stopOpacity={0.35} />
                <stop offset="60%" stopColor={lineColor} stopOpacity={0.1} />
                <stop offset="100%" stopColor={lineColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false}
              stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(99,102,241,0.08)'} />

            <XAxis dataKey="label" axisLine={false} tickLine={false}
              tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b', fontWeight: 600 }}
              interval={Math.max(0, Math.floor(chartData.length / 6) - 1)} dy={8} />

            <YAxis axisLine={false} tickLine={false}
              tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b', fontWeight: 600 }}
              tickFormatter={(v) => `₹${v}`}
              domain={[(d) => Math.max(0, d - d * 0.08), (d) => d + d * 0.08]}
              width={60} />

            <ReferenceLine y={avg} stroke={lineColor} strokeDasharray="5 5" strokeOpacity={0.6} strokeWidth={2} />

            <Tooltip
              content={<CustomTooltip isDark={isDark} />}
              cursor={{ stroke: lineColor, strokeWidth: 1.5, strokeDasharray: '4 4', strokeOpacity: 0.5 }}
            />

            <Area
              type="monotone" dataKey="price"
              stroke={lineColor} strokeWidth={3}
              fillOpacity={1} fill="url(#areaFill)"
              dot={chartData.length <= 20 ? { r: 3.5, fill: lineColor } : false}
              activeDot={{ r: 6, fill: '#fff', stroke: lineColor, strokeWidth: 3 }}
              animationDuration={450}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className={`text-center text-xs font-medium mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
        {chartData.length} store reports · sorted lowest to highest
      </p>
    </div>
  );
};

export default VolatilityChart;
