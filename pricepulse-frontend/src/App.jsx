import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { usePrice } from './context/PriceContext';

import SplashScreen from './components/SplashScreen';
import Header from './components/Header';
import DataInjection from './components/DataInjection';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import VolatilityChart from './components/VolatilityChart';
import NodeLedger from './components/NodeLedger';
import MarketExplorer from './components/MarketExplorer';
import Footer from './components/Footer';

function App() {
  const { theme, bootstrapMarket, fetchSystemStats, analytics } = usePrice();
  const [splashDone, setSplashDone] = useState(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    bootstrapMarket();
    const interval = setInterval(fetchSystemStats, 30000);
    return () => clearInterval(interval);
  }, [bootstrapMarket, fetchSystemStats]);

  return (
    <div
      className={`min-h-screen font-sans transition-colors duration-200 flex flex-col
        ${isDark ? 'bg-[#07090f] text-slate-200' : 'bg-[#f8fafc] text-slate-900'}`}
      style={{
        backgroundImage: isDark
          ? 'radial-gradient(ellipse 80% 45% at 50% -10%, rgba(56, 189, 248, 0.08), transparent)'
          : 'radial-gradient(ellipse 80% 45% at 50% -10%, rgba(79, 70, 229, 0.06), transparent)',
      }}
    >
      <AnimatePresence>
        {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
      </AnimatePresence>

      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: isDark ? '#0f131d' : '#ffffff',
            color: isDark ? '#f8fafc' : '#0f172a',
            border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid #e2e8f0',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: '600',
            padding: '10px 16px',
            boxShadow: '0 10px 28px rgba(15,23,42,0.14)',
          },
        }}
      />

      <Header />
      <DataInjection />

      <main className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        <AnimatePresence mode="wait">
          {analytics ? (
            <motion.div
              key={`detail-${analytics.product_id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <AnalyticsDashboard />
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7">
                  <VolatilityChart />
                </div>
                <div className="xl:col-span-5">
                  <NodeLedger />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="explorer"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <MarketExplorer />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <Footer />
      </div>
    </div>
  );
}

export default App;
