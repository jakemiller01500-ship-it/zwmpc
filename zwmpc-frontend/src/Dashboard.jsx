import { useEffect, useState } from 'react';
import { useNavigate, Outlet, Link, useLocation } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation(); // Used to highlight the active page
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false); // Mobile sidebar toggle (layout only)

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (!token) {
      navigate('/'); 
    } else {
      setUser(JSON.parse(storedUser));
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  if (!user) return (
    <div style={styles.loading}>
      <style>{localCss}</style>
      <div className="zw-spinner" style={styles.spinner}></div>
      <span>Loading System...</span>
    </div>
  );

  // Helper function to style the links and highlight the active page
  const getLinkStyle = (path) => {
    const isActive = location.pathname === path;
    return {
      color: isActive ? '#ffffff' : 'rgba(255, 232, 240, 0.82)',
      textDecoration: 'none',
      padding: '12px 16px',
      borderRadius: '12px',
      background: isActive ? 'linear-gradient(135deg, #c9456f 0%, #a3174f 100%)' : 'transparent',
      boxShadow: isActive ? '0 8px 18px rgba(163, 23, 79, 0.45)' : 'none',
      fontWeight: isActive ? 700 : 500,
      fontSize: '0.95rem',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      transition: 'all 0.2s ease',
      marginBottom: '4px',
    };
  };

  const getLinkClass = (path) => (location.pathname === path ? 'zw-nav-link active' : 'zw-nav-link');

  return (
    <div className="zw-shell">
      <style>{localCss}</style>

      {/* Mobile top bar (hidden on desktop) */}
      <div className="zw-topbar no-print">
        <button className="zw-menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <img src="/zwmpc-logo.jpg" alt="ZWMPC Logo" style={styles.topLogo} />
        <span style={styles.topTitle}>ZWMPC</span>
      </div>

      {/* Backdrop behind the mobile sidebar */}
      <div className={menuOpen ? 'zw-backdrop show no-print' : 'zw-backdrop no-print'} onClick={closeMenu}></div>
      
      {/* Sidebar */}
      <div className={menuOpen ? 'sidebar zw-sidebar open' : 'sidebar zw-sidebar'}>

        {/* Brand */}
        <div style={styles.brand}>
          <img src="/zwmpc-logo.jpg" alt="ZWMPC Logo" style={styles.brandLogo} />
          <div>
            <div style={styles.brandName}>ZWMPC</div>
            <div style={styles.brandSub}>Centralized System</div>
          </div>
        </div>
        
        {/* User Profile Section */}
        <div style={styles.profileSection}>
          
          {/* Clickable Avatar */}
          <Link to="/dashboard/profile" style={{ textDecoration: 'none' }} onClick={closeMenu}>
            <div style={styles.avatar}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              {user.profile_picture ? (
                <img src={user.profile_picture} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                user.username.charAt(0).toUpperCase()
              )}
            </div>
          </Link>

          <h3 style={styles.username}>{user.username}</h3>
          <span style={styles.rolePill}>
            {user.role.toUpperCase()}
          </span>
          <p className="zw-edit-profile" style={styles.editProfile} onClick={() => { navigate('/dashboard/profile'); closeMenu(); }}>
            Edit Profile
          </p>
        </div>
        
        {/* Navigation */}
        <nav className="zw-nav" style={styles.nav}>
          <Link to="/dashboard" className={getLinkClass('/dashboard')} style={getLinkStyle('/dashboard')} onClick={closeMenu}>🏠 Home</Link>
          
          {(user.role === 'super_admin' || user.role === 'admin') && (
            <Link to="/dashboard/users" className={getLinkClass('/dashboard/users')} style={getLinkStyle('/dashboard/users')} onClick={closeMenu}>👥 User Management</Link>
          )}

          {(user.role === 'super_admin' || user.role === 'admin') && (
            <Link to="/dashboard/branches" className={getLinkClass('/dashboard/branches')} style={getLinkStyle('/dashboard/branches')} onClick={closeMenu}>🏢 Branch Management</Link>
          )}
          
          <Link to="/dashboard/products" className={getLinkClass('/dashboard/products')} style={getLinkStyle('/dashboard/products')} onClick={closeMenu}>📦 Product & Inventory</Link>
          <Link to="/dashboard/transactions" className={getLinkClass('/dashboard/transactions')} style={getLinkStyle('/dashboard/transactions')} onClick={closeMenu}>🛒 Transactions</Link>
          
          {(user.role === 'super_admin' || user.role === 'admin') && (
            <Link to="/dashboard/reports" className={getLinkClass('/dashboard/reports')} style={getLinkStyle('/dashboard/reports')} onClick={closeMenu}>📊 Sales & Reports</Link>
          )}

          <Link to="/dashboard/storage" className={getLinkClass('/dashboard/storage')} style={getLinkStyle('/dashboard/storage')} onClick={closeMenu}>🖥️ Storage Monitor</Link>
          
          {user.role === 'super_admin' && (
            <Link to="/dashboard/audit" className={getLinkClass('/dashboard/audit')} style={getLinkStyle('/dashboard/audit')} onClick={closeMenu}>📜 Audit Logs</Link>
          )}
          {/* Add this inside the <nav> tag */}
          <div style={styles.manualWrap}>
            <Link to="/dashboard/manual" className={getLinkClass('/dashboard/manual')} style={getLinkStyle('/dashboard/manual')} onClick={closeMenu}>
              User Manual
            </Link>
          </div>
        </nav>

        {/* Logout Button */}
        <button 
          className="zw-logout"
          onClick={handleLogout} 
          style={styles.logout}
        >
          Logout
        </button>
      </div>

      {/* Main Content Area */}
      <div className="main-content zw-content">
        <div style={styles.contentInner}>
          <Outlet /> 
        </div>
      </div>
    </div>
  );
}

