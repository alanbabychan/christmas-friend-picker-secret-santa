export function getBoxChoices(group, participant) {
  return group.boxes.map((box, index) => ({
    id: box.id,
    number: index + 1,
    opened: box.opened,
    available: !participant.hasPicked && !box.opened,
  }));
}

export function isSafeBoxChoice(group, participant, box) {
  if (participant.hasPicked || box.opened) {
    return false;
  }

  const remainingParticipants = group.participants.filter((entry) => !entry.hasPicked);
  const remainingBoxes = group.boxes.filter((entry) => !entry.opened);
  const chosenBox = remainingBoxes.find((entry) => entry.id === box.id);
  if (
    !remainingParticipants.some((entry) => entry.id === participant.id) ||
    !chosenBox ||
    chosenBox.recipientName === participant.name
  ) {
    return false;
  }

  const nextParticipants = remainingParticipants.filter((entry) => entry.id !== participant.id);
  const nextBoxes = remainingBoxes.filter((entry) => entry.id !== chosenBox.id);
  return !(
    nextParticipants.length === 1 &&
    nextParticipants[0].name === nextBoxes[0]?.recipientName
  );
}
