import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';

const FemaleProgrammerIllustration = () => (
  <svg width="240" height="170" viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="120" cy="85" r="60" fill="url(#registerCircleGrad)" fillOpacity="0.02" stroke="rgba(139, 92, 246, 0.1)" strokeWidth="1" strokeDasharray="4 2" />
    <path d="M40 120 L80 140" stroke="rgba(139, 92, 246, 0.15)" strokeWidth="1.5" strokeDasharray="3 3" />
    <path d="M200 120 L160 140" stroke="rgba(6, 182, 212, 0.15)" strokeWidth="1.5" strokeDasharray="3 3" />

    <line x1="40" y1="135" x2="200" y2="135" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" strokeLinecap="round" />

    <path d="M100 130 L140 130 L145 135 L95 135 Z" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
    <path d="M103 108 L137 108 L140 130 L100 130 Z" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
    <polygon points="98,103 142,103 152,132 88,132" fill="url(#registerScreenGlow)" opacity="0.12" />

    <path d="M95 135 C95 120 102 110 115 107 L125 107 C138 110 145 120 145 135 Z" fill="rgba(139, 92, 246, 0.15)" stroke="var(--accent-purple)" strokeWidth="1.5" />
    <circle cx="120" cy="92" r="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
    <path d="M110 88 C110 82 120 78 130 82 C132 84 132 89 128 90 C125 90 112 90 110 88 Z" fill="rgba(255,255,255,0.25)" />
    <path d="M128 92 C134 94 136 99 135 104" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" />

    <g transform="translate(180, 80)">
      <rect x="2" y="2" width="16" height="20" rx="1.5" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
      <line x1="6" y1="7" x2="14" y2="7" stroke="var(--accent-cyan)" strokeWidth="1.2" />
      <line x1="6" y1="11" x2="14" y2="11" stroke="var(--accent-cyan)" strokeWidth="1.2" />
      <line x1="6" y1="15" x2="11" y2="15" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />
    </g>

    <g transform="translate(40, 75)">
      <rect x="2" y="4" width="16" height="12" rx="1.5" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
      <path d="M2 4 L10 10 L18 4" stroke="var(--accent-blue)" strokeWidth="1.2" />
    </g>

    <defs>
      <linearGradient id="registerCircleGrad" x1="60" y1="25" x2="180" y2="145">
        <stop offset="0%" stopColor="var(--accent-purple)" />
        <stop offset="100%" stopColor="var(--accent-cyan)" />
      </linearGradient>
      <linearGradient id="registerScreenGlow" x1="120" y1="103" x2="120" y2="132">
        <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="1" />
        <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    companyName: '',
    companyIndustry: '',
    companyLocation: '',
    companyWebsite: '',
    companyLogo: '',
    companyDescription: '',
    education: '',
    experience: '',
    skills: '',
    currentLocation: '',
    preferredLocation: '',
    jobType: '',
    resume: '',
    github: '',
    linkedin: ''
  });

  const [pwChecks, setPwChecks] = useState({
    length: false,
    case: false,
    numberOrSpecial: false
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const { register, googleLogin } = useAuth();
  const navigate = useNavigate();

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

  // Validate password rules in real-time
  useEffect(() => {
    const pw = formData.password;
    setPwChecks({
      length: pw.length >= 8,
      case: /[a-z]/.test(pw) && /[A-Z]/.test(pw),
      numberOrSpecial: /[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)
    });
  }, [formData.password]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (selectedRole) => {
    setFormData({ ...formData, role: selectedRole });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic Validation
    if (!formData.name || !formData.email || !formData.password) {
      setError('All fields are required.');
      return;
    }

    if (!formData.role) {
      setError('Please select whether you are a Job Seeker or a Recruiter / Employer.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!pwChecks.length || !pwChecks.case || !pwChecks.numberOrSpecial) {
      setError('Please satisfy all password rules.');
      return;
    }

    if (!agreeTerms) {
      setError('You must agree to the Terms of Use and Privacy Policy.');
      return;
    }

    if (formData.role === 'Company' && !formData.companyName.trim()) {
      setError('Company name is required.');
      return;
    }

    setLoading(true);

    const extraDetails = formData.role === 'Company' ? {
      companyName: formData.companyName,
      companyIndustry: formData.companyIndustry,
      companyLocation: formData.companyLocation,
      companyWebsite: formData.companyWebsite,
      companyLogo: formData.companyLogo,
      companyDescription: formData.companyDescription
    } : {
      education: formData.education,
      experience: formData.experience,
      skills: formData.skills,
      currentLocation: formData.currentLocation,
      preferredLocation: formData.preferredLocation,
      jobType: formData.jobType,
      resume: formData.resume,
      github: formData.github,
      linkedin: formData.linkedin
    };

    const result = await register(
      formData.name,
      formData.email,
      formData.password,
      formData.role,
      extraDetails
    );
    setLoading(false);

    if (result.success) {
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else {
      setError(result.message);
    }
  };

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

  const isCompany = formData.role === 'Company';

  return (
    <div className="auth-split-wrapper">
      <div className="auth-split-card auth-split-card-lg">
        {/* Left Column */}
        <div className="auth-split-left">
          {/* Header Brand */}
          <Link to="/" className="auth-brand-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            <span>HireSync</span>
          </Link>

          {/* Welcome Text */}
          <div className="auth-left-content">
            <h2 className="auth-left-title" style={{ fontSize: '2rem' }}>Create Your Account</h2>
            <p className="auth-left-subtitle" style={{ marginBottom: '1.75rem' }}>
              Join thousands of job seekers and find your dream job today.
            </p>

            {/* Benefits list */}
            <div className="auth-benefit-list">
              <div className="auth-benefit-item">
                <span className="auth-benefit-icon-circle">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="16" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                  </svg>
                </span>
                <div className="auth-benefit-info">
                  <span className="auth-benefit-title">Find the best jobs</span>
                  <span className="auth-benefit-desc">Search and apply for jobs that match your skills</span>
                </div>
              </div>

              <div className="auth-benefit-item">
                <span className="auth-benefit-icon-circle" style={{ borderColor: 'rgba(139, 92, 246, 0.2)', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-purple)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
                <div className="auth-benefit-info">
                  <span className="auth-benefit-title">Connect with top companies</span>
                  <span className="auth-benefit-desc">Get noticed by top employers and grow your career</span>
                </div>
              </div>

              <div className="auth-benefit-item">
                <span className="auth-benefit-icon-circle" style={{ borderColor: 'rgba(59, 130, 246, 0.2)', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-blue)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </span>
                <div className="auth-benefit-info">
                  <span className="auth-benefit-title">Track your applications</span>
                  <span className="auth-benefit-desc">Track your applications and manage your job hunt</span>
                </div>
              </div>
            </div>

            {/* Illustration */}
            <div className="auth-illustration-container" style={{ marginBottom: 0 }}>
              <FemaleProgrammerIllustration />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="auth-split-right">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h3 className="auth-form-title" style={{ margin: 0 }}>Create your account</h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Already have an account? <Link to="/login" style={{ color: 'var(--accent-cyan)', fontWeight: '700', textDecoration: 'none' }}>Login</Link>
            </span>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>⚠️ {error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>✓ {success}</div>}

          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name</label>
              <div className="input-with-icon-wrapper">
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-input"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
                <span className="input-prefix-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
              </div>
            </div>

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
            <div className="form-group" style={{ marginBottom: '0.75rem' }}>
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-with-icon-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  className="form-input form-input-suffix"
                  placeholder="Create a password"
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

              {/* Password strength checklist */}
              <div className="pw-rules-grid">
                <div className={`pw-rule-item ${pwChecks.length ? 'rule-valid' : ''}`}>
                  <span className="pw-rule-icon">{pwChecks.length ? '✓' : '○'}</span>
                  <span>At least 8 characters</span>
                </div>
                <div className={`pw-rule-item ${pwChecks.case ? 'rule-valid' : ''}`}>
                  <span className="pw-rule-icon">{pwChecks.case ? '✓' : '○'}</span>
                  <span>Includes uppercase and lowercase letters</span>
                </div>
                <div className={`pw-rule-item ${pwChecks.numberOrSpecial ? 'rule-valid' : ''}`}>
                  <span className="pw-rule-icon">{pwChecks.numberOrSpecial ? '✓' : '○'}</span>
                  <span>Includes a number or special character</span>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-with-icon-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  className="form-input form-input-suffix"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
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
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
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

            {/* I am a - Selector cards */}
            <div className="form-group">
              <label className="form-label">I am a</label>
              <div className="role-cards-grid">
                <div 
                  className={`role-select-card ${formData.role === 'JobSeeker' ? 'card-selected' : ''}`}
                  onClick={() => handleRoleSelect('JobSeeker')}
                >
                  <div className="role-card-header">
                    <div className="role-card-icon-wrap">👤</div>
                    <div className="role-card-radio-circle"></div>
                  </div>
                  <span className="role-card-title">Job Seeker</span>
                  <span className="role-card-desc">Looking for job openings</span>
                </div>
                
                <div 
                  className={`role-select-card ${formData.role === 'Company' ? 'card-selected' : ''}`}
                  onClick={() => handleRoleSelect('Company')}
                >
                  <div className="role-card-header">
                    <div className="role-card-icon-wrap">🏢</div>
                    <div className="role-card-radio-circle"></div>
                  </div>
                  <span className="role-card-title">Recruiter / Employer</span>
                  <span className="role-card-desc">Hiring talent for company</span>
                </div>
              </div>
            </div>

            {/* Profile setup fields - Slide-down blocks */}
            {formData.role === 'Company' && (
              <div style={{ marginTop: '1rem', paddingTop: '1.25rem', borderTop: '1px solid var(--glass-border)', animation: 'modalSlideUp 0.3s ease-out' }}>
                <h4 style={{ fontSize: '0.85rem', marginBottom: '1rem', fontWeight: '750', color: 'var(--accent-cyan)' }}>🏢 Company Profile Setup</h4>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="companyName">Company Name *</label>
                  <input
                    type="text"
                    id="companyName"
                    name="companyName"
                    className="form-input"
                    placeholder="e.g. Acme Corporation"
                    value={formData.companyName}
                    onChange={handleChange}
                    disabled={loading}
                    required={isCompany}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="companyIndustry">Industry</label>
                    <input
                      type="text"
                      id="companyIndustry"
                      name="companyIndustry"
                      className="form-input"
                      placeholder="e.g. Technology"
                      value={formData.companyIndustry}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="companyLocation">Location</label>
                    <input
                      type="text"
                      id="companyLocation"
                      name="companyLocation"
                      className="form-input"
                      placeholder="e.g. Mumbai, MH"
                      value={formData.companyLocation}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="companyWebsite">Website URL</label>
                  <input
                    type="url"
                    id="companyWebsite"
                    name="companyWebsite"
                    className="form-input"
                    placeholder="https://example.com"
                    value={formData.companyWebsite}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="companyDescription">About the Company</label>
                  <textarea
                    id="companyDescription"
                    name="companyDescription"
                    className="form-input form-textarea"
                    placeholder="Brief details about products or culture..."
                    value={formData.companyDescription}
                    onChange={handleChange}
                    disabled={loading}
                    rows={2}
                  />
                </div>
              </div>
            )}

            {formData.role === 'JobSeeker' && (
              <div style={{ marginTop: '1rem', paddingTop: '1.25rem', borderTop: '1px solid var(--glass-border)', animation: 'modalSlideUp 0.3s ease-out' }}>
                <h4 style={{ fontSize: '0.85rem', marginBottom: '1rem', fontWeight: '750', color: 'var(--accent-purple)' }}>👤 Job Seeker Profile Setup</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="education">Education</label>
                    <input
                      type="text"
                      id="education"
                      name="education"
                      className="form-input"
                      placeholder="e.g. B.Tech"
                      value={formData.education}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="experience">Experience</label>
                    <input
                      type="text"
                      id="experience"
                      name="experience"
                      className="form-input"
                      placeholder="e.g. 2 Years"
                      value={formData.experience}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="skills">Skills (comma-separated)</label>
                  <input
                    type="text"
                    id="skills"
                    name="skills"
                    className="form-input"
                    placeholder="React, Node.js, MongoDB"
                    value={formData.skills}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="currentLocation">Current Location</label>
                    <input
                      type="text"
                      id="currentLocation"
                      name="currentLocation"
                      className="form-input"
                      placeholder="e.g. Delhi"
                      value={formData.currentLocation}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="preferredLocation">Preferred Location</label>
                    <input
                      type="text"
                      id="preferredLocation"
                      name="preferredLocation"
                      className="form-input"
                      placeholder="e.g. Remote"
                      value={formData.preferredLocation}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="resume">Resume Link / URL</label>
                  <input
                    type="text"
                    id="resume"
                    name="resume"
                    className="form-input"
                    placeholder="https://drive.google.com/resume"
                    value={formData.resume}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            {/* Terms checkbox */}
            <div className="auth-form-row-between" style={{ marginTop: '1.25rem' }}>
              <label className="auth-checkbox-label">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  required
                />
                <span style={{ fontSize: '0.76rem', lineHeight: '1.4' }}>
                  I agree to the <a href="#terms" onClick={(e) => e.preventDefault()} style={{ color: 'var(--accent-cyan)', textDecoration: 'none' }}>Terms of Use</a> and <a href="#privacy" onClick={(e) => e.preventDefault()} style={{ color: 'var(--accent-cyan)', textDecoration: 'none' }}>Privacy Policy</a>
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Social Logins */}
          <div className="auth-social-divider">Or sign up with</div>
          
          <div className="auth-social-icons-row">
            <button type="button" className="auth-social-icon-btn" onClick={() => handleSocialClick('Google')} title="Google">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
              </svg>
            </button>
            <button type="button" className="auth-social-icon-btn" onClick={() => handleSocialClick('LinkedIn')} title="LinkedIn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="none">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" fill="#0077B5" />
              </svg>
            </button>
            <button type="button" className="auth-social-icon-btn" onClick={() => handleSocialClick('GitHub')} title="GitHub">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Split Card Footer */}
      <div className="auth-split-footer" style={{ maxWidth: '1080px' }}>
        <span>© 2026 JobPortal. All rights reserved.</span>
        <div className="auth-split-footer-links">
          <a href="#terms" onClick={(e) => e.preventDefault()}>Terms of Use</a>
          <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
        </div>
      </div>
    </div>
  );
};

export default Register;
