import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useDashboard } from '../context/DashboardContext.jsx';

const SHIPMENTS = [
  { id: '#324112', category: 'Furniture',   company: 'HomeLine',     arrival: '10 Apr 2028 2:15 pm', route: 'Berlin-Milan',        price: 1250.00, status: 'Delivered' },
  { id: '#325678', category: 'Clothing',    company: 'StylePro',     arrival: '21 May 2028 9:00 am', route: 'Paris-Rome',          price: 540.75,  status: 'Delivered' },
  { id: '#326789', category: 'Books',       company: 'EduSource',    arrival: '02 Jun 2028 11:45 am', route: 'New York-Chicago',   price: 128.40,  status: 'In Transit' },
  { id: '#327003', category: 'Automotive',  company: 'AutoParts Co.', arrival: '18 Mar 2028 4:00 pm', route: 'Tokyo-Osaka',         price: 2350.89, status: 'Delivered' },
  { id: '#328556', category: 'Electronics', company: 'TechNova',     arrival: '25 Jul 2028 10:30 am', route: 'San Francisco-Seattle', price: 849.99, status: 'Delivered' },
  { id: '#328557', category: 'Toys',        company: 'PlayHub',      arrival: '08 Aug 2028 1:30 pm', route: 'London-Manchester',   price: 75.50,   status: 'Pending' },
  { id: '#328558', category: 'Beauty',      company: 'GlowCo',       arrival: '14 Aug 2028 3:00 pm', route: 'Madrid-Lisbon',       price: 199.00,  status: 'Processing' },
  { id: '#328559', category: 'Sports',      company: 'FitGear',      arrival: '21 Aug 2028 9:00 am', route: 'Amsterdam-Brussels',  price: 320.00,  status: 'In Transit' },
  { id: '#328560', category: 'Grocery',     company: 'FreshMart',    arrival: '01 Sep 2028 6:30 am', route: 'Toronto-Montreal',    price: 89.40,   status: 'Delivered' },
  { id: '#328561', category: 'Furniture',   company: 'HomeLine',     arrival: '12 Sep 2028 2:00 pm', route: 'Sydney-Melbourne',    price: 1899.00, status: 'Delayed' }
];

const DELIVERY_STATS = [
  { m: 'Jan', shipment: 80, delivery: 60 }, { m: 'Feb', shipment: 70, delivery: 50 },
  { m: 'Mar', shipment: 60, delivery: 45 }, { m: 'Apr', shipment: 55, delivery: 40 },
  { m: 'May', shipment: 75, delivery: 55 }, { m: 'Jun', shipment: 90, delivery: 70 },
  { m: 'Jul', shipment: 65, delivery: 50 }, { m: 'Aug', shipment: 85, delivery: 65 },
  { m: 'Sep', shipment: 70, delivery: 55 }, { m: 'Oct', shipment: 60, delivery: 45 },
  { m: 'Nov', shipment: 95, delivery: 75 }, { m: 'Dec', shipment: 88, delivery: 68 }
];

const TABS = ['All', 'Delivered', 'In Transit', 'Pending', 'Processing'];
const PAGE_SIZE = 5;

