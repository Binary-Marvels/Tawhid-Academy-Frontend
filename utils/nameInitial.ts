// First letter of a name for an avatar. Some names are stored with leading
// spaces (even non-breaking ones, e.g. " Daniyal"), which made the avatar look
// empty, so whitespace is skipped. Falls back through the names given.
const nameInitial = (...names: (string | null | undefined)[]) => {
  const name = names.map((value) => value?.trim()).find(Boolean);
  return name ? name.charAt(0).toUpperCase() : '';
};

export default nameInitial;
