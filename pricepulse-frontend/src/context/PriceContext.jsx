import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const PriceContext = createContext();

export const usePrice = () => useContext(PriceContext);

export const PriceProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') || 'light';
    }
    return 'light';
  });

  const [searchId, setSearchId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [systemStats, setSystemStats] = useState(null);
  const [productsList, setProductsList] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('recentSearches') || '[]');
    } catch {
      return [];
    }
  });
  const [selectedLocation, setSelectedLocation] = useState('All Areas');
  const [formData, setFormData] = useState({ product_id: '', product_name: '', price: '', location: '', store_name: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(Date.now());

  const analyticsCacheRef = useRef(new Map());

  const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : 'https://pricepulse-backend-w48l.onrender.com');
  const API_URL = `${API_BASE}/api`;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  const hydrateBootstrap = useCallback((payload) => {
    if (payload.stats) setSystemStats(payload.stats);
    if (Array.isArray(payload.products)) setProductsList(payload.products);
    if (payload.analyticsById) {
      for (const [pid, data] of Object.entries(payload.analyticsById)) {
        analyticsCacheRef.current.set(String(pid).toLowerCase(), data);
        if (data.product_name) {
          analyticsCacheRef.current.set(data.product_name.toLowerCase(), data);
        }
      }
    }
    setLastUpdated(Date.now());
  }, []);

  const bootstrapMarket = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/bootstrap`);
      hydrateBootstrap(res.data);
    } catch {
      // Fallback if backend is mid-deploy without /bootstrap
      try {
        const [statsRes, prodRes] = await Promise.all([
          axios.get(`${API_URL}/system-stats`),
          axios.get(`${API_URL}/products`),
        ]);
        hydrateBootstrap({ stats: statsRes.data, products: prodRes.data });
      } catch {
        console.error('Market bootstrap failed');
      }
    } finally {
      setIsLoadingProducts(false);
    }
  }, [API_URL, hydrateBootstrap]);

  const fetchSystemStats = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/system-stats`);
      setSystemStats(res.data);
      setLastUpdated(Date.now());
    } catch {
      console.error('Stats fetch failed');
    }
  }, [API_URL]);

  const recordRecent = useCallback((data) => {
    const resolvedId = String(data.product_id);
    setRecentSearches(prev => {
      const newSearch = { id: resolvedId, name: data.product_name, time: Date.now() };
      const filtered = prev.filter(s => String(s.id) !== resolvedId);
      return [newSearch, ...filtered].slice(0, 5);
    });
  }, []);

  const fetchAnalytics = useCallback(async (e, customId = null, options = {}) => {
    if (e) e.preventDefault();
    const rawId = customId ?? searchId;
    const finalId = String(rawId || '').trim();
    if (!finalId) return;

    const cacheKey = finalId.toLowerCase();
    setSelectedLocation('All Areas');

    if (!options.bypassCache) {
      let cached = analyticsCacheRef.current.get(cacheKey);
      if (!cached && productsList.length > 0) {
        const matched = productsList.find(p => p.name.toLowerCase().includes(cacheKey));
        if (matched) cached = analyticsCacheRef.current.get(String(matched.id));
      }
      if (cached) {
        setAnalytics(cached);
        setSearchId(String(cached.product_id || finalId));
        recordRecent(cached);
        return;
      }
    }

    setIsSearching(true);
    try {
      const response = await axios.get(`${API_URL}/analytics/${encodeURIComponent(finalId)}`);

      if (response.data && response.data.total_samples > 0) {
        const data = response.data;
        const resolvedId = String(data.product_id || finalId);
        analyticsCacheRef.current.set(cacheKey, data);
        analyticsCacheRef.current.set(resolvedId.toLowerCase(), data);
        if (data.product_name) {
          analyticsCacheRef.current.set(data.product_name.toLowerCase(), data);
        }

        setAnalytics(data);
        setSearchId(resolvedId);
        recordRecent(data);

        if (!options.silent) {
          toast.success(`Loaded ${data.product_name}`);
        }
      } else {
        setAnalytics(null);
        toast.error('No prices found for this product yet.');
      }
    } catch {
      toast.error('Could not connect to server. Please try again.');
    } finally {
      setIsSearching(false);
    }
  }, [API_URL, searchId, productsList, recordRecent]);

  const clearAnalytics = useCallback(() => {
    setAnalytics(null);
    setSearchId('');
    setSelectedLocation('All Areas');
  }, []);

  const openAddDrawer = useCallback((prefill = null) => {
    if (prefill) {
      setFormData(prev => ({
        ...prev,
        product_id: String(prefill.product_id || prefill.id || ''),
        product_name: prefill.product_name || prefill.name || '',
      }));
    }
    setIsAddDrawerOpen(true);
  }, []);

  const closeAddDrawer = useCallback(() => {
    setIsAddDrawerOpen(false);
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const submittedProductId = formData.product_id;
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (file) data.append('image', file);

    try {
      const res = await axios.post(`${API_URL}/submit-price`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Price saved to live MySQL ledger!');

      setFormData({ product_id: '', product_name: '', price: '', location: '', store_name: '' });
      setFile(null);
      setPreview(null);
      setIsAddDrawerOpen(false);

      analyticsCacheRef.current.clear();
      await bootstrapMarket();

      const savedId = String(res.data?.product_id || submittedProductId || '');
      if (savedId && (String(analytics?.product_id) === savedId || searchId === savedId)) {
        fetchAnalytics(null, savedId, { bypassCache: true, silent: true });
      }
    } catch {
      toast.error('Submission failed. Please check your details and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const value = {
    theme, toggleTheme,
    searchId, setSearchId,
    analytics, fetchAnalytics, clearAnalytics,
    systemStats, fetchSystemStats,
    productsList, bootstrapMarket, isLoadingProducts,
    isSearching, isSubmitting,
    isAddDrawerOpen, openAddDrawer, closeAddDrawer,
    recentSearches,
    selectedLocation, setSelectedLocation,
    formData, setFormData,
    preview, handleFileChange, handleSubmit,
    lastUpdated,
    IMAGE_BASE: API_BASE
  };

  return <PriceContext.Provider value={value}>{children}</PriceContext.Provider>;
};
