import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, ShieldCheck, Briefcase, Building, Users } from 'lucide-react';
import '../styles/ForgotPassword.css';

const API_BASE_URL = `${process.env.REACT_APP_API_URL || 'http://localhost:9000'}/api`;

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    
    // Step 1 State
    const [email, setEmail] = useState('');
    const [loadingEmail, setLoadingEmail] = useState(false);
    const [emailError, setEmailError] = useState('');
    const [emailSuccess, setEmailSuccess] = useState('');

    // Step 2 State
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loadingReset, setLoadingReset] = useState(false);
    const [resetError, setResetError] = useState('');
    const [resetSuccess, setResetSuccess] = useState('');

    const handleSendLink = async (e) => {
        e.preventDefault();
        setEmailError('');
        setEmailSuccess('');

        if (!email) {
            setEmailError('Please enter your email address');
            return;
        }

        setLoadingEmail(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });

            const data = await response.json();
            
            if (data.success) {
                setEmailSuccess('Reset PIN sent to your email! Proceeding...');
                setTimeout(() => {
                    setStep(2); // Move to OTP input
                }, 1500);
            } else {
                setEmailError(data.message || 'Failed to send reset link');
            }
        } catch (err) {
            setEmailError('Something went wrong. Please try again.');
        } finally {
            setLoadingEmail(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setResetError('');
        setResetSuccess('');

        if (!otp || !newPassword) {
            setResetError('Please enter both the PIN and your new password');
            return;
        }

        setLoadingReset(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, newPassword })
            });

            const data = await response.json();

            if (data.success) {
                setResetSuccess('Password reset successfully! Redirecting to login...');
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            } else {
                setResetError(data.message || 'Failed to reset password');
            }
        } catch (err) {
            setResetError('Something went wrong. Please try again.');
        } finally {
            setLoadingReset(false);
        }
    };

    return (
        <div className="forgot-password-page">
            <div className="fp-left-panel">
                <div className="fp-logo">
                    <Briefcase size={24} color="#00d2ff" />
                    <span>JobPortal</span>
                </div>
                
                <div className="fp-left-content">
                    <h1>Reset Your <span className="highlight-cyan">Password</span></h1>
                    <p>No worries! It happens to the best of us.<br />
                    Enter your email address and we'll send you<br />
                    a link to reset your password.</p>
                    
                    <div className="fp-illustration">
                        <div className="envelope-icon-large">
                            {/* SVG mimicking the envelope and lock from the reference */}
                            <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="25" y="80" width="150" height="100" rx="10" fill="#212a42" />
                                <path d="M25 80L100 130L175 80" stroke="#0e172a" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
                                <rect x="50" y="40" width="100" height="90" rx="8" fill="#f0f4f8" />
                                <rect x="85" y="75" width="30" height="25" rx="4" fill="#6a35ff" />
                                <path d="M92 75V65C92 60 95 55 100 55C105 55 108 60 108 65V75" stroke="#6a35ff" strokeWidth="4" strokeLinecap="round"/>
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="fp-stats">
                    <div className="stat-item">
                        <div className="stat-icon"><Briefcase size={20} /></div>
                        <h4>10K+</h4>
                        <span>Job Listings</span>
                    </div>
                    <div className="stat-item">
                        <div className="stat-icon"><Building size={20} /></div>
                        <h4>5K+</h4>
                        <span>Companies</span>
                    </div>
                    <div className="stat-item">
                        <div className="stat-icon"><Users size={20} /></div>
                        <h4>20K+</h4>
                        <span>Job Seekers</span>
                    </div>
                </div>
            </div>

            <div className="fp-right-panel">
                <div className="fp-form-container">
                    <button className="back-to-login" onClick={() => navigate('/login')}>
                        <ArrowLeft size={16} />
                        Back to Login
                    </button>

                    <div className="fp-header">
                        <h2>{step === 1 ? 'Forgot Password?' : 'Enter Reset PIN'}</h2>
                        <p>{step === 1 
                            ? "Enter the email address associated with your account and we'll email you a link to reset your password." 
                            : "Enter the 6-digit PIN sent to your email, along with your new password."}
                        </p>
                    </div>

                    {step === 1 ? (
                        <form onSubmit={handleSendLink}>
                            <div className="form-group">
                                <label>EMAIL ADDRESS</label>
                                <div className="input-with-icon">
                                    <Mail size={18} />
                                    <input 
                                        type="email" 
                                        placeholder="Enter your email" 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            {emailError && <div className="error-msg">{emailError}</div>}
                            {emailSuccess && <div className="success-msg">{emailSuccess}</div>}

                            <button type="submit" className="fp-submit-btn" disabled={loadingEmail}>
                                {loadingEmail ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleResetPassword}>
                            <div className="form-group">
                                <label>RESET PIN (6 DIGITS)</label>
                                <div className="input-with-icon">
                                    <ShieldCheck size={18} />
                                    <input 
                                        type="text" 
                                        placeholder="Enter 6-digit PIN" 
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        maxLength={6}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>NEW PASSWORD</label>
                                <div className="input-with-icon">
                                    <ShieldCheck size={18} />
                                    <input 
                                        type="password" 
                                        placeholder="Enter new password" 
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            {resetError && <div className="error-msg">{resetError}</div>}
                            {resetSuccess && <div className="success-msg">{resetSuccess}</div>}

                            <button type="submit" className="fp-submit-btn" disabled={loadingReset}>
                                {loadingReset ? 'Resetting...' : 'Reset Password'}
                            </button>
                        </form>
                    )}

                    <div className="fp-divider">
                        <span>OR</span>
                    </div>

                    <div className="fp-security-tip">
                        <div className="tip-icon">
                            <ShieldCheck size={20} color="#00d2ff" />
                        </div>
                        <div className="tip-content">
                            <h4>Security Tip</h4>
                            <p>We'll never share your email with anyone else.</p>
                        </div>
                    </div>

                    <div className="fp-footer">
                        Remember your password? <Link to="/login">Login</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
