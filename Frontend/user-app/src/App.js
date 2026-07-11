import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import JobSeekers from './pages/JobSeekers';
import Applicants from './pages/Applicants';
import NotificationsPage from './pages/NotificationsPage';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import PostJob from './pages/PostJob';
import Companies from './pages/Companies';
import CompanyDetail from './pages/CompanyDetail';
import MyJobs from './pages/MyJobs';
import MyApplications from './pages/MyApplications';
import Settings from './pages/Settings';
import Messages from './pages/Messages';
import OAuthCallback from './pages/OAuthCallback';
import { useAuth } from './context/AuthContext';
import { SocketProvider } from './contexts/SocketContext';

// Inner layout that has access to auth context
const AppLayout = () => {
  const { user } = useAuth();

  return (
    <div className="app-container">
      {/* Show top navbar only when NOT logged in */}
      {!user && <Navbar />}

      <div className="app-body">
        {/* Show sidebar only when logged in */}
        {user && <Sidebar />}

        <main className={`main-content ${user ? 'main-with-sidebar' : ''}`}>
          {user && <Header />}
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/auth/github/callback" element={<OAuthCallback provider="github" />} />
            <Route path="/auth/linkedin/callback" element={<OAuthCallback provider="linkedin" />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/job-seekers" element={<JobSeekers />} />
              <Route path="/applicants" element={<Applicants />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetail />} />
              <Route path="/post-job" element={<PostJob />} />
              <Route path="/companies" element={<Companies />} />
              <Route path="/companies/:id" element={<CompanyDetail />} />
              <Route path="/my-jobs" element={<MyJobs />} />
              <Route path="/my-applications" element={<MyApplications />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            {/* Redirects */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
