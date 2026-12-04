'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const STORAGE_KEY = 'secret-santa-theme';

export default function ThemeToggle() {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY);
    const initialTheme = savedTheme === 'light' ? 'light' : 'dark';
    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      data-analytics-label="theme_toggle"
      onClick={toggleTheme}
      aria-pressed={theme === 'dark'}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <span className="theme-toggle-options" aria-hidden="true">
        <span className={`theme-toggle-option ${theme === 'light' ? 'is-active' : ''}`}>
          {theme === 'light' && (
            <motion.span
              className="theme-toggle-indicator"
              layoutId="theme-toggle-indicator"
              transition={{ type: 'spring', stiffness: 480, damping: 34 }}
            />
          )}
          <span className="theme-toggle-icon">☀</span>
          <span className="theme-toggle-label">Light</span>
        </span>
        <span className={`theme-toggle-option ${theme === 'dark' ? 'is-active' : ''}`}>
          {theme === 'dark' && (
            <motion.span
              className="theme-toggle-indicator"
              layoutId="theme-toggle-indicator"
              transition={{ type: 'spring', stiffness: 480, damping: 34 }}
            />
          )}
          <span className="theme-toggle-icon">☾</span>
          <span className="theme-toggle-label">Dark</span>
        </span>
      </span>
    </button>
  );
}
