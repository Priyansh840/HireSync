import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';
import JobCard from '../components/JobCard';

const CompanyDetail = () => {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [companyRes, jobsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/company/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/job/company/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ]);

        const companyData = await companyRes.json();
        const jobsData = await jobsRes.json();

        if (companyData.success) {
          setCompany(companyData.company);
        } else {
          setError('Company not found');
        }

        if (jobsData.success) {
          setJobs(jobsData.jobs || []);
        }
      } catch (err) {
        setError('Failed to load company');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading company...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="jobs-page">
        <div className="alert alert-error">⚠️ {error}</div>
        <Link to="/companies" className="btn-back-link">← Back to Companies</Link>
      </div>
    );
  }

  const isOwner = user?._id === company?.createdBy?._id;

  return (
    <div className="company-detail-page">
      <Link to="/companies" className="btn-back-link">← Back to Companies</Link>

      <div className="company-detail-banner glass-panel">
        <div className="company-detail-logo">
          {company.logo ? (
            <img src={company.logo} alt={company.name} className="company-logo-img company-logo-xl" />
          ) : (
            <span className="company-logo-fallback company-logo-xl">
              {company.name?.charAt(0)?.toUpperCase() || '?'}
            </span>
          )}
        </div>
        <div className="company-detail-info">
          <h1 className="company-detail-name">{company.name}</h1>
          {company.industry && <span className="company-detail-industry">{company.industry}</span>}
          <div className="company-detail-meta">
            {company.location && <span>📍 {company.location}</span>}
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer" className="company-website-link">
                🌐 Website
              </a>
            )}
          </div>
          {company.description && <p className="company-detail-desc">{company.description}</p>}
        </div>
        {isOwner && (
          <span className="owner-badge">Your Company</span>
        )}
      </div>

      <div className="company-jobs-section">
        <h2 className="section-title" style={{ marginBottom: '1rem' }}>
          💼 Jobs by {company.name} ({jobs.length})
        </h2>

        {jobs.length === 0 ? (
          <div className="empty-files-placeholder">
            <span className="empty-icon">📭</span>
            <p className="empty-text">No jobs posted yet</p>
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map(job => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDetail;
