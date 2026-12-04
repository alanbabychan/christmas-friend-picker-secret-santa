import { NextResponse } from 'next/server';
import { getGuestGiftNumber, getGuestParticipant, guestBoxChoices } from '@/lib/guest-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const params = new URL(request.url).searchParams;
    const drawId = params.get('drawId');
    const participantId = params.get('id');
    if (!drawId || !participantId) {
      return NextResponse.json({ error: 'Missing guest draw or participant link.' }, { status: 400 });
    }

    const found = await getGuestParticipant(drawId, participantId);
    if (!found) {
      return NextResponse.json({ error: 'Invalid guest link.' }, { status: 404 });
    }

    const { draw, participant } = found;
    if (participant.hasPicked) {
      return NextResponse.json({
        status: 'picked',
        pickerName: participant.name,
        recipientName: participant.recipientName,
        giftNumber: getGuestGiftNumber(draw, participant),
      });
    }

    return NextResponse.json({
      status: 'ready',
      pickerName: participant.name,
      boxes: guestBoxChoices(draw, participant),
    });
  } catch (error) {
    console.error('Guest status lookup error:', error);
    return NextResponse.json({ error: 'Unable to read guest draw data.' }, { status: 500 });
  }
}
