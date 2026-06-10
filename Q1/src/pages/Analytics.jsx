import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';
import TimeRangeBar from '../components/TimeRangeBar.jsx';
import { useDashboard } from '../context/DashboardContext.jsx';

function KpiTile({ label, value, delta }) {
  const positive = delta >= 0;
  return (
    <div className="kpi-tile">
      <div className="kpi-label">{label}</div>
      <div className="kpi-row">
        <div className="kpi-value">{value}</div>
        <div className={'kpi-delta ' + (positive ? 'pos' : 'neg')}>
          {positive ? '▲' : '▼'} {Math.abs(delta)}% last month
        </div>
      </div>
    </div>
  );
}

const TOP_CHANNELS = [
  { name: 'Google', visitors: '4.7K' },
  { name: 'Facebook', visitors: '3.4K' },
  { name: 'Threads', visitors: '2.9K' },
  { name: 'Google Ads', visitors: '1.5K' }
];
const TOP_PAGES = [
  { src: 'talkadmin.com', views: '4.7K' },
  { src: 'preview.talkadmin.com', views: '3.4K' },
  { src: 'docs.talkadmin.com', views: '2.9K' },
  { src: 'talkadmin.com/components', views: '1.5K' }
];
const ACQUISITION = [
  { m: 'Jan', Direct: 40, Referral: 24, Organic: 30, Social: 18 },
  { m: 'Feb', Direct: 30, Referral: 28, Organic: 35, Social: 22 },
  { m: 'Mar', Direct: 50, Referral: 30, Organic: 28, Social: 24 },
  { m: 'Apr', Direct: 35, Referral: 22, Organic: 32, Social: 20 },
  { m: 'May', Direct: 42, Referral: 26, Organic: 30, Social: 18 },
  { m: 'Jun', Direct: 48, Referral: 32, Organic: 36, Social: 26 },
  { m: 'Jul', Direct: 38, Referral: 24, Organic: 30, Social: 20 },
  { m: 'Aug', Direct: 44, Referral: 30, Organic: 34, Social: 22 }
];
const DEVICE = [
  { name: 'Desktop', value: 58 },
  { name: 'Mobile', value: 34 },
  { name: 'Tablet', value: 8 }
];
const DEVICE_COLORS = ['#1f2937', '#4f46e5', '#94a3b8'];

export default function Analytics() {
  const navigate = useNavigate();
  const { timeRange, barData, lineData, setSelectedProductId } = useDashboard();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch('https://dummyjson.com/products?limit=7')
      .then((r) => r.json())
      .then((d) => { if (mounted) setOrders(d.products || []); })
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const kpis = useMemo(() => {
    const base = { '12 months': 1, '30 days': 0.6, '7 days': 0.2, '24 hours': 0.05 }[timeRange] || 1;
    return [
      { label: 'Unique Visitors', value: (24.7 * base).toFixed(1) + 'K', delta: 12 },
      { label: 'Total Pageviews', value: (55.9 * base).toFixed(1) + 'K', delta: 4 },
      { label: 'Bounce Rate', value: (54 - (1 - base) * 4).toFixed(0) + '%', delta: -8 },
      { label: 'Visit Duration', value: '2m 56s', delta: 5 }
    ];
  }, [timeRange]);

  const handleOrderClick = (id) => {
    setSelectedProductId(id);
    navigate('/products');
  };

  return (
    <div className="page">
      <section className="kpi-grid four">
        {kpis.map((k) => <KpiTile key={k.label} {...k} />)}
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Analytics</div>
            <div className="muted small">Visitor analytics of last {timeRange}</div>
          </div>
          <TimeRangeBar />
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef0f5" vertical={false} />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} />
            <Tooltip />
            <Bar dataKey="value" fill="#1f2937" radius={[4, 4, 0, 0]} barSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      <section className="grid-3">
        <div className="card">
          <div className="card-title">Top Channels</div>
          <div className="list-head"><span>Source</span><span>Visitors</span></div>
          {TOP_CHANNELS.map((c) => (
            <div key={c.name} className="list-row"><span>{c.name}</span><strong>{c.visitors}</strong></div>
          ))}
          <button className="btn block">Channels Report →</button>
        </div>
        <div className="card">
          <div className="card-title">Top Pages</div>
          <div className="list-head"><span>Source</span><span>Pageviews</span></div>
          {TOP_PAGES.map((c) => (
            <div key={c.src} className="list-row"><span>{c.src}</span><strong>{c.views}</strong></div>
          ))}
          <button className="btn block">Channels Report →</button>
        </div>
        <div className="card">
          <div className="card-title">Active Users</div>
          <div className="active-now"><span className="dot live"></span> <strong>396</strong> Live visitors</div>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={lineData}>
              <defs>
                <linearGradient id="auGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="users" stroke="#4f46e5" strokeWidth={2} fill="url(#auGrad)" />
              <Tooltip />
            </AreaChart>
          </ResponsiveContainer>
          <div className="mini-stats">
            <div><div className="muted small">Avg. Daily</div><strong>224</strong></div>
            <div><div className="muted small">Avg. Weekly</div><strong>1.4K</strong></div>
            <div><div className="muted small">Avg. Monthly</div><strong>22.1K</strong></div>
          </div>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-title">Acquisition Channels</div>
          <div className="legend-row">
            <span><i className="lg" style={{background:'#1f2937'}}></i>Direct</span>
            <span><i className="lg" style={{background:'#4f46e5'}}></i>Referral</span>
            <span><i className="lg" style={{background:'#0ea5e9'}}></i>Organic Search</span>
            <span><i className="lg" style={{background:'#94a3b8'}}></i>Social</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={ACQUISITION}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef0f5" vertical={false} />
              <XAxis dataKey="m" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip />
              <Bar dataKey="Direct" stackId="a" fill="#1f2937" />
              <Bar dataKey="Referral" stackId="a" fill="#4f46e5" />
              <Bar dataKey="Organic" stackId="a" fill="#0ea5e9" />
              <Bar dataKey="Social" stackId="a" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title">Sessions By Device</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={DEVICE} dataKey="value" innerRadius={60} outerRadius={95} paddingAngle={2}>
                {DEVICE.map((_, i) => <Cell key={i} fill={DEVICE_COLORS[i]} />)}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-title">Customers Demographic</div>
          <div className="muted small" style={{ marginBottom: 12 }}>Number of customer based on country</div>
          <div className="map-placeholder">🌍 World Map</div>
          <div className="demo-row">
            <span>🇺🇸 USA <span className="muted small">2,371 Customers</span></span>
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
          {loading ? <div className="muted">Loading…</div> : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Products</th><th>Category</th><th>Country</th><th>C#</th><th>Value</th></tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><button className="link-btn" onClick={() => handleOrderClick(o.id)}>{o.title}</button></td>
                      <td className="muted">{o.category}</td>
                      <td className="muted">🌐</td>
                      <td className="muted">Dashboard</td>
                      <td><strong>${(o.price * (o.stock || 1)).toLocaleString()}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
