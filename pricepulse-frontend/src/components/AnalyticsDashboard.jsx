import React, { useState } from 'react';
import {
  ShieldCheck, Info, Image as ImageIcon, DownloadCloud,
  TrendingDown, Sparkles, Brain, CheckCircle2, Clock, Shield,
  ArrowUpRight, ArrowDownRight, Minus, X, HelpCircle, ArrowLeft, Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrice } from '../context/PriceContext';

const getAISuggestion = (analytics) => {
  const avg = parseFloat(analytics.average_price);
  const minP = parseFloat(analytics.min_price);
  const maxP = parseFloat(analytics.max_price);
  const fairLow = parseFloat(analytics.fair_range?.low || 0);
  const fairHigh = parseFloat(analytics.fair_range?.high || 0);
  const vol = avg > 0 ? ((maxP - minP) / avg) * 100 : 0;

  if (avg <= minP * 1.08 && analytics.total_samples >= 5)
    return {
      Icon: CheckCircle2, label: 'Best Time to Buy', color: 'success',
      detail: `Average is close to the lowest recorded price of ₹${minP.toFixed(0)}.`,
      why: `The community average (₹${avg.toFixed(0)}) is very close to the lowest recorded price (₹${minP.toFixed(0)}), making this an ideal buy right now.`,
    };
  if (avg >= maxP * 0.92 && maxP > minP)
    return {
      Icon: Clock, label: 'Near Peak — Compare Stores', color: 'danger',
      detail: `Average sits near the peak price of ₹${maxP.toFixed(0)}.`,
      why: `The average (₹${avg.toFixed(0)}) is close to the highest recorded price (₹${maxP.toFixed(0)}). Pick a top-ranked cheaper store in the leaderboard below.`,
    };
  if (vol < 10)
    return {
      Icon: Shield, label: 'Stable Market — Safe Buy', color: 'neutral',
      detail: 'Prices are consistent across stores.',
      why: `With only ${vol.toFixed(1)}% variation across shops, this price is stable and predictable.`,
    };
  if (vol > 25)
    return {
      Icon: TrendingDown, label: 'High Spread — Shop Smart', color: 'warning',
      detail: `${vol.toFixed(0)}% price gap detected across stores.`,
      why: `There is a ${vol.toFixed(0)}% gap between ₹${minP.toFixed(0)} and ₹${maxP.toFixed(0)}. Choose one of the cheapest shops below.`,
    };
  if (avg <= fairHigh && avg >= fairLow)
    return {
      Icon: CheckCircle2, label: 'Fair Price — Good Buy', color: 'neutral',
      detail: 'Sitting comfortably within the fair price band.',
      why: `The average (₹${avg.toFixed(0)}) sits inside the fair price range of ₹${fairLow.toFixed(0)} – ₹${fairHigh.toFixed(0)}.`,
    };
  return {
    Icon: Sparkles, label: 'Moderate Market', color: 'neutral',
    detail: 'Price is in the mid range.',
    why: `The average (₹${avg.toFixed(0)}) sits between ₹${minP.toFixed(0)} and ₹${maxP.toFixed(0)}.`,
  };
};

const getTrend = (analytics) => {
  const data = analytics?.raw_data;
  if (!data || data.length < 4) return null;
  const sorted = [...data].sort((a, b) => a.id - b.id);
  const mid = Math.floor(sorted.length / 2);
  const first = sorted.slice(0, mid).reduce((s, r) => s + parseFloat(r.price), 0) / mid;
  const second = sorted.slice(mid).reduce((s, r) => s + parseFloat(r.price), 0) / (sorted.length - mid);
  const pct = ((second - first) / first) * 100;
  if (pct > 2) return { dir: 'up', label: 'Rising', pct, Icon: ArrowUpRight, cls: 'tag-danger' };
  if (pct < -2) return { dir: 'down', label: 'Falling', pct, Icon: ArrowDownRight, cls: 'tag-success' };
  return { dir: 'flat', label: 'Steady', pct, Icon: Minus, cls: 'tag-neutral' };
};

