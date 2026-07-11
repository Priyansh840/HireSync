import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../context/AuthContext';
import { Search, Send, Check, CheckCheck, MoreVertical, Phone, Video, Info, X, MapPin, Mail, Briefcase, Paperclip, Smile, Image as ImageIcon, Download, FileText, Ban } from 'lucide-react';
import '../styles/Messages.css';

const Messages = () => {
    const { socket } = useSocket();
    const { user, token } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [showInfo, setShowInfo] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const messagesEndRef = useRef(null);
    
    // Fetch conversations
    useEffect(() => {
        fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:9000'}/message/conversations`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(data => setConversations(data || []))
        .catch(err => console.error(err));
    }, [token]);

    // Fetch active conversation messages
    useEffect(() => {
        if (activeConversation) {
            fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:9000'}/message/${activeConversation._id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            .then(res => res.json())
            .then(data => {
                setMessages(data || []);
                scrollToBottom();
            })
            .catch(err => console.error(err));
        }
    }, [activeConversation, token]);

    // Socket listeners
    useEffect(() => {
        if (socket) {
            socket.on('receiveMessage', (message) => {
                if (activeConversation && message.conversationId === activeConversation._id) {
                    setMessages(prev => [...prev, message]);
                    scrollToBottom();
                }
                
                setConversations(prev => {
                    const exists = prev.find(c => c._id === message.conversationId);
                    let updated;
                    if (exists) {
                        updated = prev.map(conv => {
                            if (conv._id === message.conversationId) {
                                return { ...conv, lastMessage: message };
                            }
                            return conv;
                        });
                    } else {
                        fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:9000'}/message/conversations`, {
                            headers: { 'Authorization': `Bearer ${token}` }
                        })
                        .then(res => res.json())
                        .then(data => setConversations(data || []));
                        return prev;
                    }
                    return updated.sort((a, b) => new Date(b.lastMessage?.createdAt || 0) - new Date(a.lastMessage?.createdAt || 0));
                });
            });
        }
        return () => {
            if (socket) {
                socket.off('receiveMessage');
            }
        };
    }, [socket, activeConversation, token]);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeConversation) return;

        const isJobSeeker = user.role.toLowerCase() === 'jobseeker';
        const receiverId = isJobSeeker ? activeConversation.companyUser._id : activeConversation.jobSeeker._id;

        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:9000'}/message/send`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    receiverId,
                    content: newMessage
                })
            });

            if (response.ok) {
                const message = await response.json();
                setMessages(prev => [...prev, message]);
                setNewMessage('');
                scrollToBottom();
                
                setConversations(prev => {
                    const updated = prev.map(conv => {
                        if (conv._id === activeConversation._id) {
                            return { ...conv, lastMessage: message };
                        }
                        return conv;
                    });
                    return updated;
                });
            } else {
                const errorData = await response.json();
                alert(errorData.message || 'Error sending message');
            }
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const handleDeleteChat = async (deleteForEveryone) => {
        if (!window.confirm(`Are you sure you want to delete this chat${deleteForEveryone ? ' for everyone' : ' for yourself'}?`)) return;

        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:9000'}/message/conversations/${activeConversation._id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ deleteForEveryone })
            });

            if (response.ok) {
                setConversations(prev => prev.filter(c => c._id !== activeConversation._id));
                setActiveConversation(null);
                setMessages([]);
                setShowMenu(false);
                setShowInfo(false);
            } else {
                const err = await response.json();
                alert(err.message || 'Error deleting chat');
            }
        } catch (error) {
            console.error('Error deleting chat:', error);
        }
    };

    const getInitials = (name) => name ? name.charAt(0).toUpperCase() : '?';

    const getAvatarUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return `${process.env.REACT_APP_API_URL || 'http://localhost:9000'}${url}`;
    };

    // Helper to group messages by date
    const groupMessagesByDate = (msgs) => {
        const groups = {};
        msgs.forEach(msg => {
            const date = new Date(msg.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            if (!groups[date]) groups[date] = [];
            groups[date].push(msg);
        });
        return groups;
    };

    const groupedMessages = groupMessagesByDate(messages);
    const isJobSeeker = user?.role?.toLowerCase() === 'jobseeker';
    const activeOtherUser = activeConversation ? (isJobSeeker ? activeConversation.companyUser : activeConversation.jobSeeker) : null;
    const activeOtherName = activeOtherUser?.name || activeOtherUser?.companyName || 'Unknown';

    return (
        <div className="messages-container">
            {/* Sidebar */}
            <div className="messages-sidebar">
                <div className="messages-header">
                    <h2>Messages</h2>
                    <div className="search-bar">
                        <Search size={18} />
                        <input type="text" placeholder="Search messages..." />
                    </div>
                </div>
                <div className="conversation-list">
                    {conversations && conversations.length > 0 ? conversations.map(conv => {
                        const otherUser = isJobSeeker ? conv.companyUser : conv.jobSeeker;
                        const otherName = otherUser?.name || otherUser?.companyName || 'Unknown';
                        
                        return (
                            <div 
                                key={conv._id} 
                                className={`conversation-item ${activeConversation?._id === conv._id ? 'active' : ''}`}
                                onClick={() => setActiveConversation(conv)}
                            >
                                <div className="avatar">
                                    {otherUser?.profilePic || otherUser?.profilePhoto ? (
                                        <img src={getAvatarUrl(otherUser.profilePic || otherUser.profilePhoto)} alt={otherName} />
                                    ) : (
                                        <div className="avatar-placeholder">{getInitials(otherName)}</div>
                                    )}
                                    <span className="status-dot online"></span>
                                </div>
                                <div className="conversation-info">
                                    <div className="conv-top">
                                        <h4>{otherName}</h4>
                                        {conv.lastMessage && (
                                            <span className="time">
                                                {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        )}
                                    </div>
                                    <div className="conv-bottom">
                                        <p>{conv.lastMessage?.content || 'Start a conversation'}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    }) : (
                        <div style={{padding: '20px', textAlign: 'center', color: '#999'}}>No conversations yet</div>
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className={`messages-main ${showInfo ? 'shrink' : ''}`}>
                {activeConversation ? (
                    <>
                        <div className="chat-header">
                            <div className="chat-user-info" onClick={() => setShowInfo(!showInfo)} style={{ cursor: 'pointer' }}>
                                <div className="avatar">
                                    { activeOtherUser?.profilePic ? (
                                        <img src={getAvatarUrl(activeOtherUser.profilePic)} alt="Avatar" />
                                    ) : (
                                        <div className="avatar-placeholder">
                                            {getInitials(activeOtherName)}
                                        </div>
                                    )}
                                    <span className="status-dot online"></span>
                                </div>
                                <div>
                                    <h3>{activeOtherName}</h3>
                                    <span className="status">Online</span>
                                </div>
                            </div>
                            <div className="chat-header-actions">
                                <button className="icon-btn"><Phone size={20} /></button>
                                <button className="icon-btn"><Video size={20} /></button>
                                <button className={`icon-btn ${showInfo ? 'active' : ''}`} onClick={() => setShowInfo(!showInfo)}><Info size={20} /></button>
                                <div className="dropdown-container">
                                    <button className="icon-btn" onClick={() => setShowMenu(!showMenu)}>
                                        <MoreVertical size={20} />
                                    </button>
                                    {showMenu && (
                                        <div className="chat-menu-dropdown">
                                            <button onClick={() => handleDeleteChat(false)}>Delete for me</button>
                                            <button onClick={() => handleDeleteChat(true)}>Delete for everyone</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="chat-messages" onClick={() => setShowMenu(false)}>
                            {Object.keys(groupedMessages).map(date => (
                                <React.Fragment key={date}>
                                    <div className="date-separator">
                                        <span>{date}</span>
                                    </div>
                                    {groupedMessages[date].map((msg, index, arr) => {
                                        const isMine = msg.sender === (user._id || user.id);
                                        
                                        return (
                                            <div key={msg._id} className={`message-wrapper ${isMine ? 'mine' : 'theirs'}`}>
                                                {!isMine && (
                                                    <div className="msg-avatar">
                                                        {activeOtherUser?.profilePic ? 
                                                            <img src={getAvatarUrl(activeOtherUser.profilePic)} alt="Avatar" /> :
                                                            <div className="avatar-placeholder small">{getInitials(activeOtherName)}</div>
                                                        }
                                                    </div>
                                                )}
                                                <div className="message-bubble">
                                                    <div className="message-content">{msg.content}</div>
                                                    <div className="message-meta">
                                                        <span className="time">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        {isMine && (
                                                            <span className="read-receipt">
                                                                {msg.read ? <CheckCheck size={14} className="read" /> : <Check size={14} />}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </React.Fragment>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="chat-input-area" onClick={() => setShowMenu(false)}>
                            <form onSubmit={handleSendMessage} className="chat-input-wrapper">
                                <button type="button" className="icon-btn attach"><Paperclip size={20} /></button>
                                <input 
                                    type="text" 
                                    placeholder="Type a message..." 
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                                <button type="button" className="icon-btn emoji"><Smile size={20} /></button>
                                <button type="button" className="icon-btn gif"><b>GIF</b></button>
                                <button type="submit" className="send-btn" disabled={!newMessage.trim()}>
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="no-chat-selected">
                        <div className="no-chat-icon">
                            <Send size={48} />
                        </div>
                        <h2>Your Messages</h2>
                        <p>Select a conversation from the sidebar to start chatting.</p>
                    </div>
                )}
            </div>

            {/* Right Info Sidebar */}
            {activeConversation && showInfo && (
                <div className="messages-info-sidebar">
                    <div className="info-header">
                        <h3>{isJobSeeker ? 'Company Info' : 'Job Seeker Info'}</h3>
                        <button className="icon-btn" onClick={() => setShowInfo(false)}><X size={20} /></button>
                    </div>
                    
                    <div className="info-profile">
                        <div className="avatar large">
                            { activeOtherUser?.profilePic ? (
                                <img src={getAvatarUrl(activeOtherUser.profilePic)} alt="Avatar" />
                            ) : (
                                <div className="avatar-placeholder">{getInitials(activeOtherName)}</div>
                            )}
                            <span className="status-dot online"></span>
                        </div>
                        <h2>{activeOtherName}</h2>
                        <span className="status-text"><span className="dot"></span> Active now</span>
                        <button className="view-profile-btn">View Profile</button>
                    </div>

                    <div className="info-section">
                        <h4>About</h4>
                        <div className="info-item">
                            <Mail size={16} />
                            <span>{activeOtherUser?.email || 'Not provided'}</span>
                        </div>
                        <div className="info-item">
                            <Phone size={16} />
                            <span>{activeOtherUser?.phone || 'Not provided'}</span>
                        </div>
                        <div className="info-item">
                            <MapPin size={16} />
                            <span>{activeOtherUser?.location || 'Location unknown'}</span>
                        </div>
                    </div>

                    {!isJobSeeker && (
                        <div className="info-section">
                            <h4>Job / Position</h4>
                            <div className="info-job-card">
                                <div className="job-icon"><Briefcase size={20} /></div>
                                <div>
                                    <h5>Job Seeker</h5>
                                    <span>Candidate</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="info-section">
                        <h4>Actions</h4>
                        <button className="action-btn"><Info size={16} /> View Profile</button>
                        {!isJobSeeker && <button className="action-btn"><FileText size={16} /> View Application</button>}
                        <button className="action-btn danger"><Ban size={16} /> Block User</button>
                    </div>

                    <div className="info-section">
                        <h4>Shared Files</h4>
                        <div className="shared-file-item">
                            <div className="file-info">
                                <div className="file-icon pdf">PDF</div>
                                <div>
                                    <p>Resume.pdf</p>
                                    <span>2.4 MB</span>
                                </div>
                            </div>
                            <button className="icon-btn"><Download size={16} /></button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Messages;
