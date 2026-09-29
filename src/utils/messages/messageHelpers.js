export const getOtherParticipant = (conversation, userId) => {
  return conversation?.participants?.find(
    (participant) => String(participant._id) !== String(userId),
  );
};

export const displayName = (person) => {
  if (!person) return 'User';

  return (
    [person.firstName, person.otherName, person.lastName]
      .filter(Boolean)
      .join(' ') || 'User'
  );
};
