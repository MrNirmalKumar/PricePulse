import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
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
        ${isDark ? 'bg-[#090b10] text-slate-200' : 'bg-[#f8fafc] text-slate-900'}`}
    >
      <AnimatePresence>
        {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
      </AnimatePresence>

      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: isDark ? '#111521' : '#ffffff',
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
        {analytics ? (
          <div className="space-y-6">
            <AnalyticsDashboard />
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-7">
                <VolatilityChart />
              </div>
              <div className="xl:col-span-5">
                <NodeLedger />
              </div>
            </div>
          </div>
        ) : (
          <MarketExplorer />
        )}
      </main>

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <Footer />
      </div>
    </div>
  );
}

export default App;
