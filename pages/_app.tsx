/* eslint-disable @next/next/no-page-custom-font */
import React from 'react';
import '../styles/globals.css';
import type { AppProps } from 'next/app';
import NextNProgress from 'nextjs-progressbar';
import { QueryClient, QueryClientProvider } from 'react-query';
import Head from 'next/head';
import { Button, ConfigProvider } from 'antd';
import { ErrorBoundary } from 'react-error-boundary';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import localeData from 'dayjs/plugin/localeData';
import useAuth from '../hooks/useAuth';
import 'react-quill/dist/quill.snow.css';
import BreadcrumbTracker from '../components/Shared/Breadcrumb/BreadcrumbTracker';

dayjs.extend(weekday);
dayjs.extend(localeData);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 3000,
      retry: 1,
    },
  },
});

function ErrorFallback({ error, resetErrorBoundary }: any) {
  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre>{error?.message}</pre>
      <Button onClick={resetErrorBoundary}>Try again</Button>
    </div>
  );
}

function MyApp({ Component, pageProps }: AppProps) {
  const { authorized } = useAuth();

  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      // eslint-disable-next-line no-console
      onError={(...err) => console.log('Boundary Error ====>', ...err)}
    >
      <Head>
        <link rel="icon" href="/favicon.ico" />
        {/* <title>Oqt Scheduler</title> */}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {`${process.env.NEXT_PUBLIC_APP_NAME === 'Oqt scheduler'}` && (
          <script
            type="text/javascript"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{
              __html: `
            (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "nbthrv2gdy");
      `,
            }}
          />
        )}

        {`${process.env.NEXT_PUBLIC_APP_NAME === 'MyTutorhub.co'}` && (
          <script
            type="text/javascript"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{
              __html: `
            (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "nff0r0nr29");
      `,
            }}
          />
        )}
      </Head>
      <ConfigProvider theme={{ token: { colorPrimary: '#0755ba' } }}>
        <NextNProgress color="#0755ba" height={3} />
        <BreadcrumbTracker />
        <QueryClientProvider client={queryClient}>
          {authorized && <Component {...pageProps} />}
        </QueryClientProvider>
      </ConfigProvider>
    </ErrorBoundary>
  );
}

export default MyApp;
