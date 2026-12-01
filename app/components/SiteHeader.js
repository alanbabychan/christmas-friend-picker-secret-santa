'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import { GUEST_USERNAME_STORAGE_KEY } from '@/lib/client-auth';

export default function SiteHeader({
  username,
  hideAuthLink = false,
  onSignOut,
  checkAuth = false,
}) {
  const [theme, setTheme] = useState('dark');
  const [sessionUsername, setSessionUsername] = useState('');
  const [isCheckingAuth, setIsCheckingAuth] = useState(checkAuth && !username);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    };
    const observer = new MutationObserver(syncTheme);

    syncTheme();
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!checkAuth || username || hideAuthLink) return;

    let isActive = true;
    async function loadSession() {
      try {
        const response = await fetch('/api/guest/auth');
        if (response.status === 401) {
          window.localStorage.removeItem(GUEST_USERNAME_STORAGE_KEY);
          return;
        }

        const result = await response.json();
        if (!response.ok || typeof result.user?.username !== 'string') {
          throw new Error(result.error || 'Could not verify your account.');
        }

        window.localStorage.setItem(GUEST_USERNAME_STORAGE_KEY, result.user.username);
        if (isActive) setSessionUsername(result.user.username);
      } catch {
        if (isActive) setAuthError('Could not verify sign-in status.');
      } finally {
        if (isActive) setIsCheckingAuth(false);
      }
    }

    loadSession();
    return () => {
      isActive = false;
    };
  }, [checkAuth, hideAuthLink, username]);

  async function handleSignOut() {
    if (onSignOut) {
      onSignOut();
      return;
    }

    try {
      const response = await fetch('/api/guest/auth', { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not sign out.');
      window.localStorage.removeItem(GUEST_USERNAME_STORAGE_KEY);
      setSessionUsername('');
      setAuthError('');
    } catch {
      setAuthError('Could not sign out. Please try again.');
    }
  }

  const activeUsername = username || sessionUsername;

  return (
    <header className="site-header">
      <div className="brand-lockup">
        <Link
          className="brand-mark-link"
          href="/"
          aria-label="Secret Santa home"
        >
          <Image
            className="brand-icon"
            src={theme === 'dark' ? '/logo-dark-transparent.png' : '/logo-light-transparent.png'}
            alt=""
            aria-hidden="true"
            width={58}
            height={58}
            priority
          />
        </Link>
        <div className="brand-copy">
          <Link className="brand-title-link" href="/">
            Secret Santa
          </Link>
          <small className="brand-credit">
            by{' '}
            <a href="https://alanbabychan.online" target="_blank" rel="noopener noreferrer">
              Alan Babychan
            </a>
          </small>
        </div>
      </div>
      <nav className="site-actions" aria-label="Main navigation">
        {!hideAuthLink && (activeUsername && onSignOut ? (
          <button className="guest-nav-link" type="button" onClick={handleSignOut}>
            Sign out
          </button>
        ) : (!isCheckingAuth || username) ? (
          <Link
            className="guest-nav-link"
            href={activeUsername ? '/dashboard' : '/signin'}
            aria-label={activeUsername ? 'Open dashboard' : 'Sign in or register'}
          >
            {activeUsername || 'Sign in / Register'}
          </Link>
        ) : null)}
        <ThemeToggle />
        {authError && <span className="site-auth-error" role="alert">{authError}</span>}
      </nav>
    </header>
  );
}
