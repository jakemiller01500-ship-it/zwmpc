import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function UserManual() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('text'); // 'text' or 'pdf'
  
  const pdfUrl = '/ZWMPC_User_Manual.pdf'; 

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="manual-wrapper">
      <style>{localCss}</style>
      
      {/* Top Header & Actions */}
      <div className="no-print" style={styles.toolbar}>
        <div style={styles.group}>
          <button onClick={() => navigate('/dashboard')} className="btn-secondary" style={styles.pillBtn}>
            ← Back
          </button>
          <button 
            onClick={() => setViewMode('text')} 
            className={viewMode === 'text' ? 'btn-primary' : 'btn-secondary'}
            style={styles.pillBtn}
          >
            📖 Online Text
          </button>
          <button 
            onClick={() => setViewMode('pdf')} 
            className={viewMode === 'pdf' ? 'btn-primary' : 'btn-secondary'}
            style={styles.pillBtn}
          >
            📄 View PDF
          </button>
        </div>

        <div style={styles.group}>
          {viewMode === 'text' && (
            <button onClick={handlePrint} className="btn-success" style={{ ...styles.pillBtn, display: 'flex', alignItems: 'center', gap: '8px' }}>
              🖨️ Print Text
            </button>
          )}
          
          {/* Always visible download button */}
          <a 
            href={pdfUrl} 
            download="ZWMPC_User_Manual.pdf" 
            className="btn-primary" 
            style={{ ...styles.pillBtn, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            📥 Download PDF
          </a>
        </div>
      </div>

      {/* =========================================
          VIEW 1: THE HTML TEXT MANUAL
          ========================================= */}
      {viewMode === 'text' && (
        <div className="manual-content theme-card" style={styles.manualCard}>
          
          <div style={styles.hero}>
            <h1 style={styles.heroTitle}>
              ZWMPC Centralized Merchandising System
            </h1>
            <h2 style={styles.heroSub}>
              Official User Manual · Version 1.0
            </h2>
          </div>

          {/* Table of Contents */}
          <div style={styles.toc}>
            <h3 style={styles.tocTitle}>Contents</h3>
            <ul style={styles.tocList}>
              <li style={styles.tocItem}>1. Getting Started</li>
              <li style={styles.tocItem}>2. Features of Every Account</li>
              <li style={styles.tocItem}>3. Super Admin Guide</li>
              <li style={styles.tocItem}>4. Branch Admin Guide</li>
              <li style={styles.tocItem}>5. Staff Guide</li>
              <li style={styles.tocItem}>6. Troubleshooting & FAQ</li>
            </ul>
          </div>

          {/* Content Sections */}
          <div className="zw-manual-body" style={{ lineHeight: '1.7', color: 'var(--text-dark)' }}>
            <h3>1. Getting Started</h3>
            <p>Welcome to the ZWMPC System. This system manages the inventory, sales, and branches of the cooperative. To log in, ensure you have been approved by an administrator. If your branch is inactive, you will not be able to access the dashboard.</p>

            <h3>2. Features of Every Account</h3>
            <p><strong>Profile:</strong> Click your avatar in the sidebar to upload a picture, change your contact number, or update your password.</p>
            <p><strong>Dashboard:</strong> Shows live stats, revenue trends, and low-stock alerts based on your specific role.</p>

            <h3>3. Super Admin Guide</h3>
            <p><strong>User Management:</strong> The Super Admin must approve new users and assign them to a branch before they can log in. You can also edit roles or delete accounts here.</p>
            <p><strong>Branch Management:</strong> You can create new branches, set them to Active/Inactive, or delete them. Inactive branches block user logins.</p>
            <p><strong>Audit Logs:</strong> Tracks all critical system actions (logins, approvals, deletions) for security.</p>

            <h3>4. Branch Admin Guide</h3>
            <p>Admins manage the inventory for their specific branch. You can add products, view low stock, export inventory to CSV, and generate sales reports for specific date ranges.</p>

            <h3>5. Staff Guide</h3>
            <p>Staff members process transactions. Use the "Transactions" page to record a <strong>SALE</strong> (which reduces stock) or a <strong>RESTOCK</strong> (which increases stock). The system will block a sale if there is not enough inventory.</p>

            <h3>6. Troubleshooting & FAQ</h3>
            <p><strong>I can't log in.</strong> Ensure your account is approved and your branch is active. If you forgot your password, contact the Super Admin.</p>
            <p><strong>Why is the Dashboard blank?</strong> Ensure the backend server is running. If you just logged in, it may take a few seconds to fetch the data.</p>
          </div>

          <div style={styles.footer}>
            © 2026 ZWMPC Multi-Purpose Cooperative. All rights reserved.
          </div>
        </div>
      )}

      {/* =========================================
          VIEW 2: THE EMBEDDED PDF
          ========================================= */}
      {viewMode === 'pdf' && (
        <div className="theme-card no-print" style={styles.pdfCard}>
          <div style={styles.note}>
            <strong>Note:</strong> If the PDF does not load below, your browser might not support embedded PDFs. Please use the <strong>Download PDF</strong> button above to view it.
          </div>
          <iframe 
            src={`${pdfUrl}#toolbar=1&navpanes=0`} 
            title="User Manual PDF"
            width="100%" 
            height="100%" 
            style={{ border: 'none', borderRadius: '14px', flex: 1, background: '#fdf2f5' }}
          />
        </div>
      )}

    </div>
  );
}

