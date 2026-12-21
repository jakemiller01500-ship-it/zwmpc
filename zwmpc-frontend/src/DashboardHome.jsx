import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';

export default function DashboardHome() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [resStats, resAnalytics] = await Promise.all([
          axios.get(`${API_URL}/api/dashboard/stats`, config),
          axios.get(`${API_URL}/api/dashboard/analytics`, config)
        ]);
        setStats(resStats.data);
        setAnalytics(resAnalytics.data);
      } catch (err) { console.error(err); }
    };
    fetchData();
  }, [API_URL, token]);

  if (!stats || !analytics) {
    return (
      <div style={s.loadingWrap}>
        <style>{localCss}</style>
        <div style={s.spinner} className="zw-spinner"></div>
        <h2 style={s.loadingText}>Loading Analytics...</h2>
      </div>
    );
  }

  const lowStock = stats.low_stock_count > 0;

  return (
    <div>
      <style>{localCss}</style>

      {/* Page Title */}
      <h2 className="page-title">Welcome, {user.username}</h2>
      <p style={s.subtitle}>
        {user.role === 'super_admin' ? 'System-Wide Overview' : 'Branch Overview'}
      </p>

      {/* STATS CARDS */}
      <div style={s.statsGrid}>
        
        {/* Today's Sales */}
        <div className="theme-card zw-stat" style={s.statCard}>
          <div style={s.statTop}>
            <span style={{ ...s.iconChip, background: 'linear-gradient(135deg, #c9456f 0%, #a3174f 100%)' }}>💰</span>
            <h3 style={s.statLabel}>Today's Sales</h3>
          </div>
          <h1 style={s.statValue}>
            ₱{parseFloat(stats.todays_sales).toFixed(2)}
          </h1>
        </div>

        {/* Today's Transactions */}
        <div className="theme-card zw-stat" style={s.statCard}>
          <div style={s.statTop}>
            <span style={{ ...s.iconChip, background: 'linear-gradient(135deg, #f0a3b7 0%, #c9456f 100%)' }}>🛒</span>
            <h3 style={s.statLabel}>Today's Transactions</h3>
          </div>
          <h1 style={s.statValue}>
            {stats.todays_transactions}
          </h1>
        </div>

        {/* Total Products */}
        <div className="theme-card zw-stat" style={s.statCard}>
          <div style={s.statTop}>
            <span style={{ ...s.iconChip, background: 'linear-gradient(135deg, #8f6f7c 0%, #5a1a37 100%)' }}>📦</span>
            <h3 style={s.statLabel}>Total Products</h3>
          </div>
          <h1 style={s.statValue}>
            {stats.total_products}
          </h1>
        </div>

        {/* Low Stock Alerts (Red if > 0) */}
        <div className="theme-card zw-stat" style={{ 
          ...s.statCard,
          border: stats.low_stock_count > 0 ? '1px solid #f3b9bd' : '1px solid var(--border-color)',
          background: stats.low_stock_count > 0 ? 'linear-gradient(180deg, #fff5f5 0%, #ffecec 100%)' : 'var(--white)'
        }}>
          <div style={s.statTop}>
            <span style={{ 
              ...s.iconChip, 
              background: lowStock ? 'linear-gradient(135deg, #e0524f 0%, #c0272d 100%)' : 'linear-gradient(135deg, #3f9d62 0%, #2a7a49 100%)' 
            }}>⚠️</span>
            <h3 style={{ 
              ...s.statLabel,
              color: stats.low_stock_count > 0 ? '#d32f2f' : 'var(--text-muted)'
            }}>
              Low Stock Alerts
            </h3>
          </div>
          <h1 style={{ 
            ...s.statValue,
            color: stats.low_stock_count > 0 ? '#d32f2f' : 'var(--text-dark)' 
          }}>
            {stats.low_stock_count}
          </h1>
        </div>
      </div>

      {/* CHARTS */}
      <div style={s.chartsGrid}>
        
        {/* Revenue Trend Chart */}
        <div className="theme-card">
          <h3 style={s.chartTitle}>
            <span style={s.chartDot}></span>
            Revenue Trend (Last 7 Days)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.salesTrend} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 6" stroke="#f3dce4" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip 
                formatter={(value) => `₱${value}`} 
                contentStyle={s.tooltip}
                cursor={{ stroke: '#f0a3b7', strokeWidth: 1 }}
              />
              {/* Changed line color to match theme */}
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="var(--dark-pink)"
                strokeWidth={3}
                dot={{ r: 4, fill: '#ffffff', stroke: '#a3174f', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#a3174f', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products Chart */}
        <div className="theme-card">
          <h3 style={s.chartTitle}>
            <span style={s.chartDot}></span>
            Top 5 Best-Selling Products
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.topProducts} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="zwBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c9456f" />
                  <stop offset="100%" stopColor="#f0a3b7" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 6" stroke="#f3dce4" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={s.tooltip} cursor={{ fill: 'rgba(240, 163, 183, 0.15)' }} />
              {/* Changed bar color to match theme */}
              <Bar dataKey="total_sold" fill="url(#zwBarGradient)" radius={[8, 8, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}

// --- LOCAL CSS (spinner + stat card hover) ---
const localCss = `
@keyframes zw-spin { to { transform: rotate(360deg); } }
.zw-spinner { animation: zw-spin 0.9s linear infinite; }
.zw-stat { overflow: hidden; }
.zw-stat::after {
  content: '';
  position: absolute;
  right: -40px; bottom: -40px;
  width: 120px; height: 120px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(240, 163, 183, 0.35) 0%, transparent 70%);
  pointer-events: none;
}
`;

// --- STYLES ---
const s = {
  loadingWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    marginTop: '80px',
  },
  spinner: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    border: '4px solid #f6d3de',
    borderTopColor: 'var(--dark-pink)',
  },
  loadingText: {
    color: 'var(--dark-pink)',
    margin: 0,
    fontSize: '1.2rem',
  },
  subtitle: {
    color: 'var(--text-muted)',
    marginTop: '-10px',
    marginBottom: '32px',
    fontSize: '1.05rem',
    fontWeight: 500,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
    marginBottom: '30px',
  },
  statCard: {
    marginBottom: 0,
    padding: '24px',
  },
  statTop: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '18px',
  },
  iconChip: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    fontSize: '1.2rem',
    boxShadow: '0 6px 14px rgba(163, 23, 79, 0.25)',
    flexShrink: 0,
  },
  statLabel: {
    margin: 0,
    fontSize: '0.78rem',
    fontWeight: 700,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    fontFamily: 'var(--font-body)',
  },
  statValue: {
    margin: 0,
    fontSize: '2.3rem',
    fontWeight: 800,
    letterSpacing: '-0.02em',
    color: 'var(--text-dark)',
    lineHeight: 1.1,
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(400px, 100%), 1fr))',
    gap: '20px',
  },
  chartTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginTop: 0,
    marginBottom: '20px',
    color: 'var(--text-dark)',
    fontSize: '1.1rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '14px',
  },
  chartDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #f0a3b7 0%, #a3174f 100%)',
    flexShrink: 0,
  },
  tooltip: {
    borderRadius: '12px',
    border: '1px solid #f0dce3',
    boxShadow: '0 10px 30px rgba(163, 23, 79, 0.18)',
    fontFamily: 'var(--font-body)',
    padding: '10px 14px',
  },
};