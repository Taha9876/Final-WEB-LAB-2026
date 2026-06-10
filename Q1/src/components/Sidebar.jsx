import { NavLink } from 'react-router-dom';

const links = [
  { to: '/analytics', label: 'Analytics', icon: '📊' },
  { to: '/products', label: 'Products', icon: '📦' },
  { to: '/products/add', label: 'Add Product', icon: '➕' },
  { to: '/ecommerce', label: 'E-commerce', icon: '🛒' },
  { to: '/logistics', label: 'Logistics', icon: '🚚' }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">A</div>
        <div>
          <div className="brand-title">Admin Suite</div>
          <div className="brand-sub">Enterprise Console</div>
        </div>
      </div>
      <nav className="nav">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/products'}
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
          >
            <span className="nav-icon">{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">v1.0 · React + Context</div>
    </aside>
  );
}
