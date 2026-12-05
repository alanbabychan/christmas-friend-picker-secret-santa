'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import SiteHeader from '@/app/components/SiteHeader';
import GiftCard from '@/app/components/guest/GiftCard';
import SecretSantaReveal from '@/app/components/guest/SecretSantaReveal';
import { trackAnalyticsEvent } from '@/app/components/Analytics';
import { GUEST_USERNAME_STORAGE_KEY } from '@/lib/client-auth';

const OPENING_SEQUENCE_MS = 1450;
const OWN_GIFT_RESHUFFLE_ERROR = 'That box had your name. The boxes were shuffled, please choose again.';
const OWN_GIFT_RESHUFFLE_MESSAGE = "Oops! 🎁 You almost became your own Secret Santa! We've shuffled the gifts. Pick another one to discover your Christmas friend.";

export default function PickPage() {
  const shouldReduceMotion = useReducedMotion();
  const [id, setId] = useState('');
  const [drawId, setDrawId] = useState('');
  const [greeting, setGreeting] = useState('');
  const [message, setMessage] = useState('');
  const [pickerName, setPickerName] = useState('');
  const [recipient, setRecipient] = useState('');
  const [boxes, setBoxes] = useState([]);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [isInvalidLink, setIsInvalidLink] = useState(false);
  const [isPickingBox, setIsPickingBox] = useState('');
  const [isShuffling, setIsShuffling] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [openedGiftNumber, setOpenedGiftNumber] = useState(null);
  const [shuffleCount, setShuffleCount] = useState(0);
  const [accountUsername, setAccountUsername] = useState('');
  const [accountMessage, setAccountMessage] = useState('');
  useEffect(() => {
    const savedUsername = window.localStorage.getItem(GUEST_USERNAME_STORAGE_KEY);
    if (savedUsername) {
      setAccountUsername(savedUsername);
    }

    checkAccount();

    const params = new URLSearchParams(window.location.search);
    const uniqueId = params.get('id');
    const uniqueDrawId = params.get('drawId');
    if (!uniqueId || !uniqueDrawId) {
      setGreeting('Invalid gift link');
      setMessage('Please use the private participant link for your draw.');
      setIsInvalidLink(true);
      setIsLoadingStatus(false);
      return;
    }

    setId(uniqueId);
    setDrawId(uniqueDrawId);
    checkStatus(uniqueId, uniqueDrawId);
  }, []);

  async function checkAccount() {
    try {
      const response = await fetch('/api/guest/auth');
      if (response.status === 401) {
        window.localStorage.removeItem(GUEST_USERNAME_STORAGE_KEY);
        setAccountUsername('');
        return;
      }

      const data = await response.json();
      if (!response.ok || typeof data.user?.username !== 'string') {
        throw new Error(data.error || 'Could not verify your account.');
      }

      window.localStorage.setItem(GUEST_USERNAME_STORAGE_KEY, data.user.username);
      setAccountUsername(data.user.username);
    } catch {
      setAccountMessage('Could not verify sign-in status. Please refresh and try again.');
    }
  }

  async function signOut() {
    setAccountMessage('');
    try {
      const response = await fetch('/api/guest/auth', { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Could not sign out.');
      }

      window.localStorage.removeItem(GUEST_USERNAME_STORAGE_KEY);
      setAccountUsername('');
    } catch {
      setAccountMessage('Could not sign out. Please try again.');
    }
  }

  async function checkStatus(uniqueId, uniqueDrawId) {
    try {
      const statusUrl = `/api/guest/status?drawId=${encodeURIComponent(uniqueDrawId)}&id=${encodeURIComponent(uniqueId)}`;
      const response = await fetch(statusUrl);
      const data = await response.json();

      if (!response.ok) {
        setIsInvalidLink(response.status === 400 || response.status === 404);
        setIsReady(false);
        setBoxes([]);
        setIsRevealed(false);
        setRecipient('');
        setOpenedGiftNumber(null);
        setGreeting(response.status === 400 || response.status === 404 ? 'Invalid gift link' : 'Unable to load your draw');
        setMessage(data.error || 'Could not validate this link.');
        return null;
      }

      setIsInvalidLink(false);
      setPickerName(data.pickerName);
      setGreeting(`Hello, ${data.pickerName}!`);
      if (data.status === 'picked') {
        setIsReady(false);
        setBoxes([]);
        setMessage('');
        setRecipient(data.recipientName);
        setOpenedGiftNumber(data.giftNumber);
        setIsRevealed(true);
      } else {
        setOpenedGiftNumber(null);
        setIsRevealed(false);
        setMessage('Choose one unopened gift to reveal your Christmas friend.');
        setBoxes(data.boxes);
        setIsReady(true);
      }
      return data;
    } catch {
      setIsInvalidLink(false);
      setIsReady(false);
      setBoxes([]);
      setIsRevealed(false);
      setRecipient('');
      setOpenedGiftNumber(null);
      setGreeting('Connection error');
      setMessage('Could not reach the server. Please try again.');
      return null;
    } finally {
      setIsLoadingStatus(false);
    }
  }

  async function openBox(boxId, giftNumber) {
    if (isPickingBox || !isReady) return;
    const openingStartedAt = Date.now();
    setIsPickingBox(boxId);
    setMessage('Opening your gift...');

    try {
      const response = await fetch('/api/guest/pick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drawId, id, boxId }),
      });
      const data = await response.json();

      if (!response.ok) {
        const latestStatus = await checkStatus(id, drawId);
        if (latestStatus?.status !== 'picked') {
          setMessage(
            data.error === OWN_GIFT_RESHUFFLE_ERROR
              ? OWN_GIFT_RESHUFFLE_MESSAGE
              : data.error || 'That gift box could not be opened. Please choose another.',
          );
        }
        return;
      }

      trackAnalyticsEvent('open_gift');
      const remainingAnimationTime = shouldReduceMotion
        ? 0
        : Math.max(0, OPENING_SEQUENCE_MS - (Date.now() - openingStartedAt));
      if (remainingAnimationTime > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, remainingAnimationTime));
      }
      setIsReady(false);
      setBoxes([]);
      setOpenedGiftNumber(giftNumber);
      setRecipient(data.recipient);
      setIsRevealed(true);
      setIsCelebrating(!shouldReduceMotion);
      setMessage('');
    } catch {
      setMessage('Could not open the gift box. Check your connection and try again.');
    } finally {
      setIsPickingBox('');
    }
  }

  const availableGiftCount = boxes.filter((box) => box.available).length;
  const hasAvailableBoxes = availableGiftCount > 0;

  async function shuffleBoxes() {
    if (isPickingBox || isShuffling || !isReady || availableGiftCount < 2) return;
    setIsShuffling(true);

    try {
      const response = await fetch('/api/guest/shuffle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drawId, id }),
      });
      const data = await response.json();

      if (!response.ok) {
        const latestStatus = await checkStatus(id, drawId);
        if (latestStatus?.status === 'ready') {
          setMessage(data.error || 'Could not shuffle the gift boxes. Please try again.');
        }
        return;
      }

      if (!Array.isArray(data.boxes)) {
        throw new Error('The server returned an invalid gift-box list.');
      }

      trackAnalyticsEvent('shuffle_gifts');
      setShuffleCount((count) => count + 1);
      setBoxes(data.boxes);
    } catch {
      setMessage('Could not shuffle the gift boxes. Check your connection and try again.');
    } finally {
      setIsShuffling(false);
    }
  }

  return (
    <main
      className={`pick-page${isRevealed ? ' has-reveal' : ''}`}
      data-clarity-mask="true"
    >
      <SiteHeader
        username={accountUsername}
        hideAuthLink
        onSignOut={accountUsername ? signOut : undefined}
      />
      <section className={`pick-experience${isRevealed ? ' is-revealed' : ''}${isInvalidLink ? ' is-invalid' : ''}`}>
        {accountMessage && <p className="form-error" role="alert">{accountMessage}</p>}
        {isLoadingStatus ? (
          <div
            className="pick-loading-skeleton"
            role="status"
            aria-live="polite"
            aria-busy="true"
            aria-label="Loading your Secret Santa draw"
          >
            <div className="pick-skeleton-heading" />
            <div className="pick-skeleton-message" />
            <div className="pick-skeleton-toolbar" />
            <div className="pick-skeleton-grid" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <div className="pick-skeleton-box" key={index}>
                  <span className="pick-skeleton-gift" />
                  <span className="pick-skeleton-label" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {isRevealed ? (
              <SecretSantaReveal
                key="secret-santa-reveal"
                pickerName={pickerName}
                recipientName={recipient}
                giftNumber={openedGiftNumber}
                isCelebrating={isCelebrating}
                shouldReduceMotion={shouldReduceMotion}
                onCelebrationComplete={() => setIsCelebrating(false)}
              />
            ) : (
              <motion.div
                className="pick-selection"
                key="gift-selection"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                {isInvalidLink ? (
                  <section className="invalid-link-state" role="alert">
                    <span className="invalid-link-icon" aria-hidden="true">🔗</span>
                    <p className="experience-eyebrow">PRIVATE INVITATION</p>
                    <h1>This gift link isn&apos;t valid</h1>
                    <p className="invalid-link-copy">
                      Check that you opened the complete private link.
                    </p>
                    <p className="invalid-link-help">
                      If it still doesn&apos;t work, ask the draw organizer to send you a new one.
                    </p>
                    <Link className="hero-primary-action" href="/">
                      Back to homepage <span aria-hidden="true">→</span>
                    </Link>
                  </section>
                ) : (
                  <>
                    <header className="pick-selection-heading">
                      <p className="experience-eyebrow">
                        <span className="experience-eyebrow-star" aria-hidden="true">✦</span>
                        {' '}SECRET SANTA{' '}
                        <span className="experience-eyebrow-star" aria-hidden="true">✦</span>
                      </p>
                      <h1>{isReady ? 'Choose your gift' : greeting}</h1>
                      <p
                        className={`pick-selection-copy${!isReady && message ? ' is-error' : ''}`}
                        role={!isReady && message ? 'alert' : undefined}
                        aria-live={isReady ? 'polite' : undefined}
                      >
                        {isReady && message !== OWN_GIFT_RESHUFFLE_MESSAGE
                          ? (
                            <>
                              Hello, <strong className="pick-selection-name">{pickerName}</strong>! {message}
                            </>
                          )
                          : message}
                      </p>
                    </header>

                    {isReady && boxes.length > 0 && (
                      <div className="gift-toolbar">
                        <span className="gift-toolbar-hint">
                          {hasAvailableBoxes ? 'Pick one to reveal your match' : 'No gifts are available to open'}
                        </span>
                        <motion.button
                          className="shuffle-button"
                          type="button"
                          onClick={shuffleBoxes}
                          data-analytics-label="shuffle_gifts"
                          disabled={Boolean(isPickingBox) || isShuffling || availableGiftCount < 2}
                          aria-label={isShuffling ? 'Shuffling gift boxes' : 'Shuffle available gift positions'}
                          whileHover={!shouldReduceMotion ? { y: -2 } : undefined}
                          whileTap={!shouldReduceMotion ? { scale: 0.97 } : undefined}
                        >
                          <motion.span
                            aria-hidden="true"
                            animate={{ rotate: shouldReduceMotion ? 0 : shuffleCount * 360 }}
                            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                          >
                            ↻
                          </motion.span>
                          {isShuffling ? 'Shuffling...' : 'Shuffle gifts'}
                        </motion.button>
                      </div>
                    )}

                    {isReady && (
                      hasAvailableBoxes ? (
                        <motion.div
                          className="gift-grid"
                          role="group"
                          aria-label="Choose an unopened gift"
                          layout={!shouldReduceMotion}
                        >
                          {boxes.map((box) => (
                            <GiftCard
                              key={box.id}
                              box={box}
                              isOpening={isPickingBox === box.id}
                              isBusy={Boolean(isPickingBox) || isShuffling}
                              onOpen={(selectedBox) => openBox(selectedBox.id, selectedBox.number)}
                              shouldReduceMotion={shouldReduceMotion}
                            />
                          ))}
                        </motion.div>
                      ) : (
                        <p className="pick-selection-error" role="alert">
                          No safe gift is available right now. Ask the draw organizer to check the participant list.
                        </p>
                      )
                    )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </section>
    </main>
  );
}
