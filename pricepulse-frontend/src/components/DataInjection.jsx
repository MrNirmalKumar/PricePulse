import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { PlusCircle, Loader2, MapPin, Store, IndianRupee, Search, CheckCircle2, Camera } from 'lucide-react';
import { usePrice } from '../context/PriceContext';
import axios from 'axios';

const DataInjection = () => {
  const { formData, setFormData, handleFileChange, handleSubmit, isSubmitting, preview, IMAGE_BASE, theme } = usePrice();
  const [suggestions, setSuggestions] = useState([]);
  const [showSug, setShowSug] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowSug(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const updatePos = () => {
    if (!inputRef.current) return;
    const r = inputRef.current.getBoundingClientRect();
    setDropdownStyle({ position: 'fixed', top: r.bottom + 6, left: r.left, width: r.width, zIndex: 99999 });
  };

  useEffect(() => {
    const q = formData.product_name?.trim();
    if (!q || q.length < 2) return;
    const t = setTimeout(async () => {
      try {
        const res = await axios.get(`${IMAGE_BASE}/api/suggestions?q=${encodeURIComponent(q)}`);
        setSuggestions(res.data);
        setShowSug(true);
        updatePos();
      } catch { setSuggestions([]); }
    }, 200);
    return () => clearTimeout(t);
  }, [formData.product_name, IMAGE_BASE]);

  const pickSuggestion = (sugg) => {
    setSelectedProduct(sugg);
    setFormData(prev => ({ ...prev, product_id: String(sugg.id), product_name: sugg.name }));
    setSuggestions([]);
    setShowSug(false);
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    setSelectedProduct(null);
    setFormData(prev => ({ ...prev, product_name: val, product_id: '' }));
    if (val.trim().length < 2) {
      setSuggestions([]);
      setShowSug(false);
    } else {
      setShowSug(true);
      updatePos();
    }
  };

  const dropdown = showSug && suggestions.length > 0 && (
    <div style={dropdownStyle}
      className={`rounded-2xl shadow-xl overflow-hidden border
        ${isDark ? 'bg-[#111625] border-white/10' : 'bg-white border-indigo-100'}`}>
      <p className={`text-[11px] font-bold uppercase tracking-wider px-4 pt-2.5 pb-1.5 border-b
        ${isDark ? 'text-slate-400 border-white/5' : 'text-slate-500 border-slate-100'}`}>
        Matching Products
      </p>
      {suggestions.map((s) => (
        <button
          key={s.id}
          type="button"
          onMouseDown={(e) => { e.preventDefault(); pickSuggestion(s); }}
          className={`w-full text-left px-4 py-2.5 flex items-center gap-3 border-b last:border-0 transition-colors
            ${isDark ? 'border-white/5 hover:bg-white/5' : 'border-slate-100 hover:bg-indigo-50'}`}
        >
          <span className={`px-2 py-1 rounded-lg text-xs font-mono font-bold
            ${isDark ? 'bg-cyan-500/10 text-cyan-400' : 'bg-indigo-100 text-indigo-700'}`}>
            #{s.id}
          </span>
          <div>
            <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>{s.name}</p>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{s.category}</p>
          </div>
        </button>
      ))}
    </div>
  );

  const inputClass = `input-field w-full rounded-xl px-3.5 py-3 outline-none text-sm font-medium transition-all
    ${isDark
      ? 'bg-white/5 border border-white/12 text-white placeholder-slate-500'
      : 'bg-white border border-slate-200 text-slate-800 placeholder-slate-400 shadow-sm'
    }`;

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center
          ${isDark ? 'bg-cyan-500/15 text-cyan-400' : 'bg-indigo-100 text-indigo-600'}`}>
          <PlusCircle size={20} />
        </div>
        <div>
          <h2 className={`font-black text-base leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Add a Price
          </h2>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Submit a real store price to the live ledger
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <input type="hidden" value={formData.product_id || ''} name="product_id" readOnly />

        <div className="space-y-1.5" ref={wrapperRef}>
          <label htmlFor="product_name" className={`text-xs font-bold flex items-center justify-between
            ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <span className="flex items-center gap-1.5"><Search size={12} /> Product Name</span>
            {selectedProduct && (
              <span className="flex items-center gap-1 text-emerald-500 text-xs font-bold">
                <CheckCircle2 size={12} /> {selectedProduct.category}
              </span>
            )}
          </label>
          <div className="relative">
            <input
              id="product_name"
              ref={inputRef}
              required
              type="text"
              placeholder="e.g. Amul Milk, Dettol..."
              value={formData.product_name || ''}
              onChange={handleNameChange}
              onFocus={() => { if (suggestions.length > 0) { setShowSug(true); updatePos(); } }}
              className={inputClass + (selectedProduct ? (isDark ? ' border-emerald-500/50' : ' border-emerald-400') : '')}
            />
            {selectedProduct && <CheckCircle2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" />}
          </div>
          {ReactDOM.createPortal(dropdown, document.body)}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="price" className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <IndianRupee size={12} /> Price You Paid (₹)
          </label>
          <input
            id="price"
            required type="number" step="0.01" min="0.01" placeholder="0.00"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            className={inputClass + ` font-mono ${isDark ? 'text-cyan-400' : 'text-indigo-700'}`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="location" className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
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
            <label htmlFor="store_name" className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              <Store size={12} /> Shop Name
            </label>
            <input
              id="store_name"
              required type="text" placeholder="e.g. Reliance"
              value={formData.store_name}
              onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="photo_upload" className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <Camera size={12} /> Photo Proof <span className={`font-normal ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>(optional)</span>
          </label>
          <div className="relative group cursor-pointer">
            <input id="photo_upload" type="file" accept="image/*" onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
            <div className={`w-full border-2 border-dashed rounded-xl flex items-center justify-center h-16 overflow-hidden transition-colors
              ${isDark
                ? 'border-white/12 bg-white/4 group-hover:border-cyan-500/40'
                : 'border-slate-300 bg-slate-50 group-hover:border-indigo-400'
              }`}>
              {preview ? (
                <img src={preview} className="h-full w-full object-cover" alt="Preview" />
              ) : (
                <div className={`flex items-center gap-2 pointer-events-none ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  <Camera size={16} />
                  <span className="text-xs font-medium">Click to upload receipt / item</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !formData.product_name}
          className={`w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all btn-primary
            disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg
            ${isDark
              ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 shadow-cyan-500/20'
              : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-500/25'
            }`}
        >
          {isSubmitting
            ? <><Loader2 size={16} className="animate-spin" /> Saving...</>
            : <><PlusCircle size={16} /> Submit Live Price</>
          }
        </button>
      </form>
    </div>
  );
};

export default DataInjection;
