import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const [view, setView] = useState('home'); // 'home', 'login', 'register'
  const [formData, setFormData] = useState({ 
    username: '', 
    email: '', 
    password: '',
    role: 'staff' 
  });
  const [message, setMessage] = useState('');
  
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e, isLogin) => {
    e.preventDefault();
    const endpoint = isLogin ? '/api/login' : '/api/register';
    
    try {
      const response = await axios.post(`${API_URL}${endpoint}`, formData);
      
      if (isLogin) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user)); 
        navigate('/dashboard'); 
      } else {
        setMessage('Registration successful! Please wait for Admin approval.');
        setView('login'); 
        setFormData({ username: '', email: '', password: '', role: 'staff' }); 
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'An error occurred');
    }
  };

  // Calculate the dynamic clipping paths for the slant design
  let clipPath = 'polygon(0 0, 0 0, 0 100%, 0 100%)'; // Hidden by default
  if (view === 'login') {
    clipPath = 'polygon(0 0, 65% 0, 35% 100%, 0 100%)'; // Slant / from left
  } else if (view === 'register') {
    clipPath = 'polygon(35% 0, 100% 0, 100% 100%, 65% 100%)'; // Slant \ from right
  }

  return (
    <div style={styles.container}>
      {/* Fonts + hover/focus states (inline styles can't do these) */}
      <style>{globalCss}</style>

      {/* Background Image */}
      <div style={styles.background}></div>
      <div style={styles.backgroundTint}></div>

      {/* Top Left Logo */}
      <img src="/zwmpc-logo.jpg" alt="ZWMPC Logo" style={styles.logo} />

      {/* Animated Pink Slanted Panel */}
      <div style={{ ...styles.pinkPanel, clipPath: clipPath }}></div>

      {/* Home Screen (Buttons) */}
      <div style={{ ...styles.homeContainer, opacity: view === 'home' ? 1 : 0, pointerEvents: view === 'home' ? 'auto' : 'none' }}>
        <h1 className="zw-title" style={styles.title}>ZWMPC Centralized System</h1>
        <p className="zw-subtitle" style={styles.subtitle}>Merchandising Monitoring and Management</p>
        <div style={styles.buttonGroup}>
          <button className="zw-primary-btn" style={styles.primaryBtn} onClick={() => setView('login')}>Login</button>
          <button className="zw-glass-btn" style={styles.glassBtn} onClick={() => setView('register')}>Register</button>
        </div>
      </div>

      {/* Login Card (Center-Left) */}
      <div style={{ ...styles.slidingCard, left: '5%', opacity: view === 'login' ? 1 : 0, pointerEvents: view === 'login' ? 'auto' : 'none', transform: view === 'login' ? 'translateY(-50%) translateX(0)' : 'translateY(-50%) translateX(-150%)' }}>
        <div style={styles.cardContent}>
          <h2 style={styles.cardTitle}>Welcome Back</h2>
          {message && <p style={styles.errorMsg}>{message}</p>}
          
          <form onSubmit={(e) => handleSubmit(e, true)} style={styles.form}>
            <input className="zw-input" type="email" name="email" placeholder="Email" onChange={handleChange} value={formData.email} required style={styles.input} />
            <input className="zw-input" type="password" name="password" placeholder="Password" onChange={handleChange} value={formData.password} required style={styles.input} />
            <button className="zw-submit-btn" type="submit" style={styles.submitBtn}>Login</button>
          </form>
          
          <p className="zw-toggle" style={styles.toggleText} onClick={() => { setView('register'); setMessage(''); }}>
            Need an account? Register here.
          </p>
          <p className="zw-back" style={styles.backText} onClick={() => { setView('home'); setMessage(''); }}>
            ← Back to Home
          </p>
        </div>
      </div>

      {/* Register Card (Center-Right) */}
      <div style={{ ...styles.slidingCard, right: '5%', opacity: view === 'register' ? 1 : 0, pointerEvents: view === 'register' ? 'auto' : 'none', transform: view === 'register' ? 'translateY(-50%) translateX(0)' : 'translateY(-50%) translateX(150%)' }}>
        <div style={styles.cardContent}>
          <h2 style={styles.cardTitle}>Create Account</h2>
          {message && <p style={styles.errorMsg}>{message}</p>}
          
          <form onSubmit={(e) => handleSubmit(e, false)} style={styles.form}>
            <input className="zw-input" type="text" name="username" placeholder="Username" onChange={handleChange} value={formData.username} required style={styles.input} />
            <input className="zw-input" type="email" name="email" placeholder="Email" onChange={handleChange} value={formData.email} required style={styles.input} />
            <input className="zw-input" type="password" name="password" placeholder="Password" onChange={handleChange} value={formData.password} required style={styles.input} />
            
            <select className="zw-input" name="role" value={formData.role} onChange={handleChange} required style={{ ...styles.input, ...styles.select }}>
              <option value="staff" style={{color: 'black'}}>Staff</option>
              <option value="admin" style={{color: 'black'}}>Branch Admin</option>
            </select>
            
            <button className="zw-submit-btn" type="submit" style={styles.submitBtn}>Register Request</button>
          </form>
          
          <p className="zw-toggle" style={styles.toggleText} onClick={() => { setView('login'); setMessage(''); }}>
            Already have an account? Login here.
          </p>
          <p className="zw-back" style={styles.backText} onClick={() => { setView('home'); setMessage(''); }}>
            Back to Home →
          </p>
        </div>
      </div>

    </div>
  );
}

