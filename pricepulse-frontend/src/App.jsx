import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { usePrice } from './context/PriceContext';

import SplashScreen from './components/SplashScreen';
import Header from './components/Header';
import QueryEngine from './components/QueryEngine';
import DataInjection from './components/DataInjection';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import VolatilityChart from './components/VolatilityChart';
import NodeLedger from './components/NodeLedger';
import MarketExplorer from './components/MarketExplorer';
import Footer from './components/Footer';

function App() {
  const { theme, fetchSystemStats, fetchProducts, systemStats, analytics } = usePrice();
  const [splashDone, setSplashDone] = useState(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    fetchSystemStats();
    fetchProducts();
    const interval = setInterval(() => {
      fetchSystemStats();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchSystemStats, fetchProducts]);

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-300 relative overflow-x-hidden
        ${isDark ? 'bg-[#070913] text-slate-200' : 'text-slate-800'}`}
      style={
        isDark
          ? {
              backgroundImage:
                'radial-gradient(circle at 12% 10%, rgba(34, 211, 238, 0.08) 0%, transparent 40%), radial-gradient(circle at 88% 85%, rgba(99, 102, 241, 0.1) 0%, transparent 42%)',
            }
          : {
              background:
                'linear-gradient(135deg, #f1f5ff 0%, #eef2ff 45%, #f5f3ff 100%)',
            }
      }
    >
      <AnimatePresence>
        {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
      </AnimatePresence>

      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: isDark ? '#0f1422' : '#ffffff',
            color: isDark ? '#fff' : '#0f172a',
            border: isDark ? '1px solid rgba(34,211,238,0.3)' : '1px solid rgba(99,102,241,0.25)',
            borderRadius: '14px',
            fontSize: '13px',
            fontWeight: '700',
            padding: '12px 18px',
            boxShadow: '0 10px 30px rgba(15,23,42,0.16)',
          },
        }}
      />

      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 min-h-screen flex flex-col">
        <Header />

        {/* Mobile/Tablet KPI Bar (Desktop shows KPIs inside Header) */}
        {systemStats && (
          <div className="xl:hidden glass-panel rounded-2xl px-4 py-3 mt-4">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Products', val: systemStats.total_products, color: isDark ? 'text-white' : 'text-indigo-700' },
                { label: 'Reports', val: systemStats.total_entries, color: isDark ? 'text-cyan-400' : 'text-violet-600' },
                { label: 'Cities', val: systemStats.total_locations, color: isDark ? 'text-violet-400' : 'text-purple-600' },
                { label: 'Shops', val: systemStats.total_vendors, color: isDark ? 'text-emerald-400' : 'text-emerald-600' },
              ].map((stat, i) => (
                <div key={stat.label} className={i > 0 ? 'border-l border-slate-200 dark:border-white/10' : ''}>
                  <p className="text-[11px] font-bold text-slate-400 uppercase">{stat.label}</p>
                  <p className={`font-mono font-black text-base ${stat.color}`}>{stat.val}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full-Width Workspace Grid */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1 mt-6">
          {/* Left Rail: Search + Submit Form */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-5">
            <QueryEngine />
            <DataInjection />
          </aside>

          {/* Right Workspace: Full-Width Analytics or Market Explorer */}
          <section className="lg:col-span-8 xl:col-span-9 space-y-6">
            {analytics ? (
              <>
                <AnalyticsDashboard />
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  <div className="xl:col-span-7">
                    <VolatilityChart />
                  </div>
                  <div className="xl:col-span-5">
                    <NodeLedger />
                  </div>
                </div>
              </>
            ) : (
              <MarketExplorer />
            )}
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default App;
