/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, testConnection } from './lib/firebase';
import { checkIsAdmin, loadSiteConfig, recordPageVisit } from './lib/siteService';
import { DEFAULT_SITE_CONFIG } from './data/defaultSiteConfig';
import { SiteConfig } from './types/site';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OnePageSite } from './components/OnePageSite';
import { AdminDashboard } from './components/AdminDashboard';

function AppContent() {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [viewMode, setViewMode] = useState<'site' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'site'
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ateam_theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('ateam_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  // Startup Firestore connectivity validation + load live CMS config + record public visit
  useEffect(() => {
    let active = true;
    testConnection();
    if (window.location.hash !== '#admin') {
      recordPageVisit();
    }
    loadSiteConfig()
      .then((loaded) => {
        if (active) setConfig(loaded);
      })
      .catch(() => {
        // Fallback silently to DEFAULT_SITE_CONFIG so public homepage never fails to render
      });
    return () => {
      active = false;
    };
  }, []);

  // Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const result = await checkIsAdmin(currentUser);
        setIsAdmin(result.isAdmin);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Sync browser hash #admin navigation
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setViewMode('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenAdmin = () => {
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCloseAdmin = () => {
    setViewMode('site');
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (viewMode === 'admin') {
    return (
      <AdminDashboard
        user={user}
        authReady={authReady}
        isAdmin={isAdmin}
        config={config}
        onConfigSaved={(updated) => setConfig(updated)}
        onCloseAdmin={handleCloseAdmin}
      />
    );
  }

  return (
    <OnePageSite
      config={config}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      onOpenAdmin={handleOpenAdmin}
      isSignedIn={Boolean(user)}
      isAdmin={isAdmin}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
