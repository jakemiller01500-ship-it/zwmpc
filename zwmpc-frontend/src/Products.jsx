import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [formData, setFormData] = useState({ 
    name: '', sku: '', category: 'General', price: '', stock_quantity: 0, branch_id: '' 
  });
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [resProducts, resBranches] = await Promise.all([
        axios.get(`${API_URL}/api/products`, config),
        user.role === 'super_admin' ? axios.get(`${API_URL}/api/branches`, config) : Promise.resolve({ data: [] })
      ]);
      setProducts(resProducts.data);
      setBranches(resBranches.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(`${API_URL}/api/products`, formData, config);
      setMessage('Product added successfully!');
      setFormData({ name: '', sku: '', category: 'General', price: '', stock_quantity: 0, branch_id: '' });
      setTimeout(() => setMessage(''), 3000);
      fetchData(); 
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error adding product');
    }
  };

  const downloadCSV = () => {
    if (products.length === 0) return alert('No products to export');
    const headers = ['Branch', 'Product Name', 'SKU', 'Category', 'Price', 'Stock Quantity'];
    const rows = products.map(p => [p.branch_name, p.name, p.sku, p.category, p.price, p.stock_quantity]);
    let csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `inventory_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div>
      <h2 className="page-title">Product & Inventory</h2>

      {/* Add Product Form */}
      {(user.role === 'super_admin' || user.role === 'admin') && (
        <div className="theme-card">
          <h3 style={styles.cardTitle}>
            <span style={styles.titleChip}>＋</span>
            Add New Product
          </h3>
          
          {message && (
            <p style={{
              ...styles.message,
              color: message.includes('success') ? '#2e7d32' : '#d32f2f',
              background: message.includes('success') ? '#e8f5e9' : '#ffebee',
              border: message.includes('success') ? '1px solid #a5d6a7' : '1px solid #ffcdd2',
            }}>
              {message}
            </p>
          )}
          
          {/* CSS Grid for beautiful spacing */}
          <form onSubmit={handleSubmit} style={styles.form}>
            
            <div>
              <label style={styles.label}>Product Name</label>
              <input type="text" name="name" placeholder="e.g. Fresh Milk" value={formData.name} onChange={handleChange} required className="theme-input" />
            </div>

            <div>
              <label style={styles.label}>SKU (Unique)</label>
              <input type="text" name="sku" placeholder="e.g. MLK-001" value={formData.sku} onChange={handleChange} required className="theme-input" />
            </div>

            <div>
              <label style={styles.label}>Category</label>
              <input type="text" name="category" placeholder="e.g. Dairy" value={formData.category} onChange={handleChange} required className="theme-input" />
            </div>

            <div>
              <label style={styles.label}>Price (₱)</label>
              <input type="number" step="0.01" name="price" placeholder="0.00" value={formData.price} onChange={handleChange} required className="theme-input" />
            </div>

            <div>
              <label style={styles.label}>Initial Stock</label>
              <input type="number" name="stock_quantity" placeholder="0" value={formData.stock_quantity} onChange={handleChange} required className="theme-input" />
            </div>
            
            {user.role === 'super_admin' && (
              <div>
                <label style={styles.label}>Assign to Branch</label>
                <select name="branch_id" value={formData.branch_id} onChange={handleChange} required className="theme-input">
                  <option value="">Select Branch</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                </select>
              </div>
            )}

            <div style={{ gridColumn: '1 / -1', marginTop: '6px' }}>
              <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px 20px' }}>Save Product</button>
            </div>
          </form>
        </div>
      )}

      {/* Table Header */}
      <div style={styles.tableHeader}>
        <h3 style={styles.listTitle}>
          <span style={styles.dot}></span>
          Inventory List
        </h3>
        <button onClick={downloadCSV} className="btn-success" style={styles.exportBtn}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Products Table */}
      <div className="theme-table-container">
        <table className="theme-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock Status</th>
              <th>Branch</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan="6" style={styles.emptyCell}>No products found.</td></tr>
            ) : (
              products.map(product => (
                <tr key={product.id}>
                  <td>
                    <div style={styles.nameCell}>
                      <span style={styles.productChip}>📦</span>
                      <span style={{ fontWeight: 700, color: 'var(--dark-pink)' }}>{product.name}</span>
                    </div>
                  </td>
                  <td>
                    <span style={styles.skuPill}>{product.sku}</span>
                  </td>
                  <td>
                    <span style={styles.categoryTag}>{product.category}</span>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--text-dark)' }}>₱{parseFloat(product.price).toFixed(2)}</td>
                  <td>
                    {product.stock_quantity <= 10 ? (
                      <span style={styles.lowStock}>
                        ⚠️ {product.stock_quantity} (Low)
                      </span>
                    ) : (
                      <span style={styles.okStock}>
                        <span style={styles.okDot}></span>
                        {product.stock_quantity} in stock
                      </span>
                    )}
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{product.branch_name}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: 700,
    fontSize: '0.76rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--plum)',
  },
  cardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: 0,
    marginBottom: '20px',
    color: 'var(--text-dark)',
    fontSize: '1.15rem',
  },
  titleChip: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #c9456f 0%, #a3174f 100%)',
    color: '#ffffff',
    fontSize: '1.1rem',
    fontWeight: 700,
    boxShadow: '0 4px 10px rgba(163, 23, 79, 0.28)',
  },
  message: {
    padding: '12px 16px',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '0.9rem',
    margin: '0 0 16px 0',
  },
  form: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginTop: '20px',
  },
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '16px',
    marginTop: '40px',
  },
  listTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    margin: 0,
    color: 'var(--text-dark)',
    fontSize: '1.2rem',
  },
  dot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #f0a3b7 0%, #a3174f 100%)',
    flexShrink: 0,
  },
  exportBtn: {
    padding: '10px 20px',
    fontSize: '0.88rem',
    borderRadius: '999px',
  },
  emptyCell: {
    padding: '48px 20px',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
  },
  nameCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  productChip: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: '#fde4eb',
    fontSize: '1rem',
    flexShrink: 0,
  },
  skuPill: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '8px',
    background: '#fdf2f5',
    color: 'var(--text-muted)',
    fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
    fontSize: '0.8rem',
    fontWeight: 600,
    letterSpacing: '0.02em',
  },
  categoryTag: {
    display: 'inline-block',
    padding: '5px 12px',
    borderRadius: '999px',
    background: '#fde4eb',
    color: 'var(--rose-deep)',
    fontSize: '0.78rem',
    fontWeight: 700,
  },
  lowStock: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#ffebee',
    color: '#d32f2f',
    padding: '6px 14px',
    borderRadius: '999px',
    fontWeight: 700,
    fontSize: '0.82rem',
    border: '1px solid #ffcdd2',
  },
  okStock: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    color: '#2e7d32',
    fontWeight: 700,
    fontSize: '0.9rem',
  },
  okDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#2e7d32',
    boxShadow: '0 0 0 3px rgba(46, 125, 50, 0.18)',
  },
};