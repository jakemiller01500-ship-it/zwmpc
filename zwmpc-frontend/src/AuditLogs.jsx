import { useState, useEffect } from 'react';
import axios from 'axios';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const token = localStorage.getItem('token');
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/audit-logs`, { headers: { Authorization: `Bearer ${token}` } });
        setLogs(res.data);
      } catch (err) { console.error(err); }
    };
    fetchLogs();
  }, [API_URL, token]);

  return (
    <div>
      <h2 className="page-title">System Audit Trail</h2>
      <p style={styles.subtitle}>
        Review the latest system activities, user logins, and data synchronizations.
      </p>
      
      <div className="theme-table-container">
        <table className="theme-table" style={{ minWidth: '700px' }}>
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>User</th>
              <th>Action</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan="4" style={styles.emptyCell}>
                  <div style={styles.emptyIcon}>🛡️</div>
                  No audit logs found.
                </td>
              </tr>
            ) : (
              logs.map(log => (
                <tr key={log.id}>
                  <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap', fontSize: '0.9rem' }}>
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td>
                    <div style={styles.userCell}>
                      <span style={styles.avatar}>{(log.username || 'System').charAt(0).toUpperCase()}</span>
                      <span style={{ fontWeight: 700, color: 'var(--text-dark)' }}>
                        {log.username || 'System'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span style={styles.actionPill}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-dark)', lineHeight: 1.5 }}>
                    {log.details}
                  </td>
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
  subtitle: {
    color: 'var(--text-muted)',
    marginTop: '-10px',
    marginBottom: '28px',
    fontSize: '1.02rem',
    fontWeight: 500,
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
  userCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  avatar: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #c9456f 0%, #a3174f 100%)',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '0.9rem',
    boxShadow: '0 4px 10px rgba(163, 23, 79, 0.28)',
    flexShrink: 0,
  },
  actionPill: {
    display: 'inline-block',
    padding: '5px 13px',
    borderRadius: '999px',
    fontSize: '0.74rem',
    fontWeight: 700,
    letterSpacing: '0.06em',
    background: '#fdf2f5',
    color: 'var(--dark-pink)',
    border: '1px solid var(--primary-pink)',
    whiteSpace: 'nowrap',
  },
};