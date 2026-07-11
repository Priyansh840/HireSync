import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react'; // Need a spinner

const OAuthCallback = ({ provider }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { githubLogin, linkedinLogin } = useAuth();
    const [error, setError] = useState('');

    useEffect(() => {
        const processOAuth = async () => {
            const searchParams = new URLSearchParams(location.search);
            const code = searchParams.get('code');

            if (!code) {
                setError(`No authorization code found from ${provider}.`);
                setTimeout(() => navigate('/login'), 3000);
                return;
            }

            let result;
            if (provider === 'github') {
                result = await githubLogin(code);
            } else if (provider === 'linkedin') {
                result = await linkedinLogin(code);
            }

            if (result && result.success) {
                navigate('/dashboard');
            } else {
                setError(result?.message || `${provider} login failed.`);
                setTimeout(() => navigate('/login'), 3000);
            }
        };

        processOAuth();
    }, [location, navigate, provider, githubLogin, linkedinLogin]);

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            background: 'var(--bg-primary)',
            color: '#fff',
            fontFamily: 'inherit'
        }}>
            {error ? (
                <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#ef4444', fontSize: '1.2rem', marginBottom: '1rem' }}>⚠️ {error}</div>
                    <p style={{ color: 'var(--text-secondary)' }}>Redirecting back to login...</p>
                </div>
            ) : (
                <div style={{ textAlign: 'center' }}>
                    <Loader2 size={48} color="var(--accent-cyan)" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1.5rem auto' }} />
                    <h2 style={{ margin: 0, fontWeight: 500 }}>Authenticating with {provider.charAt(0).toUpperCase() + provider.slice(1)}...</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Please wait while we securely log you in.</p>
                </div>
            )}
            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default OAuthCallback;
