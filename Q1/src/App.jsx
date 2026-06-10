import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Analytics from './pages/Analytics.jsx';
import Products from './pages/Products.jsx';
import AddProduct from './pages/AddProduct.jsx';
import Ecommerce from './pages/Ecommerce.jsx';
import Logistics from './pages/Logistics.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/analytics" replace />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/add" element={<AddProduct />} />
          <Route path="/products/edit/:id" element={<AddProduct />} />
          <Route path="/ecommerce" element={<Ecommerce />} />
          <Route path="/logistics" element={<Logistics />} />
          <Route path="*" element={<div style={{ padding: 24 }}>404 — Not Found</div>} />
        </Routes>
      </main>
    </div>
  );
}