const AI_CLS = {
  success: { wrap: 'bg-emerald-500/8 border-emerald-500/20', text: 'text-emerald-700 dark:text-emerald-400', icon: 'bg-emerald-500/15 border-emerald-500/25' },
  danger: { wrap: 'bg-rose-500/8 border-rose-500/20', text: 'text-rose-700 dark:text-rose-400', icon: 'bg-rose-500/15 border-rose-500/25' },
  warning: { wrap: 'bg-amber-500/8 border-amber-500/20', text: 'text-amber-700 dark:text-amber-400', icon: 'bg-amber-500/15 border-amber-500/25' },
  neutral: { wrap: 'bg-indigo-500/8 border-indigo-500/20', text: 'text-indigo-700 dark:text-indigo-300', icon: 'bg-indigo-500/15 border-indigo-500/25' },
};

const ConfidenceRing = ({ score, isDark }) => {
  const size = 84;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isDark ? '#22d3ee' : '#4f46e5'}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <span className={`absolute text-sm font-black tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
        {score}%
      </span>
    </div>
  );
};

const AnalyticsDashboard = () => {
  const { analytics, searchId, productsList, fetchAnalytics, clearAnalytics, openAddDrawer, IMAGE_BASE, theme } = usePrice();
  const isDark = theme === 'dark';
  const [showWhyModal, setShowWhyModal] = useState(false);

  if (!analytics) return null;

  const handleDownloadPDF = async () => {
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      doc.setFillColor(79, 70, 229); doc.rect(0, 0, pageW, 32, 'F');
      doc.setTextColor(255, 255, 255); doc.setFontSize(22); doc.setFont('helvetica', 'bold');
      doc.text('PRICEPULSE', 14, 18);
      doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(220, 220, 255);
      doc.text('COMMUNITY PRICE REPORT · DEVELOPED BY NIRMAL GUPTA', 14, 26);
      doc.text(`Generated: ${new Date().toLocaleString()}`, pageW - 14, 26, { align: 'right' });
      doc.setTextColor(20, 20, 40); doc.setFontSize(20); doc.setFont('helvetica', 'bold');
      doc.text(analytics.product_name || 'Unknown Product', 14, 50);
      doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 110, 130);
      doc.text(`Product ID: ${analytics.product_id || searchId}`, 14, 58);
      const aiSug = getAISuggestion(analytics);
      const avg = parseFloat(analytics.average_price), minP = parseFloat(analytics.min_price), maxP = parseFloat(analytics.max_price);
      autoTable(doc, {
        startY: 68,
        head: [['Metric', 'Value']],
        body: [
          ['Product', analytics.product_name || 'N/A'],
          ['ID', String(analytics.product_id || searchId)],
          ['Average Price', `INR ${avg.toFixed(2)}`],
          ['Lowest Price', `INR ${minP.toFixed(2)}`],
          ['Highest Price', `INR ${maxP.toFixed(2)}`],
          ['Reports', `${analytics.total_samples}`],
          ['Insight', aiSug.label],
        ],
        headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold', fontSize: 9 },
        bodyStyles: { fontSize: 9, textColor: [40, 40, 60] },
        margin: { left: 14, right: 14 },
      });
      doc.save(`PricePulse_${(analytics.product_name || 'product').replace(/\s+/g, '_')}.pdf`);
    } catch { alert('Could not generate PDF.'); }
  };

  const confidenceScore = Math.min(Math.round((analytics.total_samples / 30) * 100), 100);
  const avg = parseFloat(analytics.average_price);
  const minP = parseFloat(analytics.min_price);
  const maxP = parseFloat(analytics.max_price);
  const vol = avg > 0 ? ((maxP - minP) / avg) * 100 : 0;
  const priceSaving = maxP - avg;
  const savingPct = maxP > 0 ? ((priceSaving / maxP) * 100).toFixed(0) : '0';

  let marketStatus = { text: 'Stable Prices', cls: 'tag-success' };
  if (vol > 20) marketStatus = { text: 'High Variance', cls: 'tag-danger' };
  else if (vol > 10) marketStatus = { text: 'Moderate Spread', cls: 'tag-warning' };

  const aiSug = getAISuggestion(analytics);
  const trend = getTrend(analytics);
  const aiCls = AI_CLS[aiSug.color];
  const TrendIcon = trend?.Icon || Minus;

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={clearAnalytics}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer
              ${isDark
                ? 'bg-[#0f131d] border-white/10 text-slate-200 hover:bg-white/8'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
          >
            <ArrowLeft size={14} /> All Products
          </button>
          <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {analytics.category} · <span className="font-mono">#{analytics.product_id || searchId}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openAddDrawer(analytics)}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border transition-colors cursor-pointer
              ${isDark
                ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25'
                : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
              }`}
          >
            <Plus size={14} /> Report Price
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            aria-label="Download PDF report"
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border transition-colors cursor-pointer
              ${isDark
                ? 'bg-[#0f131d] border-white/10 text-slate-200 hover:bg-white/8'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
          >
            <DownloadCloud size={14} /> Export PDF
          </button>
        </div>
      </div>

      {/* Instant 1-Click Product Switcher Strip */}
      {productsList.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {productsList.map((p) => {
            const isCurrent = String(p.id) === String(analytics.product_id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => fetchAnalytics(null, String(p.id))}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer
                  ${isCurrent
                    ? isDark
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                      : 'bg-slate-900 text-white border-slate-900 font-bold'
                    : isDark
                      ? 'bg-[#0f131d] border-white/8 text-slate-400 hover:text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
              >
                {p.name.split('(')[0].trim()}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Intelligence Bento */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 glass-panel p-6 sm:p-7 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="tag-success text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <ShieldCheck size={13} /> Community Average
                </span>
                {priceSaving > 0 && (
                  <span className="tag-neutral text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <TrendingDown size={13} /> {savingPct}% below peak
                  </span>
                )}
              </div>
              <span className={`${marketStatus.cls} text-xs font-bold px-3 py-1 rounded-full`}>
                {marketStatus.text}
              </span>
            </div>

            <h2 className={`text-2xl sm:text-3xl font-black tracking-tight mb-5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {analytics.product_name}
            </h2>

            <div className="flex items-center gap-4 flex-wrap mb-6">
              <div className="flex items-start gap-1">
                <span className={`text-2xl font-black mt-2 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>₹</span>
                <span className={`price-hero font-black text-5xl sm:text-7xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {avg.toFixed(2)}
                </span>
              </div>

              {trend && (
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${trend.cls}`}>
                  <TrendIcon size={14} />
                  <span>{trend.label}</span>
                  <span className="font-mono opacity-80">
                    {parseFloat(trend.pct) > 0 ? '+' : ''}{parseFloat(trend.pct).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>

            {/* Smart Insight */}
            <div className={`mb-6 flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border ${aiCls.wrap}`}>
              <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border ${aiCls.icon}`}>
                <aiSug.Icon size={17} className={aiCls.text} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold ${aiCls.text}`}>
                  {aiSug.label}
                </p>
                <p className={`text-xs font-medium mt-0.5 opacity-90 ${aiCls.text}`}>
                  {aiSug.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWhyModal(true)}
                className={`shrink-0 flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer ${aiCls.icon} ${aiCls.text}`}
              >
                <HelpCircle size={13} /> Why?
              </button>
            </div>

            {/* Fair Price Spectrum */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Fair Price Band <Info size={12} />
                </span>
                <span className={`text-xs font-mono font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  ₹{parseFloat(analytics.fair_range?.low || 0).toFixed(2)} — ₹{parseFloat(analytics.fair_range?.high || 0).toFixed(2)}
                </span>
              </div>
              <div className={`relative h-2 rounded-full ${isDark ? 'bg-white/10' : 'bg-slate-100'}`}>
                <div
                  className={`absolute inset-y-0 rounded-full ${isDark ? 'bg-cyan-500/40' : 'bg-indigo-200'}`}
                  style={{
                    left: `${Math.max(0, Math.min(100, ((parseFloat(analytics.fair_range?.low || 0) - minP) / (maxP - minP || 1)) * 100))}%`,
                    right: `${Math.max(0, Math.min(100, 100 - ((parseFloat(analytics.fair_range?.high || 0) - minP) / (maxP - minP || 1)) * 100))}%`,
                  }}
                />
                <div
                  className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 shadow
                    ${isDark ? 'bg-cyan-400 border-[#0f131d]' : 'bg-indigo-600 border-white'}`}
                  style={{
                    left: `${maxP === minP ? 50 : Math.max(0, Math.min(100, ((avg - minP) / (maxP - minP)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className={`mt-5 pt-4 border-t flex items-center justify-between text-xs ${isDark ? 'border-white/10 text-slate-400' : 'border-slate-200/80 text-slate-500'}`}>
            <span>Calculated from <strong className={isDark ? 'text-white' : 'text-slate-900'}>{analytics.total_samples} verified store reports</strong></span>
            <span className="font-mono">Range ₹{minP.toFixed(2)} – ₹{maxP.toFixed(2)}</span>
          </div>
        </div>

        {/* Right Summary Stack */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          <div className="glass-panel p-5 rounded-2xl flex items-center justify-between gap-4">
            <div>
              <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Data Confidence
              </p>
              <p className={`text-3xl font-black tabular-nums mt-1 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>
                {confidenceScore}%
              </p>
              <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {analytics.total_samples} of 30 benchmark reports
              </p>
            </div>
            <div className="tooltip-wrap">
              <span className="tooltip-tip">{analytics.total_samples} reports = {confidenceScore}% confidence</span>
              <ConfidenceRing score={confidenceScore} isDark={isDark} />
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 space-y-2.5 flex-1 flex flex-col justify-center">
            {[
              { label: 'Lowest Found', value: minP, cls: 'tag-success' },
              { label: 'Community Avg', value: avg, cls: 'tag-neutral' },
              { label: 'Highest Found', value: maxP, cls: 'tag-danger' },
            ].map(({ label, value, cls }) => (
              <div key={label} className={`flex items-center justify-between px-4 py-3 rounded-xl ${cls}`}>
                <span className="text-xs font-bold">{label}</span>
                <span className="font-mono font-black text-base">₹{parseFloat(value).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {analytics.last_image && (
            <div className="glass-panel rounded-2xl relative overflow-hidden h-32 group">
              <img
                src={`${IMAGE_BASE}${analytics.last_image}`}
                loading="lazy"
                onLoad={(e) => e.currentTarget.classList.add('loaded')}
                className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                alt="Photo proof"
              />
              <div className="absolute bottom-3 left-3">
                <span className={`text-xs font-bold flex items-center gap-1.5 px-3 py-1 rounded-full border
                  ${isDark ? 'bg-black/65 border-white/15 text-slate-100' : 'bg-white/95 border-slate-200 text-slate-800'}`}>
                  <ImageIcon size={12} /> Photo Proof
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Why Modal */}
      <AnimatePresence>
        {showWhyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setShowWhyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl shadow-2xl border overflow-hidden
                ${isDark ? 'bg-[#0f131d] border-white/10' : 'bg-white border-slate-200'}`}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <Brain size={18} className={isDark ? 'text-cyan-400' : 'text-indigo-600'} />
                    <h2 className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {aiSug.label}
                    </h2>
                  </div>
                  <button type="button" onClick={() => setShowWhyModal(false)}
                    className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                    <X size={16} />
                  </button>
                </div>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {aiSug.why}
                </p>
                <div className={`mt-4 pt-3 border-t flex items-center gap-2 text-xs font-medium ${isDark ? 'border-white/10 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
                  <Sparkles size={13} /> Based on {analytics.total_samples} community reports
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AnalyticsDashboard;
