import assert from 'node:assert/strict';
import test from 'node:test';
import { getBoxChoices, isSafeBoxChoice } from '../lib/gift-boxes.js';
import {
  createGuestDraw,
  getGuestDrawSummary,
  getGuestGiftNumber,
  listOwnedGuestDraws,
  shuffleGuestBoxPositions,
} from '../lib/guest-data.js';
import {
  hashGuestPassword,
  isValidGuestPassword,
  isValidGuestUsername,
  normalizeGuestUsername,
  verifyGuestPassword,
} from '../lib/guest-users.js';

function createGroup() {
  return {
    participants: [
      { id: 'a', name: 'A', hasPicked: false },
      { id: 'b', name: 'B', hasPicked: false },
      { id: 'c', name: 'C', hasPicked: false },
    ],
    boxes: [
      { id: 'box-a', recipientName: 'A', opened: false },
      { id: 'box-b', recipientName: 'B', opened: false },
      { id: 'box-c', recipientName: 'C', opened: false },
    ],
  };
}

test('gift-box choices block self-picks and choices that leave a self-pick last', () => {
  const group = createGroup();
  let choices = getBoxChoices(group, group.participants[0]);
  assert.equal(choices.find((box) => box.id === 'box-a').available, true);
  assert.equal(
    isSafeBoxChoice(group, group.participants[0], group.boxes[0]),
    false,
  );
  assert.equal(choices.find((box) => box.id === 'box-b').available, true);

  group.participants[0].hasPicked = true;
  group.boxes[1].opened = true;
  choices = getBoxChoices(group, group.participants[1]);
  assert.equal(choices.find((box) => box.id === 'box-a').available, true);
  assert.equal(
    isSafeBoxChoice(group, group.participants[1], group.boxes[0]),
    false,
  );
  assert.equal(choices.find((box) => box.id === 'box-c').available, true);
});

test('guest draws have isolated private links and one box per participant', () => {
  const { draw, links } = createGuestDraw(
    ['One', 'Two', 'Three'],
    'https://guest.example',
    'owner-one',
  );

  assert.equal(draw.ownerId, 'owner-one');
  assert.equal(draw.participants.length, 3);
  assert.equal(draw.boxes.length, 3);
  assert.equal(links.length, 3);
  assert.equal(new Set(links.map((entry) => entry.link)).size, 3);
  assert.ok(links.every((entry) => entry.link.includes(`/guest/pick?drawId=${draw.id}&id=`)));

  for (const participant of draw.participants) {
    const choices = getBoxChoices(draw, participant);
    assert.ok(choices.some((box) => box.available));
    const ownBox = draw.boxes.find((box) => box.recipientName === participant.name);
    assert.equal(choices.find((box) => box.id === ownBox.id).available, true);
    assert.equal(isSafeBoxChoice(draw, participant, ownBox), false);
  }

  const summary = getGuestDrawSummary(draw);
  assert.equal(summary.id, draw.id);
  assert.equal(summary.name, 'Guest draw');
  assert.equal(summary.participants.length, 3);
  assert.deepEqual(
    getBoxChoices(draw, draw.participants[0]).map((box) => box.number),
    [1, 2, 3],
  );
  assert.equal('boxes' in summary, false);
  assert.equal('recipientName' in summary.participants[0], false);
  assert.equal(getGuestDrawSummary({ ...draw, name: 'Family draw' }).name, 'Family draw');
});

test('completed guest picks retain their gift number from the persisted box id', () => {
  const { draw } = createGuestDraw(['One', 'Two', 'Three'], 'https://guest.example');
  const participant = draw.participants[0];
  participant.hasPicked = true;
  participant.boxId = draw.boxes[1].id;

  assert.equal(getGuestGiftNumber(draw, participant), 2);
  participant.boxId = 'missing-box';
  assert.equal(getGuestGiftNumber(draw, participant), null);
});

test('shuffling guest boxes keeps gift numbers in order and opened boxes in place', () => {
  const draw = {
    participants: [{ id: 'a', name: 'A', hasPicked: false }],
    boxes: [
      { id: 'box-1', recipientName: 'A', opened: false },
      { id: 'box-2', recipientName: 'B', opened: true },
      { id: 'box-3', recipientName: 'C', opened: false },
      { id: 'box-4', recipientName: 'D', opened: false },
    ],
  };
  const participant = draw.participants[0];
  const originalUnopenedIds = draw.boxes.filter((box) => !box.opened).map((box) => box.id);

  assert.equal(shuffleGuestBoxPositions(draw, participant), true);

  const shuffledUnopenedIds = draw.boxes.filter((box) => !box.opened).map((box) => box.id);
  assert.notDeepEqual(shuffledUnopenedIds, originalUnopenedIds);
  assert.equal(draw.boxes[1].id, 'box-2');
  assert.deepEqual(
    getBoxChoices(draw, participant).map((box) => box.number),
    [1, 2, 3, 4],
  );
  assert.equal(
    getGuestGiftNumber(draw, { ...participant, hasPicked: true, boxId: draw.boxes[2].id }),
    3,
  );
});

test('guest draw reads require database configuration', async () => {
  const originalDatabaseUrl = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;

  try {
    await assert.rejects(
      listOwnedGuestDraws('owner-one'),
      /DATABASE_URL must be configured to use the database/,
    );
  } finally {
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
  }
});

test('guest usernames and passwords are validated and password hashes can be verified', () => {
  assert.equal(isValidGuestUsername('gift.user_1'), true);
  assert.equal(isValidGuestUsername('no'), false);
  assert.equal(isValidGuestPassword('a-secure-password'), true);
  assert.equal(isValidGuestPassword('short'), false);
  assert.equal(normalizeGuestUsername('  Gift.User  '), 'gift.user');

  const user = {
    passwordSalt: '0123456789abcdef0123456789abcdef',
    passwordHash: hashGuestPassword('a-secure-password', '0123456789abcdef0123456789abcdef'),
  };
  assert.notEqual(user.passwordHash, 'a-secure-password');
  assert.equal(verifyGuestPassword('a-secure-password', user), true);
  assert.equal(verifyGuestPassword('wrong-password', user), false);
});