// --- LOCAL CSS (layout, responsiveness, hover states) ---
const localCss = `
@keyframes zw-spin { to { transform: rotate(360deg); } }
.zw-spinner { animation: zw-spin 0.9s linear infinite; }

/* Full-screen shell: fills any device, uses dynamic viewport height on mobile browsers */
.zw-shell {
  display: flex;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background-color: var(--bg-color);
  background-image:
    radial-gradient(900px 520px at 100% -10%, rgba(240, 163, 183, 0.32), transparent 60%),
    radial-gradient(700px 420px at 0% 110%, rgba(201, 69, 111, 0.14), transparent 60%);
}

.zw-sidebar {
  width: 272px;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 22px 18px;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #4a1229 0%, #3d0f23 55%, #2e0a1a 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 6px 0 30px rgba(61, 15, 35, 0.28);
  z-index: 50;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.zw-content {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 40px;
  box-sizing: border-box;
}

.zw-topbar { display: none; }
.zw-backdrop { display: none; }

.zw-nav-link:not(.active):hover {
  background: rgba(255, 255, 255, 0.08) !important;
  color: #ffffff !important;
  transform: translateX(3px);
}

.zw-nav { scrollbar-width: thin; scrollbar-color: rgba(240, 163, 183, 0.4) transparent; }

.zw-edit-profile:hover { color: #ffffff !important; }

.zw-logout:hover {
  background: linear-gradient(135deg, #c9456f 0%, #a3174f 100%) !important;
  border-color: transparent !important;
  color: #ffffff !important;
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(163, 23, 79, 0.45);
}

.zw-menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  color: #ffffff;
  background: linear-gradient(135deg, #c9456f 0%, #a3174f 100%);
  box-shadow: 0 6px 14px rgba(163, 23, 79, 0.35);
}

/* Tablets & phones: sidebar becomes a slide-in drawer */
@media (max-width: 900px) {
  .zw-shell { flex-direction: column; }

  .zw-topbar {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
    padding: 10px 16px;
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border-color);
    box-shadow: 0 4px 16px rgba(61, 15, 35, 0.06);
    z-index: 30;
  }

  .zw-sidebar {
    position: fixed;
    top: 0; left: 0; bottom: 0;
    width: min(290px, 86vw);
    transform: translateX(-105%);
  }
  .zw-sidebar.open { transform: translateX(0); }

  .zw-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(61, 15, 35, 0.5);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
    z-index: 40;
  }
  .zw-backdrop.show { opacity: 1; pointer-events: auto; }

  .zw-content { padding: 24px 20px; }
}

@media (max-width: 480px) {
  .zw-content { padding: 18px 14px; }
}

/* Very large screens: keep content readable but still fill the space */
@media (min-width: 1800px) {
  .zw-content { padding: 48px 56px; }
}

@media print {
  .zw-shell { display: block !important; height: auto !important; overflow: visible !important; background: white !important; }
  .zw-content { padding: 0 !important; overflow: visible !important; }
  .zw-topbar, .zw-backdrop { display: none !important; }
}
`;

