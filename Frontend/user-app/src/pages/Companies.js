import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const COMPANIES_PER_PAGE = 8;

const Companies = () => {
  const { token } = useAuth();
  const [companyUsers, setCompanyUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  const fetchData = async () => {
    try {
      const [usersRes, companiesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/user/all?role=Company`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/company/all`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const usersData = await usersRes.json();
      const companiesData = await companiesRes.json();

      if (usersData.success) {
        setCompanyUsers(usersData.users || []);
      } else {
        setError(usersData.message || 'Failed to fetch company representatives');
      }

      if (companiesData.success) {
        setCompanies(companiesData.companies || []);
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Combine company user with their company profile
  const combinedData = useMemo(() => {
    return companyUsers.map(u => {
      const companyProfile = companies.find(c => c.createdBy?._id === u._id || c.createdBy === u._id);
      return {
        user: u,
        company: companyProfile || null
      };
    });
  }, [companyUsers, companies]);

  // Filter by search query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return combinedData;
    const q = searchQuery.toLowerCase();
    return combinedData.filter(
      (item) =>
        item.user.name.toLowerCase().includes(q) ||
        item.user.email.toLowerCase().includes(q) ||
        (item.company?.name || '').toLowerCase().includes(q) ||
        (item.company?.industry || '').toLowerCase().includes(q) ||
        (item.company?.location || '').toLowerCase().includes(q)
    );
  }, [combinedData, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / COMPANIES_PER_PAGE);
  const startIndex = (currentPage - 1) * COMPANIES_PER_PAGE;
  const paginatedData = filteredData.slice(startIndex, startIndex + COMPANIES_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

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

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading company profiles...</p>
      </div>
    );
  }

  return (
    <div className="users-page">
      {/* Header with title + search */}
      <div className="users-page-header">
        <div>
          <h2 className="section-title">🏢 Company Members</h2>
          <p className="page-indicator">
            {filteredData.length} {searchQuery ? 'matching' : 'registered'} company profiles
          </p>
        </div>
        <div className="users-search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="users-search-input"
            placeholder="Search by company, representative, industry..."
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
              <th className="th-avatar">Logo</th>
              <th className="th-name">Company Name</th>
              <th className="th-email">Representative</th>
              <th className="th-uid">Location</th>
              <th className="th-uid">Industry</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan="7" className="table-empty">
                  {searchQuery ? 'No companies match your search.' : 'No companies found.'}
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => (
                <tr key={item.user._id} className="table-row">
                  <td className="td-id">{startIndex + index + 1}</td>
                  <td className="td-avatar">
                    {item.company?.logo ? (
                      <img src={item.company.logo} alt="" style={{ width: '32px', height: '32px', borderRadius: '6px', objectFit: 'cover' }} />
                    ) : (
                      <div className="table-avatar">{getInitial(item.company?.name || item.user.name)}</div>
                    )}
                  </td>
                  <td className="td-name" style={{ fontWeight: '700', color: 'var(--accent-cyan)' }}>
                    {item.company?.name || 'No Profile Created'}
                  </td>
                  <td className="td-email">
                    <div>{item.user.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.user.email}</div>
                  </td>
                  <td className="td-uid">{item.company?.location || '-'}</td>
                  <td className="td-uid">{item.company?.industry || '-'}</td>
                  <td className="td-actions">
                    {item.company ? (
                      <Link
                        to={`/companies/${item.company._id}`}
                        className="btn-action btn-edit"
                        style={{ textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}
                      >
                        👁️ Profile
                      </Link>
                    ) : (
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No details</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="table-pagination">
          <span className="pagination-info">
            Showing {startIndex + 1}–{Math.min(startIndex + COMPANIES_PER_PAGE, filteredData.length)} of {filteredData.length}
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
    </div>
  );
};

export default Companies;
