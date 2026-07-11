import React, { useState, useEffect } from 'react';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const Settings = () => {
  const { user, token, logout, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('general');

  // Form states
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    profilePic: '',
    // Job seeker specific
    title: '',
    education: '',
    experience: '',
    skills: '',
    currentLocation: '',
    preferredLocation: '',
    jobType: '',
    resume: '',
    github: '',
    linkedin: '',
    // Recruiter specific
    companyName: '',
    companyLogo: '',
    companyWebsite: '',
    companyLocation: '',
    companyIndustry: '',
    companyDescription: '',
    companySize: ''
  });

  const [preferences, setPreferences] = useState({
    language: 'English',
    timeZone: 'Asia/Kolkata',
    dateFormat: 'DD MMM YYYY',
    currency: 'INR'
  });

  const [emailPrefs, setEmailPrefs] = useState({
    newJobApplications: true,
    applicationStatusUpdates: true,
    interviewScheduling: true,
    marketingPromotions: false
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    password: '',
    confirmPassword: ''
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);

  // Fetch initial user data from database
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user || !user._id) return;
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/user/${user._id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success && data.user) {
          const u = data.user;
          setProfileForm({
            name: u.name || '',
            email: u.email || '',
            phone: u.phone || '',
            profilePic: u.profilePic || '',
            title: u.title || '',
            education: u.education || '',
            experience: u.experience || '',
            skills: Array.isArray(u.skills) ? u.skills.join(', ') : (u.skills || ''),
            currentLocation: u.currentLocation || '',
            preferredLocation: u.preferredLocation || '',
            jobType: u.jobType || '',
            resume: u.resume || '',
            github: u.github || '',
            linkedin: u.linkedin || '',
            companyName: u.companyName || '',
            companyLogo: u.companyLogo || '',
            companyWebsite: u.companyWebsite || '',
            companyLocation: u.companyLocation || '',
            companyIndustry: u.companyIndustry || '',
            companyDescription: u.companyDescription || '',
            companySize: u.companySize || ''
          });

          if (u.preferences) {
            setPreferences(prev => ({ ...prev, ...u.preferences }));
          }
          if (u.emailPreferences) {
            setEmailPrefs(prev => ({ ...prev, ...u.emailPreferences }));
          }
        }
      } catch (err) {
        console.error("Failed to load user settings:", err);
        setError("Could not retrieve profile info from the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user, token]);

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  };

  const handlePrefChange = (e) => {
    setPreferences({ ...preferences, [e.target.name]: e.target.value });
  };

  const handleEmailPrefsChange = (key) => {
    setEmailPrefs({ ...emailPrefs, [key]: !emailPrefs[key] });
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  };

  // Profile Save
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/user/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileForm)
      });
      const data = await response.json();
      if (data.success) {
        setSuccess('Profile details saved successfully!');
        if (updateUser) {
          updateUser(data.user);
        }
      } else {
        setError(data.message || 'Failed to update profile.');
      }
    } catch (err) {
      setError('Server error occurred while updating profile.');
    } finally {
      setLoading(false);
    }
  };

  // Preferences Save
  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/user/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ preferences })
      });
      const data = await response.json();
      if (data.success) {
        setSuccess('Preferences saved successfully!');
        if (updateUser) {
          updateUser(data.user);
        }
      } else {
        setError(data.message || 'Failed to update preferences.');
      }
    } catch (err) {
      setError('Server error occurred while saving preferences.');
    } finally {
      setLoading(false);
    }
  };

  // Email Notification Save
  const handleSaveNotifications = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/user/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ emailPreferences: emailPrefs })
      });
      const data = await response.json();
      if (data.success) {
        setSuccess('Email notification settings saved successfully!');
        if (updateUser) {
          updateUser(data.user);
        }
      } else {
        setError(data.message || 'Failed to update email preferences.');
      }
    } catch (err) {
      setError('Server error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Password Update
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!passwordForm.currentPassword || !passwordForm.password) {
      setError('All password fields are required.');
      return;
    }

    if (passwordForm.password !== passwordForm.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/user/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          password: passwordForm.password
        })
      });
      const data = await response.json();
      if (data.success) {
        setSuccess('Password updated successfully!');
        setPasswordForm({ currentPassword: '', password: '', confirmPassword: '' });
      } else {
        setError(data.message || 'Failed to change password.');
      }
    } catch (err) {
      setError('Server error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Danger Zone Deactivate
  const handleDeactivate = async () => {
    setShowDeactivateModal(false);
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Simulate account deactivation (logout user)
      setTimeout(async () => {
        setLoading(false);
        alert("Your account has been deactivated. You will now be logged out.");
        await logout();
      }, 1500);
    } catch (err) {
      setError('Failed to deactivate account.');
      setLoading(false);
    }
  };

  // Danger Zone Delete
  const handleDeleteAccount = async () => {
    setShowDeleteModal(false);
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/user/${user._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        alert("Your account has been deleted permanently. Thank you for using JobPortal.");
        await logout();
      } else {
        setError(data.message || 'Failed to delete account.');
      }
    } catch (err) {
      setError('Server error occurred while deleting account.');
    } finally {
      setLoading(false);
    }
  };

  // Generate a random avatar mock URL
  const handleSimulateLogoUpload = () => {
    const isCompany = user && user.role === 'Company';
    if (isCompany) {
      const logos = [
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=120&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=120&auto=format&fit=crop&q=60'
      ];
      const randomLogo = logos[Math.floor(Math.random() * logos.length)];
      setProfileForm({ ...profileForm, companyLogo: randomLogo });
    } else {
      const avatars = [
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80'
      ];
      const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
      setProfileForm({ ...profileForm, profilePic: randomAvatar });
    }
    setSuccess('Avatar picture updated! Click Save Changes to store permanently.');
  };

  const isCompany = user && user.role === 'Company';
  const userInitials = profileForm.name ? profileForm.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'U';
  const companyInitials = profileForm.companyName ? profileForm.companyName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'C';

  return (
    <div className="settings-container">
      {/* Settings Header */}
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your account, profile, security, and preferences.</p>
      </div>

      {/* Tabs Menu */}
      <div className="settings-tabs-row">
        <button 
          onClick={() => setActiveTab('general')} 
          className={`settings-tab-btn ${activeTab === 'general' ? 'active' : ''}`}
        >
          General
        </button>
        <button 
          onClick={() => setActiveTab('notifications')} 
          className={`settings-tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
        >
          Notifications
        </button>
        <button 
          onClick={() => setActiveTab('security')} 
          className={`settings-tab-btn ${activeTab === 'security' ? 'active' : ''}`}
        >
          Security
        </button>
      </div>

      {/* Feedback Messages */}
      {error && <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>⚠️ {error}</div>}
      {success && <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>✓ {success}</div>}

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="settings-grid">
          {/* Left Panel: Profile Information */}
          <div>
            <div className="settings-card">
              <h3 className="settings-card-title">
                {isCompany ? '🏢 Company Profile' : '👤 Profile Information'}
              </h3>
              <p className="settings-card-desc">
                Update your details and public information.
              </p>

              {/* Avatar/Logo Uploader Row */}
              <div className="settings-avatar-uploader">
                <div className="settings-avatar-preview">
                  {isCompany ? (
                    profileForm.companyLogo ? <img src={profileForm.companyLogo} alt="Company Logo" /> : <span>{companyInitials}</span>
                  ) : (
                    profileForm.profilePic ? <img src={profileForm.profilePic} alt="Profile Avatar" /> : <span>{userInitials}</span>
                  )}
                </div>
                <div className="settings-avatar-actions">
                  <button type="button" className="btn-upload-sim" onClick={handleSimulateLogoUpload}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>{isCompany ? 'Upload Logo' : 'Upload Avatar'}</span>
                  </button>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>JPG, PNG or GIF. Max size of 1MB.</span>
                </div>
              </div>

              {/* Profile Details Form */}
              <form onSubmit={handleSaveProfile}>
                {isCompany ? (
                  /* Recruiter / Company Fields */
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Company Name</label>
                        <input
                          type="text"
                          name="companyName"
                          className="form-input"
                          value={profileForm.companyName}
                          onChange={handleProfileChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Contact Email</label>
                        <input
                          type="email"
                          name="email"
                          className="form-input"
                          value={profileForm.email}
                          disabled
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Phone Number</label>
                        <input
                          type="text"
                          name="phone"
                          className="form-input"
                          placeholder="e.g. +91 98765 43210"
                          value={profileForm.phone}
                          onChange={handleProfileChange}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Website URL</label>
                        <input
                          type="url"
                          name="companyWebsite"
                          className="form-input"
                          placeholder="https://example.com"
                          value={profileForm.companyWebsite}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Industry</label>
                        <input
                          type="text"
                          name="companyIndustry"
                          className="form-input"
                          value={profileForm.companyIndustry}
                          onChange={handleProfileChange}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Company Size</label>
                        <select
                          name="companySize"
                          className="form-input"
                          value={profileForm.companySize}
                          onChange={handleProfileChange}
                          style={{ appearance: 'auto', background: 'var(--input-bg)' }}
                        >
                          <option value="">Select Size</option>
                          <option value="1 - 10 employees">1 - 10 employees</option>
                          <option value="11 - 50 employees">11 - 50 employees</option>
                          <option value="51 - 200 employees">51 - 200 employees</option>
                          <option value="201 - 500 employees">201 - 500 employees</option>
                          <option value="500+ employees">500+ employees</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Location</label>
                      <input
                        type="text"
                        name="companyLocation"
                        className="form-input"
                        value={profileForm.companyLocation}
                        onChange={handleProfileChange}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">About the Company</label>
                      <textarea
                        name="companyDescription"
                        className="form-input form-textarea"
                        rows={4}
                        value={profileForm.companyDescription}
                        onChange={handleProfileChange}
                      />
                    </div>
                  </>
                ) : (
                  /* Job Seeker Profile Fields */
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                          type="text"
                          name="name"
                          className="form-input"
                          value={profileForm.name}
                          onChange={handleProfileChange}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                          type="email"
                          name="email"
                          className="form-input"
                          value={profileForm.email}
                          disabled
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Phone Number</label>
                        <input
                          type="text"
                          name="phone"
                          className="form-input"
                          placeholder="e.g. +91 98765 43210"
                          value={profileForm.phone}
                          onChange={handleProfileChange}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Professional Title</label>
                        <input
                          type="text"
                          name="title"
                          className="form-input"
                          placeholder="e.g. Full Stack Engineer"
                          value={profileForm.title}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Skills (comma-separated)</label>
                      <input
                        type="text"
                        name="skills"
                        className="form-input"
                        placeholder="React, Node.js, Python"
                        value={profileForm.skills}
                        onChange={handleProfileChange}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Education</label>
                        <input
                          type="text"
                          name="education"
                          className="form-input"
                          value={profileForm.education}
                          onChange={handleProfileChange}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Experience</label>
                        <input
                          type="text"
                          name="experience"
                          className="form-input"
                          value={profileForm.experience}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Current Location</label>
                        <input
                          type="text"
                          name="currentLocation"
                          className="form-input"
                          value={profileForm.currentLocation}
                          onChange={handleProfileChange}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Preferred Location</label>
                        <input
                          type="text"
                          name="preferredLocation"
                          className="form-input"
                          value={profileForm.preferredLocation}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Job Type Preference</label>
                        <select
                          name="jobType"
                          className="form-input"
                          value={profileForm.jobType}
                          onChange={handleProfileChange}
                          style={{ appearance: 'auto', background: 'var(--input-bg)' }}
                        >
                          <option value="">Select Option</option>
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Contract">Contract</option>
                          <option value="Internship">Internship</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Resume Link</label>
                        <input
                          type="text"
                          name="resume"
                          className="form-input"
                          placeholder="Link to Google Drive / Dropbox"
                          value={profileForm.resume}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">GitHub URL</label>
                        <input
                          type="url"
                          name="github"
                          className="form-input"
                          placeholder="https://github.com/username"
                          value={profileForm.github}
                          onChange={handleProfileChange}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">LinkedIn URL</label>
                        <input
                          type="url"
                          name="linkedin"
                          className="form-input"
                          placeholder="https://linkedin.com/in/username"
                          value={profileForm.linkedin}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>
                  </>
                )}

                <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '0.75rem 2rem', marginTop: '1rem' }}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>

          {/* Right Panel: System Preferences */}
          <div>
            <div className="settings-card">
              <h3 className="settings-card-title">⚙️ Preferences</h3>
              <p className="settings-card-desc">
                Customize your localized system dashboard view.
              </p>

              <form onSubmit={handleSavePreferences}>
                <div className="form-group">
                  <label className="form-label">Language</label>
                  <select
                    name="language"
                    className="form-input"
                    value={preferences.language}
                    onChange={handlePrefChange}
                    style={{ appearance: 'auto', background: 'var(--input-bg)' }}
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi (हिंदी)</option>
                    <option value="Spanish">Spanish (Español)</option>
                    <option value="French">French (Français)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Time Zone</label>
                  <select
                    name="timeZone"
                    className="form-input"
                    value={preferences.timeZone}
                    onChange={handlePrefChange}
                    style={{ appearance: 'auto', background: 'var(--input-bg)' }}
                  >
                    <option value="Asia/Kolkata">(GMT+05:30) Asia/Kolkata</option>
                    <option value="UTC">(GMT+00:00) UTC Timezone</option>
                    <option value="America/New_York">(GMT-05:00) EST (New York)</option>
                    <option value="America/Los_Angeles">(GMT-08:00) PST (Los Angeles)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Date Format</label>
                  <select
                    name="dateFormat"
                    className="form-input"
                    value={preferences.dateFormat}
                    onChange={handlePrefChange}
                    style={{ appearance: 'auto', background: 'var(--input-bg)' }}
                  >
                    <option value="DD MMM YYYY">DD MMM YYYY (e.g. 27 Jun 2026)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-06-27)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 06/27/2026)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Currency</label>
                  <select
                    name="currency"
                    className="form-input"
                    value={preferences.currency}
                    onChange={handlePrefChange}
                    style={{ appearance: 'auto', background: 'var(--input-bg)' }}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>

                <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '0.75rem 2rem', marginTop: '1rem', width: '100%' }}>
                  {loading ? 'Saving...' : 'Save Preferences'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>
          <div className="settings-card">
            <h3 className="settings-card-title">✉️ Email Preferences</h3>
            <p className="settings-card-desc">
              Choose how and when you want to receive automated email notifications.
            </p>

            <div className="settings-switch-row">
              <div className="settings-switch-info">
                <span className="settings-switch-title">New job applications</span>
                <span className="settings-switch-desc">Receive email alerts whenever a new seeker applies to your postings.</span>
              </div>
              <label className="settings-switch">
                <input 
                  type="checkbox" 
                  checked={emailPrefs.newJobApplications} 
                  onChange={() => handleEmailPrefsChange('newJobApplications')}
                  disabled={loading}
                />
                <span className="settings-slider"></span>
              </label>
            </div>

            <div className="settings-switch-row">
              <div className="settings-switch-info">
                <span className="settings-switch-title">Application status updates</span>
                <span className="settings-switch-desc">Get notified when a company reviews or changes status of your submissions.</span>
              </div>
              <label className="settings-switch">
                <input 
                  type="checkbox" 
                  checked={emailPrefs.applicationStatusUpdates} 
                  onChange={() => handleEmailPrefsChange('applicationStatusUpdates')}
                  disabled={loading}
                />
                <span className="settings-slider"></span>
              </label>
            </div>

            <div className="settings-switch-row">
              <div className="settings-switch-info">
                <span className="settings-switch-title">Interview scheduling</span>
                <span className="settings-switch-desc">Receive schedules, calendar invites, and changes regarding interviews.</span>
              </div>
              <label className="settings-switch">
                <input 
                  type="checkbox" 
                  checked={emailPrefs.interviewScheduling} 
                  onChange={() => handleEmailPrefsChange('interviewScheduling')}
                  disabled={loading}
                />
                <span className="settings-slider"></span>
              </label>
            </div>

            <div className="settings-switch-row">
              <div className="settings-switch-info">
                <span className="settings-switch-title">Marketing & promotions</span>
                <span className="settings-switch-desc">Stay updated with newsletter posts, offers, and platform update emails.</span>
              </div>
              <label className="settings-switch">
                <input 
                  type="checkbox" 
                  checked={emailPrefs.marketingPromotions} 
                  onChange={() => handleEmailPrefsChange('marketingPromotions')}
                  disabled={loading}
                />
                <span className="settings-slider"></span>
              </label>
            </div>

            <button 
              type="button" 
              onClick={handleSaveNotifications} 
              className="btn-primary" 
              disabled={loading} 
              style={{ padding: '0.75rem 2rem', marginTop: '2rem' }}
            >
              {loading ? 'Saving...' : 'Save Email Preferences'}
            </button>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="settings-grid">
          {/* Left Column: Change Password */}
          <div className="settings-card">
            <h3 className="settings-card-title">🔑 Change Password</h3>
            <p className="settings-card-desc">
              Ensure your account is using a strong password.
            </p>

            <form onSubmit={handleUpdatePassword}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  className="form-input"
                  placeholder="Enter current password"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  placeholder="Enter new password"
                  value={passwordForm.password}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-input"
                  placeholder="Confirm new password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '0.75rem 2rem', marginTop: '1rem' }}>
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          {/* Right Column: Danger Zone */}
          <div className="settings-card danger-zone-card">
            <h3 className="settings-card-title" style={{ color: 'var(--alert-error)' }}>⚠️ Danger Zone</h3>
            <p className="settings-card-desc">
              These actions are irreversible. Please proceed with extreme caution.
            </p>

            <div className="danger-action-row">
              <div className="danger-action-info">
                <span className="danger-action-title">Deactivate Account</span>
                <span className="danger-action-desc">Temporarily deactivate your login and user access.</span>
              </div>
              <button 
                type="button" 
                className="btn-danger-outline" 
                onClick={() => setShowDeactivateModal(true)}
                disabled={loading}
              >
                Deactivate
              </button>
            </div>

            <div className="danger-action-row">
              <div className="danger-action-info">
                <span className="danger-action-title">Delete Account</span>
                <span className="danger-action-desc">Permanently delete your profile and all associated data.</span>
              </div>
              <button 
                type="button" 
                className="btn-danger-filled" 
                onClick={() => setShowDeleteModal(true)}
                disabled={loading}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate Account Modal */}
      {showDeactivateModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 style={{ marginBottom: '1rem', color: '#fff' }}>Deactivate Account?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
              Are you sure you want to deactivate your account? Your listings or applications will remain paused until you reactivate by logging back in.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button className="btn-secondary" onClick={() => setShowDeactivateModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleDeactivate} style={{ background: 'var(--accent-purple)' }}>Deactivate</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 style={{ marginBottom: '1rem', color: 'rgb(239, 68, 68)' }}>Delete Account Permanently?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
              Are you sure you want to delete your account? This will permanently delete your user profile, resumes, company records, and job postings. This action is irreversible.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button className="btn-secondary" onClick={() => setShowDeleteModal(false)}>Cancel</button>
              <button className="btn-danger-filled" onClick={handleDeleteAccount}>Permanently Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
