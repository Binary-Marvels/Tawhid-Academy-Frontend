import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import StudentAttendanceReport from '../../../components/StudentAttendanceReport/StudentAttendanceReport';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Attendance Report - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <StudentAttendanceReport />
    </Layout>
  );
}

export default Index;
