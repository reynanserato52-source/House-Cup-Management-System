import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './Login';
import Register from './Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Houses from './pages/Houses';
import HouseDetail from './pages/HouseDetail';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Games from './pages/Games';
import GameDetail from './pages/GameDetail';
import News from './pages/News';
import AdminUsers from './pages/admin/Users';
import AdminHouses from './pages/admin/Houses';
import AdminEvents from './pages/admin/Events';
import AdminGames from './pages/admin/Games';
import AdminNews from './pages/admin/News';
import AdminScores from './pages/admin/Scores';
import HouseDashboard from './pages/house/HouseDashboard';
import HouseMeister from './pages/house/HouseMeister';
import Layout from './components/Layout';

// Protected Route component
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Public Route (redirect if logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="houses" element={<Houses />} />
        <Route path="houses/:id" element={<HouseDetail />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:id" element={<EventDetail />} />
        <Route path="games" element={<Games />} />
        <Route path="games/:id" element={<GameDetail />} />
        <Route path="news" element={<News />} />

        {/* Admin Routes - accessible by admin and houseMeister */}
        <Route
          path="admin/users"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/houses"
          element={
            <ProtectedRoute roles={['admin', 'houseMeister']}>
              <AdminHouses />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/events"
          element={
            <ProtectedRoute roles={['admin', 'houseMeister']}>
              <AdminEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/games"
          element={
            <ProtectedRoute roles={['admin', 'houseMeister']}>
              <AdminGames />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/news"
          element={
            <ProtectedRoute roles={['admin', 'houseMeister']}>
              <AdminNews />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/scores"
          element={
            <ProtectedRoute roles={['admin', 'houseMeister']}>
              <AdminScores />
            </ProtectedRoute>
          }
        />
        <Route
          path="house-meister"
          element={
            <ProtectedRoute roles={['houseMeister']}>
              <HouseMeister />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
