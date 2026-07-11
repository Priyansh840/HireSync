import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';

const ProgrammerIllustration = () => (
// ... (omitting SVG to save space, but wait, I MUST provide exact ReplacementContent or use multi_replace. Let me do exact start/end)
  <svg width="240" height="180" viewBox="0 0 240 180" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="120" cy="90" r="70" fill="url(#circleGradient)" fillOpacity="0.02" stroke="rgba(6, 182, 212, 0.1)" strokeWidth="1" strokeDasharray="3 3" />
    <circle cx="120" cy="90" r="50" fill="none" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="1.5" />
    
    <path d="M50 50 L90 80" stroke="rgba(6, 182, 212, 0.2)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 4" />
    <path d="M190 50 L150 80" stroke="rgba(139, 92, 246, 0.2)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 4" />
    <path d="M120 20 L120 60" stroke="rgba(6, 182, 212, 0.15)" strokeWidth="1.5" strokeDasharray="2 2" />

    <g transform="translate(30, 30)">
      <circle cx="16" cy="16" r="16" fill="rgba(6, 182, 212, 0.1)" stroke="rgba(6, 182, 212, 0.25)" strokeWidth="1" />
      <svg x="7" y="7" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    </g>

    <g transform="translate(180, 30)">
      <circle cx="16" cy="16" r="16" fill="rgba(139, 92, 246, 0.1)" stroke="rgba(139, 92, 246, 0.25)" strokeWidth="1" />
      <svg x="7" y="7" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple)" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    </g>

    <line x1="50" y1="140" x2="190" y2="140" stroke="rgba(255,255,255,0.12)" strokeWidth="3" strokeLinecap="round" />
    
    <path d="M100 135 L140 135 L145 140 L95 140 Z" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
    <path d="M105 110 L135 110 L140 135 L100 135 Z" fill="rgba(15, 23, 42, 0.8)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
    <circle cx="120" cy="122" r="1.5" fill="var(--accent-cyan)" />
    
    <polygon points="98,105 142,105 155,138 85,138" fill="url(#screenGlow)" opacity="0.15" />

    <rect x="160" y="125" width="8" height="12" rx="1.5" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
    <path d="M168 128 C170 128 171 129 171 131 C171 133 170 134 168 134" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />

    <path d="M95 140 C95 125 105 115 115 112 L125 112 C135 115 145 125 145 140 Z" fill="rgba(59, 130, 246, 0.15)" stroke="var(--accent-blue)" strokeWidth="1.5" />
    
    <path d="M98 132 C103 130 110 130 114 135" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M142 132 C137 130 130 130 126 135" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" />

    <circle cx="120" cy="98" r="11" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
    <path d="M112 92 C115 88 125 88 128 92 C130 94 130 98 127 98 C126 98 114 98 113 98 C111 98 111 94 112 92 Z" fill="rgba(255,255,255,0.2)" />
    
    <defs>
      <linearGradient id="circleGradient" x1="50" y1="20" x2="190" y2="160">
        <stop offset="0%" stopColor="var(--accent-cyan)" />
        <stop offset="100%" stopColor="var(--accent-purple)" />
      </linearGradient>
      <linearGradient id="screenGlow" x1="120" y1="105" x2="120" y2="138">
        <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="1" />
        <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGoogleSuccess = async (tokenResponse) => {
    setLoading(true);
    const result = await googleLogin(tokenResponse.access_token || tokenResponse.credential);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => setError('Google Login Failed'),
  });

  const handleSocialClick = (platform) => {
    if (platform === 'Google') {
        loginWithGoogle();
    } else if (platform === 'GitHub') {
        const clientId = process.env.REACT_APP_GITHUB_CLIENT_ID || 'YOUR_GITHUB_CLIENT_ID_HERE';
        window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=user:email`;
    } else if (platform === 'LinkedIn') {
        const clientId = process.env.REACT_APP_LINKEDIN_CLIENT_ID || 'YOUR_LINKEDIN_CLIENT_ID_HERE';
        const redirectUri = encodeURIComponent(window.location.origin + '/auth/linkedin/callback');
        window.location.href = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=r_liteprofile%20r_emailaddress`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    const result = await login(formData.email, formData.password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-split-wrapper">
      <div className="auth-split-card">
        {/* Left Column (Stats & Illustration) */}
        <div className="auth-split-left">
          {/* Header Brand */}
          <Link to="/" className="auth-brand-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <span>HireSync</span>
          </Link>

          {/* Core Content */}
          <div className="auth-left-content">
            <h2 className="auth-left-title">Welcome Back!</h2>
            <p className="auth-left-subtitle">
              Login to your account and find the perfect job for you.
            </p>
            <div className="auth-illustration-container">
              <ProgrammerIllustration />
            </div>
          </div>

          {/* Stats Row */}
          <div className="auth-left-stats-row">
            <div className="auth-stat-col">
              <div className="auth-stat-num">10K+</div>
              <div className="auth-stat-label">Job Listings</div>
            </div>
            <div className="auth-stat-col">
              <div className="auth-stat-num">5K+</div>
              <div className="auth-stat-label">Companies</div>
            </div>
            <div className="auth-stat-col">
              <div className="auth-stat-num">20K+</div>
              <div className="auth-stat-label">Job Seekers</div>
            </div>
          </div>
        </div>

        {/* Right Column (Form Panel) */}
        <div className="auth-split-right">
          <h3 className="auth-form-title">Login to your account</h3>

          {error && <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Email Address */}
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <div className="input-with-icon-wrapper">
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-input"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
                <span className="input-prefix-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
              </div>
            </div>

            {/* Password */}
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <label className="form-label" htmlFor="password" style={{ margin: 0 }}>Password</label>
                <Link to="/forgot-password" className="auth-link-forgot">
                  Forgot Password?
                </Link>
              </div>
              <div className="input-with-icon-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  className="form-input form-input-suffix"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
                <span className="input-prefix-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <button
                  type="button"
                  className="input-suffix-action"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="auth-form-row-between">
              <label className="auth-checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
            </div>

            {/* Submit Button */}
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '0.85rem' }}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          {/* Social Logins */}
          <div className="auth-social-divider">or continue with</div>
          
          <div className="auth-social-grid">
            <button type="button" className="auth-social-btn" onClick={() => handleSocialClick('Google')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
              </svg>
              <span>Continue with Google</span>
            </button>
            <button type="button" className="auth-social-btn" onClick={() => handleSocialClick('LinkedIn')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="none">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" fill="#0077B5" />
              </svg>
              <span>Continue with LinkedIn</span>
            </button>
          </div>

          <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 0 }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--accent-cyan)', fontWeight: '700', textDecoration: 'none' }}>Sign up</Link>
          </p>
        </div>
      </div>

      {/* Split Card Footer */}
      <div className="auth-split-footer">
        <span>© 2026 JobPortal. All rights reserved.</span>
        <div className="auth-split-footer-links">
          <a href="#terms" onClick={(e) => e.preventDefault()}>Terms of Use</a>
          <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
        </div>
      </div>
    </div>
  );
};

export default Login;
