import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const JobDetail = () => {
  const { id } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applied, setApplied] = useState(false);
  const [applyLoading, setApplyLoading] = useState(false);

  useEffect(() => {
    const fetchJobAndStatus = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/job/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          setJob(data.job);
        } else {
          setError(data.message || 'Job not found');
        }

        if (user?.role === 'JobSeeker') {
          const statusResponse = await fetch(`${API_BASE_URL}/application/my-applications`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const statusData = await statusResponse.json();
          if (statusData.success) {
            const hasApplied = statusData.applications?.some(app => app.job?._id === id || app.job === id);
            setApplied(hasApplied);
          }
        }
      } catch (err) {
        setError('Failed to load job details');
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      fetchJobAndStatus();
    }
  }, [id, token, user]);

  const handleApply = async () => {
    setApplyLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/application/apply/${id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setApplied(true);
      } else {
        setError(data.message || 'Failed to apply for job');
      }
    } catch (err) {
      setError('Server error occurred during application');
    } finally {
      setApplyLoading(false);
    }
  };

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return 'Not disclosed';
    const symbol = salary.currency === 'INR' ? '₹' : '$';
    if (salary.min && salary.max) return `${symbol}${salary.min.toLocaleString()} - ${symbol}${salary.max.toLocaleString()}`;
    if (salary.min) return `${symbol}${salary.min.toLocaleString()}+`;
    return `Up to ${symbol}${salary.max.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading job details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="jobs-page">
        <div className="alert alert-error">⚠️ {error}</div>
        <Link to="/jobs" className="btn-back-link">← Back to Jobs</Link>
      </div>
    );
  }

  const isOwner = user?._id === job?.postedBy?._id;

  return (
    <div className="job-detail-page">
      <Link to="/jobs" className="btn-back-link">← Back to Jobs</Link>

      <div className="job-detail-header">
        <div className="job-detail-company-logo">
          {job.company?.logo ? (
            <img src={job.company.logo} alt={job.company?.name} className="company-logo-img" />
          ) : (
            <span className="company-logo-fallback company-logo-lg">
              {job.company?.name?.charAt(0)?.toUpperCase() || '?'}
            </span>
          )}
        </div>
        <div className="job-detail-header-info">
          <h1 className="job-detail-title">{job.title}</h1>
          <Link to={`/companies/${job.company?._id}`} className="job-detail-company-link">
            {job.company?.name}
          </Link>
          <div className="job-detail-meta-row">
            <span className={`job-type-badge badge-${job.jobType === 'Remote' ? 'orange' : 'cyan'}`}>
              {job.jobType}
            </span>
            <span className={`job-status-badge status-${job.status?.toLowerCase()}`}>{job.status}</span>
          </div>
        </div>

        {isOwner && (
          <div className="job-detail-owner-actions">
            <button className="btn-action btn-edit" onClick={() => navigate(`/post-job?edit=${job._id}`)}>
              ✏️ Edit
            </button>
          </div>
        )}
      </div>

      <div className="job-detail-grid">
        {/* Main Info */}
        <div className="glass-panel">
          <h3 className="panel-title">📝 Description</h3>
          <p className="job-detail-description">{job.description}</p>

          {job.skills?.length > 0 && (
            <>
              <h4 className="detail-sub-heading">🛠️ Skills Required</h4>
              <div className="job-card-tags">
                {job.skills.map((skill, i) => (
                  <span key={i} className="job-tag tag-default">{skill}</span>
                ))}
              </div>
            </>
          )}

          {job.tags?.length > 0 && (
            <>
              <h4 className="detail-sub-heading">🏷️ Tags</h4>
              <div className="job-card-tags">
                {job.tags.map((tag, i) => (
                  <span key={i} className="job-tag tag-accent">{tag}</span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Side Info */}
        <div className="job-detail-sidebar">
          <div className="glass-panel">
            <h3 className="panel-title">📋 Job Details</h3>
            <div className="detail-info-list">
              <div className="detail-info-item">
                <span className="detail-info-label">📍 Location</span>
                <span className="detail-info-value">{job.location}</span>
              </div>
              <div className="detail-info-item">
                <span className="detail-info-label">💰 Salary</span>
                <span className="detail-info-value">{formatSalary(job.salary)}</span>
              </div>
              <div className="detail-info-item">
                <span className="detail-info-label">💼 Experience</span>
                <span className="detail-info-value">
                  {job.experience?.level === 'Fresher'
                    ? 'Fresher (0 years)'
                    : `${job.experience?.level || 'Any'} (${job.experience?.min || 0}${job.experience?.max ? `-${job.experience.max}` : '+'} years)`}
                </span>
              </div>
              {job.education && (
                <div className="detail-info-item">
                  <span className="detail-info-label">🎓 Education</span>
                  <span className="detail-info-value">{job.education}</span>
                </div>
              )}
              <div className="detail-info-item">
                <span className="detail-info-label">👥 Openings</span>
                <span className="detail-info-value">{job.openings}</span>
              </div>
              {job.deadline && (
                <div className="detail-info-item">
                  <span className="detail-info-label">⏰ Deadline</span>
                  <span className="detail-info-value">
                    {new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              )}
              <div className="detail-info-item">
                <span className="detail-info-label">📅 Posted</span>
                <span className="detail-info-value">
                  {new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>

            {user?.role === 'JobSeeker' && (
              <button
                className="btn-primary"
                style={{
                  marginTop: '1.5rem',
                  background: applied ? 'rgba(16, 185, 129, 0.15)' : 'var(--accent-gradient)',
                  color: applied ? '#10b981' : '#fff',
                  border: applied ? '1px solid rgba(16, 185, 129, 0.3)' : 'none',
                  cursor: applied ? 'not-allowed' : 'pointer',
                  boxShadow: applied ? 'none' : '0 4px 15px rgba(6, 182, 212, 0.25)',
                  fontSize: '0.95rem',
                  padding: '0.85rem'
                }}
                disabled={applied || applyLoading}
                onClick={handleApply}
              >
                {applyLoading ? 'Applying...' : applied ? '✓ Applied' : '💼 Apply for this Job'}
              </button>
            )}
          </div>

          {/* Company Info */}
          <div className="glass-panel">
            <h3 className="panel-title">🏢 About Company</h3>
            <div className="detail-company-info">
              <h4>{job.company?.name}</h4>
              {job.company?.industry && <p className="detail-company-industry">{job.company.industry}</p>}
              {job.company?.location && <p className="detail-company-location">📍 {job.company.location}</p>}
              {job.company?.description && <p className="detail-company-desc">{job.company.description}</p>}
              {job.company?.website && (
                <a href={job.company.website} target="_blank" rel="noopener noreferrer" className="detail-company-website">
                  🌐 Visit Website
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
