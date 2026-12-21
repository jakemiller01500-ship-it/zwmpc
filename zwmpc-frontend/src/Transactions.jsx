import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ product_id: '', quantity: 1, transaction_type: 'SALE' });
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [resTrans, resProducts] = await Promise.all([
        axios.get(`${API_URL}/api/transactions`, config),
        axios.get(`${API_URL}/api/products`, config)
      ]);
      setTransactions(resTrans.data);
      setProducts(resProducts.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(`${API_URL}/api/transactions`, formData, config);
      setMessage(`${formData.transaction_type} processed successfully!`);
      setFormData({ product_id: '', quantity: 1, transaction_type: 'SALE' });
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
      
      fetchData(); // Refresh table
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error processing transaction');
    }
  };

  const handleProductChange = (e) => {
    setFormData({ ...formData, product_id: e.target.value });
  };

  const selectedProduct = products.find(p => p.id === parseInt(formData.product_id));

  return (
    <div>
      <h2 className="page-title">Merchandising Transactions</h2>

      <div style={styles.layout}>
        
        {/* Transaction Form */}
        <div className="theme-card" style={{ flex: '1 1 350px', marginBottom: 0 }}>
          <h3 style={styles.cardTitle}>
            <span style={styles.titleChip}>⇄</span>
            Process New Transaction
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
          
          <form onSubmit={handleSubmit} style={styles.form}>
            <div>
              <label style={styles.label}>Transaction Type</label>
              <select name="transaction_type" value={formData.transaction_type} onChange={(e) => setFormData({...formData, transaction_type: e.target.value})} className="theme-input">
                <option value="SALE">Record a Sale (Out)</option>
                <option value="RESTOCK">Record a Restock (In)</option>
              </select>
            </div>

            <div>
              <label style={styles.label}>Select Product</label>
              <select name="product_id" value={formData.product_id} onChange={handleProductChange} required className="theme-input">
                <option value="">-- Select Product --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock_quantity})</option>
                ))}
              </select>
            </div>

            <div>
              <label style={styles.label}>Quantity</label>
              <input type="number" min="1" name="quantity" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})} required className="theme-input" />
            </div>

            {selectedProduct && (
              <div style={styles.summary}>
                <p style={styles.unitPrice}>Unit Price: <strong style={{ color: 'var(--text-dark)' }}>₱{parseFloat(selectedProduct.price).toFixed(2)}</strong></p>
                <p style={styles.total}>
                  Total: ₱{(selectedProduct.price * formData.quantity).toFixed(2)}
                </p>
              </div>
            )}

            <button type="submit" className="btn-primary" style={{ marginTop: '6px', padding: '14px 20px' }}>
              Process Transaction
            </button>
          </form>
        </div>

        {/* Transaction History */}
        <div style={{ flex: '2 1 600px', minWidth: 0 }}>
          <h3 style={styles.listTitle}>
            <span style={styles.dot}></span>
            Recent Transactions
          </h3>
          <div className="theme-table-container">
            <table className="theme-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>By</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr><td colSpan="6" style={styles.emptyCell}>No transactions yet.</td></tr>
                ) : (
                  transactions.map(t => (
                    <tr key={t.id}>
                      <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{new Date(t.created_at).toLocaleDateString()}</td>
                      <td style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{t.product_name}</td>
                      <td>
                        <span style={{ 
                          ...styles.typePill,
                          background: t.transaction_type === 'SALE' ? '#ffebee' : '#e8f5e9',
                          color: t.transaction_type === 'SALE' ? '#d32f2f' : '#2e7d32',
                          border: t.transaction_type === 'SALE' ? '1px solid #ffcdd2' : '1px solid #a5d6a7'
                        }}>
                          <span style={{ ...styles.typeDot, background: t.transaction_type === 'SALE' ? '#d32f2f' : '#2e7d32' }}></span>
                          {t.transaction_type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{t.quantity}</td>
                      <td style={{ fontWeight: 700, color: 'var(--dark-pink)' }}>₱{parseFloat(t.total_price).toFixed(2)}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{t.cashier_name}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: {
    display: 'flex',
    gap: '30px',
    marginBottom: '20px',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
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
    fontSize: '1.05rem',
    fontWeight: 700,
    boxShadow: '0 4px 10px rgba(163, 23, 79, 0.28)',
    flexShrink: 0,
  },
  message: {
    padding: '10px 14px',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '0.9rem',
    margin: '0 0 16px 0',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: 700,
    fontSize: '0.76rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--plum)',
  },
  summary: {
    background: 'linear-gradient(135deg, #fff0f4 0%, #fde4eb 100%)',
    padding: '16px 18px',
    borderRadius: '14px',
    border: '1px solid #f6cfdb',
    borderLeft: '4px solid var(--dark-pink)',
  },
  unitPrice: {
    margin: '0 0 6px 0',
    color: 'var(--text-muted)',
    fontSize: '0.92rem',
  },
  total: {
    margin: 0,
    color: 'var(--dark-pink)',
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: 800,
    letterSpacing: '-0.01em',
  },
  listTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginTop: 0,
    marginBottom: '16px',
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
  emptyCell: {
    padding: '48px 20px',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
  },
  typePill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    padding: '5px 12px',
    borderRadius: '999px',
    fontSize: '0.74rem',
    fontWeight: 700,
    letterSpacing: '0.06em',
  },
  typeDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
  },
};