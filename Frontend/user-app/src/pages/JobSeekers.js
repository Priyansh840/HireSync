import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const USERS_PER_PAGE = 8;

const JobSeekers = () => {
  const { token, user: currentUser } = useAuth();
  const isCompany = currentUser?.role === 'Company';
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Selected user for details modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [profileTab, setProfileTab] = useState('overview');

  // Recruitment request state
  const [recruitMessage, setRecruitMessage] = useState('');
  const [recruitSending, setRecruitSending] = useState(false);
  const [recruitSuccess, setRecruitSuccess] = useState('');
  const [shortlisted, setShortlisted] = useState({});

  // Initialize shortlisted state from logged-in recruiter's profile
  useEffect(() => {
    if (currentUser?.shortlistedSeekers) {
      const initialShortlisted = {};
      currentUser.shortlistedSeekers.forEach(id => {
        initialShortlisted[id] = true;
      });
      setShortlisted(initialShortlisted);
    }
  }, [currentUser]);

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/all?role=JobSeeker`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();

      if (data.success) {
        setUsers(data.users || []);
      } else {
        setError(data.message || 'Failed to fetch job seekers');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter users by search query
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.toLowerCase();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const startIndex = (currentPage - 1) * USERS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + USERS_PER_PAGE);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 2) {
        end = 4;
      }
      if (currentPage >= totalPages - 1) {
        start = totalPages - 3;
      }

      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  // Open profile modal & reset tab
  const openProfile = (user) => {
    setSelectedUser(user);
    setProfileTab('overview');
    setRecruitMessage('');
    setRecruitSuccess('');
  };

  // Handle shortlist toggle
  const toggleShortlist = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/${userId}/shortlist`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success) {
        setShortlisted(prev => ({ ...prev, [userId]: data.shortlisted }));
      } else {
        alert(data.message || 'Failed to toggle shortlist');
      }
    } catch (err) {
      alert('Failed to connect to shortlist endpoint');
    }
  };

  // Handle send recruitment request (connected to backend & notification)
  const handleSendRecruitment = async () => {
    if (!recruitMessage.trim()) return;
    setRecruitSending(true);
    try {
      const response = await fetch(`${API_BASE_URL}/user/${selectedUser._id}/recruit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: recruitMessage })
      });
      const data = await response.json();
      if (data.success) {
        setRecruitSuccess(`Recruitment request sent to ${selectedUser.name}!`);
        setRecruitMessage('');
      } else {
        alert(data.message || 'Failed to send recruitment request');
      }
    } catch (err) {
      alert('Failed to connect to recruit endpoint');
    } finally {
      setRecruitSending(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading job seekers...</p>
      </div>
    );
  }

  return (
    <div className="users-page">
      {/* Scoped styles for the premium profile modal */}
      <style>{`
        /* ====== CLICKABLE TABLE ROW ====== */
        .seekers-table-row {
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .seekers-table-row:hover {
          background: rgba(6, 182, 212, 0.04) !important;
        }
        .seekers-table-row:hover td {
          color: #fff;
        }
        .seekers-table-row td:first-child {
          border-radius: 8px 0 0 8px;
        }
        .seekers-table-row td:last-child {
          border-radius: 0 8px 8px 0;
        }
        .row-arrow-hint {
          color: var(--text-muted);
          font-size: 1rem;
          opacity: 0.3;
          transition: all 0.2s ease;
        }
        .seekers-table-row:hover .row-arrow-hint {
          opacity: 1;
          color: var(--accent-cyan);
          transform: translateX(3px);
        }

        /* ====== PREMIUM PROFILE MODAL ====== */
        .profile-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1.5rem;
          animation: fadeInOverlay 0.2s ease;
        }

        @keyframes fadeInOverlay {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .profile-modal-card {
          background: linear-gradient(165deg, rgba(15, 23, 42, 0.97) 0%, rgba(10, 15, 30, 0.98) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 24px;
          width: 100%;
          max-width: 560px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 32px 64px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.05);
          animation: slideUpModal 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .profile-modal-card::-webkit-scrollbar {
          width: 5px;
        }
        .profile-modal-card::-webkit-scrollbar-track {
          background: transparent;
        }
        .profile-modal-card::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 10px;
        }

        @keyframes slideUpModal {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* Header section */
        .pm-header {
          padding: 1.75rem 1.75rem 0;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .pm-close-btn {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          color: var(--text-secondary);
          width: 32px;
          height: 32px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }
        .pm-close-btn:hover {
          background: rgba(239, 68, 68, 0.15);
          color: #ef4444;
          border-color: rgba(239, 68, 68, 0.3);
        }

        /* Profile hero */
        .pm-hero {
          padding: 1.25rem 1.75rem 1.5rem;
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .pm-avatar {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #06b6d4);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.75rem;
          font-weight: 800;
          color: #fff;
          flex-shrink: 0;
          box-shadow: 0 4px 20px rgba(99, 102, 241, 0.3);
        }

        .pm-hero-info h2 {
          font-size: 1.4rem;
          font-weight: 750;
          color: #fff;
          margin: 0 0 0.25rem;
          letter-spacing: -0.02em;
        }

        .pm-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.78rem;
          font-weight: 600;
          color: #10b981;
        }

        .pm-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #10b981;
          animation: pulse-dot 2s infinite;
        }

        @keyframes pulse-dot {
          0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          50% { box-shadow: 0 0 0 5px rgba(16, 185, 129, 0); }
        }

        /* Contact bar */
        .pm-contact-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 1.25rem;
          padding: 0 1.75rem;
          margin-bottom: 1.25rem;
          font-size: 0.82rem;
          color: var(--text-secondary);
        }

        .pm-contact-item {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .pm-contact-icon {
          font-size: 0.85rem;
          opacity: 0.7;
        }

        /* Action buttons row */
        .pm-action-row {
          display: flex;
          gap: 0.75rem;
          padding: 0 1.75rem 1.5rem;
        }

        .pm-btn-recruit {
          flex: 1;
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: #fff;
          border: none;
          padding: 0.7rem 1.25rem;
          border-radius: 12px;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.2s ease;
          box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);
        }
        .pm-btn-recruit:hover {
          background: linear-gradient(135deg, #2563eb, #1d4ed8);
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.45);
        }

        .pm-btn-shortlist {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.12);
          color: var(--text-primary);
          padding: 0.7rem 1.25rem;
          border-radius: 12px;
          font-size: 0.88rem;
          font-weight: 650;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.2s ease;
        }
        .pm-btn-shortlist:hover {
          background: rgba(245, 158, 11, 0.1);
          border-color: rgba(245, 158, 11, 0.3);
          color: #f59e0b;
        }
        .pm-btn-shortlist.active {
          background: rgba(245, 158, 11, 0.15);
          border-color: rgba(245, 158, 11, 0.35);
          color: #f59e0b;
        }

        /* Tabs */
        .pm-tabs {
          display: flex;
          gap: 0;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          padding: 0 1.75rem;
          overflow-x: auto;
        }

        .pm-tab-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          font-size: 0.85rem;
          font-weight: 650;
          padding: 0.75rem 1rem;
          cursor: pointer;
          position: relative;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .pm-tab-btn:hover { color: #fff; }
        .pm-tab-btn.active {
          color: var(--accent-cyan);
        }
        .pm-tab-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--accent-cyan);
          border-radius: 2px;
          box-shadow: 0 0 8px var(--accent-cyan);
        }

        /* Tab content area */
        .pm-content {
          padding: 1.5rem 1.75rem;
        }

        /* Two-column grid layout */
        .pm-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
        }

        @media (max-width: 520px) {
          .pm-grid-2 { grid-template-columns: 1fr; }
        }

        .pm-section-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #fff;
          margin-bottom: 0.75rem;
        }

        .pm-about-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 1.25rem;
        }

        /* Detail rows */
        .pm-detail-row {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .pm-detail-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9rem;
          flex-shrink: 0;
        }

        .pm-detail-label {
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .pm-detail-value {
          font-size: 0.78rem;
          color: var(--text-secondary);
        }

        /* Skills tags */
        .pm-skills-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }

        .pm-skill-chip {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          color: var(--text-primary);
          padding: 0.3rem 0.7rem;
          border-radius: 8px;
          font-size: 0.8rem;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .pm-skill-chip:hover {
          background: rgba(6, 182, 212, 0.12);
          border-color: rgba(6, 182, 212, 0.25);
          color: var(--accent-cyan);
        }

        .pm-skills-more {
          color: var(--accent-cyan);
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          padding: 0.3rem 0.5rem;
        }

        /* Resume card */
        .pm-resume-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 0.85rem 1rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.2s ease;
        }
        .pm-resume-card:hover {
          border-color: rgba(6, 182, 212, 0.25);
          background: rgba(6, 182, 212, 0.04);
        }

        .pm-resume-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .pm-resume-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: rgba(139, 92, 246, 0.15);
          color: #8b5cf6;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.7rem;
        }

        .pm-resume-name {
          font-size: 0.82rem;
          font-weight: 650;
          color: var(--text-primary);
        }

        .pm-resume-size {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .pm-resume-dl {
          background: none;
          border: none;
          color: var(--accent-cyan);
          cursor: pointer;
          font-size: 1.1rem;
          padding: 0.25rem;
          transition: all 0.2s ease;
        }
        .pm-resume-dl:hover {
          transform: scale(1.2);
        }

        /* Links section */
        .pm-link-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.6rem 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .pm-link-row:last-child { border-bottom: none; }

        .pm-link-left {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }

        .pm-link-icon {
          font-size: 0.9rem;
          width: 24px;
          text-align: center;
        }

        .pm-link-label {
          font-size: 0.82rem;
          font-weight: 650;
          color: var(--text-primary);
        }

        .pm-link-url {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .pm-link-open {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          font-size: 0.85rem;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .pm-link-open:hover {
          color: var(--accent-cyan);
        }

        /* Recruit section at the bottom */
        .pm-recruit-section {
          margin: 0 1.75rem 1.75rem;
          padding: 1.25rem;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
        }

        .pm-recruit-title {
          font-size: 0.95rem;
          font-weight: 750;
          color: #fff;
          margin-bottom: 0.35rem;
        }

        .pm-recruit-desc {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 1rem;
          line-height: 1.5;
        }

        .pm-recruit-textarea {
          width: 100%;
          min-height: 70px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          padding: 0.75rem;
          color: var(--text-primary);
          font-size: 0.85rem;
          font-family: inherit;
          resize: vertical;
          margin-bottom: 0.85rem;
          transition: all 0.2s ease;
        }
        .pm-recruit-textarea:focus {
          outline: none;
          border-color: var(--accent-cyan);
          box-shadow: 0 0 10px rgba(6, 182, 212, 0.12);
        }
        .pm-recruit-textarea::placeholder {
          color: var(--text-muted);
        }

        .pm-btn-send-recruit {
          width: 100%;
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: #fff;
          border: none;
          padding: 0.8rem;
          border-radius: 12px;
          font-size: 0.9rem;
          font-weight: 750;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.25s ease;
          box-shadow: 0 4px 14px rgba(245, 158, 11, 0.25);
        }
        .pm-btn-send-recruit:hover:not(:disabled) {
          background: linear-gradient(135deg, #d97706, #b45309);
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4);
        }
        .pm-btn-send-recruit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .pm-recruit-success {
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.25);
          color: #10b981;
          padding: 0.65rem 1rem;
          border-radius: 10px;
          font-size: 0.82rem;
          font-weight: 650;
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 0.75rem;
          animation: fadeInOverlay 0.3s ease;
        }

        /* Education tab styling */
        .pm-edu-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          align-items: flex-start;
          gap: 1rem;
        }

        .pm-edu-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(59, 130, 246, 0.12);
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: #3b82f6;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          flex-shrink: 0;
        }

        .pm-edu-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #fff;
        }

        .pm-edu-sub {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 0.2rem;
        }

        /* No-data placeholder */
        .pm-no-data {
          text-align: center;
          padding: 2rem 1rem;
          color: var(--text-muted);
          font-size: 0.85rem;
        }
      `}</style>

      {/* Header with title + search */}
      <div className="users-page-header">
        <div>
          <h2 className="section-title">👥 Job Seekers</h2>
          <p className="page-indicator">
            {filteredUsers.length} {searchQuery ? 'matching' : 'registered'} job seekers
          </p>
        </div>
        <div className="users-search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="users-search-input"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th className="th-id">#</th>
              <th className="th-avatar">Avatar</th>
              <th className="th-name">Name</th>
              <th className="th-email">Email</th>
              <th>Education</th>
              <th>Experience</th>
              <th>Preferred Location</th>
              <th>Skills</th>
              {isCompany && <th style={{ width: '40px' }}></th>}
            </tr>
          </thead>
          <tbody>
            {paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan="9" className="table-empty">
                  {searchQuery ? 'No job seekers match your search.' : 'No job seekers found.'}
                </td>
              </tr>
            ) : (
              paginatedUsers.map((user, index) => (
                <tr
                  key={user._id}
                  className={`table-row ${isCompany ? 'seekers-table-row' : ''}`}
                  onClick={isCompany ? () => openProfile(user) : undefined}
                  title={isCompany ? `View ${user.name}'s profile` : undefined}
                  style={isCompany ? undefined : { cursor: 'default' }}
                >
                  <td className="td-id">{startIndex + index + 1}</td>
                  <td className="td-avatar">
                    <div className="table-avatar">{getInitial(user.name)}</div>
                  </td>
                  <td className="td-name" style={{ fontWeight: '600' }}>
                    {user.name}
                  </td>
                  <td className="td-email">{user.email}</td>
                  <td>{user.education || 'N/A'}</td>
                  <td>{user.experience || 'N/A'}</td>
                  <td>{user.preferredLocation || 'N/A'}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                      {user.skills && user.skills.length > 0 ? (
                        user.skills.slice(0, 3).map((skill, sIdx) => (
                          <span key={sIdx} style={{
                            background: 'rgba(255, 255, 255, 0.08)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontSize: '0.75rem'
                          }}>
                            {skill}
                          </span>
                        ))
                      ) : 'N/A'}
                      {user.skills && user.skills.length > 3 && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                          +{user.skills.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  {isCompany && (
                    <td>
                      <span className="row-arrow-hint">›</span>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination - bottom right */}
      {totalPages > 1 && (
        <div className="table-pagination">
          <span className="pagination-info">
            Showing {startIndex + 1}–{Math.min(startIndex + USERS_PER_PAGE, filteredUsers.length)} of {filteredUsers.length}
          </span>
          <div className="pagination-controls">
            <button
              className="btn-page-nav"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              ‹ Prev
            </button>

            {getPageNumbers().map((page, i) =>
              page === '...' ? (
                <span key={`dots-${i}`} className="pagination-dots">...</span>
              ) : (
                <button
                  key={page}
                  className={`btn-page-num ${currentPage === page ? 'btn-page-active' : ''}`}
                  onClick={() => goToPage(page)}
                >
                  {page}
                </button>
              )
            )}

            <button
              className="btn-page-nav"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next ›
            </button>
          </div>
        </div>
      )}

      {/* ===== PREMIUM PROFILE MODAL (Company only) ===== */}
      {isCompany && selectedUser && (
        <div className="profile-modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>

            {/* Header label + close */}
            <div className="pm-header">
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.02em' }}>
                Job Seeker Profile
              </span>
              <button className="pm-close-btn" onClick={() => setSelectedUser(null)}>✕</button>
            </div>

            {/* Hero: Avatar + Name + Status */}
            <div className="pm-hero">
              <div className="pm-avatar">{getInitial(selectedUser.name)}</div>
              <div className="pm-hero-info">
                <h2>{selectedUser.name}</h2>
                <div className="pm-status-pill">
                  <span className="pm-status-dot"></span>
                  Available for opportunities
                </div>
              </div>
            </div>

            {/* Contact bar */}
            <div className="pm-contact-bar">
              <div className="pm-contact-item">
                <span className="pm-contact-icon">✉</span>
                {selectedUser.email}
              </div>
              {selectedUser.phone && (
                <div className="pm-contact-item">
                  <span className="pm-contact-icon">📞</span>
                  {selectedUser.phone}
                </div>
              )}
              {selectedUser.currentLocation && (
                <div className="pm-contact-item">
                  <span className="pm-contact-icon">📍</span>
                  {selectedUser.currentLocation}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="pm-action-row">
              <button className="pm-btn-recruit" onClick={() => {
                const recruitSection = document.getElementById('recruit-section');
                if (recruitSection) recruitSection.scrollIntoView({ behavior: 'smooth' });
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
                Recruit This Candidate
              </button>
              <button
                className={`pm-btn-shortlist ${shortlisted[selectedUser._id] ? 'active' : ''}`}
                onClick={() => toggleShortlist(selectedUser._id)}
              >
                {shortlisted[selectedUser._id] ? '★' : '☆'} Shortlist
              </button>
            </div>

            {/* Tabs */}
            <div className="pm-tabs">
              {['overview', 'education', 'experience', 'skills', 'resume'].map(tab => (
                <button
                  key={tab}
                  className={`pm-tab-btn ${profileTab === tab ? 'active' : ''}`}
                  onClick={() => setProfileTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="pm-content">
              {/* OVERVIEW TAB */}
              {profileTab === 'overview' && (
                <div className="pm-grid-2">
                  {/* Left column */}
                  <div>
                    <h4 className="pm-section-title">About Me</h4>
                    <p className="pm-about-text">
                      {selectedUser.title || `Motivated and detail-oriented ${selectedUser.education || ''} graduate looking for opportunities to work in a challenging environment and enhance my skills.`}
                    </p>

                    <div className="pm-detail-row">
                      <div className="pm-detail-icon">💼</div>
                      <div>
                        <div className="pm-detail-label">Experience</div>
                        <div className="pm-detail-value">{selectedUser.experience || 'N/A'}</div>
                      </div>
                    </div>

                    <div className="pm-detail-row">
                      <div className="pm-detail-icon">📍</div>
                      <div>
                        <div className="pm-detail-label">Preferred Location</div>
                        <div className="pm-detail-value">{selectedUser.preferredLocation || 'N/A'}</div>
                      </div>
                    </div>

                    <div className="pm-detail-row">
                      <div className="pm-detail-icon">💰</div>
                      <div>
                        <div className="pm-detail-label">Expected Salary</div>
                        <div className="pm-detail-value">{selectedUser.expectedSalary || 'Not specified'}</div>
                      </div>
                    </div>

                    <div className="pm-detail-row">
                      <div className="pm-detail-icon">📅</div>
                      <div>
                        <div className="pm-detail-label">Job Type</div>
                        <div className="pm-detail-value">{selectedUser.jobType || 'N/A'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Right column */}
                  <div>
                    <h4 className="pm-section-title">Skills</h4>
                    <div className="pm-skills-wrap" style={{ marginBottom: '1.25rem' }}>
                      {selectedUser.skills && selectedUser.skills.length > 0 ? (
                        <>
                          {selectedUser.skills.slice(0, 6).map((skill, idx) => (
                            <span key={idx} className="pm-skill-chip">{skill}</span>
                          ))}
                          {selectedUser.skills.length > 6 && (
                            <span className="pm-skills-more" onClick={() => setProfileTab('skills')}>
                              +{selectedUser.skills.length - 6} more
                            </span>
                          )}
                        </>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No skills listed</span>
                      )}
                    </div>

                    <h4 className="pm-section-title">Resume</h4>
                    {selectedUser.resume ? (
                      <div className="pm-resume-card">
                        <div className="pm-resume-info">
                          <div className="pm-resume-icon">PDF</div>
                          <div>
                            <div className="pm-resume-name">{selectedUser.name.replace(/\s/g, '_')}_Resume.pdf</div>
                            <div className="pm-resume-size">View document</div>
                          </div>
                        </div>
                        <a
                          href={selectedUser.resume.startsWith('http') ? selectedUser.resume : `https://${selectedUser.resume}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pm-resume-dl"
                          title="Open resume"
                        >
                          ⬇
                        </a>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No resume uploaded</span>
                    )}

                    {/* Portfolio Links */}
                    {(selectedUser.github || selectedUser.linkedin) && (
                      <div style={{ marginTop: '1.25rem' }}>
                        <h4 className="pm-section-title">Portfolio / Links</h4>
                        {selectedUser.github && (
                          <div className="pm-link-row">
                            <div className="pm-link-left">
                              <span className="pm-link-icon">💻</span>
                              <div>
                                <div className="pm-link-label">GitHub</div>
                                <div className="pm-link-url">{selectedUser.github.replace(/^https?:\/\//, '')}</div>
                              </div>
                            </div>
                            <a href={selectedUser.github} target="_blank" rel="noopener noreferrer" className="pm-link-open" title="Open GitHub">↗</a>
                          </div>
                        )}
                        {selectedUser.linkedin && (
                          <div className="pm-link-row">
                            <div className="pm-link-left">
                              <span className="pm-link-icon">🔗</span>
                              <div>
                                <div className="pm-link-label">LinkedIn</div>
                                <div className="pm-link-url">{selectedUser.linkedin.replace(/^https?:\/\//, '')}</div>
                              </div>
                            </div>
                            <a href={selectedUser.linkedin} target="_blank" rel="noopener noreferrer" className="pm-link-open" title="Open LinkedIn">↗</a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* EDUCATION TAB */}
              {profileTab === 'education' && (
                <div>
                  {selectedUser.education ? (
                    <div className="pm-edu-card">
                      <div className="pm-edu-icon">🎓</div>
                      <div>
                        <div className="pm-edu-title">{selectedUser.education}</div>
                        <div className="pm-edu-sub">Educational qualification</div>
                      </div>
                    </div>
                  ) : (
                    <div className="pm-no-data">No education details provided.</div>
                  )}
                </div>
              )}

              {/* EXPERIENCE TAB */}
              {profileTab === 'experience' && (
                <div>
                  {selectedUser.experience ? (
                    <div className="pm-edu-card">
                      <div className="pm-edu-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.2)', color: '#10b981' }}>💼</div>
                      <div>
                        <div className="pm-edu-title">{selectedUser.experience}</div>
                        <div className="pm-edu-sub">{selectedUser.jobType || 'Job Type not specified'} • {selectedUser.preferredLocation || 'Location flexible'}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="pm-no-data">No experience details provided.</div>
                  )}
                </div>
              )}

              {/* SKILLS TAB */}
              {profileTab === 'skills' && (
                <div>
                  <h4 className="pm-section-title">All Skills</h4>
                  {selectedUser.skills && selectedUser.skills.length > 0 ? (
                    <div className="pm-skills-wrap">
                      {selectedUser.skills.map((skill, idx) => (
                        <span key={idx} className="pm-skill-chip">{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <div className="pm-no-data">No skills listed.</div>
                  )}
                </div>
              )}

              {/* RESUME TAB */}
              {profileTab === 'resume' && (
                <div>
                  <h4 className="pm-section-title">Resume / CV</h4>
                  {selectedUser.resume ? (
                    <div className="pm-resume-card" style={{ marginBottom: '1.25rem' }}>
                      <div className="pm-resume-info">
                        <div className="pm-resume-icon">PDF</div>
                        <div>
                          <div className="pm-resume-name">{selectedUser.name.replace(/\s/g, '_')}_Resume.pdf</div>
                          <div className="pm-resume-size">Click to view full document</div>
                        </div>
                      </div>
                      <a
                        href={selectedUser.resume.startsWith('http') ? selectedUser.resume : `https://${selectedUser.resume}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pm-resume-dl"
                        title="Download resume"
                      >
                        ⬇
                      </a>
                    </div>
                  ) : (
                    <div className="pm-no-data">No resume uploaded by this candidate.</div>
                  )}

                  {(selectedUser.github || selectedUser.linkedin) && (
                    <>
                      <h4 className="pm-section-title" style={{ marginTop: '1.25rem' }}>Portfolio / Links</h4>
                      {selectedUser.github && (
                        <div className="pm-link-row">
                          <div className="pm-link-left">
                            <span className="pm-link-icon">💻</span>
                            <div>
                              <div className="pm-link-label">GitHub</div>
                              <div className="pm-link-url">{selectedUser.github.replace(/^https?:\/\//, '')}</div>
                            </div>
                          </div>
                          <a href={selectedUser.github} target="_blank" rel="noopener noreferrer" className="pm-link-open">↗</a>
                        </div>
                      )}
                      {selectedUser.linkedin && (
                        <div className="pm-link-row">
                          <div className="pm-link-left">
                            <span className="pm-link-icon">🔗</span>
                            <div>
                              <div className="pm-link-label">LinkedIn</div>
                              <div className="pm-link-url">{selectedUser.linkedin.replace(/^https?:\/\//, '')}</div>
                            </div>
                          </div>
                          <a href={selectedUser.linkedin} target="_blank" rel="noopener noreferrer" className="pm-link-open">↗</a>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* ===== RECRUIT CANDIDATE SECTION (always visible at bottom) ===== */}
            <div className="pm-recruit-section" id="recruit-section">
              <div className="pm-recruit-title">🎯 Recruit Candidate</div>
              <p className="pm-recruit-desc">
                Send a recruitment request to {selectedUser.name}. They will receive your message and can respond if they are interested.
              </p>
              <textarea
                className="pm-recruit-textarea"
                placeholder={`Hi ${selectedUser.name}, we have an exciting opportunity at our company that matches your profile...`}
                value={recruitMessage}
                onChange={(e) => setRecruitMessage(e.target.value)}
                disabled={recruitSending}
              />
              <button
                className="pm-btn-send-recruit"
                onClick={handleSendRecruitment}
                disabled={recruitSending || !recruitMessage.trim()}
              >
                {recruitSending ? (
                  <>
                    <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></span>
                    Sending...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13"></line>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                    Send Recruitment Request
                  </>
                )}
              </button>
              {recruitSuccess && (
                <div className="pm-recruit-success">
                  ✅ {recruitSuccess}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobSeekers;
