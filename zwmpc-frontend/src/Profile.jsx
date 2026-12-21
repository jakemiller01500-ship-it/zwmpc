import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const [formData, setFormData] = useState({
    username: '', email: '', contact_number: '', profile_picture: '', password: '', confirmPassword: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/users/profile/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFormData({
          username: res.data.username,
          email: res.data.email,
          contact_number: res.data.contact_number || '',
          profile_picture: res.data.profile_picture || '',
          password: '',
          confirmPassword: ''
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [API_URL, token]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // Handle Image Upload (Convert to Base64)
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        return setMessage({ text: 'Image must be less than 2MB', type: 'error' });
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profile_picture: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setMessage({ text: 'Passwords do not match', type: 'error' });
    }

    try {
      const res = await axios.put(`${API_URL}/api/users/profile/me`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Update local storage so the dashboard reflects the new name and picture immediately
      localStorage.setItem('user', JSON.stringify(res.data.user));
      
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
      
      // Force reload to update the sidebar immediately
      window.location.reload(); 
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Error updating profile', type: 'error' });
    }
  };

  if (loading) return <h2 className="page-title">Loading Profile...</h2>;

  return (
    <div>
      <style>{localCss}</style>

      <h2 className="page-title">My Profile</h2>
      
      {message.text && (
        <div style={{ 
          ...styles.banner,
          background: message.type === 'success' ? '#e8f5e9' : '#ffebee',
          color: message.type === 'success' ? '#2e7d32' : '#d32f2f',
          border: message.type === 'success' ? '1px solid #a5d6a7' : '1px solid #ffcdd2',
        }}>
          {message.text}
        </div>
      )}

      <div className="theme-card" style={{ maxWidth: '880px', padding: '36px' }}>
        <form onSubmit={handleSubmit} className="zw-profile-grid">
          
          {/* Left Column: Profile Picture */}
          <div style={styles.photoPanel}>
            <div style={styles.avatar}>
              {formData.profile_picture ? (
                <img src={formData.profile_picture} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={styles.avatarLetter}>
                  {formData.username.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <label className="btn-secondary" style={styles.uploadBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              Upload Photo
              <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
            </label>
            <p style={styles.hint}>Max size: 2MB</p>
          </div>

          {/* Right Column: Form Details */}
          <div style={styles.details}>
            <div>
              <label style={styles.label}>Username</label>
              <input type="text" name="username" value={formData.username} onChange={handleChange} required className="theme-input" />
            </div>

            <div>
              <label style={styles.label}>Email Address</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required className="theme-input" />
            </div>

            <div>
              <label style={styles.label}>Contact Number</label>
              <input type="text" name="contact_number" value={formData.contact_number} onChange={handleChange} placeholder="e.g. 09123456789" className="theme-input" />
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '8px 0 0 0' }} />
            <p style={styles.note}>Leave password blank if you do not want to change it.</p>

            <div className="zw-password-grid">
              <div>
                <label style={styles.label}>New Password</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••" className="theme-input" />
              </div>
              <div>
                <label style={styles.label}>Confirm Password</label>
                <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" className="theme-input" />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '16px', padding: '14px 20px' }}>Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- LOCAL CSS (responsive grids) ---
const localCss = `
.zw-profile-grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 36px;
  align-items: start;
}
.zw-password-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}
@media (max-width: 720px) {
  .zw-profile-grid { grid-template-columns: 1fr; gap: 24px; }
  .zw-password-grid { grid-template-columns: 1fr; }
}
`;

const styles = {
  label: {
    display: 'block',
    marginBottom: '6px',
    fontWeight: 700,
    fontSize: '0.76rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--plum)',
  },
  banner: {
    padding: '14px 18px',
    borderRadius: '14px',
    marginBottom: '20px',
    fontWeight: 600,
    fontSize: '0.92rem',
    maxWidth: '880px',
    boxSizing: 'border-box',
  },
  photoPanel: {
    textAlign: 'center',
    padding: '28px 18px',
    borderRadius: '20px',
    background: 'linear-gradient(180deg, #fff5f8 0%, #fde4eb 100%)',
    border: '1px solid #f6cfdb',
  },
  avatar: {
    width: '150px',
    height: '150px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #f0a3b7 0%, #a3174f 100%)',
    margin: '0 auto 20px auto',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    border: '4px solid white',
    boxShadow: '0 0 0 4px #f0a3b7, 0 14px 30px rgba(163, 23, 79, 0.3)',
  },
  avatarLetter: {
    fontSize: '4rem',
    color: 'white',
    fontWeight: 800,
    fontFamily: 'var(--font-display)',
  },
  uploadBtn: {
    cursor: 'pointer',
    padding: '10px 20px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.88rem',
    borderRadius: '999px',
  },
  hint: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginTop: '12px',
    marginBottom: 0,
  },
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  note: {
    margin: 0,
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    background: '#fdf2f5',
    padding: '10px 14px',
    borderRadius: '10px',
    borderLeft: '3px solid var(--primary-pink)',
  },
};