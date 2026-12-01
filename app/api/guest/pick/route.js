import { NextResponse } from 'next/server';
import {
  reshuffleGuestBoxes,
  updateGuestDraw,
} from '@/lib/guest-data';
import { isSafeBoxChoice } from '@/lib/gift-boxes';

export const runtime = 'nodejs';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request must contain valid JSON.' }, { status: 400 });
  }

  if (
    !body ||
    typeof body.drawId !== 'string' ||
    typeof body.id !== 'string' ||
    typeof body.boxId !== 'string'
  ) {
    return NextResponse.json({ error: 'A valid guest link and gift box are required.' }, { status: 400 });
  }

  try {
    const outcome = await updateGuestDraw(body.drawId, (draw) => {
      const participant = draw.participants.find((entry) => entry.id === body.id);
      if (!participant) {
        return { persist: false, status: 404, body: { error: 'Invalid guest link.' } };
      }

      if (participant.hasPicked) {
        return {
          persist: false,
          status: 403,
          body: { error: 'You have already picked your friend.' },
        };
      }

      const box = draw.boxes.find((entry) => entry.id === body.boxId);
      if (!box) {
        return { persist: false, status: 404, body: { error: 'Invalid gift box.' } };
      }

      if (box.opened) {
        return {
          persist: false,
          status: 409,
          body: { error: 'That gift box has already been opened. Please choose another.' },
        };
      }

      if (!isSafeBoxChoice(draw, participant, box)) {
        const selectedOwnName = box.recipientName === participant.name;
        if (!reshuffleGuestBoxes(draw, participant, box)) {
          return {
            persist: false,
            status: 409,
            body: { error: 'Unable to reshuffle the remaining gift boxes. Please contact the organizer.' },
          };
        }

        return {
          persist: true,
          status: 409,
          body: {
            error: selectedOwnName
              ? 'That box had your name. The boxes were shuffled, please choose again.'
              : 'The unopened boxes were shuffled to keep the draw fair. Please choose again.',
          },
        };
      }

      participant.hasPicked = true;
      participant.recipientName = box.recipientName;
      participant.boxId = box.id;
      box.opened = true;
      return {
        persist: true,
        status: 200,
        body: { success: true, recipient: box.recipientName },
      };
    });

    if (!outcome) {
      return NextResponse.json({ error: 'Invalid guest link.' }, { status: 404 });
    }

    return NextResponse.json(outcome.body, { status: outcome.status });
  } catch (error) {
    console.error('Guest pick save error:', error);
    return NextResponse.json({ error: 'Unable to save your guest pick.' }, { status: 500 });
  }
}
