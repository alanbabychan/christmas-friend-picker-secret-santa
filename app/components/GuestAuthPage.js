'use client';

import Link from 'next/link';
import { useState } from 'react';
import SiteHeader from './SiteHeader';
import { GUEST_USERNAME_STORAGE_KEY } from '@/lib/client-auth';

export default function GuestAuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitAuth(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/guest/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isRegister ? 'register' : 'login',
          username,
          password,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || (isRegister ? 'Could not create your account.' : 'Could not sign in.'));
        return;
      }

      window.localStorage.setItem(GUEST_USERNAME_STORAGE_KEY, result.user.username);
      window.location.assign('/dashboard');
    } catch {
      setError('Unable to connect to the server.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="site-page">
      <SiteHeader hideAuthLink />
      <section className="page-content guest-content login-card">
        <p className="eyebrow">YOUR SECRET SANTA ACCOUNT</p>
        <h1>{isRegister ? 'Create your account' : 'Sign in'}</h1>
        <p>
          Save your draws and return anytime to retrieve participant links.
        </p>
        <form onSubmit={submitAuth} data-analytics-label={isRegister ? 'create_account' : 'sign_in'}>
          <label htmlFor="account-username">Preferred username</label>
          <input
            id="account-username"
            autoComplete="username"
            autoCapitalize="none"
            placeholder="Enter username"
            pattern="[A-Za-z0-9._-]{3,32}"
            title="Enter your username."
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
          <label htmlFor="account-password">Password</label>
          <input
            id="account-password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            placeholder="Enter password"
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {isRegister && (
            <p className="account-hint">
              Usernames must be 3–32 characters. Passwords need at least 8 characters and cannot be
              reset, so remember yours.
            </p>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            data-analytics-label={isRegister ? 'create_account_button' : 'sign_in_button'}
          >
            {isSubmitting
              ? (isRegister ? 'Creating account...' : 'Signing in...')
              : (isRegister ? 'Create account' : 'Sign in')}
          </button>
        </form>
        <p className="account-mode-switch">
          {isRegister ? 'Already have an account?' : 'New here?'}
          <Link className="text-link" href={isRegister ? '/signin' : '/register'}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
}