// --- DESIGN TOKENS ---
const colors = {
  wine: '#3d0f23',        // deepest tone, used for text + overlay
  plum: '#5a1a37',        // secondary text
  roseDeep: '#a3174f',    // primary actions
  rose: '#c9456f',        // accents
  blush: '#f0a3b7',       // light end of the panel
  mist: '#fff5f8',        // card surface
};

const fontDisplay = "'Bricolage Grotesque', 'Segoe UI', Arial, sans-serif";
const fontBody = "'DM Sans', 'Segoe UI', Arial, sans-serif";
const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';

// --- GLOBAL CSS (fonts, hover, focus, reduced motion) ---
const globalCss = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=DM+Sans:wght@400;500;700&display=swap');

.zw-title, .zw-subtitle { color: #ffffff !important; -webkit-text-fill-color: #ffffff !important; }

.zw-primary-btn:hover { transform: translateY(-2px); box-shadow: 0 14px 30px rgba(163, 23, 79, 0.55); }
.zw-glass-btn:hover { background: rgba(255, 255, 255, 0.28); transform: translateY(-2px); }
.zw-primary-btn:active, .zw-glass-btn:active, .zw-submit-btn:active { transform: translateY(0); }

.zw-submit-btn:hover { filter: brightness(1.08); box-shadow: 0 12px 24px rgba(163, 23, 79, 0.45); transform: translateY(-1px); }

.zw-input::placeholder { color: rgba(90, 26, 55, 0.5); }
.zw-input:focus { border-color: #c9456f; box-shadow: 0 0 0 4px rgba(201, 69, 111, 0.18); background: #ffffff; }

.zw-toggle:hover { color: #3d0f23; text-decoration: underline; text-underline-offset: 4px; }
.zw-back:hover { color: #3d0f23; }

.zw-primary-btn:focus-visible, .zw-glass-btn:focus-visible, .zw-submit-btn:focus-visible {
  outline: 3px solid #ffffff; outline-offset: 3px;
}

@media (max-width: 640px) {
  .zw-primary-btn, .zw-glass-btn { padding-left: 32px !important; padding-right: 32px !important; }
}

@media (prefers-reduced-motion: reduce) {
  * { transition-duration: 0.01ms !important; }
}
`;

// --- CSS STYLES ---
const styles = {
  container: {
    position: 'relative',
    width: '100vw',
    height: '100vh',
    overflow: 'hidden',
    fontFamily: fontBody,
    color: colors.wine,
  },
  background: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundImage: 'url("/zwmpc-building.png")',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    filter: 'brightness(0.75) saturate(1.05)',
    zIndex: -3,
  },
  // Deep wine wash over the photo so the white title stays readable
  backgroundTint: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'linear-gradient(160deg, rgba(61, 15, 35, 0.55) 0%, rgba(61, 15, 35, 0.25) 55%, rgba(120, 20, 60, 0.45) 100%)',
    zIndex: -2,
  },
  pinkPanel: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: `linear-gradient(135deg, ${colors.blush} 0%, ${colors.rose} 100%)`,
    zIndex: -1,
    transition: `clip-path 0.9s ${ease}`,
  },
  logo: {
    position: 'absolute',
    top: '24px',
    left: '24px',
    width: '104px',
    height: '104px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid rgba(255, 255, 255, 0.85)',
    boxShadow: '0 8px 24px rgba(61, 15, 35, 0.45)',
    zIndex: 10,
  },
  homeContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 'min(92vw, 860px)',
    textAlign: 'center',
    color: 'white',
    transition: 'opacity 0.4s ease',
    zIndex: 1,
  },
  title: {
    fontFamily: fontDisplay,
    fontSize: 'clamp(2.2rem, 6vw, 4.2rem)',
    fontWeight: 800,
    lineHeight: 1.05,
    margin: '0 0 16px 0',
    color: '#ffffff',
    letterSpacing: '-0.02em',
    textShadow: '0 4px 24px rgba(61, 15, 35, 0.7)',
  },
  subtitle: {
    fontSize: 'clamp(1rem, 2.2vw, 1.3rem)',
    fontWeight: 500,
    letterSpacing: '0.02em',
    marginBottom: '44px',
    color: '#ffffff',
    textShadow: '0 2px 10px rgba(61, 15, 35, 0.7)',
  },
  buttonGroup: {
    display: 'flex',
    gap: '20px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    padding: '16px 54px',
    fontFamily: fontBody,
    fontSize: '1.05rem',
    fontWeight: 700,
    letterSpacing: '0.03em',
    color: 'white',
    background: `linear-gradient(135deg, ${colors.rose} 0%, ${colors.roseDeep} 100%)`,
    border: '1px solid rgba(255, 255, 255, 0.35)',
    borderRadius: '999px',
    cursor: 'pointer',
    boxShadow: '0 10px 24px rgba(163, 23, 79, 0.45)',
    transition: `transform 0.3s ${ease}, box-shadow 0.3s ease`,
  },
  glassBtn: {
    padding: '16px 54px',
    fontFamily: fontBody,
    fontSize: '1.05rem',
    fontWeight: 700,
    letterSpacing: '0.03em',
    color: 'white',
    background: 'rgba(255, 255, 255, 0.14)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1.5px solid rgba(255, 255, 255, 0.6)',
    borderRadius: '999px',
    cursor: 'pointer',
    boxShadow: '0 8px 20px rgba(61, 15, 35, 0.3)',
    transition: `transform 0.3s ${ease}, background 0.3s ease`,
  },
  slidingCard: {
    position: 'absolute',
    top: '50%',
    width: 'min(420px, 90vw)',
    padding: '40px 36px',
    // Frosted blush glass, readable against the pink panel
    background: 'rgba(255, 245, 248, 0.78)',
    backdropFilter: 'blur(22px) saturate(1.3)',
    WebkitBackdropFilter: 'blur(22px) saturate(1.3)',
    border: '1px solid rgba(255, 255, 255, 0.9)',
    borderRadius: '28px',
    boxShadow: '0 24px 60px rgba(61, 15, 35, 0.35), inset 0 1px 0 rgba(255,255,255,0.8)',
    transition: `transform 0.9s ${ease}, opacity 0.5s ease`,
    zIndex: 5,
    boxSizing: 'border-box',
  },
  cardContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: fontDisplay,
    color: colors.wine,
    fontSize: '2rem',
    fontWeight: 800,
    letterSpacing: '-0.01em',
    margin: '0 0 24px 0',
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '12px',
    border: '1.5px solid rgba(163, 23, 79, 0.16)',
    background: 'rgba(255, 255, 255, 0.85)',
    fontFamily: fontBody,
    fontSize: '1rem',
    boxSizing: 'border-box',
    outline: 'none',
    color: colors.wine,
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
  },
  select: {
    cursor: 'pointer',
  },
  submitBtn: {
    width: '100%',
    padding: '15px',
    marginTop: '8px',
    borderRadius: '12px',
    border: 'none',
    background: `linear-gradient(135deg, ${colors.rose} 0%, ${colors.roseDeep} 100%)`,
    color: 'white',
    fontFamily: fontBody,
    fontSize: '1.05rem',
    fontWeight: 700,
    letterSpacing: '0.02em',
    cursor: 'pointer',
    boxShadow: '0 8px 18px rgba(163, 23, 79, 0.35)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease',
  },
  toggleText: {
    color: colors.roseDeep,
    marginTop: '22px',
    marginBottom: 0,
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: '0.92rem',
    transition: 'color 0.2s ease',
  },
  backText: {
    color: colors.plum,
    opacity: 0.8,
    marginTop: '10px',
    marginBottom: 0,
    cursor: 'pointer',
    fontSize: '0.9rem',
    transition: 'color 0.2s ease',
  },
  errorMsg: {
    color: '#9b1c31',
    background: 'rgba(214, 51, 90, 0.12)',
    border: '1px solid rgba(214, 51, 90, 0.3)',
    padding: '10px 12px',
    borderRadius: '10px',
    width: '100%',
    boxSizing: 'border-box',
    textAlign: 'center',
    margin: '0 0 14px 0',
    fontSize: '0.9rem',
    fontWeight: 500,
  }
};