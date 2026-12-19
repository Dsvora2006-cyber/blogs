import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import ToastNotification from './components/ToastNotification';
import HomePage from './pages/HomePage';
import PostDetailPage from './pages/PostDetailPage';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const dismissToast = useCallback(() => {
    setToast(null);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback((type, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <ToastNotification toast={toast} onDismiss={dismissToast} />

      <main className="flex-grow-1 pb-5">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                showToast={showToast}
              />
            }
          />
          <Route
            path="/posts/:id"
            element={<PostDetailPage showToast={showToast} />}
          />
          <Route
            path="*"
            element={
              <div className="container py-5 text-center">
                <div className="surface-card p-5 mx-auto" style={{ maxWidth: 520 }}>
                  <h2 className="fw-bold mb-2">404 — Page Not Found</h2>
                  <p className="text-muted mb-4">
                    The page you are looking for does not exist.
                  </p>
                  <Link to="/" className="btn btn-brand rounded-pill px-4">
                    Go to Dashboard
                  </Link>
                </div>
              </div>
            }
          />
        </Routes>
      </main>

      <footer className="app-footer py-3 mt-auto">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span>
            <strong className="text-dark">BlogSphere</strong> — Full Stack MERN Blog Application
          </span>
          <span>Built with React, Bootstrap, Node.js, Express &amp; MongoDB</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