// --- STYLES ---
const styles = {
  loading: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    color: 'var(--dark-pink)',
    fontWeight: 600,
    background: 'var(--bg-color)',
  },
  spinner: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    border: '4px solid #f6d3de',
    borderTopColor: '#a3174f',
  },
  topLogo: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid #f0a3b7',
  },
  topTitle: {
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: '1.15rem',
    letterSpacing: '0.04em',
    color: 'var(--wine)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    paddingBottom: '18px',
    marginBottom: '18px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  },
  brandLogo: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid rgba(255, 255, 255, 0.85)',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
    flexShrink: 0,
  },
  brandName: {
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    fontSize: '1.25rem',
    letterSpacing: '0.06em',
    color: '#ffffff',
    lineHeight: 1.1,
  },
  brandSub: {
    fontSize: '0.74rem',
    color: 'rgba(255, 220, 232, 0.7)',
    letterSpacing: '0.04em',
    marginTop: '2px',
  },
  profileSection: {
    textAlign: 'center',
    marginBottom: '22px',
    padding: '20px 14px',
    borderRadius: '18px',
    background: 'rgba(255, 255, 255, 0.06)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
  },
  avatar: {
    width: '78px',
    height: '78px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #f0a3b7 0%, #c9456f 100%)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '0 auto 12px auto',
    color: 'white',
    fontSize: '2rem',
    fontWeight: 800,
    fontFamily: 'var(--font-display)',
    boxShadow: '0 0 0 3px rgba(240, 163, 183, 0.55), 0 10px 22px rgba(0, 0, 0, 0.35)',
    overflow: 'hidden',
    cursor: 'pointer',
    border: '3px solid white',
    transition: 'transform 0.2s',
  },
  username: {
    margin: '0 0 8px 0',
    color: '#ffffff',
    fontSize: '1.05rem',
    wordBreak: 'break-word',
  },
  rolePill: {
    display: 'inline-block',
    fontSize: '0.7rem',
    background: 'rgba(240, 163, 183, 0.2)',
    color: '#ffc9d9',
    border: '1px solid rgba(240, 163, 183, 0.35)',
    padding: '4px 12px',
    borderRadius: '999px',
    fontWeight: 700,
    letterSpacing: '0.08em',
  },
  editProfile: {
    fontSize: '0.8rem',
    color: 'rgba(255, 220, 232, 0.7)',
    margin: '12px 0 0 0',
    cursor: 'pointer',
    transition: 'color 0.2s ease',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    overflowY: 'auto',
    paddingRight: '4px',
  },
  manualWrap: {
    marginTop: 'auto',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    paddingTop: '14px',
  },
  logout: {
    marginTop: '18px',
    padding: '13px',
    width: '100%',
    background: 'transparent',
    color: '#ffc9d9',
    border: '1.5px solid rgba(240, 163, 183, 0.5)',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: '0.95rem',
    fontFamily: 'var(--font-body)',
    letterSpacing: '0.03em',
    transition: 'all 0.25s ease',
  },
  contentInner: {
    width: '100%',
    maxWidth: '1600px',
    margin: '0 auto',
  },
};