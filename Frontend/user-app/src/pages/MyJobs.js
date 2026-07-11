import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const MyJobs = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Applicants modal states
  const [selectedJobForApplicants, setSelectedJobForApplicants] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  const fetchApplicants = async (jobId) => {
    setApplicantsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/application/job/${jobId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setApplicants(data.applications || []);
      } else {
        setError(data.message || 'Failed to fetch applicants');
      }
    } catch (err) {
      setError('Failed to load applicants');
    } finally {
      setApplicantsLoading(false);
    }
  };

  const handleOpenApplicants = (job) => {
    setSelectedJobForApplicants(job);
    fetchApplicants(job._id);
  };

  const handleCloseApplicants = () => {
    setSelectedJobForApplicants(null);
    setApplicants([]);
    setSelectedApplicant(null);
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    setStatusUpdatingId(appId);
    try {
      const response = await fetch(`${API_BASE_URL}/application/${appId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (data.success) {
        setApplicants(prev => prev.map(app => app._id === appId ? { ...app, status: newStatus } : app));
        // Update local jobs count if status changes from Applied
        setJobs(prev => prev.map(job => {
          if (job._id === selectedJobForApplicants?._id) {
            // Keep matching count, or we can refresh
          }
          return job;
        }));
      } else {
        alert(data.message || 'Failed to update status');
      }
    } catch (err) {
      alert('Failed to update application status');
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const fetchMyJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/job/my`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setJobs(data.jobs || []);
      } else {
        setError(data.message || 'Failed to fetch jobs');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, [token]);

  const handleDelete = async (jobId) => {
    setDeletingId(jobId);
    try {
      const response = await fetch(`${API_BASE_URL}/job/${jobId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setJobs(prev => prev.filter(j => j._id !== jobId));
      } else {
        setError(data.message || 'Delete failed');
      }
    } catch (err) {
      setError('Failed to delete job');
    } finally {
      setDeletingId(null);
      setDeleteConfirm(null);
    }
  };

  const getStatusClass = (status) => {
    if (status === 'Open') return 'status-open';
    if (status === 'Closed') return 'status-closed';
    return 'status-draft';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your jobs...</p>
      </div>
    );
  }

  return (
    <div className="my-jobs-page">
      <div className="jobs-page-header">
        <div>
          <h2 className="section-title">📋 My Job Postings</h2>
          <p className="page-indicator">{jobs.length} jobs posted</p>
        </div>
        <button className="btn-create-company" onClick={() => navigate('/post-job')}>
          + Post New Job
        </button>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {jobs.length === 0 ? (
        <div className="empty-files-placeholder">
          <span className="empty-icon">📝</span>
          <p className="empty-text">You haven't posted any jobs yet</p>
          <p className="empty-subtext">Create a company and start posting</p>
          <button className="btn-primary" style={{ marginTop: '1.5rem', maxWidth: '200px' }} onClick={() => navigate('/post-job')}>
            Post a Job
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Type</th>
                <th>Status</th>
                <th>Applicants</th>
                <th>Posted</th>
                <th className="th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job, index) => (
                <tr key={job._id} className="table-row">
                  <td className="td-id">{index + 1}</td>
                  <td className="td-name">{job.title}</td>
                  <td className="td-email">{job.company?.name || '—'}</td>
                  <td className="td-email">{job.location}</td>
                  <td>
                    <span className={`job-type-badge badge-cyan`} style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}>
                      {job.jobType}
                    </span>
                  </td>
                  <td>
                    <span className={`job-status-badge ${getStatusClass(job.status)}`}>
                      {job.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      style={{
                        background: 'rgba(6, 182, 212, 0.12)',
                        color: 'var(--accent-cyan)',
                        border: '1px solid rgba(6, 182, 212, 0.25)',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                      onClick={() => handleOpenApplicants(job)}
                    >
                      👥 {job.applicantsCount || 0} applicants
                    </button>
                  </td>
                  <td className="td-email" style={{ fontSize: '0.8rem' }}>
                    {new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </td>
                  <td className="td-actions">
                    <button className="btn-action btn-edit" onClick={() => navigate(`/post-job?edit=${job._id}`)}>
                      ✏️ Edit
                    </button>
                    <button
                      className="btn-action btn-delete"
                      onClick={() => setDeleteConfirm(job)}
                      disabled={deletingId === job._id}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-card modal-card-sm" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title modal-title-danger">Delete Job</h3>
            <p className="modal-subtitle">
              Are you sure you want to delete <strong>{deleteConfirm.title}</strong>? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn-modal-cancel" onClick={() => setDeleteConfirm(null)} disabled={!!deletingId}>Cancel</button>
              <button className="btn-modal-delete" onClick={() => handleDelete(deleteConfirm._id)} disabled={!!deletingId}>
                {deletingId ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== APPLICANTS LIST MODAL ===== */}
      {selectedJobForApplicants && (
        <div className="modal-overlay" onClick={handleCloseApplicants}>
          <div className="modal-card modal-card-lg" style={{ width: '95%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
              <div>
                <h3 className="modal-title" style={{ margin: 0 }}>👥 Applicants</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
                  Managing applications for <strong>{selectedJobForApplicants.title}</strong>
                </p>
              </div>
              <button 
                onClick={handleCloseApplicants} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                ✕
              </button>
            </div>

            {applicantsLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
                <div className="spinner"></div>
              </div>
            ) : applicants.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
                <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>📭 No applications yet</p>
                <p style={{ fontSize: '0.85rem' }}>We'll notify you as soon as job seekers apply.</p>
              </div>
            ) : (
              <div className="table-wrapper" style={{ maxHeight: '400px', overflow: 'auto' }}>
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Education</th>
                      <th>Experience</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicants.map((app) => (
                      <tr key={app._id} className="table-row">
                        <td className="td-name" style={{ fontWeight: '600' }}>
                          {app.jobSeeker?.name}
                        </td>
                        <td className="td-email">{app.jobSeeker?.email}</td>
                        <td>{app.jobSeeker?.education || '—'}</td>
                        <td>{app.jobSeeker?.experience || '—'}</td>
                        <td className="td-email" style={{ fontSize: '0.8rem' }}>
                          {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </td>
                        <td>
                          <span 
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.72rem',
                              fontWeight: '700',
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                              display: 'inline-block',
                              background: app.status === 'Accepted' ? 'rgba(16, 185, 129, 0.15)' : app.status === 'Rejected' ? 'rgba(239, 68, 68, 0.15)' : app.status === 'Shortlisted' ? 'rgba(6, 182, 212, 0.15)' : app.status === 'Interviewing' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                              color: app.status === 'Accepted' ? '#10b981' : app.status === 'Rejected' ? '#ef4444' : app.status === 'Shortlisted' ? '#06b6d4' : app.status === 'Interviewing' ? '#8b5cf6' : '#f59e0b',
                              border: app.status === 'Accepted' ? '1px solid rgba(16, 185, 129, 0.3)' : app.status === 'Rejected' ? '1px solid rgba(239, 68, 68, 0.3)' : app.status === 'Shortlisted' ? '1px solid rgba(6, 182, 212, 0.3)' : app.status === 'Interviewing' ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)'
                            }}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
                          <button
                            className="btn-action"
                            style={{
                              background: 'rgba(6, 182, 212, 0.12)',
                              color: 'var(--accent-cyan)',
                              border: '1px solid rgba(6, 182, 212, 0.25)'
                            }}
                            onClick={() => setSelectedApplicant(app)}
                          >
                            👁️ Profile
                          </button>
                          <button
                            className="btn-action"
                            style={{
                              background: 'rgba(16, 185, 129, 0.12)',
                              color: '#10b981',
                              border: '1px solid rgba(16, 185, 129, 0.25)',
                              opacity: app.status !== 'Applied' ? 0.4 : 1,
                              cursor: app.status !== 'Applied' ? 'not-allowed' : 'pointer'
                            }}
                            disabled={app.status !== 'Applied' || statusUpdatingId}
                            onClick={() => handleUpdateStatus(app._id, 'Accepted')}
                          >
                            ✓ Accept
                          </button>
                          <button
                            className="btn-action"
                            style={{
                              background: 'rgba(239, 68, 68, 0.12)',
                              color: '#ef4444',
                              border: '1px solid rgba(239, 68, 68, 0.25)',
                              opacity: app.status !== 'Applied' ? 0.4 : 1,
                              cursor: app.status !== 'Applied' ? 'not-allowed' : 'pointer'
                            }}
                            disabled={app.status !== 'Applied' || statusUpdatingId}
                            onClick={() => handleUpdateStatus(app._id, 'Rejected')}
                          >
                            ✕ Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="modal-actions" style={{ marginTop: '1.5rem' }}>
              <button className="btn-modal-cancel" onClick={handleCloseApplicants}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== INDIVIDUAL APPLICANT DETAIL MODAL (SUB-MODAL) ===== */}
      {selectedApplicant && (
        <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={() => setSelectedApplicant(null)}>
          <div className="modal-card" style={{ maxWidth: '600px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="table-avatar" style={{ width: '48px', height: '48px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent-gradient)', color: '#fff', borderRadius: '50%' }}>
                  {selectedApplicant.jobSeeker?.name?.charAt(0).toUpperCase() || '?'}
                </div>
                <div>
                  <h3 className="modal-title" style={{ margin: 0 }}>{selectedApplicant.jobSeeker?.name}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: '700', textTransform: 'uppercase' }}>
                    Applicant Profile
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedApplicant(null)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div>
                <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>Email Address</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>{selectedApplicant.jobSeeker?.email}</span>
              </div>
              <div>
                <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>Job Type Preference</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>{selectedApplicant.jobSeeker?.jobType || 'N/A'}</span>
              </div>
              <div>
                <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>Current Location</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>{selectedApplicant.jobSeeker?.currentLocation || 'N/A'}</span>
              </div>
              <div>
                <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>Preferred Location</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>{selectedApplicant.jobSeeker?.preferredLocation || 'N/A'}</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
              <div>
                <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>Education</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.92rem', fontWeight: '600' }}>{selectedApplicant.jobSeeker?.education || 'N/A'}</span>
              </div>
              <div>
                <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>Experience</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.92rem', fontWeight: '600' }}>{selectedApplicant.jobSeeker?.experience || 'N/A'}</span>
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
              <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.4rem' }}>Skills</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {selectedApplicant.jobSeeker?.skills && selectedApplicant.jobSeeker.skills.length > 0 ? (
                  selectedApplicant.jobSeeker.skills.map((skill, idx) => (
                    <span key={idx} style={{
                      background: 'rgba(6, 182, 212, 0.15)',
                      color: '#06b6d4',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      border: '1px solid rgba(6, 182, 212, 0.25)'
                    }}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No skills listed</span>
                )}
              </div>
            </div>

            {selectedApplicant.coverLetter && (
              <div style={{ marginBottom: '1.25rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.4rem' }}>Cover Letter</span>
                <p style={{ color: 'var(--text-primary)', fontSize: '0.88rem', lineHeight: '1.4', background: 'rgba(255, 255, 255, 0.02)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                  {selectedApplicant.coverLetter}
                </p>
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginBottom: '1.5rem' }}>
              <span className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.5rem' }}>Attachments & Links</span>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {selectedApplicant.jobSeeker?.resume ? (
                  <a href={selectedApplicant.jobSeeker.resume.startsWith('http') ? selectedApplicant.jobSeeker.resume : `https://${selectedApplicant.jobSeeker.resume}`} target="_blank" rel="noopener noreferrer" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: 'rgba(16, 185, 129, 0.15)',
                    color: '#10b981',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    textDecoration: 'none',
                    border: '1px solid rgba(16, 185, 129, 0.25)'
                  }}>
                    📄 View Resume / CV
                  </a>
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No Resume uploaded</span>
                )}

                {selectedApplicant.jobSeeker?.github && (
                  <a href={selectedApplicant.jobSeeker.github} target="_blank" rel="noopener noreferrer" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'var(--text-primary)',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    textDecoration: 'none',
                    border: '1px solid var(--glass-border)'
                  }}>
                    💻 GitHub
                  </a>
                )}

                {selectedApplicant.jobSeeker?.linkedin && (
                  <a href={selectedApplicant.jobSeeker.linkedin} target="_blank" rel="noopener noreferrer" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: 'rgba(59, 130, 246, 0.15)',
                    color: '#3b82f6',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    textDecoration: 'none',
                    border: '1px solid rgba(59, 130, 246, 0.25)'
                  }}>
                    🔗 LinkedIn
                  </a>
                )}
              </div>
            </div>

            <div className="modal-actions" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
              <button className="btn-modal-cancel" onClick={() => setSelectedApplicant(null)}>
                Back to List
              </button>
              {selectedApplicant.status !== 'Accepted' && selectedApplicant.status !== 'Rejected' ? (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button 
                    className="btn-modal-save" 
                    style={{ background: 'var(--success)', color: '#fff', boxShadow: 'none', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    disabled={statusUpdatingId}
                    onClick={async () => {
                      await handleUpdateStatus(selectedApplicant._id, 'Accepted');
                      setSelectedApplicant(null);
                    }}
                  >
                    Hire Candidate
                  </button>
                  <button 
                    className="btn-modal-save" 
                    style={{ background: 'var(--accent-purple)', color: '#fff', boxShadow: 'none', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    disabled={statusUpdatingId}
                    onClick={async () => {
                      await handleUpdateStatus(selectedApplicant._id, 'Interviewing');
                      setSelectedApplicant(null);
                    }}
                  >
                    Schedule Interview
                  </button>
                  <button 
                    className="btn-modal-save" 
                    style={{ background: 'var(--accent-cyan)', color: '#fff', boxShadow: 'none', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    disabled={statusUpdatingId}
                    onClick={async () => {
                      await handleUpdateStatus(selectedApplicant._id, 'Shortlisted');
                      setSelectedApplicant(null);
                    }}
                  >
                    Shortlist
                  </button>
                  <button 
                    className="btn-modal-save" 
                    style={{ background: 'var(--error)', color: '#fff', boxShadow: 'none', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    disabled={statusUpdatingId}
                    onClick={async () => {
                      await handleUpdateStatus(selectedApplicant._id, 'Rejected');
                      setSelectedApplicant(null);
                    }}
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <div style={{ alignSelf: 'center', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', color: selectedApplicant.status === 'Accepted' ? '#10b981' : '#ef4444' }}>
                  Already {selectedApplicant.status}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyJobs;
