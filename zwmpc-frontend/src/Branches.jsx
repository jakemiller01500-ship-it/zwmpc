import { useState, useEffect } from 'react';
import axios from 'axios';
import ConfirmModal from './ConfirmModal';

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [formData, setFormData] = useState({ branch_name: '', location: '' });
  const [message, setMessage] = useState('');
  
  const [modalConfig, setModalConfig] = useState({ isOpen: false, title: '', message: '', action: null });

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchBranches = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/branches`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBranches(res.data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchBranches(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/branches`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Branch added successfully!');
      setFormData({ branch_name: '', location: '' });
      fetchBranches();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error adding branch');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await axios.put(`${API_URL}/api/branches/${id}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBranches();
    } catch (error) { alert('Error toggling branch status'); }
  };

  const triggerDelete = (branch) => {
    setModalConfig({
      isOpen: true,
      title: 'Delete Branch',
      message: `WARNING: Are you sure you want to permanently delete ${branch.branch_name}? All assigned users will lose their branch assignment and will be locked out.`,
      action: async () => {
        try {
          await axios.delete(`${API_URL}/api/branches/${branch.id}`, { headers: { Authorization: `Bearer ${token}` } });
          fetchBranches();
        } catch (err) { 
          alert(err.response?.data?.message || 'Error deleting branch'); 
        }
        setModalConfig(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  return (
    <div>
      <h2 className="page-title">Branch Management</h2>
      
      {user.role === 'super_admin' && (
        <div className="theme-card">
          <h3 style={s.cardTitle}>
            <span style={s.titleChip}>＋</span>
            Add New Branch
          </h3>
          {message && (
            <p style={{
              ...s.message,
              color: message.includes('success') ? '#2e7d32' : '#d32f2f',
              background: message.includes('success') ? '#e8f5e9' : '#ffebee',
              border: message.includes('success') ? '1px solid #a5d6a7' : '1px solid #ffcdd2',
            }}>{message}</p>
          )}
          <form onSubmit={handleSubmit} style={s.form}>
            <input type="text" placeholder="Branch Name" required value={formData.branch_name} onChange={(e) => setFormData({...formData, branch_name: e.target.value})} className="theme-input" style={{ flex: 1, minWidth: '250px' }} />
            <input type="text" placeholder="Location" required value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="theme-input" style={{ flex: 1, minWidth: '250px' }} />
            <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap', padding: '12px 28px' }}>Add Branch</button>
          </form>
        </div>
      )}

      <div className="theme-table-container">
        <table className="theme-table">
          <thead>
            <tr>
              <th style={{ width: '80px' }}>ID</th>
              <th>Branch Name</th>
              <th>Location</th>
              <th>Status</th>
              {user.role === 'super_admin' && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {branches.length === 0 ? (
              <tr><td colSpan={user.role === 'super_admin' ? "5" : "4"} style={s.emptyCell}>No branches found.</td></tr>
            ) : (
              branches.map(b => (
                <tr key={b.id}>
                  <td>
                    <span style={s.idPill}>#{b.id}</span>
                  </td>
                  <td>
                    <div style={s.nameCell}>
                      <span style={{
                        ...s.branchChip,
                        background: b.is_active ? 'linear-gradient(135deg, #c9456f 0%, #a3174f 100%)' : 'linear-gradient(135deg, #c9b3bb 0%, #9d8590 100%)',
                        boxShadow: b.is_active ? '0 4px 10px rgba(163, 23, 79, 0.28)' : 'none',
                      }}>🏢</span>
                      <span style={{ fontWeight: 700, color: b.is_active ? 'var(--dark-pink)' : '#999' }}>
                        {b.branch_name}
                      </span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{b.location}</td>
                  <td>
                    <span style={{ 
                      ...s.statusPill,
                      background: b.is_active ? '#e8f5e9' : '#ffebee', 
                      color: b.is_active ? '#2e7d32' : '#d32f2f',
                      border: b.is_active ? '1px solid #a5d6a7' : '1px solid #ffcdd2'
                    }}>
                      <span style={{ ...s.statusDot, background: b.is_active ? '#2e7d32' : '#d32f2f' }}></span>
                      {b.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  {user.role === 'super_admin' && (
                    <td>
                      <div style={s.actions}>
                        <button onClick={() => handleToggleStatus(b.id)} className={b.is_active ? "btn-secondary" : "btn-success"} style={s.smallBtn}>
                          {b.is_active ? 'Set Inactive' : 'Set Active'}
                        </button>
                        <button onClick={() => triggerDelete(b)} className="btn-danger" style={s.smallBtn}>
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal 
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={modalConfig.action}
        title={modalConfig.title}
        message={modalConfig.message}
      />
    </div>
  );
}

// --- STYLES ---
const s = {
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
    padding: '10px 14px',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '0.9rem',
    margin: '0 0 16px 0',
  },
  form: {
    display: 'flex',
    gap: '15px',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  emptyCell: {
    padding: '48px 20px',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
  },
  idPill: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '8px',
    background: '#fdf2f5',
    color: 'var(--text-muted)',
    fontSize: '0.82rem',
    fontWeight: 700,
  },
  nameCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  branchChip: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    fontSize: '1rem',
    flexShrink: 0,
  },
  statusPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    padding: '6px 14px',
    borderRadius: '999px',
    fontSize: '0.74rem',
    fontWeight: 700,
    letterSpacing: '0.06em',
  },
  statusDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  smallBtn: {
    padding: '7px 16px',
    fontSize: '0.84rem',
    borderRadius: '999px',
  },
};