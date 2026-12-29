/* eslint-disable max-len */
/* eslint-disable no-await-in-loop */
import type { NextApiRequest, NextApiResponse } from 'next';
import axios from 'axios';

const OAUTH_URL = 'https://oauth2.quran.foundation/oauth2/token';
const API_URL = 'https://apis.quran.foundation/content/api/v4';

let cachedToken: { value: string; expiresAt: number } | null = null;

const getToken = async (forceNew = false) => {
  if (!forceNew && cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.value;
  }

  const { data } = await axios.post(
    OAUTH_URL,
    'grant_type=client_credentials&scope=content',
    {
      auth: { username: process.env.Client_ID ?? '', password: process.env.Client_Secret ?? '' },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    },
  );

  cachedToken = { value: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return cachedToken.value;
};

const VERSE_PARAMS = {
  words: true,
  word_fields: 'code_v2,text_uthmani,text_indopak,text_indopak_nastaleeq,audio_url,translation,transliteration',
};

// page / line numbers follow this mushaf layout: 19 madani (default), 6 indopak 15 lines
const MUSHAF_LAYOUTS = [19, 6];
const INDOPAK_MUSHAF = 6;
const TOTAL_PAGES: Record<number, number> = { 19: 604, 6: 610 };

const authHeaders = (token: string) => ({
  'x-auth-token': token,
  'x-client-id': process.env.Client_ID ?? '',
});

const fetchVerses = async (
  path: string,
  token: string,
  mushaf: number,
  page = 1,
) => axios.get(`${API_URL}${path}`, {
  // per_page 50 covers short surahs; longer ones will need paging
  params: {
    ...VERSE_PARAMS, mushaf, per_page: 50, page,
  },
  headers: authHeaders(token),
});

const fetchAllVerses = async (path: string, token: string, mushaf: number) => {
  const verses: unknown[] = [];
  let page: number | null = 1;
  while (page) {
    const { data } = await fetchVerses(path, token, mushaf, page);
    verses.push(...data.verses);
    page = data.pagination?.next_page ?? null;
  }
  return { data: { verses } };
};

// by_chapter/by_juz use Madani layout, so for IndoPak we load the pages of the surah/juz and keep only its verses
const fetchIndoPakVerses = async (
  lookup: { chapter_number?: number; juz_number?: number },
  isWanted: (verse: { verse_key: string; juz_number: number }) => boolean,
  token: string,
) => {
  const { data } = await axios.get(`${API_URL}/pages/lookup`, {
    params: { ...lookup, mushaf: INDOPAK_MUSHAF },
    headers: authHeaders(token),
  });
  const pages = Object.keys(data.pages).map(Number).sort((a, b) => a - b);
  const results = await Promise.all(pages.map((pageNumber) => fetchAllVerses(
    `/verses/by_page/${pageNumber}`,
    token,
    INDOPAK_MUSHAF,
  )));
  const verses = results.flatMap((result) => result.data.verses as any[]).filter(isWanted);
  return { data: { verses } };
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const verseKey = String(req.query.verse_key ?? '');
  const chapter = Number(req.query.chapter);
  const juz = Number(req.query.juz);
  const page = Number(req.query.page);
  const mushaf = MUSHAF_LAYOUTS.includes(Number(req.query.mushaf))
    ? Number(req.query.mushaf)
    : MUSHAF_LAYOUTS[0];
  let path = '';
  let isList = false;

  // One verse (?verse_key=1:1), a whole surah (?chapter=1), juz (?juz=1) or mushaf page (?page=1)
  if (/^\d{1,3}:\d{1,3}$/.test(verseKey)) path = `/verses/by_key/${verseKey}`;
  else if (Number.isInteger(chapter) && chapter >= 1 && chapter <= 114) {
    path = `/verses/by_chapter/${chapter}`;
    isList = true;
  } else if (Number.isInteger(juz) && juz >= 1 && juz <= 30) {
    path = `/verses/by_juz/${juz}`;
    isList = true;
  } else if (Number.isInteger(page) && page >= 1 && page <= TOTAL_PAGES[mushaf]) {
    path = `/verses/by_page/${page}`;
    isList = true;
  }

  if (!path) {
    res.status(400).json({
      message: `Send verse_key (like 1:1), chapter (1-114), juz (1-30) or page (1-${TOTAL_PAGES[mushaf]})`,
    });
    return;
  }

  const isIndoPak = mushaf === INDOPAK_MUSHAF;
  const load = (token: string) => {
    if (isIndoPak && path.startsWith('/verses/by_chapter/')) {
      return fetchIndoPakVerses(
        { chapter_number: chapter },
        (verse) => verse.verse_key.startsWith(`${chapter}:`),
        token,
      );
    }
    if (isIndoPak && path.startsWith('/verses/by_juz/')) {
      return fetchIndoPakVerses({ juz_number: juz }, (verse) => verse.juz_number === juz, token);
    }
    return isList ? fetchAllVerses(path, token, mushaf) : fetchVerses(path, token, mushaf);
  };

  try {
    let response;
    try {
      response = await load(await getToken());
    } catch (err: any) {
      if (err?.response?.status !== 401) throw err;
      response = await load(await getToken(true));
    }
    res.status(200).json(response.data);
  } catch (err: any) {
    res.status(err?.response?.status ?? 500).json({ message: 'Could not load verse from Quran API' });
  }
}
