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

const fetchChapters = async (token: string) => axios.get(`${API_URL}/chapters`, {
  params: { language: 'en' },
  headers: { 'x-auth-token': token, 'x-client-id': process.env.Client_ID ?? '' },
});

const normalizeChapter = (chapter: any, index: number) => {
  const number = Number(chapter.chapter_number ?? chapter.id ?? chapter.number ?? index + 1);
  const name = chapter.name_simple
    ?? chapter.translated_name?.name
    ?? chapter.name
    ?? `Surah ${number}`;

  return {
    id: number,
    number,
    name,
    name_simple: chapter.name_simple ?? name,
    name_arabic: chapter.name_arabic ?? chapter.arabic_name ?? '',
    translated_name: chapter.translated_name?.name ?? '',
    revelation_place: chapter.revelation_place ?? '',
    verses_count: chapter.verses_count ?? chapter.verses ?? 0,
    bismillah_pre: chapter.bismillah_pre ?? false,
    pages: chapter.pages ?? [],
    isCompleted: false,
  };
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    let response;
    try {
      response = await fetchChapters(await getToken());
    } catch (err: any) {
      if (err?.response?.status !== 401) throw err;
      response = await fetchChapters(await getToken(true));
    }

    let rawChapters: any[] = [];
    if (Array.isArray(response.data?.chapters)) {
      rawChapters = response.data.chapters;
    } else if (Array.isArray(response.data?.data)) {
      rawChapters = response.data.data;
    } else if (Array.isArray(response.data)) {
      rawChapters = response.data;
    }

    // console.log('Quran API raw chapters length:', rawChapters.length);

    const chapters = rawChapters.map(normalizeChapter);
    res.status(200).json({ chapters });
  } catch (err: any) {
    res.status(err?.response?.status ?? 500).json({
      message: 'Could not load chapters from Quran API',
      chapters: [],
    });
  }
}
