// forgiving search: case, accents, spaces and punctuation are ignored, so
// "al afasy", "alafasy" and "al-`Afasy" or "fatiha" and "Al-Fātiĥah" all match
export const searchKey = (value: string) => value
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]/g, '');

// the whole query matches one value ("al afasy"), or every word matches some
// value ("husary muallim" -> name + style)
export const matchesSearch = (query: string, ...values: (string | undefined | null)[]) => {
  const key = searchKey(query);
  if (!key) return true;
  const keys = values.map((value) => searchKey(value ?? ''));
  if (keys.some((value) => value.includes(key))) return true;
  const words = query.split(/\s+/).map(searchKey).filter(Boolean);
  return words.length > 1 && words.every((word) => keys.some((value) => value.includes(word)));
};

// type-to-search for antd Selects
export const selectSearch = {
  showSearch: true,
  optionFilterProp: 'label',
  filterOption: (input: string, option?: { label?: unknown }) => matchesSearch(
    input,
    String(option?.label ?? ''),
  ),
};