// --- LOCAL CSS (section headings & text inside the manual) ---
const localCss = `
.zw-manual-body h3 {
  position: relative;
  margin: 36px 0 12px 0;
  padding-left: 16px;
  color: var(--dark-pink);
  font-size: 1.25rem;
  break-after: avoid;
}
.zw-manual-body h3:first-child { margin-top: 0; }
.zw-manual-body h3::before {
  content: '';
  position: absolute;
  left: 0; top: 4px; bottom: 4px;
  width: 5px;
  border-radius: 999px;
  background: linear-gradient(180deg, #f0a3b7 0%, #a3174f 100%);
}
.zw-manual-body p {
  margin: 0 0 12px 0;
  color: var(--text-dark);
}
.zw-manual-body strong {
  color: var(--plum);
}
@media (max-width: 640px) {
  .manual-content { padding: 22px !important; }
}
@media print {
  .zw-manual-body h3::before { display: none; }
  .zw-manual-body h3 { padding-left: 0; }
}
`;

// --- STYLES ---
const styles = {
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '15px',
    padding: '12px 14px',
    background: 'rgba(255, 255, 255, 0.75)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid var(--border-color)',
    borderRadius: '18px',
    boxShadow: 'var(--shadow-sm)',
  },
  group: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  pillBtn: {
    borderRadius: '999px',
    padding: '10px 20px',
    fontSize: '0.88rem',
  },
  manualCard: {
    maxWidth: '900px',
    margin: '0 auto 25px',
    padding: '48px 56px',
  },
  hero: {
    textAlign: 'center',
    marginBottom: '36px',
    paddingBottom: '28px',
    borderBottom: '2px solid var(--primary-pink)',
  },
  heroTitle: {
    color: 'var(--dark-pink)',
    margin: '0 0 12px 0',
    fontSize: 'clamp(1.5rem, 3.5vw, 2.1rem)',
    fontWeight: 800,
    letterSpacing: '-0.02em',
    lineHeight: 1.15,
  },
  heroSub: {
    color: 'var(--text-muted)',
    margin: 0,
    fontSize: '1.05rem',
    fontWeight: 500,
    fontFamily: 'var(--font-body)',
    letterSpacing: '0.02em',
  },
  toc: {
    background: 'linear-gradient(135deg, #fff0f4 0%, #fde4eb 100%)',
    border: '1px solid #f6cfdb',
    padding: '24px 26px',
    borderRadius: '18px',
    marginBottom: '40px',
  },
  tocTitle: {
    marginTop: 0,
    marginBottom: '16px',
    color: 'var(--dark-pink)',
    fontSize: '1.05rem',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  tocList: {
    listStyleType: 'none',
    padding: 0,
    margin: 0,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '10px',
    color: 'var(--text-dark)',
  },
  tocItem: {
    background: 'rgba(255, 255, 255, 0.8)',
    padding: '10px 16px',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '0.94rem',
    border: '1px solid rgba(163, 23, 79, 0.1)',
  },
  footer: {
    textAlign: 'center',
    marginTop: '56px',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '22px',
  },
  pdfCard: {
    padding: '12px',
    height: '80vh',
    display: 'flex',
    flexDirection: 'column',
  },
  note: {
    marginBottom: '12px',
    padding: '12px 16px',
    background: '#fff8e1',
    color: '#8a5a00',
    border: '1px solid #ffe082',
    borderRadius: '12px',
    fontSize: '0.9rem',
  },
};