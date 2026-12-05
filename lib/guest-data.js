import crypto from 'node:crypto';
import { queryDatabase, withDatabaseTransaction } from './database.js';
import { getBoxChoices } from './gift-boxes.js';

function createId() {
  return crypto.randomBytes(16).toString('hex');
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const randomIndex = crypto.randomInt(index + 1);
    [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
  }
}

export async function listOwnedGuestDraws(ownerId) {
  const { rows } = await queryDatabase(
    'SELECT draw_data FROM guest_draws WHERE owner_id = $1 ORDER BY created_at DESC',
    [ownerId],
  );
  return rows.map(({ draw_data: draw }) => getGuestDrawSummary(draw));
}

export async function saveNewGuestDraw(draw) {
  await queryDatabase(
    `INSERT INTO guest_draws (id, owner_id, created_at, draw_data)
     VALUES ($1, $2, $3, $4::jsonb)`,
    [draw.id, draw.ownerId || null, draw.createdAt, JSON.stringify(draw)],
  );
}

export async function deleteOwnedGuestDraw(drawId, ownerId) {
  const result = await queryDatabase(
    'DELETE FROM guest_draws WHERE id = $1 AND owner_id = $2 RETURNING id',
    [drawId, ownerId],
  );
  return result.rowCount > 0;
}

export async function renameOwnedGuestDraw(drawId, ownerId, name) {
  const result = await queryDatabase(
    `UPDATE guest_draws
     SET draw_data = jsonb_set(draw_data, '{name}', to_jsonb($3::text), true)
     WHERE id = $1 AND owner_id = $2
     RETURNING id`,
    [drawId, ownerId, name],
  );
  return result.rowCount > 0;
}

export async function getGuestParticipant(drawId, participantId) {
  const { rows } = await queryDatabase(
    'SELECT draw_data FROM guest_draws WHERE id = $1',
    [drawId],
  );
  if (rows.length === 0) return null;
  return findGuestParticipant(rows[0].draw_data, participantId);
}

export async function updateGuestDraw(drawId, update) {
  return withDatabaseTransaction(async (client) => {
    const { rows } = await client.query(
      'SELECT draw_data FROM guest_draws WHERE id = $1 FOR UPDATE',
      [drawId],
    );
    if (rows.length === 0) return null;

    const draw = rows[0].draw_data;
    const outcome = update(draw);
    if (outcome.persist) {
      await client.query(
        'UPDATE guest_draws SET draw_data = $2::jsonb WHERE id = $1',
        [drawId, JSON.stringify(draw)],
      );
    }
    return outcome;
  });
}

export function createGuestDraw(names, origin, ownerId) {
  const drawId = createId();
  const recipients = [...names];
  shuffle(recipients);

  const participants = names.map((name) => {
    const id = createId();
    return {
      id,
      name,
      url: `${origin}/guest/pick?drawId=${drawId}&id=${id}`,
      hasPicked: false,
      recipientName: null,
      boxId: null,
    };
  });
  const boxes = recipients.map((recipientName) => ({
    id: createId(),
    recipientName,
    opened: false,
  }));
  shuffle(boxes);

  return {
    draw: {
      id: drawId,
      name: 'Guest draw',
      createdAt: new Date().toISOString(),
      ...(ownerId ? { ownerId } : {}),
      participants,
      boxes,
    },
    links: participants.map(({ name, url }) => ({ pickerName: name, link: url })),
  };
}

export function getGuestDrawSummary(draw) {
  return {
    id: draw.id,
    name: draw.name || 'Guest draw',
    createdAt: draw.createdAt,
    participants: draw.participants.map(({ id, name, url, hasPicked }) => ({
      id,
      name,
      url,
      hasPicked,
    })),
  };
}

export function findGuestParticipant(draw, participantId) {
  if (!draw) return null;
  const participant = draw.participants.find((entry) => entry.id === participantId);
  return participant ? { draw, participant } : null;
}

export function guestBoxChoices(draw, participant) {
  return getBoxChoices(draw, participant);
}

export function getGuestGiftNumber(draw, participant) {
  const selectedBoxIndex = draw.boxes.findIndex((box) => box.id === participant.boxId);
  return selectedBoxIndex === -1 ? null : selectedBoxIndex + 1;
}

function shuffleUnopenedBoxPositions(draw) {
  const unopenedBoxes = draw.boxes.filter((box) => !box.opened);
  if (unopenedBoxes.length < 2) {
    return false;
  }

  const shuffledBoxes = [...unopenedBoxes];
  shuffle(shuffledBoxes);
  if (shuffledBoxes.every((box, index) => box.id === unopenedBoxes[index].id)) {
    [shuffledBoxes[0], shuffledBoxes[1]] = [shuffledBoxes[1], shuffledBoxes[0]];
  }

  let nextBoxIndex = 0;
  draw.boxes = draw.boxes.map((box) => (box.opened ? box : shuffledBoxes[nextBoxIndex++]));
  return true;
}

export function shuffleGuestBoxPositions(draw, participant) {
  if (participant.hasPicked) {
    return false;
  }
  return shuffleUnopenedBoxPositions(draw);
}

export function reshuffleGuestBoxes(draw, participant, selectedBox) {
  const unopenedBoxes = draw.boxes.filter((box) => !box.opened);
  const selectedIndex = unopenedBoxes.findIndex((box) => box.id === selectedBox.id);
  if (selectedIndex === -1) {
    return false;
  }

  const recipients = unopenedBoxes.map((box) => box.recipientName);
  const safeRecipientIndexes = recipients.reduce((indexes, recipient, index) => {
    if (recipient !== participant.name) indexes.push(index);
    return indexes;
  }, []);
  if (safeRecipientIndexes.length === 0) {
    return false;
  }

  const recipientIndex = safeRecipientIndexes[crypto.randomInt(safeRecipientIndexes.length)];
  const remainingRecipients = recipients.filter((_, index) => index !== recipientIndex);
  shuffle(remainingRecipients);
  unopenedBoxes[selectedIndex].recipientName = recipients[recipientIndex];

  let nextRecipientIndex = 0;
  unopenedBoxes.forEach((box, index) => {
    if (index !== selectedIndex) {
      box.recipientName = remainingRecipients[nextRecipientIndex++];
    }
  });

  shuffleUnopenedBoxPositions(draw);
  return true;
}
