import { useState } from 'react';
import axios from 'axios';

export default function Reports() {
  const [transactions, setTransactions] = useState([]);
  const [dates, setDates] = useState({ start: '', end: '' });
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/reports/transactions?startDate=${dates.start}&endDate=${dates.end}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (transactions.length === 0) return alert('No data to export');
    
    const headers = ['Date', 'Branch', 'Product', 'Type', 'Qty', 'Total Price', 'Cashier'];
    const rows = transactions.map(t => [
      new Date(t.created_at).toLocaleDateString(),
      t.branch_name,
      t.product_name,
      t.transaction_type,
      t.quantity,
      t.total_price,
      t.cashier_name
    ]);

    let csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sales_report_${dates.start}_to_${dates.end}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div>
      <h2 className="page-title">Sales & Inventory Reports</h2>
      
      {/* Filter Form */}
      <div className="theme-card">
        <form onSubmit={fetchReport} style={styles.form}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={styles.label}>
              Start Date
            </label>
            <input 
              type="date" 
              required 
              value={dates.start} 
              onChange={(e) => setDates({...dates, start: e.target.value})} 
              className="theme-input" 
            />
          </div>
          
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={styles.label}>
              End Date
            </label>
            <input 
              type="date" 
              required 
              value={dates.end} 
              onChange={(e) => setDates({...dates, end: e.target.value})} 
              className="theme-input" 
            />
          </div>
          
          <button type="submit" className="btn-primary" style={styles.actionBtn}>
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
          
          {transactions.length > 0 && (
            <button 
              type="button" 
              onClick={downloadCSV} 
              className="btn-success" 
              style={{ ...styles.actionBtn, marginLeft: 'auto' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download CSV
            </button>
          )}
        </form>
      </div>

      {/* Results Table */}
      <div className="theme-table-container">
        <table className="theme-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Branch</th>
              <th>Product</th>
              <th>Type</th>
              <th>Qty</th>
              <th>Total</th>
              <th>Cashier</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan="7" style={styles.emptyCell}>
                  <div style={styles.emptyIcon}>📊</div>
                  No transactions found for this date range. Please select dates and generate a report.
                </td>
              </tr>
            ) : (
              transactions.map(t => (
                <tr key={t.id}>
                  <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{new Date(t.created_at).toLocaleDateString()}</td>
                  <td>
                    <span style={styles.branchTag}>{t.branch_name}</span>
                  </td>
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
  );
}

const styles = {
  form: {
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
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
  actionBtn: {
    height: '46px',
    minWidth: '160px',
    padding: '0 24px',
  },
  emptyCell: {
    padding: '56px 20px',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
  },
  emptyIcon: {
    width: '56px',
    height: '56px',
    margin: '0 auto 14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '16px',
    background: '#fde4eb',
    fontSize: '1.6rem',
    fontStyle: 'normal',
  },
  branchTag: {
    display: 'inline-block',
    padding: '5px 12px',
    borderRadius: '999px',
    background: '#fde4eb',
    color: 'var(--rose-deep)',
    fontSize: '0.78rem',
    fontWeight: 700,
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