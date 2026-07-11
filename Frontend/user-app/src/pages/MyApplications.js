import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const MyApplications = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMyApplications = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/application/my-applications`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setApplications(data.applications || []);
      } else {
        setError(data.message || 'Failed to fetch applications');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchMyApplications();
    }
  }, [token, fetchMyApplications]);

  const getStatusStyle = (status) => {
    const styles = {
      Applied: {
        background: 'rgba(245, 158, 11, 0.15)',
        color: '#f59e0b',
        border: '1px solid rgba(245, 158, 11, 0.3)',
      },
      Shortlisted: {
        background: 'rgba(6, 182, 212, 0.15)',
        color: '#06b6d4',
        border: '1px solid rgba(6, 182, 212, 0.3)',
      },
      Interviewing: {
        background: 'rgba(139, 92, 246, 0.15)',
        color: '#8b5cf6',
        border: '1px solid rgba(139, 92, 246, 0.3)',
      },
      Accepted: {
        background: 'rgba(16, 185, 129, 0.15)',
        color: '#10b981',
        border: '1px solid rgba(16, 185, 129, 0.3)',
      },
      Rejected: {
        background: 'rgba(239, 68, 68, 0.15)',
        color: '#ef4444',
        border: '1px solid rgba(239, 68, 68, 0.3)',
      }
    };
    return styles[status] || styles.Applied;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your applications...</p>
      </div>
    );
  }

  return (
    <div className="my-jobs-page">
      <div className="jobs-page-header">
        <div>
          <h2 className="section-title">📝 My Job Applications</h2>
          <p className="page-indicator">{applications.length} jobs applied</p>
        </div>
        <button className="btn-create-company" onClick={() => navigate('/jobs')}>
          Browse Jobs
        </button>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {applications.length === 0 ? (
        <div className="empty-files-placeholder">
          <span className="empty-icon">📭</span>
          <p className="empty-text">You haven't applied to any jobs yet</p>
          <p className="empty-subtext">Find open positions and start applying</p>
          <button className="btn-primary" style={{ marginTop: '1.5rem', maxWidth: '200px' }} onClick={() => navigate('/jobs')}>
            Search Jobs
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Job Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Job Type</th>
                <th>Status</th>
                <th>Applied Date</th>
                <th className="th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app, index) => (
                <tr key={app._id} className="table-row">
                  <td className="td-id">{index + 1}</td>
                  <td className="td-name">
                    {app.job ? (
                      <Link to={`/jobs/${app.job._id}`} style={{ textDecoration: 'none', color: 'inherit', fontWeight: '600' }}>
                        {app.job.title}
                      </Link>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>Job Deleted</span>
                    )}
                  </td>
                  <td className="td-email">{app.job?.company?.name || '—'}</td>
                  <td className="td-email">{app.job?.location || '—'}</td>
                  <td>
                    <span className="job-type-badge badge-cyan" style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}>
                      {app.job?.jobType || '—'}
                    </span>
                  </td>
                  <td>
                    <span 
                      style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        display: 'inline-block',
                        ...getStatusStyle(app.status)
                      }}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="td-email" style={{ fontSize: '0.8rem' }}>
                    {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="td-actions">
                    {app.job ? (
                      <button 
                        className="btn-action" 
                        style={{
                          background: 'rgba(6, 182, 212, 0.12)',
                          color: 'var(--accent-cyan)',
                          border: '1px solid rgba(6, 182, 212, 0.25)'
                        }}
                        onClick={() => navigate(`/jobs/${app.job._id}`)}
                      >
                        👁️ View Job
                      </button>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>N/A</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyApplications;
