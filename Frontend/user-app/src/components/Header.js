import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const Header = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [msgDropdownOpen, setMsgDropdownOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const dropdownRef = useRef(null);
  const isCompany = user?.role === 'Company';

  // Format time ago
  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return '';
    const now = new Date();
    const past = new Date(dateStr);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // Fetch real notifications
  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/notification`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
        const unread = (data.notifications || []).filter(n => !n.read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  }, [token]);

  const fetchConversations = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/message/conversations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setConversations(data);
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
    fetchConversations();
    // Poll notifications every 30 seconds for a dynamic feel
    const interval = setInterval(() => {
        fetchNotifications();
        fetchConversations();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications, fetchConversations]);

  // Mark all as read
  const handleMarkAllRead = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/notification/read-all`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark single or multiple as read
  const handleMarkRead = async (ids) => {
    if (!token) return;
    try {
      const idArray = Array.isArray(ids) ? ids : [ids];
      await Promise.all(idArray.map(id => 
        fetch(`${API_BASE_URL}/notification/${id}/read`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ));
      
      setNotifications(prev =>
        prev.map(n => (idArray.includes(n._id) ? { ...n, read: true } : n))
      );
      setUnreadCount(c => Math.max(0, c - idArray.length));
    } catch (err) {
      console.error(err);
    }
  };

  const getStackedNotifications = (notifs) => {
    const stacked = [];
    notifs.forEach(notif => {
      const existing = stacked.find(s => 
        s.type === notif.type && 
        s.title === notif.title && 
        s.message === notif.message &&
        s.read === notif.read
      );
      if (existing) {
        existing.count = (existing.count || 1) + 1;
        existing.ids.push(notif._id);
      } else {
        stacked.push({ ...notif, count: 1, ids: [notif._id] });
      }
    });
    return stacked;
  };

  const handleNotificationClick = (notif) => {
    handleMarkRead(notif.ids);
    setDropdownOpen(false);
    
    if (notif.type === 'NewMessage') {
      navigate('/messages');
    } else if (notif.type === 'NewApplication') {
      navigate(isCompany ? '/applicants' : '/my-applications');
    } else if (['InterviewScheduled', 'Shortlisted', 'Offered', 'Rejected'].includes(notif.type)) {
      navigate(isCompany ? '/applicants' : '/my-applications');
    }
  };

  // Click outside listener to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
        setMsgDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate('/jobs', { state: { search: searchVal } });
    }
  };

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  // Notification Icon type mapper
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'NewApplication':
        return {
          icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
            </svg>
          ),
          cls: 'notif-icon-application'
        };
      case 'InterviewScheduled':
        return {
          icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          ),
          cls: 'notif-icon-interview'
        };
      case 'Shortlisted':
        return {
          icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
          ),
          cls: 'notif-icon-shortlisted'
        };
      case 'Offered':
        return {
          icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          ),
          cls: 'notif-icon-offered'
        };
      case 'Rejected':
        return {
          icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
          ),
          cls: 'notif-icon-rejected'
        };
      case 'ProfileViewed':
        return {
          icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          ),
          cls: 'notif-icon-viewed'
        };
      default:
        return {
          icon: (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          ),
          cls: 'notif-icon-default'
        };
    }
  };

  return (
    <div className="global-header-row">
      {/* 1. Header Search Bar */}
      <div className="header-search-wrap">
        <form onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="header-search-input"
            placeholder={isCompany ? "Search applicants, jobs..." : "Search for jobs, skills, companies..."}
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
          <svg className="header-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </form>
      </div>

      {/* 2. Header Actions (Bell, Messages, Profile) */}
      <div className="header-right-actions" ref={dropdownRef}>
        {/* Messages Icon */}
        <div className="icon-circle-btn notification-bell-btn" onClick={() => {
            setMsgDropdownOpen(!msgDropdownOpen);
            setDropdownOpen(false);
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          
          {msgDropdownOpen && (
            <div className="notif-dropdown-panel" onClick={(e) => e.stopPropagation()}>
              <div className="notif-dropdown-header">
                <h3>Messages</h3>
              </div>

              <div className="notif-dropdown-list">
                {conversations.length === 0 ? (
                  <div className="notif-empty-state">
                    <span>💬</span>
                    <p>No messages yet</p>
                  </div>
                ) : (
                  conversations.slice(0, 5).map((conv) => {
                    const otherUser = isCompany ? conv.jobSeeker : conv.companyUser;
                    const name = otherUser?.name || otherUser?.companyName || 'Unknown';
                    return (
                      <div
                        key={conv._id}
                        className="notif-dropdown-item"
                        onClick={() => {
                          setMsgDropdownOpen(false);
                          navigate('/messages');
                        }}
                      >
                        <div className="notif-icon-wrapper" style={{background: '#e0f2fe', color: '#0ea5e9'}}>
                          {getInitial(name)}
                        </div>
                        <div className="notif-item-body">
                          <h4 className="notif-item-title">{name}</h4>
                          <p className="notif-item-desc">{conv.lastMessage?.content || 'Started a conversation'}</p>
                          {conv.lastMessage && (
                            <span className="notif-item-time">{formatTimeAgo(conv.lastMessage.createdAt)}</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="notif-dropdown-footer">
                <button
                  className="notif-view-all-btn"
                  onClick={() => {
                    setMsgDropdownOpen(false);
                    navigate('/messages');
                  }}
                >
                  View All Messages
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notifications Icon with Badge */}
        <div className="icon-circle-btn notification-bell-btn" onClick={() => {
            setDropdownOpen(!dropdownOpen);
            setMsgDropdownOpen(false);
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          {unreadCount > 0 && <span className="icon-badge">{unreadCount}</span>}

          {/* Notifications Dropdown Panel (matching the reference image layout) */}
          {dropdownOpen && (
            <div className="notif-dropdown-panel" onClick={(e) => e.stopPropagation()}>
              <div className="notif-dropdown-header">
                <h3>Notifications</h3>
                {unreadCount > 0 && (
                  <button className="notif-mark-read-btn" onClick={handleMarkAllRead}>
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="notif-dropdown-list">
                {notifications.length === 0 ? (
                  <div className="notif-empty-state">
                    <span>🔔</span>
                    <p>No notifications yet</p>
                  </div>
                ) : (
                  getStackedNotifications(notifications).slice(0, 5).map((notif) => {
                    const iconConfig = getNotificationIcon(notif.type);
                    return (
                      <div
                        key={notif._id}
                        className={`notif-dropdown-item ${!notif.read ? 'unread' : ''}`}
                        onClick={() => handleNotificationClick(notif)}
                      >
                        <div className={`notif-icon-wrapper ${iconConfig.cls}`}>
                          {iconConfig.icon}
                        </div>
                        <div className="notif-item-body">
                          <h4 className="notif-item-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {notif.title}
                            {notif.count > 1 && (
                              <span style={{
                                background: 'var(--accent-cyan)',
                                color: '#fff',
                                padding: '1px 6px',
                                borderRadius: '10px',
                                fontSize: '0.7rem',
                                fontWeight: 'bold'
                              }}>
                                {notif.count}
                              </span>
                            )}
                          </h4>
                          <p className="notif-item-desc">{notif.message}</p>
                          <span className="notif-item-time">{formatTimeAgo(notif.createdAt)}</span>
                        </div>
                        {!notif.read && <span className="notif-unread-dot"></span>}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="notif-dropdown-footer">
                <button
                  className="notif-view-all-btn"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/notifications');
                  }}
                >
                  View All Notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill */}
        <div className="profile-avatar-pill" onClick={() => navigate('/settings')}>
          <div className="profile-avatar-img">{getInitial(user?.name)}</div>
          <div className="profile-info">
            <span className="profile-name">{user?.name || 'Recruiter'}</span>
            <span className="profile-role">{isCompany ? 'Recruiter' : 'Job Seeker'}</span>
          </div>
          <span style={{ fontSize: '0.65rem', marginLeft: '0.2rem', opacity: 0.5 }}>▼</span>
        </div>
      </div>
    </div>
  );
};

export default Header;
