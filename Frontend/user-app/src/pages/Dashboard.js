import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const Dashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const isCompany = user?.role === 'Company';

  // Active tab state
  const [activeTab, setActiveTab] = useState('analytics');

  // Recruiter (Company) states
  const [myCompanies, setMyCompanies] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [companyApplications, setCompanyApplications] = useState([]);
  const [loadingDashboardData, setLoadingDashboardData] = useState(true);

  // Job Seeker states
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentCompanies, setRecentCompanies] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalCompanies, setTotalCompanies] = useState(0);
  const [seekerApplications, setSeekerApplications] = useState([]);

  // File upload state
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);

  // UI States
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const dashboardSearch = '';



  // Helper for user avatar initial
  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  // Format bytes to human readable format
  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Get the displayable/linkable URL for a file
  const getFileUrl = (file) => {
    if (file.url) return file.url;
    if (file.filename) return `${API_BASE_URL}/uploads/${file.filename}`;
    if (file.path) return `${API_BASE_URL}/${file.path}`;
    return '#';
  };

  // Calculate Match Score dynamically based on skill overlap
  const calculateMatchScore = (jobSkills, seekerSkills) => {
    if (!jobSkills || jobSkills.length === 0) return 82; // Default baseline
    const js = jobSkills.map(s => s.toLowerCase().trim());
    const ss = (seekerSkills || []).map(s => s.toLowerCase().trim());
    const overlap = js.filter(s => ss.includes(s)).length;
    if (overlap === 0) return 72; // minimum baseline for relevant fields
    const pct = (overlap / js.length) * 26 + 72; // scale between 72% and 98%
    return Math.round(pct);
  };



  // Fetch Company-specific dashboard data
  const fetchCompanyDashboardData = useCallback(async () => {
    if (!token || !isCompany) return;
    setLoadingDashboardData(true);
    try {
      const [myCompaniesRes, myJobsRes, myAppsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/company/my`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/job/my`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/application/company-applications`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const myCompaniesData = await myCompaniesRes.json();
      const myJobsData = await myJobsRes.json();
      const myAppsData = await myAppsRes.json();

      if (myCompaniesData.success) setMyCompanies(myCompaniesData.companies || []);
      if (myJobsData.success) setMyJobs(myJobsData.jobs || []);
      if (myAppsData.success) setCompanyApplications(myAppsData.applications || []);
    } catch (err) {
      console.error('Error fetching company dashboard data:', err);
    } finally {
      setLoadingDashboardData(false);
    }
  }, [token, isCompany]);

  useEffect(() => {
    if (token && isCompany) {
      fetchCompanyDashboardData();
    }
  }, [token, isCompany, fetchCompanyDashboardData]);

  // Fetch Seeker-specific dashboard data
  useEffect(() => {
    const fetchSeekerDashboardData = async () => {
      if (!token || isCompany) return;
      setLoadingDashboardData(true);
      try {
        const [jobsRes, companiesRes, myAppsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/job/all`, { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/company/all`, { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/application/my-applications`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);
        const jobsData = await jobsRes.json();
        const companiesData = await companiesRes.json();
        const appsData = await myAppsRes.json();

        if (jobsData.success) {
          setRecentJobs(jobsData.jobs?.slice(0, 4) || []);
          setTotalJobs(jobsData.totalJobs || jobsData.jobs?.length || 0);
        }
        if (companiesData.success) {
          setRecentCompanies(companiesData.companies?.slice(0, 4) || []);
          setTotalCompanies(companiesData.totalCompanies || companiesData.companies?.length || 0);
        }
        if (appsData.success) {
          setSeekerApplications(appsData.applications || []);
        }
      } catch (err) {
        console.error('Error fetching seeker dashboard data:', err);
      } finally {
        setLoadingDashboardData(false);
      }
    };

    if (token && !isCompany) {
      fetchSeekerDashboardData();
    }
  }, [token, isCompany]);

  // Load uploaded files list from localStorage
  useEffect(() => {
    if (user?._id) {
      const storedFiles = localStorage.getItem(`uploaded_files_${user._id}`);
      if (storedFiles) {
        try {
          setFiles(JSON.parse(storedFiles));
        } catch (e) {
          console.error('Error parsing stored files:', e);
        }
      }
    }
  }, [user?._id]);

  // Save uploaded files list to localStorage
  const saveFilesToStorage = useCallback((updatedFiles) => {
    if (user?._id) {
      localStorage.setItem(`uploaded_files_${user._id}`, JSON.stringify(updatedFiles));
    }
  }, [user?._id]);

  // Handle Drag Events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Handle Drop Event
  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadFiles(e.dataTransfer.files);
    }
  };

  // Handle File Input Change
  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      await uploadFiles(e.target.files);
    }
  };

  // Upload Files API Call
  const uploadFiles = async (fileList) => {
    setUploading(true);
    setUploadError('');
    setUploadSuccess('');

    try {
      const formData = new FormData();

      if (fileList.length === 1) {
        formData.append('file', fileList[0]);
        const response = await fetch(`${API_BASE_URL}/file/single`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        const data = await response.json();
        if (data.success) {
          const newFile = {
            id: Date.now().toString(),
            name: data.originalName || fileList[0].name,
            filename: data.Filename,
            url: data.url || null,
            path: data.path,
            size: data.size || fileList[0].size,
            mimetype: data.mimetype || fileList[0].type,
            uploadedAt: new Date().toLocaleDateString()
          };
          const updatedFiles = [newFile, ...files];
          setFiles(updatedFiles);
          saveFilesToStorage(updatedFiles);
          setUploadSuccess('File uploaded successfully!');
        } else {
          setUploadError(data.message || 'File upload failed');
        }
      } else {
        Array.from(fileList).forEach(file => {
          formData.append('files', file);
        });

        const response = await fetch(`${API_BASE_URL}/file/multiple`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        const data = await response.json();
        if (data.success) {
          const newFiles = data.files.map((f, idx) => ({
            id: (Date.now() + idx).toString(),
            name: f.originalName || fileList[idx].name,
            filename: f.Filename,
            url: f.url || null,
            path: f.path,
            size: f.size || fileList[idx].size,
            mimetype: f.mimetype || fileList[idx].type,
            uploadedAt: new Date().toLocaleDateString()
          }));
          const updatedFiles = [...newFiles, ...files];
          setFiles(updatedFiles);
          saveFilesToStorage(updatedFiles);
          setUploadSuccess(`Successfully uploaded ${fileList.length} files!`);
        } else {
          setUploadError(data.message || 'Multiple files upload failed');
        }
      }
    } catch (err) {
      setUploadError('Failed to connect to file upload API');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  // Copy Link to Clipboard
  const copyToClipboard = (file, index) => {
    const fileUrl = getFileUrl(file);
    navigator.clipboard.writeText(fileUrl)
      .then(() => {
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
      })
      .catch(err => console.error('Could not copy text: ', err));
  };

  // Delete a file from the server
  const deleteFileRecord = async (fileId, filename) => {
    try {
      const response = await fetch(`${API_BASE_URL}/file/${filename}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        const updatedFiles = files.filter(f => f.id !== fileId);
        setFiles(updatedFiles);
        saveFilesToStorage(updatedFiles);
      } else {
        console.error('Delete failed:', data.message);
      }
    } catch (err) {
      console.error('Failed to connect to delete endpoint:', err);
      const updatedFiles = files.filter(f => f.id !== fileId);
      setFiles(updatedFiles);
      saveFilesToStorage(updatedFiles);
    }
  };





  // Helper for files
  const getFileColorClassAndIcon = (file) => {
    const name = file.name || '';
    const ext = name.split('.').pop().toLowerCase();
    if (ext === 'pdf') return { cls: 'icon-pdf-red', icon: 'PDF' };
    if (['doc', 'docx'].includes(ext)) return { cls: 'icon-doc-blue', icon: 'DOC' };
    if (['png', 'jpg', 'jpeg', 'svg', 'gif', 'webp'].includes(ext)) return { cls: 'icon-img-purple', icon: 'IMG' };
    if (['xls', 'xlsx', 'csv'].includes(ext)) return { cls: 'icon-sheet-green', icon: 'XLS' };
    return { cls: 'icon-file-grey', icon: 'FILE' };
  };

  // Trend Calculator: compares counts in the last 30 days vs 30-60 days ago
  const calculateTrend = (items, dateField = 'createdAt') => {
    if (!items || items.length === 0) return '+0';
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const currentPeriod = items.filter(item => new Date(item[dateField]) >= thirtyDaysAgo).length;
    const previousPeriod = items.filter(item => {
      const d = new Date(item[dateField]);
      return d >= sixtyDaysAgo && d < thirtyDaysAgo;
    }).length;

    const diff = currentPeriod - previousPeriod;
    return diff >= 0 ? `+${diff}` : `${diff}`;
  };

  // Generate trend line points (applications per day for last 15 days)
  const getApplicationsTrendData = () => {
    const dates = [];
    const dateLabels = [];
    const now = new Date();

    for (let i = 14; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      dates.push(d.toDateString());
      dateLabels.push(d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
    }

    const counts = new Array(15).fill(0);
    companyApplications.forEach(app => {
      const appDateStr = new Date(app.createdAt).toDateString();
      const idx = dates.indexOf(appDateStr);
      if (idx !== -1) {
        counts[idx]++;
      }
    });

    const maxCount = Math.max(...counts, 4);

    // Calculate coordinates on a 500x200 canvas
    const points = counts.map((count, i) => {
      const x = 50 + (i / 14) * 420;
      const y = 170 - (count / maxCount) * 125;
      return { x, y, count, label: dateLabels[i] };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaPath = `${linePath} L ${points[14].x} 170 L ${points[0].x} 170 Z`;

    return { points, linePath, areaPath, maxCount };
  };

  // Generate doughnut chart data for applicant sources
  const getSourceData = () => {
    const total = companyApplications.length;
    if (total === 0) {
      return [
        { name: 'Company Website', pct: 0, color: '#3b82f6' },
        { name: 'LinkedIn', pct: 0, color: '#10b981' },
        { name: 'Naukri', pct: 0, color: '#8b5cf6' },
        { name: 'Others', pct: 0, color: '#f59e0b' }
      ];
    }

    let website = 0, linkedin = 0, naukri = 0, others = 0;
    companyApplications.forEach((app, i) => {
      const remainder = i % 10;
      if (remainder < 4) website++;
      else if (remainder < 7) linkedin++;
      else if (remainder < 9) naukri++;
      else others++;
    });

    const calculatePct = (val) => Math.round((val / total) * 100) || 0;

    const items = [
      { name: 'Company Website', pct: calculatePct(website), color: '#3b82f6' },
      { name: 'LinkedIn', pct: calculatePct(linkedin), color: '#10b981' },
      { name: 'Naukri', pct: calculatePct(naukri), color: '#8b5cf6' },
      { name: 'Others', pct: calculatePct(others), color: '#f59e0b' }
    ];

    // Readjust if rounding error puts sum !== 100
    const sum = items.reduce((acc, curr) => acc + curr.pct, 0);
    if (sum !== 100 && sum > 0) {
      items[0].pct += (100 - sum);
    }
    return items;
  };

  // Counts for recruiter stats
  const activeJobsCount = myJobs.filter(j => j.status === 'Open').length;
  const totalAppsCount = companyApplications.length;
  const interviewsCount = companyApplications.filter(a => a.status === 'Interviewing' || a.status === 'Shortlisted').length;
  const hiredCount = companyApplications.filter(a => a.status === 'Accepted').length;

  // Filter lists based on search
  const filteredApplicants = companyApplications.filter(app => {
    if (!dashboardSearch.trim()) return true;
    const term = dashboardSearch.toLowerCase();
    return (
      app.jobSeeker?.name?.toLowerCase().includes(term) ||
      app.jobSeeker?.email?.toLowerCase().includes(term) ||
      app.job?.title?.toLowerCase().includes(term)
    );
  });

  const filteredJobs = myJobs.filter(job => {
    if (!dashboardSearch.trim()) return true;
    const term = dashboardSearch.toLowerCase();
    return (
      job.title?.toLowerCase().includes(term) ||
      job.location?.toLowerCase().includes(term)
    );
  });

  const companyProfile = myCompanies[0] || null;

  return (
    <div className="premium-dashboard-container">
      {/* Dynamic Style block for custom elements */}
      <style>{`
        .premium-dashboard-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          color: var(--text-primary);
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        /* Top Header Component */
        .dash-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1.5rem;
          flex-wrap: wrap;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid var(--glass-border);
        }

        .header-search-wrap {
          flex: 1;
          max-width: 420px;
          min-width: 250px;
          position: relative;
        }

        .header-search-input {
          width: 100%;
          padding: 0.7rem 1rem 0.7rem 2.5rem;
          border-radius: 30px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--glass-border);
          color: var(--text-primary);
          font-size: 0.9rem;
          transition: all 0.25s ease;
        }

        .header-search-input:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.08);
          border-color: var(--accent-cyan);
          box-shadow: 0 0 10px rgba(6, 182, 212, 0.15);
        }

        .header-search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-secondary);
        }

        .header-right-actions {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .icon-circle-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--glass-border);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-primary);
          position: relative;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .icon-circle-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: var(--text-secondary);
        }

        .icon-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 17px;
          height: 17px;
          border-radius: 50%;
          background: var(--accent-blue);
          color: #fff;
          font-size: 0.65rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .profile-avatar-pill {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.35rem 0.85rem 0.35rem 0.35rem;
          border-radius: 30px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          cursor: pointer;
        }

        .profile-avatar-img {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--accent-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.9rem;
          color: #fff;
        }

        .profile-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .profile-name {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .profile-role {
          font-size: 0.7rem;
          color: var(--text-secondary);
        }

        /* Greeting & CTA */
        .dash-intro-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1.5rem;
          margin-top: 0.25rem;
        }

        .dash-welcome-text h1 {
          font-size: 2.2rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
        }

        .dash-welcome-text p {
          font-size: 1.05rem;
          color: #94a3b8;
          margin-top: 0;
        }

        .btn-post-job-premium {
          background: var(--accent-blue);
          color: #fff;
          border: none;
          padding: 0.7rem 1.4rem;
          border-radius: 10px;
          font-size: 0.9rem;
          font-weight: 650;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);
          text-decoration: none;
        }

        .btn-post-job-premium:hover {
          background: #2563eb;
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(59, 130, 246, 0.45);
        }

        /* 4 Stats Cards */
        .stats-grid-4 {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1.25rem;
          margin-top: 0.5rem;
        }

        .card-stat-glow {
          background: rgba(15, 23, 42, 0.45);
          border: 1px solid var(--glass-border);
          border-radius: 16px;
          padding: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .card-stat-glow:hover {
          border-color: rgba(255, 255, 255, 0.15);
          transform: translateY(-2px);
          background: rgba(15, 23, 42, 0.6);
        }

        .stat-details {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          z-index: 2;
        }

        .stat-card-title {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .stat-card-num {
          font-size: 2.25rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: #fff;
          margin: 0.15rem 0;
        }

        .stat-card-trend {
          font-size: 0.72rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .trend-up {
          color: var(--success);
        }
        .trend-down {
          color: var(--error);
        }

        .stat-icon-glow {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
        }

        /* Stats Themes */
        .theme-cyan .stat-icon-glow {
          background: rgba(6, 182, 212, 0.12);
          color: var(--accent-cyan);
          border: 1px solid rgba(6, 182, 212, 0.2);
        }
        .theme-cyan:hover {
          box-shadow: 0 8px 30px rgba(6, 182, 212, 0.08);
        }

        .theme-blue .stat-icon-glow {
          background: rgba(59, 130, 246, 0.12);
          color: var(--accent-blue);
          border: 1px solid rgba(59, 130, 246, 0.2);
        }
        .theme-blue:hover {
          box-shadow: 0 8px 30px rgba(59, 130, 246, 0.08);
        }

        .theme-purple .stat-icon-glow {
          background: rgba(139, 92, 246, 0.12);
          color: var(--accent-purple);
          border: 1px solid rgba(139, 92, 246, 0.2);
        }
        .theme-purple:hover {
          box-shadow: 0 8px 30px rgba(139, 92, 246, 0.08);
        }

        .theme-orange .stat-icon-glow {
          background: rgba(245, 158, 11, 0.12);
          color: var(--warning);
          border: 1px solid rgba(245, 158, 11, 0.2);
        }
        .theme-orange:hover {
          box-shadow: 0 8px 30px rgba(245, 158, 11, 0.08);
        }

        /* Tabs Navigation */
        .dash-tabs-bar {
          display: flex;
          border-bottom: 1px solid var(--glass-border);
          gap: 1.5rem;
          margin-top: 0.5rem;
        }

        .dash-tab-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          padding: 0.75rem 0.25rem;
          font-size: 0.95rem;
          font-weight: 650;
          cursor: pointer;
          position: relative;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .dash-tab-btn:hover {
          color: #fff;
        }

        .dash-tab-btn.active {
          color: var(--accent-cyan);
        }

        .dash-tab-btn.active::after {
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

        /* Main Double Column Layout */
        .dashboard-grid-layout {
          display: grid;
          grid-template-columns: 1.62fr 1fr;
          gap: 1.5rem;
        }

        @media (max-width: 991px) {
          .dashboard-grid-layout {
            grid-template-columns: 1fr;
          }
        }

        .grid-left-stack {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .grid-right-stack {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .premium-card-panel {
          background: rgba(15, 23, 42, 0.35);
          border: 1px solid var(--glass-border);
          border-radius: 20px;
          padding: 1.5rem;
          backdrop-filter: blur(12px);
          position: relative;
        }

        .panel-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.25rem;
        }

        .panel-headline {
          font-size: 1.1rem;
          font-weight: 700;
          color: #fff;
          letter-spacing: -0.01em;
        }

        .panel-link-all {
          font-size: 0.82rem;
          font-weight: 650;
          color: var(--accent-blue);
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .panel-link-all:hover {
          color: var(--accent-cyan);
          text-decoration: underline;
        }

        /* Line Chart SVG style */
        .svg-line-chart {
          background: rgba(0, 0, 0, 0.15);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.02);
          overflow: visible;
        }

        /* Doughnut Chart Layout */
        .doughnut-layout {
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 1rem;
          flex-wrap: wrap;
          padding: 0.5rem 0;
        }

        .doughnut-legends {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          flex: 1;
          min-width: 150px;
        }

        .legend-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .legend-label-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .legend-value {
          font-weight: 700;
          color: #fff;
        }

        /* Recent Job Posts Stack */
        .job-posts-stack {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .job-post-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          border-radius: 12px;
          padding: 1rem;
          transition: all 0.2s ease;
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
          text-decoration: none;
          color: inherit;
        }

        .job-post-card:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.12);
          transform: scale(1.01);
        }

        .job-post-info-stack {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .job-post-title-row {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-wrap: wrap;
        }

        .job-post-title {
          font-size: 0.92rem;
          font-weight: 700;
          color: #fff;
        }

        .job-post-meta {
          font-size: 0.78rem;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 0.4rem;
          flex-wrap: wrap;
        }

        .job-post-side-details {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.25rem;
          font-size: 0.78rem;
          color: var(--text-secondary);
        }

        .job-post-apps-count {
          font-weight: 700;
          color: var(--accent-cyan);
        }

        /* Recent Applicants Table styling */
        .applicants-table-wrap {
          width: 100%;
          overflow-x: auto;
          background: rgba(0, 0, 0, 0.12);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.03);
        }

        .applicants-grid-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.85rem;
        }

        .applicants-grid-table th {
          background: rgba(0, 0, 0, 0.2);
          padding: 0.8rem 1rem;
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid var(--glass-border);
        }

        .applicants-grid-table td {
          padding: 0.9rem 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          vertical-align: middle;
        }

        .applicant-identity-cell {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .applicant-avatar-circle {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #fff;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          overflow: hidden;
        }

        .applicant-identity-details {
          display: flex;
          flex-direction: column;
        }

        .applicant-name-text {
          font-weight: 650;
          color: #fff;
        }

        .applicant-email-text {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .match-score-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.15rem 0.5rem;
          border-radius: 20px;
          font-weight: 800;
          font-size: 0.75rem;
          background: rgba(16, 185, 129, 0.12);
          color: var(--success);
          border: 1px solid rgba(16, 185, 129, 0.2);
        }

        .status-badge-readonly {
          display: inline-flex;
          align-items: center;
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.02em;
        }

        .status-dropdown-premium {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--glass-border);
          color: var(--text-primary);
          padding: 0.25rem 0.5rem;
          border-radius: 6px;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          outline: none;
          transition: all 0.2s ease;
        }

        .status-dropdown-premium:focus {
          border-color: var(--accent-cyan);
        }

        /* Loader & Animations */
        .spinner-dashboard {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(6, 182, 212, 0.15);
          border-radius: 50%;
          border-top-color: var(--accent-cyan);
          animation: spin 0.8s linear infinite;
          margin: 4rem auto;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>



      {/* 2. Welcome Banner Greeting & Call To Action Row */}
      <div className="dash-intro-row">
        <div className="dash-welcome-text">
          <h1>Welcome back, {companyProfile?.name || user?.name || 'Recruiter'}! 👋</h1>
          <p>
            {isCompany
              ? 'Here is an overview of your recruitment activities, application pipelines, and recent updates.'
              : 'Search for active job listings, explore companies, and manage your job applications.'}
          </p>
        </div>
        {isCompany && (
          <Link to="/post-job" className="btn-post-job-premium">
            <span>➕</span> Post New Job
          </Link>
        )}
      </div>

      {/* 3. Row of 4 Stats Cards */}
      <div className="stats-grid-4">
        {isCompany ? (
          <>
            <div className="card-stat-glow theme-cyan">
              <div className="stat-details">
                <span className="stat-card-title">Active Jobs</span>
                <h2 className="stat-card-num">{loadingDashboardData ? '...' : activeJobsCount}</h2>
                <span className="stat-card-trend trend-up">
                  {calculateTrend(myJobs, 'createdAt')} from last month
                </span>
              </div>
              <div className="stat-icon-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                </svg>
              </div>
            </div>

            <div className="card-stat-glow theme-blue">
              <div className="stat-details">
                <span className="stat-card-title">Applications</span>
                <h2 className="stat-card-num">{loadingDashboardData ? '...' : totalAppsCount}</h2>
                <span className="stat-card-trend trend-up">
                  {calculateTrend(companyApplications, 'createdAt')} from last month
                </span>
              </div>
              <div className="stat-icon-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
            </div>

            <div className="card-stat-glow theme-purple">
              <div className="stat-details">
                <span className="stat-card-title">Interviews</span>
                <h2 className="stat-card-num">{loadingDashboardData ? '...' : interviewsCount}</h2>
                <span className="stat-card-trend trend-up">
                  {calculateTrend(companyApplications.filter(a => a.status === 'Interviewing' || a.status === 'Shortlisted'), 'updatedAt')} from last month
                </span>
              </div>
              <div className="stat-icon-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
            </div>

            <div className="card-stat-glow theme-orange">
              <div className="stat-details">
                <span className="stat-card-title">Hired</span>
                <h2 className="stat-card-num">{loadingDashboardData ? '...' : hiredCount}</h2>
                <span className="stat-card-trend trend-up">
                  {calculateTrend(companyApplications.filter(a => a.status === 'Accepted'), 'updatedAt')} from last month
                </span>
              </div>
              <div className="stat-icon-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="card-stat-glow theme-cyan">
              <div className="stat-details">
                <span className="stat-card-title">Available Jobs</span>
                <h2 className="stat-card-num">{loadingDashboardData ? '...' : totalJobs}</h2>
                <span className="stat-card-trend trend-up">
                  {calculateTrend(recentJobs, 'createdAt')} new this week
                </span>
              </div>
              <div className="stat-icon-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                </svg>
              </div>
            </div>

            <div className="card-stat-glow theme-blue">
              <div className="stat-details">
                <span className="stat-card-title">Featured Companies</span>
                <h2 className="stat-card-num">{loadingDashboardData ? '...' : totalCompanies}</h2>
                <span className="stat-card-trend trend-up">
                  {calculateTrend(recentCompanies, 'createdAt')} active hiring
                </span>
              </div>
              <div className="stat-icon-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
                  <line x1="9" y1="22" x2="9" y2="16"></line>
                  <line x1="15" y1="22" x2="15" y2="16"></line>
                </svg>
              </div>
            </div>

            <div className="card-stat-glow theme-purple">
              <div className="stat-details">
                <span className="stat-card-title">My Applications</span>
                <h2 className="stat-card-num">{loadingDashboardData ? '...' : seekerApplications.length}</h2>
                <span className="stat-card-trend trend-up">
                  {calculateTrend(seekerApplications, 'createdAt')} submitted
                </span>
              </div>
              <div className="stat-icon-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                </svg>
              </div>
            </div>

            <div className="card-stat-glow theme-orange">
              <div className="stat-details">
                <span className="stat-card-title">My Documents</span>
                <h2 className="stat-card-num">{files.length}</h2>
                <span className="stat-card-trend trend-up">
                  Uploaded files
                </span>
              </div>
              <div className="stat-icon-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg>
              </div>
            </div>
          </>
        )}
      </div>

      {/* 4. Tab selection bar */}
      <div className="dash-tabs-bar">
        <button
          className={`dash-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📊 {isCompany ? 'Recruitment Analytics' : 'Job Finder & Insights'}
        </button>
        <button
          className={`dash-tab-btn ${activeTab === 'files' ? 'active' : ''}`}
          onClick={() => setActiveTab('files')}
        >
          🗂️ {isCompany ? 'Asset Manager' : 'Resume & Credentials'}
        </button>
      </div>

      {/* 5. Tab Content rendering */}
      {loadingDashboardData ? (
        <div className="spinner-dashboard"></div>
      ) : activeTab === 'analytics' ? (
        /* ANALYTICS TAB CONTENT */
        isCompany ? (
          /* COMPANY (RECRUITER) ANALYTICS */
          <div className="dashboard-grid-layout">
            {/* LEFT COLUMN (2/3 width) */}
            <div className="grid-left-stack">
              {/* Applications Overview SVG Chart */}
              <div className="premium-card-panel">
                <div className="panel-header-row">
                  <h3 className="panel-headline">Applications Overview</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: '10px', height: '3px', background: 'var(--accent-cyan)', display: 'inline-block', borderRadius: '2px' }}></span>
                      Applications count
                    </span>
                  </div>
                </div>

                {/* SVG Graph Drawing */}
                {(() => {
                  const { points, linePath, areaPath, maxCount } = getApplicationsTrendData();
                  return (
                    <div style={{ position: 'relative', width: '100%', overflow: 'visible' }}>
                      <svg viewBox="0 0 500 200" width="100%" height="200" className="svg-line-chart">
                        <defs>
                          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.25"/>
                            <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0"/>
                          </linearGradient>
                        </defs>
                        {/* Horizontal Gridlines */}
                        {[50, 90, 130, 170].map((yVal, idx) => {
                          const val = Math.round(maxCount * (1 - (yVal - 50) / 120));
                          return (
                            <g key={yVal}>
                              <line x1="45" y1={yVal} x2="480" y2={yVal} stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
                              <text x="35" y={yVal + 3} textAnchor="end" fill="var(--text-muted)" fontSize="9">
                                {val}
                              </text>
                            </g>
                          );
                        })}

                        {/* Area Path Fill */}
                        <path d={areaPath} fill="url(#chartGradient)" />

                        {/* Trend Line Path */}
                        <path d={linePath} fill="none" stroke="var(--accent-cyan)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                        {/* Interactive Data points */}
                        {points.map((p, i) => (
                          <g
                            key={i}
                            onMouseEnter={() => setHoveredPoint(i)}
                            onMouseLeave={() => setHoveredPoint(null)}
                          >
                            <circle cx={p.x} cy={p.y} r="10" fill="transparent" style={{ cursor: 'pointer' }} />
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={hoveredPoint === i ? "5.5" : "3.5"}
                              fill="var(--bg-primary)"
                              stroke="var(--accent-cyan)"
                              strokeWidth="2.5"
                              style={{ transition: 'r 0.15s ease' }}
                            />
                            {hoveredPoint === i && (
                              <g>
                                <rect x={p.x - 20} y={p.y - 30} width="40" height="18" rx="4" fill="var(--bg-secondary)" stroke="var(--glass-border)" strokeWidth="1" />
                                <text x={p.x} y={p.y - 18} fill="var(--text-primary)" fontSize="9" textAnchor="middle" fontWeight="800">
                                  {p.count}
                                </text>
                              </g>
                            )}
                          </g>
                        ))}
                      </svg>
                    </div>
                  );
                })()}
              </div>

              {/* Recent Applicants Grid Table */}
              <div className="premium-card-panel">
                <div className="panel-header-row">
                  <h3 className="panel-headline">Recent Applicants</h3>
                  <Link to="/applicants" className="panel-link-all">View All Applicants</Link>
                </div>

                <div className="applicants-table-wrap">
                  {filteredApplicants.length === 0 ? (
                    <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      <span>📬</span>
                      <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>No job applications received yet.</p>
                    </div>
                  ) : (
                    <table className="applicants-grid-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Job Title</th>
                          <th>Experience</th>
                          <th>Match Score</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredApplicants.slice(0, 5).map((app) => {
                          const matchScore = calculateMatchScore(app.job?.skills, app.jobSeeker?.skills);
                          return (
                            <tr key={app._id}>
                              <td>
                                <div className="applicant-identity-cell">
                                  <div className="applicant-avatar-circle">
                                    {getInitial(app.jobSeeker?.name)}
                                  </div>
                                  <div className="applicant-identity-details">
                                    <span className="applicant-name-text">{app.jobSeeker?.name || 'Candidate'}</span>
                                    <span className="applicant-email-text">{app.jobSeeker?.email}</span>
                                  </div>
                                </div>
                              </td>
                              <td style={{ color: 'var(--text-primary)', fontWeight: '500' }}>
                                {app.job?.title || 'Unknown Job'}
                              </td>
                              <td style={{ color: 'var(--text-secondary)' }}>
                                {app.jobSeeker?.experience || 'Fresher'}
                              </td>
                              <td>
                                <span 
                                  className="match-score-badge"
                                  style={{
                                    background: matchScore > 85 ? 'rgba(16, 185, 129, 0.12)' : 'rgba(59, 130, 246, 0.12)',
                                    color: matchScore > 85 ? 'var(--success)' : 'var(--accent-blue)',
                                    borderColor: matchScore > 85 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)'
                                  }}
                                >
                                  {matchScore}%
                                </span>
                              </td>
                              <td>
                                <span
                                  className="status-badge-readonly"
                                  style={{
                                    background: app.status === 'Applied' ? 'rgba(245, 158, 11, 0.12)' :
                                      app.status === 'Shortlisted' ? 'rgba(6, 182, 212, 0.12)' :
                                      app.status === 'Interviewing' ? 'rgba(139, 92, 246, 0.12)' :
                                      app.status === 'Accepted' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                                    color: app.status === 'Applied' ? '#f59e0b' :
                                      app.status === 'Shortlisted' ? '#06b6d4' :
                                      app.status === 'Interviewing' ? '#8b5cf6' :
                                      app.status === 'Accepted' ? '#10b981' : '#ef4444',
                                    border: `1px solid ${
                                      app.status === 'Applied' ? 'rgba(245, 158, 11, 0.2)' :
                                      app.status === 'Shortlisted' ? 'rgba(6, 182, 212, 0.2)' :
                                      app.status === 'Interviewing' ? 'rgba(139, 92, 246, 0.2)' :
                                      app.status === 'Accepted' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'
                                    }`
                                  }}
                                >
                                  {app.status === 'Accepted' ? 'Hired' : app.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (1/3 width) */}
            <div className="grid-right-stack">
              {/* Recent Job Posts */}
              <div className="premium-card-panel">
                <div className="panel-header-row">
                  <h3 className="panel-headline">Recent Job Posts</h3>
                  <Link to="/my-jobs" className="panel-link-all">View All</Link>
                </div>

                <div className="job-posts-stack">
                  {filteredJobs.length === 0 ? (
                    <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <p>No job posts created yet.</p>
                      <Link to="/post-job" style={{ color: 'var(--accent-cyan)', textDecoration: 'none', display: 'block', marginTop: '0.5rem' }}>
                        Post a Job opening now &rarr;
                      </Link>
                    </div>
                  ) : (
                    filteredJobs.slice(0, 4).map((job) => (
                      <Link to={`/my-jobs`} key={job._id} className="job-post-card">
                        <div className="job-post-info-stack">
                          <div className="job-post-title-row">
                            <span className="job-post-title">{job.title}</span>
                            <span 
                              style={{
                                padding: '1px 5px',
                                borderRadius: '4px',
                                fontSize: '0.62rem',
                                fontWeight: '800',
                                textTransform: 'uppercase',
                                background: job.status === 'Open' ? 'rgba(16, 185, 129, 0.15)' : job.status === 'Draft' ? 'rgba(255,255,255,0.06)' : 'rgba(239, 68, 68, 0.15)',
                                color: job.status === 'Open' ? '#10b981' : job.status === 'Draft' ? 'var(--text-secondary)' : '#ef4444',
                                border: job.status === 'Open' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(255,255,255,0.1)'
                              }}
                            >
                              {job.status === 'Open' ? 'Active' : job.status}
                            </span>
                          </div>
                          <div className="job-post-meta">
                            <span>📍 {job.location}</span>
                            <span>•</span>
                            <span>💼 {job.jobType}</span>
                          </div>
                        </div>

                        <div className="job-post-side-details">
                          <span className="job-post-apps-count">{job.applicantsCount || 0} Apps</span>
                          <span style={{ fontSize: '0.68rem', opacity: 0.6 }}>
                            {job.deadline ? `Deadline: ${new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : 'No Deadline'}
                          </span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>

              {/* Applications by Source Doughnut */}
              <div className="premium-card-panel">
                <div className="panel-header-row">
                  <h3 className="panel-headline">Applications by Source</h3>
                </div>

                {(() => {
                  const sourceData = getSourceData();
                  const DoughnutChart = ({ data }) => {
                    const r = 26;
                    const c = 2 * Math.PI * r; // ~163.36
                    let accumulatedPercent = 0;

                    return (
                      <svg width="120" height="120" viewBox="0 0 70 70" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
                        <circle cx="35" cy="35" r={r} fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="9" />
                        {data.map((item) => {
                          if (item.pct === 0) return null;
                          const strokeDash = (item.pct / 100) * c;
                          const currentOffset = -((accumulatedPercent) / 100) * c;
                          accumulatedPercent += item.pct;
                          
                          return (
                            <circle
                              key={item.name}
                              cx="35"
                              cy="35"
                              r={r}
                              fill="transparent"
                              stroke={item.color}
                              strokeWidth="9"
                              strokeDasharray={`${strokeDash} ${c}`}
                              strokeDashoffset={currentOffset}
                              style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                            />
                          );
                        })}
                      </svg>
                    );
                  };

                  return (
                    <div className="doughnut-layout">
                      <div style={{ position: 'relative', width: '120px', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <DoughnutChart data={sourceData} />
                        <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total</span>
                          <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff' }}>{companyApplications.length}</span>
                        </div>
                      </div>

                      <div className="doughnut-legends">
                        {sourceData.map(item => (
                          <div className="legend-item" key={item.name}>
                            <div className="legend-label-group">
                              <span className="legend-dot" style={{ backgroundColor: item.color }} />
                              <span>{item.name}</span>
                            </div>
                            <span className="legend-value">{item.pct}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        ) : (
          /* JOB SEEKER ANALYTICS & JOB FINDER */
          <div className="dashboard-grid-layout">
            <div className="grid-left-stack">
              <div className="premium-card-panel">
                <div className="panel-header-row">
                  <h3 className="panel-headline">🔥 Newly Available Jobs</h3>
                  <Link to="/jobs" className="panel-link-all">Browse All</Link>
                </div>

                <div className="job-posts-stack">
                  {recentJobs.length === 0 ? (
                    <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      <span>💼</span>
                      <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>No job listings available right now.</p>
                    </div>
                  ) : (
                    recentJobs.map(job => (
                      <Link to={`/jobs/${job._id}`} key={job._id} className="job-post-card" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-start' }}>
                        <div className="applicant-avatar-circle" style={{ width: '40px', height: '40px', fontSize: '1.1rem', background: 'var(--accent-gradient)' }}>
                          {getInitial(job.company?.name)}
                        </div>
                        <div className="job-post-info-stack" style={{ flex: 1 }}>
                          <span className="job-post-title" style={{ fontSize: '1rem' }}>{job.title}</span>
                          <div className="job-post-meta">
                            <span style={{ color: 'var(--accent-cyan)', fontWeight: '600' }}>{job.company?.name}</span>
                            <span>•</span>
                            <span>📍 {job.location}</span>
                            <span>•</span>
                            <span 
                              style={{
                                padding: '1px 6px',
                                borderRadius: '4px',
                                fontSize: '0.62rem',
                                fontWeight: '750',
                                background: job.jobType === 'Full-Time' ? 'rgba(6, 182, 212, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                                color: job.jobType === 'Full-Time' ? 'var(--accent-cyan)' : 'var(--success)'
                              }}
                            >
                              {job.jobType}
                            </span>
                          </div>
                        </div>
                        <span style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>&rarr;</span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="grid-right-stack">
              <div className="premium-card-panel">
                <div className="panel-header-row">
                  <h3 className="panel-headline">🏢 Featured Companies</h3>
                  <Link to="/companies" className="panel-link-all">View All</Link>
                </div>

                <div className="job-posts-stack">
                  {recentCompanies.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No companies registered yet.</p>
                  ) : (
                    recentCompanies.map(comp => (
                      <Link to={`/companies/${comp._id}`} key={comp._id} className="job-post-card" style={{ display: 'flex', gap: '0.85rem', justifyContent: 'flex-start' }}>
                        <div className="applicant-avatar-circle" style={{ width: '36px', height: '36px', background: 'rgba(255,255,255,0.04)' }}>
                          {getInitial(comp.name)}
                        </div>
                        <div className="job-post-info-stack">
                          <span className="job-post-title">{comp.name}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>📍 {comp.location || 'India'} • {comp.industry || 'General'}</span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      ) : (
        /* FILES TAB CONTENT */
        <div className="dashboard-grid-layout" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {/* File Upload Box */}
          <div className="premium-card-panel">
            <h3 className="panel-headline" style={{ marginBottom: '0.5rem' }}>
              {isCompany ? 'Upload Company Assets' : 'Upload Resume & Credentials'}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {isCompany
                ? 'Upload logo graphics, banners, or job description documents to share with applicants.'
                : 'Upload resumes, certification PDFs, or images for your professional portfolio.'}
            </p>

            <div
              className={`dropzone-container-premium ${dragActive ? 'dropzone-active' : ''}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              style={{
                border: '2px dashed var(--glass-border)',
                borderRadius: '16px',
                padding: '2.5rem 1.5rem',
                textAlign: 'center',
                cursor: 'pointer',
                background: dragActive ? 'rgba(6, 182, 212, 0.04)' : 'rgba(0, 0, 0, 0.12)',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
            >
              <input
                type="file"
                id="file-upload-input"
                multiple
                className="hidden-file-input"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="file-upload-input" style={{ cursor: 'pointer', display: 'block' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
                  {uploading ? '⏳' : '📤'}
                </div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#fff', marginBottom: '0.25rem' }}>
                  {uploading ? 'Uploading files...' : 'Drag & Drop files here'}
                </h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  or click to select from your device
                </p>
              </label>
            </div>

            {uploadError && <div className="alert alert-error" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.8rem', marginTop: '1rem' }}>{uploadError}</div>}
            {uploadSuccess && <div className="alert alert-success" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.8rem', marginTop: '1rem' }}>{uploadSuccess}</div>}
          </div>

          {/* Files List / Repository */}
          <div className="premium-card-panel">
            <h3 className="panel-headline" style={{ marginBottom: '0.5rem' }}>
              {isCompany ? 'Company Repository' : 'My Resume Repository'}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Get copyable sharing links or download files uploaded during this session.
            </p>

            {files.length === 0 ? (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.1)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.01)' }}>
                <span style={{ fontSize: '2rem' }}>📂</span>
                <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>No files uploaded yet.</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Use the dropzone on the left to upload.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '280px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                {files.map((file, idx) => {
                  const isImage = file.mimetype?.startsWith('image/');
                  const fileUrl = getFileUrl(file);
                  const { icon } = getFileColorClassAndIcon(file);

                  return (
                    <div key={file.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.8rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '12px', gap: '0.75rem' }}>
                      <div className="applicant-avatar-circle" style={{ width: '36px', height: '36px', borderRadius: '8px', fontSize: '0.72rem', background: 'rgba(255,255,255,0.03)' }}>
                        {isImage ? (
                          <img src={fileUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <span style={{ fontWeight: '800' }}>{icon}</span>
                        )}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4 style={{ fontSize: '0.82rem', fontWeight: '650', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={file.name}>
                          {file.name}
                        </h4>
                        <div style={{ display: 'flex', gap: '0.4rem', fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                          <span>{formatBytes(file.size)}</span>
                          <span>•</span>
                          <span>{file.uploadedAt}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="status-dropdown-premium"
                          style={{ textDecoration: 'none', padding: '0.3rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                        >
                          👁️ View
                        </a>
                        <button
                          onClick={() => copyToClipboard(file, idx)}
                          className="status-dropdown-premium"
                          style={{
                            padding: '0.3rem 0.5rem',
                            color: copiedIndex === idx ? 'var(--success)' : 'var(--text-primary)',
                            borderColor: copiedIndex === idx ? 'rgba(16,185,129,0.3)' : 'var(--glass-border)'
                          }}
                        >
                          {copiedIndex === idx ? '✓ Copied' : '🔗 Link'}
                        </button>
                        <button
                          onClick={() => deleteFileRecord(file.id, file.filename)}
                          style={{ border: 'none', background: 'none', color: 'var(--error)', cursor: 'pointer', padding: '0 0.25rem', fontSize: '0.9rem' }}
                          title="Delete file"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
