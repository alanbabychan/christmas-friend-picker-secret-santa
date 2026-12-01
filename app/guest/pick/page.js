'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import SiteHeader from '@/app/components/SiteHeader';
import { GUEST_USERNAME_STORAGE_KEY } from '@/lib/client-auth';

function GiftArt({ isOpening, isOpened, shouldReduceMotion }) {
  return (
    <motion.span
      className="gift-art"
      aria-hidden="true"
      animate={
        isOpening && !shouldReduceMotion
          ? { y: [0, -4, 0], scale: [1, 1.14, 1.05], rotate: [0, -5, 0] }
          : undefined
      }
      transition={{ duration: 0.75 }}
    >
      <span className="gift-body">
        <span className="gift-body-ribbon" />
      </span>
      <motion.span
        className="gift-lid"
        animate={
          isOpening && !shouldReduceMotion
            ? { x: -9, y: -17, rotate: -25 }
            : isOpened
              ? { x: -7, y: -13, rotate: -24 }
              : { x: 0, y: 0, rotate: 0 }
        }
        transition={{ type: 'spring', stiffness: 220, damping: 15 }}
      >
        <span className="gift-lid-ribbon" />
        <span className="gift-bow" />
      </motion.span>
    </motion.span>
  );
}

export default function PickPage() {
  const shouldReduceMotion = useReducedMotion();
  const [id, setId] = useState('');
  const [drawId, setDrawId] = useState('');
  const [greeting, setGreeting] = useState('Loading...');
  const [message, setMessage] = useState('');
  const [recipient, setRecipient] = useState('');
  const [boxes, setBoxes] = useState([]);
  const [isReady, setIsReady] = useState(false);
  const [isPickingBox, setIsPickingBox] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [accountUsername, setAccountUsername] = useState('');
  const [isCheckingAccount, setIsCheckingAccount] = useState(true);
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
    } finally {
      setIsCheckingAccount(false);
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
        setGreeting('Invalid gift link');
        setMessage(data.error || 'Could not validate this link.');
        return null;
      }

      setGreeting(`Hello, ${data.pickerName}!`);
      if (data.status === 'picked') {
        setIsReady(false);
        setBoxes([]);
        setMessage('You have already picked your Christmas friend.');
        setRecipient(data.recipientName);
        setIsRevealed(true);
      } else {
        setMessage('Choose one unopened gift box to reveal your Christmas friend.');
        setBoxes(data.boxes);
        setIsReady(true);
      }
      return data;
    } catch {
      setGreeting('Connection error');
      setMessage('Could not reach the server. Please try again.');
      return null;
    }
  }

  async function openBox(boxId) {
    if (isPickingBox) return;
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
          setMessage(data.error || 'That gift box could not be opened. Please choose another.');
        }
        return;
      }

      setMessage('Your gift is opening...');
      await new Promise((resolve) => window.setTimeout(resolve, shouldReduceMotion ? 0 : 1050));
      setIsReady(false);
      setBoxes([]);
      setRecipient(data.recipient);
      setIsRevealed(true);
      setMessage(`🎉 Your Christmas friend is ${data.recipient}! 🎉`);
    } catch {
      setMessage('Could not open the gift box. Check your connection and try again.');
    } finally {
      setIsPickingBox('');
    }
  }

  function shuffleBoxes() {
    if (isPickingBox || boxes.filter((box) => box.available).length < 2) return;

    setBoxes((currentBoxes) => {
      const availableBoxes = currentBoxes.filter((box) => box.available);
      const shuffledAvailableBoxes = [...availableBoxes];
      for (let index = shuffledAvailableBoxes.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffledAvailableBoxes[index], shuffledAvailableBoxes[randomIndex]] = [
          shuffledAvailableBoxes[randomIndex],
          shuffledAvailableBoxes[index],
        ];
      }

      if (shuffledAvailableBoxes.every((box, index) => box.id === availableBoxes[index].id)) {
        [shuffledAvailableBoxes[0], shuffledAvailableBoxes[1]] = [
          shuffledAvailableBoxes[1],
          shuffledAvailableBoxes[0],
        ];
      }

      let nextAvailableIndex = 0;
      return currentBoxes.map((box) =>
        box.available ? shuffledAvailableBoxes[nextAvailableIndex++] : box,
      );
    });
  }

  return (
    <main className="pick-page">
      <SiteHeader
        username={accountUsername}
        hideAuthLink
        onSignOut={accountUsername ? signOut : undefined}
      />
      <section className="pick-content">
        <p className="eyebrow">CHRISTMAS FRIEND PICKER</p>
        <h1>{greeting}</h1>
        {accountMessage && <p className="form-error" role="alert">{accountMessage}</p>}
        <p className="pick-message" aria-live="polite">{message}</p>

        {isReady && boxes.some((box) => box.available) && (
          <div className="pick-toolbar">
            <p>Your gift boxes</p>
            <motion.button
              className="shuffle-button"
              type="button"
              onClick={shuffleBoxes}
              disabled={Boolean(isPickingBox) || boxes.filter((box) => box.available).length < 2}
              aria-label="Shuffle gift box positions"
            >
              Shuffle boxes
            </motion.button>
          </div>
        )}

        {isReady && (
          boxes.some((box) => box.available) ? (
            <motion.div
              className="gift-grid"
              role="group"
              aria-label="Choose an unopened gift box"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            >
              {boxes.map((box, index) => (
                <motion.button
                  className={`gift-box${box.opened ? ' is-opened' : ''}${!box.available && !box.opened ? ' is-unavailable' : ''}${isPickingBox === box.id ? ' is-opening' : ''}`}
                  key={box.id}
                  layout
                  type="button"
                  disabled={!box.available || Boolean(isPickingBox)}
                  onClick={() => openBox(box.id)}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.94 }}
                  animate={
                    isPickingBox === box.id && !shouldReduceMotion
                      ? {
                          opacity: 1,
                          y: [0, -12, 0, -26],
                          rotate: [0, -2, 2, 0],
                          scale: [1, 1.04, 1, 1.07],
                          transition: { duration: 0.95, ease: 'easeInOut' },
                        }
                      : { opacity: 1, y: 0, rotate: 0, scale: 1 }
                  }
                  transition={{
                    layout: { type: 'spring', stiffness: 300, damping: 24 },
                    delay: index * 0.07,
                    duration: 0.35,
                  }}
                  whileHover={
                    box.available && !isPickingBox && !shouldReduceMotion
                      ? { y: -4, rotate: -1, scale: 1.02 }
                      : undefined
                  }
                  whileTap={!shouldReduceMotion ? { scale: 0.96 } : undefined}
                  style={{ zIndex: isPickingBox === box.id ? 2 : 1 }}
                  aria-label={
                    box.opened
                      ? `Gift slot ${index + 1}, already opened`
                      : `Open gift slot ${index + 1}`
                  }
                >
                  <GiftArt
                    isOpening={isPickingBox === box.id}
                    isOpened={box.opened}
                    shouldReduceMotion={shouldReduceMotion}
                  />
                  <span className="gift-label">Gift {String(index + 1).padStart(2, '0')}</span>
                  <span className="gift-state">
                    {box.opened ? 'Opened' : 'Choose'}
                  </span>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <p className="form-error">
              No safe gift box is available yet. Ask the draw organizer to check the participant list.
            </p>
          )
        )}

        <AnimatePresence>
          {isRevealed && (
            <motion.div
              className="reveal-box is-visible"
              aria-live="polite"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.65, rotateY: 75, y: 20 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 14 }}
            >
              {recipient}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}