export default function Logistics() {
  const { logisticFilters, setLogisticFilters } = useDashboard();
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const c = { Delivered: 0, 'In Transit': 0, Delayed: 0, Pending: 0, Processing: 0 };
    SHIPMENTS.forEach(s => { c[s.status] = (c[s.status] || 0) + 1; });
    return c;
  }, []);

  const filtered = useMemo(() => SHIPMENTS.filter(s => {
    if (logisticFilters.status === 'all' || logisticFilters.status === 'All') return true;
    return s.status === logisticFilters.status;
  }), [logisticFilters]);

  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const setStatus = (status) => { setLogisticFilters(f => ({ ...f, status })); setPage(1); };

  return (
    <div className="page">
      <section className="logi-top">
        <button className="card mini logi-kpi" onClick={() => setStatus('all')}>
          <div className="logi-icon">📦</div>
          <div>
            <div className="kpi-value">12,384</div>
            <div className="muted small">Total Orders <span className="kpi-delta pos">+20%</span></div>
          </div>
        </button>
        <button className="card mini logi-kpi" onClick={() => setStatus('In Transit')}>
          <div className="logi-icon">🚚</div>
          <div>
            <div className="kpi-value">728</div>
            <div className="muted small">Orders In Transit <span className="kpi-delta pos">+20%</span></div>
          </div>
        </button>
        <button className="card mini logi-kpi" onClick={() => setStatus('Delayed')}>
          <div className="logi-icon">⚠</div>
          <div>
            <div className="kpi-value" style={{ color: '#ef4444' }}>{counts.Delayed}</div>
            <div className="muted small">Delayed Shipments <span className="kpi-delta neg">click to filter</span></div>
          </div>
        </button>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Delivery Statistics</div>
              <div className="muted small">Total number of deliveries 70.5K</div>
              <div className="legend-row" style={{ marginTop: 6 }}>
                <span><i className="lg" style={{background:'#1f2937'}}></i>Shipment</span>
                <span><i className="lg" style={{background:'#4f46e5'}}></i>Delivery</span>
              </div>
            </div>
            <button className="btn small">Monthly ▾</button>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={DELIVERY_STATS}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef0f5" vertical={false} />
              <XAxis dataKey="m" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip />
              <Bar dataKey="shipment" fill="#1f2937" radius={[4, 4, 0, 0]} barSize={10} />
              <Bar dataKey="delivery" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Tracking Delivery</div>
              <div className="muted small">Last viewed delivery history</div>
            </div>
            <button className="btn small">Maps ↗</button>
          </div>
          <div className="map-placeholder big">🗺 Interactive Map</div>
          <div className="track-id">
            <span className="muted small">Tracking ID</span>
            <strong>#28745-72809bjk</strong>
            <span className="pill in-transit" style={{ marginLeft: 'auto' }}>In Transit</span>
          </div>
          <div className="timeline">
            <div className="tl-item"><span className="dot"></span><div><strong>12 Apr 2028</strong> Picked up</div><span className="muted small">12:54</span></div>
            <div className="tl-item"><span className="dot"></span><div><strong>12 Apr 2028</strong> In Transit</div><span className="muted small">12:58</span></div>
            <div className="tl-item"><span className="dot"></span><div><strong>13 Apr 2028</strong> Delivered</div><span className="muted small">—</span></div>
          </div>
          <div className="courier">
            <div className="avatar">DW</div>
            <div><strong>Courier</strong><div className="muted small">David Walthen</div></div>
            <div style={{ marginLeft: 'auto' }}>
              <button className="icon-btn">💬</button>
              <button className="icon-btn">📞</button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-title">Total revenue earned</div>
          <div className="big-num">$23,445,700</div>
          <div className="muted small" style={{ marginTop: 14 }}>Shipped quantities</div>
          <div className="kpi-value">9,258</div>
          <ResponsiveContainer width="100%" height={60}>
            <BarChart data={DELIVERY_STATS.slice(0, 12)}>
              <Bar dataKey="delivery" fill="#4f46e5" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title">Delivery Vehicles</div>
          <div className="muted small">Vehicles operating on the road</div>
          <div className="vehicle-row">
            <div>
              <div className="kpi-value">29</div>
              <div className="kpi-delta pos">+3.85% than last week</div>
              <div style={{ marginTop: 8 }}><span className="dot live"></span> On-route</div>
            </div>
            <div className="truck-art">🚛</div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Delivery Activities</div>
            <div className="muted small">Track your recent shipping activities</div>
          </div>
          <div className="tabs">
            {TABS.map(t => (
              <button
                key={t}
                className={'tab' + ((logisticFilters.status === t || (t === 'All' && logisticFilters.status === 'all')) ? ' active' : '')}
                onClick={() => setStatus(t === 'All' ? 'all' : t)}
              >{t}</button>
            ))}
            <button className="btn small">⇅ Filter</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th><input type="checkbox" /></th>
                <th>Order ID ↑</th><th>Category</th><th>Company</th>
                <th>Arrival Time</th><th>Route</th><th>Price</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map(s => (
                <tr key={s.id}>
                  <td><input type="checkbox" /></td>
                  <td><strong>{s.id}</strong></td>
                  <td className="muted">{s.category}</td>
                  <td className="muted">{s.company}</td>
                  <td className="muted">{s.arrival}</td>
                  <td className="muted">{s.route}</td>
                  <td><strong>${s.price.toFixed(2)}</strong></td>
                  <td><span className={'pill ' + s.status.replace(' ', '-').toLowerCase()}>{s.status}</span></td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr><td colSpan="8" className="muted" style={{ textAlign: 'center', padding: 20 }}>No shipments match the filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span className="muted small">Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
          <div className="pages">
            <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button key={n} className={'page-btn' + (page === n ? ' active' : '')} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>→</button>
          </div>
        </div>
      </section>
    </div>
  );
}
