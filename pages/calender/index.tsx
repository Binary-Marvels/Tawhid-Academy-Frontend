import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import moment from 'moment-timezone';
import Head from 'next/head';
import Calender from '../../components/Calender/Calender';
import Layout from '../../components/Shared/Layout/Layout';

function Index() {
  const router = useRouter();
  const currentDate = moment().format('YYYY-MM-DD');
  const [queryInitialized, setQueryInitialized] = useState(false);
  useEffect(() => {
    if (router.isReady) {
      const { initialDate, currentView } = router.query;
      if (!initialDate || initialDate === 'undefined') {
        router.replace(
          `/calender?currentView=${
            currentView || 'timeGridWeek'
          }&initialDate=${currentDate}`,
        );
      } else {
        setQueryInitialized(true);
      }
    }
  }, [router, currentDate]);

  if (!queryInitialized) return null;

  return (
    <Layout>
      <Head>
        <title>{`Calendar - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <Calender />
    </Layout>
  );
}

export default React.memo(Index);
