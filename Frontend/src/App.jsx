import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useUser, useAuth } from '@clerk/clerk-react';
import AppLayout from './layouts/AppLayout';
import Home from './pages/Home';
import BlogDetail from './pages/BlogDetail';
import CreateBlog from './pages/CreateBlog';
import EditBlog from './pages/EditBlog';
import Login from './pages/Login';
import AuthorProfile from './pages/AuthorProfile';
import './App.css';

function App() {
  const [blogs, setBlogs] = useState([]);
  const [user, setUser] = useState(null); // Local MongoDB user profile
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const { isLoaded, isSignedIn, user: clerkUser } = useUser();
  const { getToken, signOut } = useAuth();

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type: "success" });
    }, 4000);
  };

  // Sync Clerk user with MongoDB backend
  useEffect(() => {
    const syncUser = async () => {
      if (isSignedIn && clerkUser) {
        try {
          const clerkToken = await getToken();

          const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
          const response = await fetch(`${backendUrl}/api/users/me`, {
            headers: {
              'Authorization': `Bearer ${clerkToken}`
            }
          });
          const data = await response.json();
          if (response.ok && data.success) {
            setUser(data.user);
          } else {
            console.error("Failed to sync user with backend:", data.message);
          }
        } catch (error) {
          console.error("Error syncing user:", error.message);
        }
      } else {
        setUser(null);
      }
    };

    if (isLoaded) {
      syncUser();
    }
  }, [isSignedIn, clerkUser, isLoaded, getToken]);

  // Fetch blogs from backend API
  const getBlogs = async () => {
    setBlogsLoading(true);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/getblogs`);
      const data = await response.json();
      if (response.ok) {
        setBlogs(data.blog || []);
      } else {
        showToast(data.message || 'Failed to fetch blogs', 'error');
      }
    } catch (error) {
      console.error(error.message);
      showToast('Backend server is offline', 'error');
    } finally {
      setBlogsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getBlogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      setUser(null);
      showToast('Logged out successfully', 'success');
    } catch {
      showToast('Failed to log out', 'error');
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white dark:bg-zinc-950">
        <div className="text-zinc-500 dark:text-zinc-400 font-bold text-lg">Initializing application...</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      {toast.show && (
        <div 
          className={`fixed top-6 right-6 px-6 py-4 border-2 border-black dark:border-white font-bold text-sm z-[1000] shadow-[4px_4px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_rgba(255,255,255,1)] animate-toast ${
            toast.type === 'success' 
              ? 'bg-black text-white dark:bg-white dark:text-black' 
              : 'bg-white text-black dark:bg-black dark:text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
      
      <Routes>
        <Route element={<AppLayout user={user} onLogout={handleLogout} />}>
          {/* Home Route showing all blogs */}
          <Route 
            path="/" 
            element={
              <Home 
                blogs={blogs} 
                blogsLoading={blogsLoading} 
                currentUser={user} 
                onRefresh={getBlogs} 
                showToast={showToast} 
                onUserUpdate={(updatedFields) => setUser(prev => prev ? ({ ...prev, ...updatedFields }) : null)}
              />
            } 
          />
          
          {/* Blog Detail Route */}
          <Route 
            path="/blog/:id" 
            element={
              <BlogDetail 
                blogs={blogs} 
                blogsLoading={blogsLoading} 
                currentUser={user} 
                onRefresh={getBlogs} 
                showToast={showToast} 
                onUserUpdate={(updatedFields) => setUser(prev => prev ? ({ ...prev, ...updatedFields }) : null)}
              />
            } 
          />
          
          {/* Author Profile Route */}
          <Route 
            path="/profile/:userId" 
            element={
              <AuthorProfile 
                currentUser={user} 
                showToast={showToast} 
                onUserUpdate={(updatedFields) => setUser(prev => prev ? ({ ...prev, ...updatedFields }) : null)}
              />
            } 
          />
          
          {/* Create Blog Route showing the form (Protected by auth) */}
          <Route 
            path="/create" 
            element={
              isSignedIn ? (
                <CreateBlog onRefresh={getBlogs} showToast={showToast} />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />

          {/* Edit Blog Route (Protected by auth) */}
          <Route 
            path="/edit/:id" 
            element={
              isSignedIn ? (
                <EditBlog onRefresh={getBlogs} showToast={showToast} />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />

          {/* Login / Register Route */}
          <Route 
            path="/login" 
            element={
              !isSignedIn ? (
                <Login showToast={showToast} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;