import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API_BASE_URL } from '../context/AuthContext';

const NotificationsPage = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All'); // 'All' or 'Unread'
  
  const isCompany = user?.role === 'Company';

  // Format date time
  const formatDateTime = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/notification`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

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
    
    if (notif.type === 'NewMessage') {
      navigate('/messages');
    } else if (notif.type === 'NewApplication') {
      navigate(isCompany ? '/applicants' : '/my-applications');
    } else if (['InterviewScheduled', 'Shortlisted', 'Offered', 'Rejected'].includes(notif.type)) {
      navigate(isCompany ? '/applicants' : '/my-applications');
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/notification/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.filter(n => n._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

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
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'Unread') return !n.read;
    return true;
  });

  const getUnreadCount = () => notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'NewApplication': return '💼';
      case 'InterviewScheduled': return '📅';
      case 'Shortlisted': return '⭐';
      case 'Offered': return '🎉';
      case 'Rejected': return '⚠️';
      case 'ProfileViewed': return '👁️';
      default: return '🔔';
    }
  };

  return (
    <div className="notifications-page-container">
      <div className="notifications-page-header">
        <div>
          <h1 className="notifications-page-title">Notifications</h1>
          <p className="notifications-page-subtitle">View and manage all system updates and alerts</p>
        </div>
        {getUnreadCount() > 0 && (
          <button className="notif-page-header-btn" onClick={handleMarkAllRead}>
            Mark All as Read
          </button>
        )}
      </div>

      <div className="notifications-page-tabs">
        <button
          className={`notif-page-tab-btn ${activeTab === 'All' ? 'active' : ''}`}
          onClick={() => setActiveTab('All')}
        >
          All ({notifications.length})
        </button>
        <button
          className={`notif-page-tab-btn ${activeTab === 'Unread' ? 'active' : ''}`}
          onClick={() => setActiveTab('Unread')}
        >
          Unread ({getUnreadCount()})
        </button>
      </div>

      <div className="notifications-page-list-container">
        {loading ? (
          <div className="notif-page-loading">
            <div className="notif-page-spinner"></div>
            <p>Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="notif-page-empty">
            <span>🔔</span>
            <p>No notifications to display.</p>
          </div>
        ) : (
          <div className="notifications-page-list">
            {getStackedNotifications(filteredNotifications).map((notif) => (
              <div
                key={notif._id}
                className={`notif-page-item ${!notif.read ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(notif)}
                style={{ cursor: 'pointer' }}
              >
                <div className="notif-page-item-left">
                  <span className="notif-page-icon">{getNotificationIcon(notif.type)}</span>
                  <div className="notif-page-details">
                    <h3 className="notif-page-item-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                    </h3>
                    <p className="notif-page-item-msg">{notif.message}</p>
                    <span className="notif-page-item-time">{formatDateTime(notif.createdAt)}</span>
                  </div>
                </div>
                <div className="notif-page-item-actions">
                  {!notif.read && <span className="notif-page-unread-indicator"></span>}
                  <button
                    className="notif-page-delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      notif.ids.forEach(id => handleDelete(id, e));
                    }}
                    title="Delete Notification"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
