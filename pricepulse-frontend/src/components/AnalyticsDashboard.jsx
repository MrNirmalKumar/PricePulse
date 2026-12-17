import React, { useState } from 'react';
import {
  ShieldCheck, Info, Image as ImageIcon, DownloadCloud,
  TrendingDown, TrendingUp, Sparkles, Brain,
  ArrowUpRight, ArrowDownRight, Minus, X, HelpCircle
} from 'lucide-react';
import { PieChart, Pie, Cell } from 'recharts';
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
      emoji: '🎯', label: 'Best Time to Buy', color: 'success',
      detail: `Price is near its lowest recorded value of ₹${minP.toFixed(0)}.`,
      why: `The community average (₹${avg.toFixed(0)}) is very close to the lowest recorded price (₹${minP.toFixed(0)}), which means this is a great deal right now.`,
    };
  if (avg >= maxP * 0.92 && maxP > minP)
    return {
      emoji: '⏳', label: 'Wait for Better Price', color: 'danger',
      detail: `Currently near peak price of ₹${maxP.toFixed(0)}.`,
      why: `The community average (₹${avg.toFixed(0)}) is close to the highest recorded price (₹${maxP.toFixed(0)}). Check cheaper stores in the list or wait for a price drop.`,
    };
  if (vol < 10)
    return {
      emoji: '✅', label: 'Stable — Safe to Buy', color: 'neutral',
      detail: 'Market price is consistent across shops.',
      why: `With only ${vol.toFixed(1)}% price variation across shops, this market is stable and predictable.`,
    };
  if (vol > 25)
    return {
      emoji: '📉', label: 'High Spread — Compare Stores', color: 'warning',
      detail: `${vol.toFixed(0)}% variance across stores detected.`,
      why: `There is a ${vol.toFixed(0)}% gap between the cheapest (₹${minP.toFixed(0)}) and costliest (₹${maxP.toFixed(0)}) reports. Pick one of the lower-priced stores below.`,
    };
  if (avg <= fairHigh && avg >= fairLow)
    return {
      emoji: '👍', label: 'Fair Deal — Good Buy', color: 'neutral',
      detail: 'Within the fair price range.',
      why: `The average (₹${avg.toFixed(0)}) falls comfortably inside the fair price range of ₹${fairLow.toFixed(0)} – ₹${fairHigh.toFixed(0)}.`,
    };
  return {
    emoji: '📊', label: 'Moderate Market', color: 'neutral',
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
  if (pct > 2) return { dir: 'up', label: 'Rising', pct, Icon: ArrowUpRight, cls: 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25 text-rose-600 dark:text-rose-400' };
  if (pct < -2) return { dir: 'down', label: 'Falling', pct, Icon: ArrowDownRight, cls: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-600 dark:text-emerald-400' };
  return { dir: 'flat', label: 'Steady', pct, Icon: Minus, cls: 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/25 text-indigo-600 dark:text-indigo-400' };
};

const AI_CLS = {
  success: { wrap: 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-500/20', text: 'text-emerald-700 dark:text-emerald-400', icon: 'bg-emerald-100 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/25' },
  danger: { wrap: 'bg-rose-50/80 dark:bg-rose-500/10 border-rose-200/80 dark:border-rose-500/20', text: 'text-rose-700 dark:text-rose-400', icon: 'bg-rose-100 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/25' },
  warning: { wrap: 'bg-amber-50/80 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/20', text: 'text-amber-700 dark:text-amber-400', icon: 'bg-amber-100 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/25' },
  neutral: { wrap: 'bg-indigo-50/80 dark:bg-indigo-500/10 border-indigo-200/80 dark:border-indigo-500/20', text: 'text-indigo-700 dark:text-indigo-400', icon: 'bg-indigo-100 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/25' },
};

const AnalyticsDashboard = () => {
  const { analytics, searchId, IMAGE_BASE, theme } = usePrice();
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
      doc.setFillColor(99, 102, 241); doc.rect(0, 0, pageW, 32, 'F');
      doc.setFillColor(79, 70, 229); doc.rect(0, 26, pageW, 6, 'F');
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
      doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.setTextColor(79, 70, 229);
      doc.text(`Insight: ${aiSug.label}`, 14, 70);
      const avg = parseFloat(analytics.average_price), minP = parseFloat(analytics.min_price), maxP = parseFloat(analytics.max_price);
      const kpiY = 80, kpiH = 22, kpiW = (pageW - 28 - 6) / 3;
      [{ label: 'AVERAGE PRICE', value: `INR ${avg.toFixed(2)}`, accent: [99, 102, 241] },
        { label: 'LOWEST PRICE', value: `INR ${minP.toFixed(2)}`, accent: [16, 185, 129] },
        { label: 'HIGHEST PRICE', value: `INR ${maxP.toFixed(2)}`, accent: [239, 68, 68] }]
        .forEach((k, i) => {
          const x = 14 + i * (kpiW + 3);
          doc.setFillColor(...k.accent); doc.roundedRect(x, kpiY, kpiW, kpiH, 3, 3, 'F');
          doc.setTextColor(255, 255, 255); doc.setFontSize(7); doc.setFont('helvetica', 'bold');
          doc.text(k.label, x + kpiW / 2, kpiY + 7, { align: 'center' });
          doc.setFontSize(11); doc.text(k.value, x + kpiW / 2, kpiY + 16, { align: 'center' });
        });
      autoTable(doc, {
        startY: kpiY + kpiH + 10,
        head: [['Detail', 'Value']],
        body: [
          ['Product', analytics.product_name || 'N/A'],
          ['ID', String(analytics.product_id || searchId)],
          ['Average', `INR ${avg.toFixed(2)}`],
          ['Lowest', `INR ${minP.toFixed(2)}`],
          ['Highest', `INR ${maxP.toFixed(2)}`],
          ['Reports', `${analytics.total_samples}`],
          ['Insight', aiSug.label],
        ],
        headStyles: { fillColor: [99, 102, 241], textColor: 255, fontStyle: 'bold', fontSize: 9 },
        bodyStyles: { fontSize: 9, textColor: [40, 40, 60] },
        alternateRowStyles: { fillColor: [240, 242, 255] },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 75 } },
        margin: { left: 14, right: 14 },
      });
      doc.save(`PricePulse_${(analytics.product_name || 'product').replace(/\s+/g, '_')}.pdf`);
    } catch { alert('Could not generate PDF.'); }
  };

  const confidenceScore = Math.min(Math.round((analytics.total_samples / 30) * 100), 100);
  const PIE_COLORS = isDark ? ['#22d3ee', '#1e293b'] : ['#6366f1', '#e0e7ff'];
  const pieData = [{ value: confidenceScore }, { value: 100 - confidenceScore }];
  const avg = parseFloat(analytics.average_price);
  const minP = parseFloat(analytics.min_price);
  const maxP = parseFloat(analytics.max_price);
  const vol = avg > 0 ? ((maxP - minP) / avg) * 100 : 0;
  const priceSaving = maxP - avg;
  const savingPct = maxP > 0 ? ((priceSaving / maxP) * 100).toFixed(0) : '0';

  let marketStatus = { text: '🟢 Stable Prices', cls: 'tag-success' };
  if (vol > 20) marketStatus = { text: '🔴 High Variance', cls: 'tag-danger' };
  else if (vol > 10) marketStatus = { text: '🟡 Moderate Spread', cls: 'tag-warning' };

  const aiSug = getAISuggestion(analytics);
  const trend = getTrend(analytics);
  const aiCls = AI_CLS[aiSug.color];
  const TrendIcon = trend?.Icon || Minus;

  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Main Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="xl:col-span-8 glass-panel p-6 sm:p-7 rounded-2xl relative overflow-hidden flex flex-col justify-between"
        >
          <div>
            {/* Top badges */}
            <div className="flex justify-between items-start mb-5 flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="tag-success text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <ShieldCheck size={13} /> Community Average
                </span>
                {priceSaving > 0 && (
                  <span className="tag-neutral text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
                    <TrendingDown size={13} /> {savingPct}% below peak
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-mono font-bold px-3 py-1.5 rounded-xl border
                  ${isDark ? 'text-slate-300 border-white/10 bg-white/5' : 'text-slate-600 border-slate-200 bg-slate-50'}`}>
                  ID #{analytics.product_id || searchId}
                </span>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  aria-label="Download PDF report"
                  className={`btn-primary flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-xl border
                    ${isDark
                      ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500 hover:text-white'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-600 hover:text-white'
                    }`}
                >
                  <DownloadCloud size={14} /> Export PDF
                </button>
              </div>
            </div>

            {/* Category + Name */}
            <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>
              {analytics.category || 'Product'}
            </p>
            <h2 className={`text-2xl sm:text-3xl font-black tracking-tight mb-5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {analytics.product_name}
            </h2>

            {/* Hero Price + Trend */}
            <div className="mb-6">
              <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Average Market Price
              </p>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-start gap-1.5">
                  <span className={`text-3xl font-black mt-2 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>₹</span>
                  <span className={`price-hero font-black text-6xl sm:text-7xl ${isDark ? 'text-white price-glow-dark' : 'text-indigo-950 price-glow-light'}`}>
                    {avg.toFixed(2)}
                  </span>
                </div>

                {trend && (
                  <div className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-extrabold ${trend.cls}`}>
                    <TrendIcon size={15} />
                    <span>{trend.label}</span>
                    <span className="font-mono opacity-75">
                      {parseFloat(trend.pct) > 0 ? '+' : ''}{parseFloat(trend.pct).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* AI Insight Banner */}
            <div className={`mb-6 flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border ${aiCls.wrap}`}>
              <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border ${aiCls.icon}`}>
                <Brain size={18} className={aiCls.text} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[11px] font-extrabold uppercase tracking-wider opacity-75 ${aiCls.text}`}>
                    Smart Insight ·
                  </span>
                  <span className={`text-sm font-black ${aiCls.text}`}>
                    {aiSug.emoji} {aiSug.label}
                  </span>
                </div>
                <p className={`text-xs font-medium mt-0.5 opacity-85 ${aiCls.text}`}>
                  {aiSug.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWhyModal(true)}
                className={`shrink-0 flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-transform hover:scale-105
                  ${aiCls.icon} ${aiCls.text}`}
              >
                <HelpCircle size={13} /> Why?
              </button>
            </div>

            {/* Fair Price Range */}
            <div className="mb-5">
              <p className={`text-xs font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Fair Price Range <Info size={12} />
              </p>
              <div className={`relative h-3 rounded-full mb-3 ${isDark ? 'bg-white/10' : 'bg-slate-200/80'}`}>
                <div
                  className="absolute inset-y-0 rounded-full"
                  style={{
                    left: `${Math.max(0, Math.min(100, ((parseFloat(analytics.fair_range?.low || 0) - minP) / (maxP - minP || 1)) * 100))}%`,
                    right: `${Math.max(0, Math.min(100, 100 - ((parseFloat(analytics.fair_range?.high || 0) - minP) / (maxP - minP || 1)) * 100))}%`,
                    background: 'linear-gradient(90deg, #10b981 0%, #84cc16 35%, #f59e0b 65%, #ef4444 100%)',
                  }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md"
                  style={{
                    left: `${maxP === minP ? 50 : Math.max(0, Math.min(100, ((avg - minP) / (maxP - minP)) * 100))}%`,
                    background: isDark ? '#22d3ee' : '#4f46e5',
                  }}
                />
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border
                  ${isDark ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
                  <TrendingDown size={13} /> ₹{parseFloat(analytics.fair_range?.low || 0).toFixed(2)} <span className="opacity-70 font-medium">low</span>
                </div>
                <span className={isDark ? 'text-slate-600' : 'text-slate-400'}>—</span>
                <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border
                  ${isDark ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-600'}`}>
                  <TrendingUp size={13} /> ₹{parseFloat(analytics.fair_range?.high || 0).toFixed(2)} <span className="opacity-70 font-medium">high</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`pt-4 border-t flex items-center justify-between gap-3 flex-wrap ${isDark ? 'border-white/10' : 'border-slate-200/70'}`}>
            <p className={`text-xs font-medium flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              <span className={`w-2 h-2 rounded-full ${isDark ? 'bg-cyan-400' : 'bg-indigo-500'}`} />
              Based on <strong>{analytics.total_samples} verified reports</strong>
            </p>
            <span className={`${marketStatus.cls} text-xs font-bold px-3 py-1 rounded-full`}>
              {marketStatus.text}
            </span>
          </div>
        </motion.div>

        {/* Right Summary Column */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          {/* Confidence Ring */}
          <div className="glass-panel p-5 rounded-2xl flex items-center justify-between gap-4">
            <div>
              <p className={`text-xs font-extrabold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Data Confidence
              </p>
              <p className={`text-3xl font-black mt-1 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>
                {confidenceScore}%
              </p>
              <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {analytics.total_samples} of 30 target reports
              </p>
            </div>
            <div className="tooltip-wrap relative shrink-0" style={{ width: 96, height: 96 }}>
              <span className="tooltip-tip">{analytics.total_samples} reports = {confidenceScore}% confidence</span>
              <PieChart width={96} height={96}>
                <Pie data={pieData} cx={48} cy={48} innerRadius={29} outerRadius={44} dataKey="value" startAngle={90} endAngle={-270} stroke="none">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % 2]} />)}
                </Pie>
              </PieChart>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>{confidenceScore}%</span>
              </div>
            </div>
          </div>

          {/* Min / Avg / Max */}
          <div className="glass-panel rounded-2xl p-4 space-y-2.5">
            {[
              { label: 'Lowest Found', value: minP, cls: 'tag-success' },
              { label: 'Community Avg', value: avg, cls: 'tag-neutral' },
              { label: 'Highest Found', value: maxP, cls: 'tag-danger' },
            ].map(({ label, value, cls }) => (
              <div key={label} className={`flex items-center justify-between px-4 py-3 rounded-xl ${cls}`}>
                <span className="text-xs font-bold uppercase tracking-wide">{label}</span>
                <span className="font-mono font-black text-base">₹{parseFloat(value).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Photo Proof */}
          <div className="flex-1 min-h-[120px]">
            {analytics.last_image ? (
              <div className="glass-panel rounded-2xl relative overflow-hidden h-full min-h-[120px] group">
                <img
                  src={`${IMAGE_BASE}${analytics.last_image}`}
                  loading="lazy"
                  onLoad={(e) => e.currentTarget.classList.add('loaded')}
                  className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
                  alt="Photo proof"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${isDark ? 'from-[#0b0f1c]/90 via-transparent' : 'from-white/90 via-transparent'} to-transparent`} />
                <div className="absolute bottom-3 left-3">
                  <span className={`text-xs font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-full border
                    ${isDark ? 'bg-black/50 border-white/15 text-slate-200' : 'bg-white/90 border-slate-200 text-slate-700'}`}>
                    <ImageIcon size={12} className={isDark ? 'text-cyan-400' : 'text-indigo-600'} /> Photo Proof
                  </span>
                </div>
              </div>
            ) : (
              <div className={`rounded-2xl border-2 border-dashed flex flex-col items-center justify-center h-full min-h-[120px]
                ${isDark ? 'border-white/10 bg-white/3' : 'border-slate-200 bg-slate-50'}`}>
                <ImageIcon size={20} className={isDark ? 'text-slate-600' : 'text-slate-400'} />
                <p className={`text-xs font-medium mt-1.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>No photo attached yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Why Modal */}
      <AnimatePresence>
        {showWhyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowWhyModal(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl shadow-2xl border overflow-hidden
                ${isDark ? 'bg-[#0f1422] border-white/10' : 'bg-white border-slate-200'}`}
            >
              <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500" />
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${aiCls.icon}`}>
                      <Brain size={18} className={aiCls.text} />
                    </div>
                    <div>
                      <p className={`text-[11px] font-bold uppercase tracking-wider opacity-75 ${aiCls.text}`}>Market Reasoning</p>
                      <h2 className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {aiSug.emoji} {aiSug.label}
                      </h2>
                    </div>
                  </div>
                  <button type="button" onClick={() => setShowWhyModal(false)}
                    className={`p-2 rounded-xl ${isDark ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                    <X size={16} />
                  </button>
                </div>
                <p className={`text-sm leading-relaxed font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {aiSug.why}
                </p>
                <div className={`mt-4 pt-4 border-t flex items-center gap-2 text-xs font-semibold ${isDark ? 'border-white/10 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
                  <Sparkles size={13} /> Based on {analytics.total_samples} community price reports
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AnalyticsDashboard;
