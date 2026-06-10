import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext.jsx';

const PAGE_SIZE = 7;

export default function Products() {
  const navigate = useNavigate();
  const {
    productsList, productsLoading, refreshProducts,
    selectedProductId, setSelectedProductId, removeProduct
  } = useDashboard();

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [page, setPage] = useState(1);
  const highlightedRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) { setSearchResults(null); return; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://dummyjson.com/products/search?q=${encodeURIComponent(query)}`,
          { signal: ctrl.signal }
        );
        const data = await res.json();
        setSearchResults(data.products || []);
        setPage(1);
      } catch (e) {
        if (e.name !== 'AbortError') console.error(e);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => { ctrl.abort(); clearTimeout(t); };
  }, [query]);

  const list = searchResults ?? productsList;
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const pageRows = useMemo(
    () => list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [list, page]
  );

  useEffect(() => {
    if (!selectedProductId) return;
    const idx = list.findIndex((p) => p.id === selectedProductId);
    if (idx !== -1) setPage(Math.floor(idx / PAGE_SIZE) + 1);
  }, [selectedProductId, list]);

  useEffect(() => {
    if (selectedProductId && highlightedRef.current) {
      highlightedRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selectedProductId, pageRows]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await fetch(`https://dummyjson.com/products/${id}`, { method: 'DELETE' });
      removeProduct(id);
    } catch { alert('Failed to delete'); }
  };

  const stockStatus = (s) => s > 0 ? 'In Stock' : 'Out of Stock';
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Products</h1>
        </div>
        <div className="breadcrumb muted small">Home › Products</div>
      </header>

      <section className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Products List</div>
            <div className="muted small">Track your store's progress to boost your sales.</div>
          </div>
          <div className="header-actions">
            <button className="btn">⇩ Export</button>
            <button className="btn primary" onClick={() => navigate('/products/add')}>+ Add Product</button>
          </div>
        </div>

        <div className="toolbar">
          <input
            className="search-input"
            placeholder="🔍 Search…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn small" onClick={refreshProducts}>↻ Refresh</button>
          <div style={{ flex: 1 }} />
          <button className="btn small">⇅ Filter</button>
        </div>

        {selectedProductId && (
          <div className="banner info">
            Highlighted item came from Analytics.{' '}
            <button className="link-btn" onClick={() => setSelectedProductId(null)}>Clear</button>
          </div>
        )}

        {(productsLoading || searching) && <div className="muted">Loading…</div>}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th><input type="checkbox" /></th>
                <th>Products ↑</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Created At</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((p) => {
                const sel = p.id === selectedProductId;
                return (
                  <tr key={p.id} ref={sel ? highlightedRef : null} className={sel ? 'row-highlight' : ''}>
                    <td><input type="checkbox" /></td>
                    <td>
                      <div className="prod-cell">
                        <img src={p.thumbnail} alt="" />
                        <span>{p.title}</span>
                      </div>
                    </td>
                    <td className="muted">{p.category}</td>
                    <td className="muted">{p.brand || '—'}</td>
                    <td><strong>${p.price}</strong></td>
                    <td>
                      <span className={'pill ' + (p.stock > 0 ? 'delivered' : 'delayed')}>
                        {stockStatus(p.stock)}
                      </span>
                    </td>
                    <td className="muted">{fmtDate(p.meta?.createdAt)}</td>
                    <td>
                      <button className="icon-btn" title="Edit" onClick={() => navigate(`/products/edit/${p.id}`)}>✎</button>
                      <button className="icon-btn" title="Delete" onClick={() => handleDelete(p.id)}>🗑</button>
                    </td>
                  </tr>
                );
              })}
              {!productsLoading && pageRows.length === 0 && (
                <tr><td colSpan="8" className="muted" style={{ textAlign: 'center', padding: 20 }}>No products found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span className="muted small">Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, list.length)} of {list.length}</span>
          <div className="pages">
            <button className="page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>←</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map((n) => (
              <button key={n} className={'page-btn' + (page === n ? ' active' : '')} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button className="page-btn" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>→</button>
          </div>
        </div>
      </section>
    </div>
  );
}
