import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './components/StoreContext';
import PublicLayout from './components/PublicLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProductsPage from './pages/ProductsPage';
import ProcessPage from './pages/ProcessPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './admin/AdminPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return true;
        }
        return false;
      };
      if (!tryScroll()) {
        const timer = setTimeout(tryScroll, 80);
        return () => clearTimeout(timer);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    return undefined;
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/process" element={<ProcessPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Legacy static URL compatibility redirects */}
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/about.html" element={<Navigate to="/about" replace />} />
            <Route path="/products.html" element={<Navigate to="/products" replace />} />
            <Route path="/process.html" element={<Navigate to="/process" replace />} />
            <Route path="/contact.html" element={<Navigate to="/contact" replace />} />
          </Route>

          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/" element={<AdminPage />} />
          <Route path="/admin/index.html" element={<Navigate to="/admin" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
