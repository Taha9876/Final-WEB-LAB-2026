import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

const DashboardContext = createContext(null);

export const TIME_RANGES = ['12 months', '30 days', '7 days', '24 hours'];

const POINT_COUNT = { '12 months': 12, '30 days': 30, '7 days': 7, '24 hours': 24 };

function genSeries(range, seedKey) {
  const n = POINT_COUNT[range] || 12;
  const labels = {
    '12 months': ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    '30 days': Array.from({ length: 30 }, (_, i) => `D${i + 1}`),
    '7 days': ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    '24 hours': Array.from({ length: 24 }, (_, i) => `${i}h`)
  }[range];
  return Array.from({ length: n }, (_, i) => ({
    label: labels[i],
    value: Math.floor(200 + Math.random() * 800),
    users: Math.floor(50 + Math.random() * 500),
    seedKey
  }));
}

export function DashboardProvider({ children }) {
  const [timeRange, setTimeRange] = useState('12 months');
  const [productsList, setProductsList] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [logisticFilters, setLogisticFilters] = useState({ status: 'all', carrier: 'all' });
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Charts mock data, regenerated whenever timeRange changes
  const [barData, setBarData] = useState(() => genSeries('12 months', 'bar'));
  const [lineData, setLineData] = useState(() => genSeries('12 months', 'line'));

  useEffect(() => {
    setBarData(genSeries(timeRange, 'bar'));
    setLineData(genSeries(timeRange, 'line'));
  }, [timeRange]);

  // Fetch full products list once for global state
  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const res = await fetch('https://dummyjson.com/products?limit=100');
      const data = await res.json();
      setProductsList(data.products || []);
    } catch (e) {
      console.error('Failed to load products', e);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  // Local CRUD helpers that keep context in sync after API calls
  const upsertProduct = useCallback((product) => {
    setProductsList((list) => {
      const idx = list.findIndex((p) => p.id === product.id);
      if (idx === -1) return [product, ...list];
      const next = [...list];
      next[idx] = { ...next[idx], ...product };
      return next;
    });
  }, []);

  const removeProduct = useCallback((id) => {
    setProductsList((list) => list.filter((p) => p.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      timeRange,
      setTimeRange,
      productsList,
      productsLoading,
      refreshProducts,
      upsertProduct,
      removeProduct,
      logisticFilters,
      setLogisticFilters,
      selectedProductId,
      setSelectedProductId,
      barData,
      lineData
    }),
    [timeRange, productsList, productsLoading, refreshProducts, upsertProduct,
     removeProduct, logisticFilters, selectedProductId, barData, lineData]
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
