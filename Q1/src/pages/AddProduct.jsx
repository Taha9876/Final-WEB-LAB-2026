import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext.jsx';

const empty = {
  title: '', category: '', brand: '', color: '',
  length: 120, width: 25, weight: 15,
  description: '',
  price: '', stock: 1, availability: 'In Stock'
};

export default function AddProduct() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { productsList, upsertProduct } = useDashboard();

  const [form, setForm] = useState(empty);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [imageName, setImageName] = useState('');

  useEffect(() => {
    if (!isEdit) { setForm(empty); return; }
    const local = productsList.find((p) => String(p.id) === String(id));
    const apply = (p) => setForm({
      title: p.title || '', category: p.category || '', brand: p.brand || '',
      color: '', length: p.dimensions?.depth ?? 120, width: p.dimensions?.width ?? 25,
      weight: p.weight ?? 15, description: p.description || '',
      price: p.price ?? '', stock: p.stock ?? 1,
      availability: (p.stock ?? 0) > 0 ? 'In Stock' : 'Out of Stock'
    });
    if (local) apply(local);
    else fetch(`https://dummyjson.com/products/${id}`).then(r => r.json()).then(apply)
      .catch(() => setMessage({ type: 'error', text: 'Failed to load product.' }));
  }, [id, isEdit, productsList]);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e, isDraft = false) => {
    e.preventDefault();
    if (!form.title.trim()) return setMessage({ type: 'error', text: 'Product Name is required' });
    setSubmitting(true);
    setMessage(null);
    const payload = {
      title: form.title, category: form.category, brand: form.brand,
      description: form.description, price: Number(form.price) || 0,
      stock: Number(form.stock) || 0
    };
    try {
      const url = isEdit ? `https://dummyjson.com/products/${id}` : 'https://dummyjson.com/products/add';
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const saved = await res.json();
      upsertProduct({ ...saved, ...payload, id: saved.id ?? Number(id) });
      setMessage({ type: 'success', text: isDraft ? 'Saved as draft' : (isEdit ? 'Product updated' : 'Product published') });
      setTimeout(() => navigate('/products'), 700);
    } catch {
      setMessage({ type: 'error', text: 'Request failed.' });
    } finally { setSubmitting(false); }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Product' : 'Add Product'}</h1>
        </div>
      </header>

      <form className="form-stack" onSubmit={(e) => submit(e, false)}>
        <div className="card">
          <div className="card-title">Products Description</div>
          <div className="form-grid two">
            <div className="form-row">
              <label>Product Name</label>
              <input name="title" value={form.title} onChange={change} placeholder="Enter product name" />
            </div>
            <div className="form-row">
              <label>Category</label>
              <select name="category" value={form.category} onChange={change}>
                <option value="">Select Category</option>
                <option value="smartphones">Smartphones</option>
                <option value="laptops">Laptops</option>
                <option value="fragrances">Fragrances</option>
                <option value="skincare">Skincare</option>
                <option value="groceries">Groceries</option>
                <option value="home-decoration">Home Decoration</option>
              </select>
            </div>
            <div className="form-row">
              <label>Brand</label>
              <select name="brand" value={form.brand} onChange={change}>
                <option value="">Select Brand</option>
                <option>Apple</option><option>Samsung</option><option>HP</option>
                <option>Dell</option><option>Sony</option>
              </select>
            </div>
            <div className="form-row">
              <label>Color</label>
              <select name="color" value={form.color} onChange={change}>
                <option value="">Select color</option>
                <option>Black</option><option>White</option><option>Silver</option><option>Gold</option>
              </select>
            </div>
            <div className="form-row">
              <label>Weight (kg)</label>
              <input name="weight" type="number" value={form.weight} onChange={change} />
            </div>
            <div className="form-grid two inline">
              <div className="form-row">
                <label>Length (cm)</label>
                <input name="length" type="number" value={form.length} onChange={change} />
              </div>
              <div className="form-row">
                <label>Width (cm)</label>
                <input name="width" type="number" value={form.width} onChange={change} />
              </div>
            </div>
          </div>
          <div className="form-row" style={{ marginTop: 14 }}>
            <label>Description</label>
            <textarea
              name="description" value={form.description} onChange={change}
              placeholder="Receipt info (optional)" rows={3}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-title">Pricing & Availability</div>
          <div className="form-grid three">
            <div className="form-row">
              <label>Price (USD)</label>
              <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={change} />
            </div>
            <div className="form-row">
              <label>Length (cm)</label>
              <input name="length" type="number" value={form.length} onChange={change} />
            </div>
            <div className="form-row">
              <label>Width (cm)</label>
              <input name="width" type="number" value={form.width} onChange={change} />
            </div>
            <div className="form-row">
              <label>Stock Quantity</label>
              <div className="stepper">
                <button type="button" onClick={() => setForm(f => ({ ...f, stock: Math.max(0, Number(f.stock) - 1) }))}>−</button>
                <input name="stock" type="number" value={form.stock} onChange={change} />
                <button type="button" onClick={() => setForm(f => ({ ...f, stock: Number(f.stock) + 1 }))}>+</button>
              </div>
            </div>
            <div className="form-row" style={{ gridColumn: 'span 2' }}>
              <label>Availability Status</label>
              <select name="availability" value={form.availability} onChange={change}>
                <option>Select Availability</option>
                <option>In Stock</option>
                <option>Out of Stock</option>
                <option>Pre-order</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Products Images</div>
          <label className="upload-zone">
            <input
              type="file" accept="image/*" hidden
              onChange={(e) => setImageName(e.target.files?.[0]?.name || '')}
            />
            <div className="upload-icon">⬆</div>
            <div><strong>Click to upload</strong> or drag and drop SVG, PNG, JPG or GIF (MAX. 800×400px)</div>
            {imageName && <div className="muted small" style={{ marginTop: 8 }}>{imageName}</div>}
          </label>
        </div>

        {message && <div className={'banner ' + message.type}>{message.text}</div>}

        <div className="form-actions">
          <button type="button" className="btn" onClick={(e) => submit(e, true)} disabled={submitting}>Draft</button>
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting ? 'Saving…' : (isEdit ? 'Save Changes' : 'Publish')}
          </button>
        </div>
      </form>
    </div>
  );
}
