import { useState, useEffect } from 'react';
import axios from 'axios';
import ConfirmModal from './ConfirmModal';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranches, setSelectedBranches] = useState({}); 
  
  // State for Delete/Reject Modal
  const [modalConfig, setModalConfig] = useState({
    isOpen: false, title: '', message: '', action: null
  });

  // State for Edit Modal
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({ role: '', branch_id: '' });
  const [editError, setEditError] = useState('');

  const token = localStorage.getItem('token');
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const API_URL = import.meta.env.VITE_API_URL;

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [resUsers, resBranches] = await Promise.all([
        axios.get(`${API_URL}/api/users/all`, config),
        axios.get(`${API_URL}/api/branches`, config)
      ]);
      setUsers(resUsers.data);
      setBranches(resBranches.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (id, role) => {
    if (role !== 'super_admin' && !selectedBranches[id]) {
      alert("Please assign a branch to this user before approving.");
      return; 
    }

    try {
      await axios.post(`${API_URL}/api/users/approve`, 
        { user_id: id, branch_id: selectedBranches[id] }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
      alert("User approved and assigned to branch successfully!");
    } catch (err) { 
      alert(err.response?.data?.message || 'Error approving user'); 
    }
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setEditFormData({ role: user.role, branch_id: user.branch_id || '' });
    setEditError('');
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (editFormData.role !== 'super_admin' && !editFormData.branch_id) {
      return setEditError('Please assign a branch for this role.');
    }

    try {
      await axios.put(`${API_URL}/api/users/${editingUser.id}`, editFormData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditingUser(null); 
      fetchData(); 
    } catch (err) {
      setEditError(err.response?.data?.message || 'Error updating user');
    }
  };

  const triggerReject = (id) => {
    setModalConfig({
      isOpen: true,
      title: 'Reject Request',
      message: 'Are you sure you want to reject and permanently delete this registration request?',
      action: async () => {
        try {
          await axios.delete(`${API_URL}/api/users/reject/${id}`, { headers: { Authorization: `Bearer ${token}` } });
          fetchData();
        } catch (err) { alert('Error rejecting user'); }
        setModalConfig(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const triggerDelete = (id) => {
    setModalConfig({
      isOpen: true,
      title: 'Delete User Account',
      message: 'WARNING: Are you sure you want to permanently delete this user? This action cannot be undone.',
      action: async () => {
        try {
          await axios.delete(`${API_URL}/api/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
          fetchData();
        } catch (err) { alert(err.response?.data?.message || 'Error deleting user'); }
        setModalConfig(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  return (
    <div>
      <style>{localCss}</style>

      <h2 className="page-title">User Management</h2>
      
      <div className="theme-table-container">
        <table className="theme-table" style={{ minWidth: '900px' }}>
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Branch</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan="6" style={s.emptyCell}>No users found.</td></tr>
            ) : (
              users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={s.userCell}>
                      <span style={s.avatar}>{u.username.charAt(0).toUpperCase()}</span>
                      <span style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{u.username}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                  <td>
                    <strong style={{
                      ...s.rolePill,
                      color: u.role === 'super_admin' ? '#d32f2f' : 'var(--dark-pink)',
                      background: u.role === 'super_admin' ? '#fde8e8' : '#fde4eb',
                    }}>
                      {u.role.toUpperCase()}
                    </strong>
                  </td>
                  
                  {/* Branch Column */}
                  <td>
                    {u.is_approved ? (u.branch_name || <span style={s.unassigned}>UNASSIGNED</span>) : (
                      currentUser.role === 'super_admin' && u.role !== 'super_admin' ? (
                        <select 
                          onChange={(e) => setSelectedBranches({...selectedBranches, [u.id]: e.target.value})}
                          defaultValue=""
                          className="theme-input"
                          style={{ padding: '8px 36px 8px 12px', width: '160px', fontSize: '0.88rem' }}
                        >
                          <option value="">-- Assign --</option>
                          {branches.filter(b => b.is_active).map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                        </select>
                      ) : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Pending</span>
                    )}
                  </td>

                  {/* Status Column */}
                  <td>
                    <span style={{ 
                      ...s.statusPill,
                      background: u.is_approved ? '#e8f5e9' : '#fff8e1', 
                      color: u.is_approved ? '#2e7d32' : '#f57f17',
                      border: u.is_approved ? '1px solid #a5d6a7' : '1px solid #ffe082'
                    }}>
                      <span style={{ ...s.statusDot, background: u.is_approved ? '#2e7d32' : '#f57f17' }}></span>
                      {u.is_approved ? 'APPROVED' : 'PENDING'}
                    </span>
                  </td>

                  {/* Actions Column */}
                  <td>
                    <div style={s.actions}>
                    
                      {!u.is_approved && (
                        <>
                          <button onClick={() => handleApprove(u.id, u.role)} className="btn-success" style={s.smallBtn}>Approve</button>
                          <button onClick={() => triggerReject(u.id)} className="btn-danger" style={s.smallBtn}>Reject</button>
                        </>
                      )}

                      {u.is_approved && currentUser.role === 'super_admin' && parseInt(currentUser.id) !== parseInt(u.id) && (
                        <button onClick={() => openEditModal(u)} className="btn-primary" style={s.smallBtn}>
                          Edit
                        </button>
                      )}

                      {currentUser.role === 'super_admin' && parseInt(currentUser.id) !== parseInt(u.id) && (
                        <button onClick={() => triggerDelete(u.id)} className="btn-danger" style={s.smallBtn}>
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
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

      {/* --- EDIT USER MODAL --- */}
      {editingUser && (
        <div className="zw-overlay" style={s.overlay}>
          <div className="zw-modal" style={s.modal}>
            
            <div style={s.modalHeader}>
              <span style={{ ...s.avatar, width: '44px', height: '44px', fontSize: '1.1rem' }}>
                {editingUser.username.charAt(0).toUpperCase()}
              </span>
              <h3 style={s.modalTitle}>
                Edit User: {editingUser.username}
              </h3>
            </div>
            
            {editError && <p style={s.errorBox}>{editError}</p>}
            
            <form onSubmit={handleEditSubmit} style={s.form}>
              <div>
                <label style={s.label}>System Role</label>
                <select 
                  value={editFormData.role} 
                  onChange={(e) => setEditFormData({...editFormData, role: e.target.value})}
                  className="theme-input"
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Branch Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              {editFormData.role !== 'super_admin' && (
                <div>
                  <label style={s.label}>Assign Branch</label>
                  <select 
                    value={editFormData.branch_id} 
                    onChange={(e) => setEditFormData({...editFormData, branch_id: e.target.value})}
                    className="theme-input"
                  >
                    <option value="">-- Select Branch --</option>
                    {branches.filter(b => b.is_active).map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                  </select>
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setEditingUser(null)} className="btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- LOCAL CSS (modal entrance animation) ---
const localCss = `
@keyframes zw-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes zw-pop { from { opacity: 0; transform: translateY(16px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
.zw-overlay { animation: zw-fade 0.25s ease; }
.zw-modal { animation: zw-pop 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
`;

// --- STYLES ---
const s = {
  emptyCell: {
    padding: '48px 20px',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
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
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #c9456f 0%, #a3174f 100%)',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '0.95rem',
    boxShadow: '0 4px 10px rgba(163, 23, 79, 0.28)',
    flexShrink: 0,
  },
  rolePill: {
    display: 'inline-block',
    padding: '5px 12px',
    borderRadius: '999px',
    fontSize: '0.74rem',
    letterSpacing: '0.06em',
  },
  unassigned: {
    color: '#d32f2f',
    background: '#fde8e8',
    fontWeight: 700,
    fontSize: '0.74rem',
    letterSpacing: '0.06em',
    padding: '5px 12px',
    borderRadius: '999px',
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
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(61, 15, 35, 0.5)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    boxSizing: 'border-box',
    zIndex: 1000,
  },
  modal: {
    background: '#ffffff',
    padding: '32px',
    borderRadius: '24px',
    maxWidth: '420px',
    width: '100%',
    boxSizing: 'border-box',
    boxShadow: '0 30px 70px rgba(61, 15, 35, 0.35)',
    border: '1px solid #f6e1e8',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    paddingBottom: '16px',
    borderBottom: '1px solid var(--border-color)',
  },
  modalTitle: {
    margin: 0,
    color: 'var(--wine)',
    fontSize: '1.15rem',
    lineHeight: 1.25,
  },
  errorBox: {
    color: '#9b1c31',
    background: 'rgba(214, 51, 90, 0.1)',
    border: '1px solid rgba(214, 51, 90, 0.3)',
    padding: '10px 14px',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '0.88rem',
    margin: '18px 0 0 0',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginTop: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontWeight: 700,
    fontSize: '0.78rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--plum)',
  },
};