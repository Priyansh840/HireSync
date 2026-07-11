import React, { useState, useEffect, useCallback } from 'react';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const Applicants = () => {
  const { user, token } = useAuth();

  // Data states
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  // Filter & search states
  const [activeStatusTab, setActiveStatusTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [sourceFilter, setSourceFilter] = useState('All Sources');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 7;

  // Modal detail panel (centered popup like Job Seekers)
  const [selectedApp, setSelectedApp] = useState(null);
  const [modalTab, setModalTab] = useState('overview');
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);

  // Helper: get initials
  const getInitial = (name) => name ? name.charAt(0).toUpperCase() : '?';

  // Helper: format date
  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  // Fetch all company applications
  const fetchApplications = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/application/company-applications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setApplications(data.applications || []);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Update status via backend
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
        setApplications(prev =>
          prev.map(app => (app._id === appId ? { ...app, status: newStatus } : app))
        );
        if (selectedApp && selectedApp._id === appId) {
          setSelectedApp(prev => ({ ...prev, status: newStatus }));
        }
      } else {
        alert(data.message || 'Failed to update status');
      }
    } catch (err) {
      alert('Error updating status: Connection failed');
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // Action button helpers
  const handleShortlist = (appId) => handleUpdateStatus(appId, 'Shortlisted');
  const handleInterview = (appId) => handleUpdateStatus(appId, 'Interviewing');
  const handleOffer = (appId) => handleUpdateStatus(appId, 'Accepted');
  const handleReject = (appId) => handleUpdateStatus(appId, 'Rejected');

  // Open modal with applicant details
  const openModal = (app) => {
    setSelectedApp(app);
    setModalTab('overview');
    setMoreActionsOpen(false);
  };

  const closeModal = () => {
    setSelectedApp(null);
  };

  // Status tab mapping
  const statusMap = {
    'All': null,
    'Shortlisted': 'Shortlisted',
    'Interview': 'Interviewing',
    'Offered': 'Accepted',
    'Hired': 'Accepted',
    'Rejected': 'Rejected'
  };

  // Filtering logic
  const filteredApps = applications.filter(app => {
    if (activeStatusTab !== 'All') {
      const mappedStatus = statusMap[activeStatusTab];
      if (mappedStatus && app.status !== mappedStatus) return false;
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const nameMatch = app.jobSeeker?.name?.toLowerCase().includes(term);
      const emailMatch = app.jobSeeker?.email?.toLowerCase().includes(term);
      if (!nameMatch && !emailMatch) return false;
    }
    if (statusFilter !== 'All Status' && app.status !== statusFilter) return false;
    return true;
  });

  // Counts per tab
  const getCounts = (tabName) => {
    if (tabName === 'All') return applications.length;
    const mapped = statusMap[tabName];
    return applications.filter(a => a.status === mapped).length;
  };

  // Pagination
  const totalPages = Math.ceil(filteredApps.length / perPage);
  const paginatedApps = filteredApps.slice((currentPage - 1) * perPage, currentPage * perPage);

  useEffect(() => { setCurrentPage(1); }, [activeStatusTab, searchTerm, statusFilter, sourceFilter]);

  // Status badge styles
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Applied': return { bg: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', border: 'rgba(59, 130, 246, 0.25)' };
      case 'Shortlisted': return { bg: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', border: 'rgba(6, 182, 212, 0.25)' };
      case 'Interviewing': return { bg: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6', border: 'rgba(139, 92, 246, 0.25)' };
      case 'Accepted': return { bg: 'rgba(16, 185, 129, 0.15)', color: '#10b981', border: 'rgba(16, 185, 129, 0.25)' };
      case 'Rejected': return { bg: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: 'rgba(239, 68, 68, 0.25)' };
      default: return { bg: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: 'rgba(255,255,255,0.1)' };
    }
  };

  const tabs = ['All', 'Shortlisted', 'Interview', 'Offered', 'Hired', 'Rejected'];

  return (
    <div className="applicants-page-container">
      {/* Page Header */}
      <div className="applicants-page-header">
        <div>
          <h1 className="applicants-page-title">Applicants</h1>
          <p className="applicants-page-subtitle">Manage and review all job applications for your company</p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="applicants-tabs-bar">
        {tabs.map(tab => (
          <button
            key={tab}
            className={`applicants-tab-btn ${activeStatusTab === tab ? 'active' : ''}`}
            onClick={() => setActiveStatusTab(tab)}
          >
            {tab === 'All' ? 'All Applicants' : tab} ({getCounts(tab)})
          </button>
        ))}
      </div>

      {/* Search + Filter Row */}
      <div className="applicants-filter-row">
        <div className="applicants-search-wrap">
          <svg className="applicants-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            className="applicants-search-input"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select className="applicants-filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All Status</option>
          <option value="Applied">Applied</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Interviewing">Interviewing</option>
          <option value="Accepted">Hired</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select className="applicants-filter-select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
          <option>All Sources</option>
          <option>Direct</option>
          <option>LinkedIn</option>
          <option>Company Website</option>
        </select>

        <button className="applicants-filter-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
          </svg>
          Filter
        </button>
      </div>

      {/* Table */}
      <div className="applicants-table-container">
        {loading ? (
          <div className="applicants-loading">
            <div className="applicants-spinner"></div>
            <p>Loading applicants...</p>
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="applicants-empty">
            <span style={{ fontSize: '2.5rem' }}>📬</span>
            <p>No applicants found matching your criteria.</p>
          </div>
        ) : (
          <>
            <table className="applicants-table">
              <thead>
                <tr>
                  <th>APPLICANT</th>
                  <th>EXPERIENCE</th>
                  <th>APPLIED ON</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {paginatedApps.map((app) => {
                  const ss = getStatusStyle(app.status);
                  return (
                    <tr
                      key={app._id}
                      className={`applicants-row ${selectedApp?._id === app._id ? 'selected' : ''}`}
                      onClick={() => openModal(app)}
                    >
                      <td>
                        <div className="applicants-identity">
                          <div className="applicants-avatar">
                            {app.jobSeeker?.profilePic ? (
                              <img src={app.jobSeeker.profilePic} alt="" />
                            ) : (
                              getInitial(app.jobSeeker?.name)
                            )}
                          </div>
                          <div className="applicants-identity-info">
                            <span className="applicants-name">{app.jobSeeker?.name || 'Candidate'}</span>
                            <span className="applicants-email">{app.jobSeeker?.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="applicants-cell-muted">{app.jobSeeker?.experience || 'Fresher'}</td>
                      <td className="applicants-cell-muted">{formatDate(app.createdAt)}</td>
                      <td>
                        <span className="applicants-status-badge" style={{ background: ss.bg, color: ss.color, border: `1px solid ${ss.border}` }}>
                          {app.status === 'Accepted' ? 'Hired' : app.status}
                        </span>
                      </td>
                      <td>
                        <div className="applicants-actions-cell" onClick={(e) => e.stopPropagation()}>
                          <button className="applicants-action-icon" title="View Details" onClick={() => openModal(app)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>
                            </svg>
                          </button>
                          <button className="applicants-action-icon" title="Shortlist" onClick={() => handleShortlist(app._id)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><path d="M9 12l2 2 4-4"></path>
                            </svg>
                          </button>
                          <button className="applicants-action-icon" title="Schedule Interview" onClick={() => handleInterview(app._id)}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                          </button>
                          <button className="applicants-action-icon applicants-more-btn" title="More">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="applicants-pagination">
              <span className="applicants-pagination-info">
                Showing {(currentPage - 1) * perPage + 1} to {Math.min(currentPage * perPage, filteredApps.length)} of {filteredApps.length} results
              </span>
              <div className="applicants-pagination-btns">
                <button className="applicants-page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>←</button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) { pageNum = i + 1; }
                  else if (currentPage <= 3) { pageNum = i + 1; }
                  else if (currentPage >= totalPages - 2) { pageNum = totalPages - 4 + i; }
                  else { pageNum = currentPage - 2 + i; }
                  return (
                    <button key={pageNum} className={`applicants-page-btn ${currentPage === pageNum ? 'active' : ''}`} onClick={() => setCurrentPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                {totalPages > 5 && currentPage < totalPages - 2 && (
                  <>
                    <span className="applicants-page-ellipsis">...</span>
                    <button className="applicants-page-btn" onClick={() => setCurrentPage(totalPages)}>{totalPages}</button>
                  </>
                )}
                <button className="applicants-page-btn" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => p + 1)}>→</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ===== CENTERED MODAL POPUP (Like Job Seekers) ===== */}
      {selectedApp && (
        <div className="applicant-modal-overlay" onClick={closeModal}>
          <div className="applicant-modal-card" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="apm-header">
              <h3 className="apm-header-title">Applicant Details</h3>
              <button className="apm-close-btn" onClick={closeModal}>✕</button>
            </div>

            {/* Profile Hero */}
            <div className="apm-hero">
              <div className="apm-avatar">
                {selectedApp.jobSeeker?.profilePic ? (
                  <img src={selectedApp.jobSeeker.profilePic} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                ) : (
                  getInitial(selectedApp.jobSeeker?.name)
                )}
              </div>
              <div className="apm-hero-info">
                <h2>{selectedApp.jobSeeker?.name || 'Candidate'}</h2>
                <p className="apm-hero-title">{selectedApp.jobSeeker?.title || 'Job Seeker'}</p>
                <span className="apm-status-pill">
                  <span className="apm-status-dot"></span>
                  Available for opportunities
                </span>
              </div>
            </div>

            {/* Contact Info */}
            <div className="apm-contact-bar">
              <div className="apm-contact-item">
                <span className="apm-contact-icon">✉️</span>
                <span>{selectedApp.jobSeeker?.email || '—'}</span>
              </div>
              <div className="apm-contact-item">
                <span className="apm-contact-icon">📞</span>
                <span>{selectedApp.jobSeeker?.phone || '—'}</span>
              </div>
              <div className="apm-contact-item">
                <span className="apm-contact-icon">📍</span>
                <span>{selectedApp.jobSeeker?.currentLocation || 'India'}</span>
              </div>
            </div>

            {/* Applicant Status Section */}
            <div className="apm-status-section">
              <span className="apm-status-label">APPLICANT STATUS</span>
              <select
                className="apm-status-select"
                value={selectedApp.status}
                disabled={statusUpdatingId === selectedApp._id}
                onChange={(e) => handleUpdateStatus(selectedApp._id, e.target.value)}
                style={{ color: getStatusStyle(selectedApp.status).color }}
              >
                <option value="Applied">Applied</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Accepted">Hired</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="apm-actions-row">
              <button className="apm-action-btn apm-action-shortlist" onClick={() => handleShortlist(selectedApp._id)} disabled={statusUpdatingId === selectedApp._id}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 7l9 6 9-6"></path></svg>
                Shortlist
              </button>
              <button className="apm-action-btn apm-action-interview" onClick={() => handleInterview(selectedApp._id)} disabled={statusUpdatingId === selectedApp._id}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                Schedule Interview
              </button>
              <button className="apm-action-btn apm-action-offer" onClick={() => handleOffer(selectedApp._id)} disabled={statusUpdatingId === selectedApp._id}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                Make Offer
              </button>
              <button className="apm-action-btn apm-action-reject" onClick={() => handleReject(selectedApp._id)} disabled={statusUpdatingId === selectedApp._id}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                Reject
              </button>
            </div>

            {/* Tabs */}
            <div className="apm-tabs">
              {['overview', 'resume', 'coverLetter', 'activity'].map(tab => (
                <button
                  key={tab}
                  className={`apm-tab-btn ${modalTab === tab ? 'active' : ''}`}
                  onClick={() => setModalTab(tab)}
                >
                  {tab === 'overview' ? 'Overview' : tab === 'resume' ? 'Resume' : tab === 'coverLetter' ? 'Cover Letter' : 'Activity'}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="apm-content">
              {modalTab === 'overview' && (
                <div className="apm-overview-grid">
                  <div className="apm-overview-col">
                    <div className="apm-detail-row">
                      <div className="apm-detail-icon">💼</div>
                      <div>
                        <div className="apm-detail-label">Experience</div>
                        <div className="apm-detail-value">{selectedApp.jobSeeker?.experience || 'Fresher'}</div>
                      </div>
                    </div>
                    <div className="apm-detail-row">
                      <div className="apm-detail-icon">👤</div>
                      <div>
                        <div className="apm-detail-label">Current Role</div>
                        <div className="apm-detail-value">{selectedApp.jobSeeker?.title || '—'}</div>
                      </div>
                    </div>
                    <div className="apm-detail-row">
                      <div className="apm-detail-icon">🎓</div>
                      <div>
                        <div className="apm-detail-label">Education</div>
                        <div className="apm-detail-value">{selectedApp.jobSeeker?.education || '—'}</div>
                      </div>
                    </div>
                    <div className="apm-detail-row">
                      <div className="apm-detail-icon">💰</div>
                      <div>
                        <div className="apm-detail-label">Expected Salary</div>
                        <div className="apm-detail-value">—</div>
                      </div>
                    </div>
                  </div>
                  <div className="apm-overview-col">
                    <div className="apm-detail-row">
                      <div className="apm-detail-icon">⏱️</div>
                      <div>
                        <div className="apm-detail-label">Notice Period</div>
                        <div className="apm-detail-value">—</div>
                      </div>
                    </div>
                    <div className="apm-detail-row">
                      <div className="apm-detail-icon">📅</div>
                      <div>
                        <div className="apm-detail-label">Applied On</div>
                        <div className="apm-detail-value">{formatDateTime(selectedApp.createdAt)}</div>
                      </div>
                    </div>
                    <div className="apm-detail-row">
                      <div className="apm-detail-icon">🔗</div>
                      <div>
                        <div className="apm-detail-label">Source</div>
                        <div className="apm-detail-value">Direct</div>
                      </div>
                    </div>
                    <div className="apm-detail-row">
                      <div className="apm-detail-icon">📋</div>
                      <div>
                        <div className="apm-detail-label">Applied For</div>
                        <div className="apm-detail-value">{selectedApp.job?.title || '—'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Skills */}
                  {selectedApp.jobSeeker?.skills && selectedApp.jobSeeker.skills.length > 0 && (
                    <div className="apm-skills-section">
                      <h4 className="apm-section-title">Skills</h4>
                      <div className="apm-skills-wrap">
                        {selectedApp.jobSeeker.skills.slice(0, 6).map((skill, idx) => (
                          <span key={idx} className="apm-skill-chip">{skill}</span>
                        ))}
                        {selectedApp.jobSeeker.skills.length > 6 && (
                          <span className="apm-skills-more">+{selectedApp.jobSeeker.skills.length - 6} more</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {modalTab === 'resume' && (
                <div>
                  {selectedApp.jobSeeker?.resume ? (
                    <div className="apm-resume-card">
                      <div className="apm-resume-info">
                        <div className="apm-resume-icon">PDF</div>
                        <div>
                          <div className="apm-resume-name">Resume</div>
                          <div className="apm-resume-size">Uploaded document</div>
                        </div>
                      </div>
                      <a href={selectedApp.jobSeeker.resume} target="_blank" rel="noopener noreferrer" className="apm-resume-dl">⬇️</a>
                    </div>
                  ) : (
                    <div className="apm-no-data">
                      <span style={{ fontSize: '2rem' }}>📄</span>
                      <p>No resume uploaded by this candidate.</p>
                    </div>
                  )}
                  {/* LinkedIn / GitHub links */}
                  {(selectedApp.jobSeeker?.linkedin || selectedApp.jobSeeker?.github) && (
                    <div style={{ marginTop: '1rem' }}>
                      <h4 className="apm-section-title">Links</h4>
                      {selectedApp.jobSeeker?.linkedin && (
                        <div className="apm-link-row">
                          <div className="apm-link-left">
                            <span className="apm-link-icon">🔗</span>
                            <span className="apm-link-label">LinkedIn</span>
                          </div>
                          <a href={selectedApp.jobSeeker.linkedin} target="_blank" rel="noopener noreferrer" className="apm-link-open">Open →</a>
                        </div>
                      )}
                      {selectedApp.jobSeeker?.github && (
                        <div className="apm-link-row">
                          <div className="apm-link-left">
                            <span className="apm-link-icon">💻</span>
                            <span className="apm-link-label">GitHub</span>
                          </div>
                          <a href={selectedApp.jobSeeker.github} target="_blank" rel="noopener noreferrer" className="apm-link-open">Open →</a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {modalTab === 'coverLetter' && (
                <div>
                  {selectedApp.coverLetter ? (
                    <div className="apm-coverletter-content">
                      <p>{selectedApp.coverLetter}</p>
                    </div>
                  ) : (
                    <div className="apm-no-data">
                      <span style={{ fontSize: '2rem' }}>✉️</span>
                      <p>No cover letter submitted.</p>
                    </div>
                  )}
                </div>
              )}

              {modalTab === 'activity' && (
                <div className="apm-activity-timeline">
                  <div className="apm-activity-item">
                    <div className="apm-activity-dot" style={{ background: '#3b82f6' }}></div>
                    <div className="apm-activity-content">
                      <p className="apm-activity-text">Application submitted</p>
                      <span className="apm-activity-time">{formatDateTime(selectedApp.createdAt)}</span>
                    </div>
                  </div>
                  {selectedApp.status !== 'Applied' && (
                    <div className="apm-activity-item">
                      <div className="apm-activity-dot" style={{ background: getStatusStyle(selectedApp.status).color }}></div>
                      <div className="apm-activity-content">
                        <p className="apm-activity-text">Status changed to <strong>{selectedApp.status === 'Accepted' ? 'Hired' : selectedApp.status}</strong></p>
                        <span className="apm-activity-time">{formatDateTime(selectedApp.updatedAt)}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* More Actions */}
            <div className="apm-more-actions">
              <button className="apm-more-toggle" onClick={() => setMoreActionsOpen(!moreActionsOpen)}>
                More Actions
                <span style={{ transform: moreActionsOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', display: 'inline-block' }}>▼</span>
              </button>
              {moreActionsOpen && (
                <div className="apm-more-dropdown">
                  <button className="apm-more-item" onClick={() => {
                    if (selectedApp.jobSeeker?.resume) { window.open(selectedApp.jobSeeker.resume, '_blank'); }
                    else { alert('No resume available'); }
                  }}>📥 Download Resume</button>
                  <button className="apm-more-item" onClick={() => {
                    if (selectedApp.jobSeeker?.email) { window.location.href = `mailto:${selectedApp.jobSeeker.email}`; }
                  }}>✉️ Send Email</button>
                  <button className="apm-more-item" onClick={() => alert('Notes feature coming soon!')}>📝 Add Notes</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applicants;
