'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import SiteHeader from '@/app/components/SiteHeader';
import { trackAnalyticsEvent } from '@/app/components/Analytics';
import { GUEST_USERNAME_STORAGE_KEY } from '@/lib/client-auth';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isChecking, setIsChecking] = useState(true);
  const [names, setNames] = useState('');
  const [draws, setDraws] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [deletingDrawId, setDeletingDrawId] = useState('');
  const [renamingDrawId, setRenamingDrawId] = useState('');
  const [drawNameDraft, setDrawNameDraft] = useState('');
  const [savingRenameId, setSavingRenameId] = useState('');
  const [drawError, setDrawError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const response = await fetch('/api/guest/draw');
      const result = await response.json();
      if (response.status === 401) {
        setUser(null);
        setDraws([]);
        router.replace('/signin');
        return;
      }
      if (!response.ok) {
        setError(result.error || 'Could not load your dashboard.');
        return;
      }

      setUser(result.user);
      window.localStorage.setItem(GUEST_USERNAME_STORAGE_KEY, result.user.username);
      setDraws(result.draws);
    } catch {
      setError('Unable to connect to the server.');
    } finally {
      setIsChecking(false);
    }
  }

  async function logout() {
    try {
      const response = await fetch('/api/guest/auth', { method: 'DELETE' });
      if (!response.ok) {
        setError('Could not sign out. Please try again.');
        return;
      }
      setUser(null);
      window.localStorage.removeItem(GUEST_USERNAME_STORAGE_KEY);
      setDraws([]);
      setNames('');
      setMessage('');
      setError('');
      router.replace('/signin');
    } catch {
      setError('Unable to connect to the server.');
    }
  }

  async function createDraw(event) {
    event.preventDefault();
    setError('');
    setMessage('Creating your private guest draw...');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/guest/draw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ names }),
      });
      const result = await response.json();

      if (!response.ok) {
        setMessage('');
        setError(result.error || 'Could not create the guest draw.');
        return;
      }

      setMessage(result.message);
      setDraws((currentDraws) => [result.draw, ...currentDraws]);
      setNames('');
      trackAnalyticsEvent('create_draw', {
        participant_count: result.draw.participants.length,
      });
    } catch {
      setMessage('');
      setError('Unable to connect to the server.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function copyLink(participant) {
    try {
      await navigator.clipboard.writeText(participant.url);
      setCopiedId(participant.id);
      trackAnalyticsEvent('copy_participant_link');
      window.setTimeout(() => setCopiedId(''), 1600);
    } catch {
      setError('Could not copy the link. Select and copy it manually.');
    }
  }

  async function deleteDraw(draw) {
    const confirmed = window.confirm(
      `Delete this draw and all ${draw.participants.length} participant links? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDrawError('');
    setDeletingDrawId(draw.id);
    try {
      const response = await fetch('/api/guest/draw', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drawId: draw.id }),
      });
      const result = await response.json();
      if (!response.ok) {
        setDrawError(result.error || 'Could not delete this saved draw.');
        return;
      }

      setDraws((currentDraws) => currentDraws.filter((currentDraw) => currentDraw.id !== draw.id));
    } catch {
      setDrawError('Unable to connect to the server. The draw was not deleted.');
    } finally {
      setDeletingDrawId('');
    }
  }

  function startRenameDraw(draw) {
    setDrawError('');
    setDrawNameDraft(draw.name || 'Guest draw');
    setRenamingDrawId(draw.id);
  }

  function cancelRenameDraw() {
    setRenamingDrawId('');
    setDrawNameDraft('');
  }

  async function renameDraw(event, draw) {
    event.preventDefault();
    const name = drawNameDraft.trim();
    if (!name || name.length > 60) {
      setDrawError('Draw names must be between 1 and 60 characters.');
      return;
    }

    setDrawError('');
    setSavingRenameId(draw.id);
    try {
      const response = await fetch('/api/guest/draw', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drawId: draw.id, name }),
      });
      const result = await response.json();
      if (!response.ok) {
        setDrawError(result.error || 'Could not rename this saved draw.');
        return;
      }

      setDraws((currentDraws) => currentDraws.map((currentDraw) => (
        currentDraw.id === draw.id
          ? { ...currentDraw, name: result.draw.name }
          : currentDraw
      )));
      cancelRenameDraw();
    } catch {
      setDrawError('Unable to connect to the server. The draw name was not changed.');
    } finally {
      setSavingRenameId('');
    }
  }

  if (isChecking) {
    return (
      <main className="site-page">
        <SiteHeader />
        <section
          className="page-content guest-dashboard guest-content dashboard-skeleton"
          role="status"
          aria-busy="true"
          aria-label="Loading your dashboard"
        >
          <header className="dashboard-header dashboard-welcome">
            <div className="dashboard-skeleton-welcome">
              <span className="dashboard-skeleton-block dashboard-skeleton-eyebrow" />
              <span className="dashboard-skeleton-block dashboard-skeleton-title" />
              <span className="dashboard-skeleton-block dashboard-skeleton-copy" />
            </div>
            <span className="dashboard-skeleton-block dashboard-skeleton-button" />
          </header>

          <section className="dashboard-stats" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <article className="dashboard-stat-card" key={index}>
                <span className="dashboard-skeleton-block dashboard-skeleton-stat-label" />
                <span className="dashboard-skeleton-block dashboard-skeleton-stat-value" />
              </article>
            ))}
          </section>

          <div className="dashboard-workspace">
            <section className="dashboard-panel create-draw-panel" aria-hidden="true">
              <div className="dashboard-skeleton-intro">
                <span className="dashboard-skeleton-block dashboard-skeleton-eyebrow" />
                <span className="dashboard-skeleton-block dashboard-skeleton-section-title" />
                <span className="dashboard-skeleton-block dashboard-skeleton-copy" />
                <span className="dashboard-skeleton-block dashboard-skeleton-copy dashboard-skeleton-copy-short" />
              </div>
              <div className="dashboard-skeleton-form">
                <span className="dashboard-skeleton-block dashboard-skeleton-form-label" />
                <div className="dashboard-skeleton-controls">
                  <span className="dashboard-skeleton-block dashboard-skeleton-textarea" />
                  <span className="dashboard-skeleton-block dashboard-skeleton-submit" />
                </div>
              </div>
            </section>

            <section className="dashboard-panel saved-draws-panel" aria-hidden="true">
              <div className="employee-heading">
                <div className="dashboard-skeleton-saved-heading">
                  <span className="dashboard-skeleton-block dashboard-skeleton-eyebrow" />
                  <span className="dashboard-skeleton-block dashboard-skeleton-section-title" />
                </div>
                <span className="dashboard-skeleton-block dashboard-skeleton-count" />
              </div>
              <div className="saved-draw-list">
                {Array.from({ length: 2 }, (_, index) => (
                  <article className="saved-draw dashboard-skeleton-saved-draw" key={index}>
                    <span className="dashboard-skeleton-block dashboard-skeleton-draw-title" />
                    <span className="dashboard-skeleton-block dashboard-skeleton-draw-meta" />
                    <span className="dashboard-skeleton-block dashboard-skeleton-disclosure" />
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="site-page">
        <SiteHeader />
        <section className="page-content guest-content">
          <p className="form-error" role="alert">{error || 'Redirecting to sign in...'}</p>
        </section>
      </main>
    );
  }

  const totalParticipants = draws.reduce((total, draw) => total + draw.participants.length, 0);
  const completedPicks = draws.reduce(
    (total, draw) => total + draw.participants.filter((participant) => participant.hasPicked).length,
    0,
  );
  const pendingPicks = totalParticipants - completedPicks;

  return (
    <main className="site-page">
      <SiteHeader username={user.username} />
      <section className="page-content guest-dashboard guest-content">
        <header className="dashboard-header dashboard-welcome">
          <div>
            <p className="eyebrow">YOUR SECRET SANTA SPACE</p>
            <h1>Welcome back, {user.username}</h1>
            <p>Your draws and participant links are saved here, ready whenever you need them.</p>
          </div>
          <button className="button-secondary" type="button" onClick={logout} data-analytics-label="dashboard_sign_out">Sign out</button>
        </header>

        <section className="dashboard-stats" aria-label="Draw statistics">
          <article className="dashboard-stat-card">
            <span>Saved draws</span>
            <strong>{draws.length}</strong>
          </article>
          <article className="dashboard-stat-card">
            <span>Participants</span>
            <strong>{totalParticipants}</strong>
          </article>
          <article className="dashboard-stat-card">
            <span>Picks completed</span>
            <strong>{completedPicks}</strong>
          </article>
          <article className="dashboard-stat-card">
            <span>Awaiting pick</span>
            <strong>{pendingPicks}</strong>
          </article>
        </section>

        <div className="dashboard-workspace">
          <section className="dashboard-panel create-draw-panel">
            <div className="create-draw-intro">
              <p className="eyebrow">START SOMETHING NEW</p>
              <h2>Create a guest draw</h2>
              <p>Enter 2–100 unique participant names, one per line. Each person gets one private link.</p>
            </div>
            <form className="create-draw-form" onSubmit={createDraw} data-analytics-label="create_guest_draw">
              <label htmlFor="guest-names">Participant names</label>
              <div className="create-draw-controls">
                <textarea
                  id="guest-names"
                  value={names}
                  onChange={(event) => setNames(event.target.value)}
                  required
                />
                <button type="submit" disabled={isSubmitting} data-analytics-label="create_guest_draw_button">
                  {isSubmitting ? 'Creating draw...' : 'Create guest draw'}
                </button>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              {message && <p className="form-success" role="status">{message}</p>}
            </form>
          </section>

          <section className="dashboard-panel saved-draws-panel">
            <div className="employee-heading">
              <div>
                <p className="eyebrow">YOUR COLLECTION</p>
                <h2>Saved draws</h2>
              </div>
              <span className="employee-count">{draws.length}</span>
            </div>
            {drawError && <p className="form-error" role="alert">{drawError}</p>}
            {draws.length === 0 ? (
              <p>No draws yet. Create one above; its links will stay in this account.</p>
            ) : (
              <div className="saved-draw-list">
                {draws.map((draw) => (
                  <article className="saved-draw" key={draw.id}>
                    <div className="saved-draw-heading">
                      <div>
                        {renamingDrawId === draw.id ? (
                          <form
                            className="rename-draw-form"
                            data-analytics-label="rename_draw"
                            onSubmit={(event) => renameDraw(event, draw)}
                          >
                            <input
                              aria-label="Draw name"
                              autoFocus
                              data-analytics-label="draw_name_field"
                              maxLength={60}
                              onChange={(event) => setDrawNameDraft(event.target.value)}
                              placeholder="Enter draw name"
                              required
                              value={drawNameDraft}
                            />
                            <button type="submit" disabled={savingRenameId === draw.id}>
                              {savingRenameId === draw.id ? 'Saving...' : 'Save'}
                            </button>
                            <button
                              type="button"
                              onClick={cancelRenameDraw}
                              disabled={savingRenameId === draw.id}
                              data-analytics-label="cancel_rename_draw"
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <>
                            <h3>{draw.name || 'Guest draw'}</h3>
                            <span>
                              {new Date(draw.createdAt).toLocaleString()} · {draw.participants.length} participants
                            </span>
                          </>
                        )}
                      </div>
                      {renamingDrawId !== draw.id && (
                        <button
                          className="rename-draw-button"
                          type="button"
                          onClick={() => startRenameDraw(draw)}
                          disabled={Boolean(savingRenameId || deletingDrawId)}
                          data-analytics-label="start_rename_draw"
                        >
                          Rename
                        </button>
                      )}
                      <button
                        className="delete-draw-button"
                        type="button"
                        onClick={() => deleteDraw(draw)}
                        disabled={Boolean(deletingDrawId || savingRenameId)}
                        data-analytics-label="delete_draw"
                      >
                        {deletingDrawId === draw.id ? 'Deleting...' : 'Delete draw'}
                      </button>
                    </div>
                    <details className="participants-disclosure">
                      <summary data-analytics-label="participant_links_disclosure">
                        <span>Participant links</span>
                        <span className="disclosure-count">{draw.participants.length}</span>
                      </summary>
                      <ul className="employee-list">
                        {draw.participants.map((participant) => (
                          <li className="employee-row" key={participant.id}>
                            <div className="employee-info">
                              <strong>{participant.name}</strong>
                              <span className={`pick-status${participant.hasPicked ? ' is-picked' : ''}`}>
                                {participant.hasPicked ? 'Picked' : 'Not picked'}
                              </span>
                              <a href={participant.url} target="_blank" rel="noreferrer" title={participant.url} data-analytics-label="open_participant_link">
                                Open private link
                              </a>
                            </div>
                            <button
                              className="copy-button"
                              type="button"
                              onClick={() => copyLink(participant)}
                              data-analytics-label="copy_participant_link"
                            >
                              {copiedId === participant.id ? 'Copied' : 'Copy link'}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
