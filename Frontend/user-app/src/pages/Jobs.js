import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';
import JobCard from '../components/JobCard';

const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'];
const EXP_LEVELS = ['Fresher', 'Junior', 'Mid-Level', 'Senior', 'Lead', 'Any'];

const Jobs = () => {
  const { token } = useAuth();
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterExp, setFilterExp] = useState('');
  const [filterLocation, setFilterLocation] = useState('');

  // Handle incoming navigation state from dashboard
  useEffect(() => {
    if (location.state) {
      if (location.state.search) {
        setSearchQuery(location.state.search);
        setActiveSearch(location.state.search);
      }
      if (location.state.type) {
        setFilterType(location.state.type);
      }
      if (location.state.location) {
        setFilterLocation(location.state.location);
      }
    }
  }, [location.state]);

  const fetchJobs = async () => {
    setLoading(true);
    setError('');
    try {
      let url = '';
      const params = new URLSearchParams();
      if (filterType) params.append('jobType', filterType);
      if (filterExp) params.append('experience', filterExp);
      if (filterLocation) params.append('location', filterLocation);

      if (activeSearch.trim()) {
        params.append('q', activeSearch.trim());
        url = `${API_BASE_URL}/job/search?${params.toString()}`;
      } else {
        url = `${API_BASE_URL}/job/all`;
        if (params.toString()) url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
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
    fetchJobs();
  }, [token, filterType, filterExp, filterLocation, activeSearch]);

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const clearFilters = () => {
    setFilterType('');
    setFilterExp('');
    setFilterLocation('');
    setSearchQuery('');
    setActiveSearch('');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading jobs...</p>
      </div>
    );
  }

  return (
    <div className="jobs-page">
      <div className="jobs-page-header">
        <div>
          <h2 className="section-title">💼 Job Listings</h2>
          <p className="page-indicator">{jobs.length} open positions</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="jobs-filters-bar">
        <div className="jobs-search-row">
          <div className="users-search-box" style={{ flex: 1 }}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="users-search-input"
              placeholder="Search by title, skill, tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            {searchQuery && (
              <button className="search-clear-btn" onClick={() => { setSearchQuery(''); setActiveSearch(''); }}>✕</button>
            )}
          </div>
          <button className="btn-search-go" onClick={handleSearch}>Search</button>
        </div>

        <div className="jobs-filter-chips">
          <select
            className="filter-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">All Types</option>
            {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <select
            className="filter-select"
            value={filterExp}
            onChange={(e) => setFilterExp(e.target.value)}
          >
            <option value="">All Experience</option>
            {EXP_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>

          <input
            type="text"
            className="filter-select filter-input"
            placeholder="📍 Location"
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
          />

          {(filterType || filterExp || filterLocation || activeSearch) && (
            <button className="btn-clear-filters" onClick={clearFilters}>✕ Clear</button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {jobs.length === 0 ? (
        <div className="empty-files-placeholder">
          <span className="empty-icon">📭</span>
          <p className="empty-text">No jobs found</p>
          <p className="empty-subtext">Try changing your filters or search query</p>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map(job => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Jobs;
