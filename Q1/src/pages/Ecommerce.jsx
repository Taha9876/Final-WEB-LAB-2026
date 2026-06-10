import { useEffect, useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { useDashboard } from '../context/DashboardContext.jsx';

const MONTHLY_SALES = [
  { m: 'Jan', v: 220 }, { m: 'Feb', v: 90 }, { m: 'Mar', v: 320 },
  { m: 'Apr', v: 140 }, { m: 'May', v: 80 }, { m: 'Jun', v: 250 },
  { m: 'Jul', v: 110 }, { m: 'Aug', v: 300 }, { m: 'Sep', v: 70 },
  { m: 'Oct', v: 200 }, { m: 'Nov', v: 60 }, { m: 'Dec', v: 280 }
];
const STATISTICS = Array.from({ length: 12 }, (_, i) => ({
  m: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
  v: 100 + Math.round(Math.sin(i / 2) * 40 + Math.random() * 30 + i * 8)
}));

export default function Ecommerce() {
  const { timeRange, productsList } = useDashboard();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch('https://dummyjson.com/products?limit=5')
      .then(r => r.json()).then(d => setOrders(d.products || []));
  }, []);

  const target = 75.55;

  const categoryStats = useMemo(() => {
    const map = new Map();
    productsList.forEach(p => {
      const k = p.category || '—';
      const c = map.get(k) || { category: k, value: 0, count: 0 };
      c.value += (p.price || 0) * (p.stock || 0);
      c.count += 1;
      map.set(k, c);
    });
    return Array.from(map.values()).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [productsList]);

  return (
    <div className="page">
      <div className="banner info">
        Displaying insights optimized for the last <strong>{timeRange}</strong>.
      </div>

      <section className="ecom-top">
        <div className="ecom-stats">
          <div className="card mini">
            <div className="muted small">Customers</div>
            <div className="kpi-value">3,782</div>
            <div className="kpi-delta pos">▲ 11.0%</div>
          </div>
          <div className="card mini">
            <div className="muted small">Orders</div>
            <div className="kpi-value">5,359</div>
            <div className="kpi-delta neg">▼ 9.0%</div>
          </div>
        </div>

        <div className="card target-card">
          <div className="card-head">
            <div>
              <div className="card-title">Monthly Target</div>
              <div className="muted small">Target you've set for each month</div>
            </div>
          </div>
          <div className="gauge-wrap">
            <svg viewBox="0 0 200 120" width="100%" height="140">
              <path d="M20 110 A80 80 0 0 1 180 110" stroke="#eef0f5" strokeWidth="18" fill="none" strokeLinecap="round" />
              <path
                d="M20 110 A80 80 0 0 1 180 110"
                stroke="#4f46e5" strokeWidth="18" fill="none" strokeLinecap="round"
                strokeDasharray={`${(target / 100) * 251} 251`}
              />
              <text x="100" y="95" textAnchor="middle" fontSize="22" fontWeight="700" fill="#1f2937">{target}%</text>
            </svg>
          </div>
          <div className="muted small center">You earn $3287 today, it's higher than last month. Keep up your good work!</div>
          <div className="target-foot">
            <div><div className="muted small">Target</div><strong>$20K ↓</strong></div>
            <div><div className="muted small">Revenue</div><strong>$20K ↑</strong></div>
            <div><div className="muted small">Today</div><strong>$20K ↑</strong></div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-title">Monthly Sales</div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={MONTHLY_SALES}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef0f5" vertical={false} />
            <XAxis dataKey="m" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} />
            <Tooltip />
            <Bar dataKey="v" fill="#1f2937" radius={[4, 4, 0, 0]} barSize={18} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Statistics</div>
            <div className="muted small">Target you've set for each month</div>
          </div>
          <div className="tabs">
            <button className="tab active">Overview</button>
            <button className="tab">Sales</button>
            <button className="tab">Revenue</button>
            <button className="btn small">📅 May 26 - May 31</button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={STATISTICS}>
            <defs>
              <linearGradient id="statGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1f2937" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#1f2937" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef0f5" />
            <XAxis dataKey="m" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} />
            <Tooltip />
            <Area type="monotone" dataKey="v" stroke="#1f2937" strokeWidth={2} fill="url(#statGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-title">Customers Demographic</div>
          <div className="muted small" style={{ marginBottom: 12 }}>Number of customer based on country</div>
          <div className="map-placeholder">🌍 World Map</div>
          <div className="demo-row">
            <span>🇺🇸 USA <span className="muted small">2,571 Customers</span></span>
            <div className="bar-track"><div className="bar-fill" style={{ width: '79%' }}></div></div>
            <span className="small">79%</span>
          </div>
          <div className="demo-row">
            <span>🇫🇷 France <span className="muted small">589 Customers</span></span>
            <div className="bar-track"><div className="bar-fill" style={{ width: '23%' }}></div></div>
            <span className="small">23%</span>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="card-title">Recent Orders</div>
            <div className="header-actions">
              <button className="btn small">⇅ Filter</button>
              <button className="btn small">See all</button>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Products</th><th>Category</th><th>Price</th><th>Status</th></tr>
              </thead>
              <tbody>
                {orders.map((o, i) => (
                  <tr key={o.id}>
                    <td>
                      <div className="prod-cell">
                        <img src={o.thumbnail} alt="" />
                        <div>
                          <div>{o.title}</div>
                          <div className="muted small">{(i % 3) + 1} Variants</div>
                        </div>
                      </div>
                    </td>
                    <td className="muted">{o.category}</td>
                    <td><strong>${o.price}.00</strong></td>
                    <td>
                      <span className={'pill ' + ['delivered','in-transit','delayed'][i % 3]}>
                        {['Delivered','Pending','Cancelled'][i % 3]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-title">Top Categories (from global state)</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={categoryStats} layout="vertical" margin={{ left: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef0f5" />
            <XAxis type="number" stroke="#94a3b8" fontSize={11} />
            <YAxis type="category" dataKey="category" width={120} stroke="#94a3b8" fontSize={11} />
            <Tooltip />
            <Bar dataKey="value" fill="#10b981" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
