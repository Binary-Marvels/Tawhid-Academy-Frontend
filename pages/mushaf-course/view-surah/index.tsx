import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import Layout from '../../../components/Shared/Layout/Layout';
import MushafTabView from '../../../components/Mushaf/MushafTabView';
import QuranComFonts from '../../../components/Mushaf/QuranComFonts';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import { getQuranChapters } from '../../../services/mushaf';
import useHistoryStore from '../../../store/breadcrums.store';

// Mushaf Course > a surah: the surah opens in the Mushaf reader, as on quran.com
// (verses with translation, tafsir, audio; the surah list opens from the toolbar)
function Index() {
  const router = useRouter();
  const surahId = Number(router.query.id) || 1;
  const { data: surahs = [] } = useQuery(['quran-chapters'], () => getQuranChapters(), {
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  // a surah picked in the reader's list: keep it in the url and the breadcrumb. Not
  // through the router: every route change (even shallow) hides the page in useAuth,
  // which rebuilt the reader (closing its list, resetting the reading mode and audio)
  const updateLastHistory = useHistoryStore((state) => state.updateLastHistory);
  const changeSurah = (id: number) => {
    const name = surahs.find((surah) => surah.number === id)?.name;
    const href = `${router.pathname}?id=${id}`;
    const url = name ? `${href}&name=${encodeURIComponent(name)}` : href;
    window.history.replaceState({ ...window.history.state, as: url, url }, '', url);
    if (name) updateLastHistory({ label: name, href });
  };

  return (
    <Layout>
      <Head>
        <title>{`View Surah - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        <QuranComFonts className="w-full h-[calc(100vh-120px)] overflow-y-auto bg-white rounded-[10px] p-[16px] mobile:p-[10px]">
          {router.isReady && (
            <MushafTabView
              initialSurahId={surahId}
              defaultSidebarOpen={false}
              onSurahChange={changeSurah}
              fullPage
            />
          )}
        </QuranComFonts>
      </div>
    </Layout>
  );
}

export default Index;
