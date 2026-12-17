import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, Loader2, MapPin, Store, IndianRupee, Search, CheckCircle2, Camera, X } from 'lucide-react';
import { usePrice } from '../context/PriceContext';

const DataInjection = () => {
  const {
    formData, setFormData, handleFileChange, handleSubmit,
    isSubmitting, preview, productsList, isAddDrawerOpen, closeAddDrawer, theme
  } = usePrice();
  const [showSug, setShowSug] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isAddDrawerOpen) closeAddDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAddDrawerOpen, closeAddDrawer]);

  const q = (formData.product_name || '').trim().toLowerCase();
  const suggestions = q.length >= 1 && showSug
    ? productsList.filter(p => p.name.toLowerCase().includes(q)).slice(0, 6)
    : [];

  const pickSuggestion = (sugg) => {
    setSelectedProduct(sugg);
    setFormData(prev => ({ ...prev, product_id: String(sugg.id), product_name: sugg.name }));
    setShowSug(false);
  };

  const handleNameChange = (e) => {
    setSelectedProduct(null);
    setFormData(prev => ({ ...prev, product_name: e.target.value, product_id: '' }));
    setShowSug(true);
  };

  const inputClass = `input-field w-full rounded-xl px-3.5 py-2.5 outline-none text-sm font-medium border transition-colors
    ${isDark
      ? 'bg-white/5 border-white/12 text-white placeholder-slate-500'
      : 'bg-slate-50/70 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white'
    }`;

  return (
    <AnimatePresence>
      {isAddDrawerOpen && (
        <div className="fixed inset-0 z-[9990] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeAddDrawer}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className={`relative z-10 w-full max-w-md h-full overflow-y-auto p-6 shadow-2xl border-l flex flex-col justify-between
              ${isDark ? 'bg-[#0e121d] border-white/10 text-slate-200' : 'bg-white border-slate-200 text-slate-800'}`}
          >
            <div>
              {/* Drawer Header */}
              <div className={`flex items-center justify-between pb-4 mb-5 border-b ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                    ${isDark ? 'bg-cyan-500/15 text-cyan-400' : 'bg-indigo-50 text-indigo-600'}`}>
                    <PlusCircle size={20} />
                  </div>
                  <div>
                    <h2 className={`font-black text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Submit Live Price
                    </h2>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Saved directly to the MySQL community ledger
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close drawer"
                  onClick={closeAddDrawer}
                  className={`p-2 rounded-xl transition-colors ${isDark ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
                >
                  <X size={18} />
                </button>
              </div>

              <form id="submit-price-form" onSubmit={handleSubmit} className="space-y-4">
                <input type="hidden" value={formData.product_id || ''} name="product_id" readOnly />

                {/* Product Name */}
                <div className="space-y-1.5 relative">
                  <label htmlFor="product_name" className="text-xs font-bold flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Search size={12} /> Product Name</span>
                    {selectedProduct && (
                      <span className="flex items-center gap-1 text-emerald-500 text-xs font-bold">
                        <CheckCircle2 size={12} /> {selectedProduct.category}
                      </span>
                    )}
                  </label>
                  <input
                    id="product_name"
                    required
                    type="text"
                    placeholder="e.g. Amul Milk (1L), Dettol..."
                    value={formData.product_name || ''}
                    onChange={handleNameChange}
                    onFocus={() => setShowSug(true)}
                    className={inputClass}
                  />

                  {suggestions.length > 0 && (
                    <div className={`rounded-xl border overflow-hidden shadow-lg mt-1
                      ${isDark ? 'bg-[#151b2b] border-white/10' : 'bg-white border-slate-200'}`}>
                      {suggestions.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onMouseDown={(e) => { e.preventDefault(); pickSuggestion(s); }}
                          className={`w-full text-left px-3.5 py-2 flex items-center justify-between border-b last:border-0 text-sm
                            ${isDark ? 'border-white/5 hover:bg-white/5' : 'border-slate-100 hover:bg-slate-50'}`}
                        >
                          <span className="font-semibold truncate">{s.name}</span>
                          <span className="text-xs font-mono text-slate-400">#{s.id}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Price */}
                <div className="space-y-1.5">
                  <label htmlFor="price" className="text-xs font-bold flex items-center gap-1.5">
                    <IndianRupee size={12} /> Price Paid (₹)
                  </label>
                  <input
                    id="price"
                    required type="number" step="0.01" min="0.01" placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className={inputClass + ` font-mono text-base font-bold ${isDark ? 'text-cyan-400' : 'text-indigo-700'}`}
                  />
                </div>

                {/* City & Shop */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="location" className="text-xs font-bold flex items-center gap-1.5">
                      <MapPin size={12} /> City / Area
                    </label>
                    <input
                      id="location"
                      required type="text" placeholder="e.g. Delhi"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="store_name" className="text-xs font-bold flex items-center gap-1.5">
                      <Store size={12} /> Shop Name
                    </label>
                    <input
                      id="store_name"
                      required type="text" placeholder="e.g. Reliance Fresh"
                      value={formData.store_name}
                      onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Photo */}
                <div className="space-y-1.5">
                  <label htmlFor="photo_upload" className="text-xs font-bold flex items-center gap-1.5">
                    <Camera size={12} /> Receipt / Product Photo <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <div className="relative group cursor-pointer">
                    <input id="photo_upload" type="file" accept="image/*" onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                    <div className={`w-full border-2 border-dashed rounded-xl flex items-center justify-center h-24 overflow-hidden transition-colors
                      ${isDark ? 'border-white/12 bg-white/4 group-hover:border-cyan-500/40' : 'border-slate-300 bg-slate-50 group-hover:border-indigo-400'}`}>
                      {preview ? (
                        <img src={preview} className="h-full w-full object-cover" alt="Preview" />
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-slate-400 pointer-events-none">
                          <Camera size={18} />
                          <span className="text-xs font-medium">Click to attach image</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Footer Submit Button */}
            <div className={`pt-4 mt-6 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
              <button
                type="submit"
                form="submit-price-form"
                disabled={isSubmitting || !formData.product_name}
                className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all btn-primary disabled:opacity-50 flex items-center justify-center gap-2
                  ${isDark
                    ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
              >
                {isSubmitting
                  ? <><Loader2 size={16} className="animate-spin" /> Saving to MySQL...</>
                  : <><PlusCircle size={16} /> Save Live Price</>
                }
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DataInjection;
