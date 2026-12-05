import { NextResponse } from 'next/server';
import {
  guestBoxChoices,
  shuffleGuestBoxPositions,
  updateGuestDraw,
} from '@/lib/guest-data';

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
    typeof body.id !== 'string'
  ) {
    return NextResponse.json({ error: 'A valid guest link is required.' }, { status: 400 });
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

      if (!shuffleGuestBoxPositions(draw, participant)) {
        return {
          persist: false,
          status: 409,
          body: { error: 'At least two unopened gift boxes are required to shuffle.' },
        };
      }

      return {
        persist: true,
        status: 200,
        body: { boxes: guestBoxChoices(draw, participant) },
      };
    });

    if (!outcome) {
      return NextResponse.json({ error: 'Invalid guest link.' }, { status: 404 });
    }

    return NextResponse.json(outcome.body, { status: outcome.status });
  } catch (error) {
    console.error('Guest gift shuffle error:', error);
    return NextResponse.json({ error: 'Unable to shuffle gift boxes.' }, { status: 500 });
  }
}
