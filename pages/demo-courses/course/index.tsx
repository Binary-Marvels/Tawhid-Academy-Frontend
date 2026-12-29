/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-restricted-globals */
/* eslint-disable no-underscore-dangle */
import { useRouter } from 'next/router';
import React from 'react';
import {
 Spin, message,
} from 'antd';
import { useQuery } from 'react-query';
import Layout from '../../../components/Shared/Layout/Layout';
import HeaderDetail from '../../../components/Shared/HeaderDetail/HeaderDetail';
import ContentSection from '../../../components/Shared/ContentSection/ContentSection';
import { generateDemoCourseWidgets } from '../../../utils/DetailTabWidgets';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import DemoCourseDetailsTabs from '../../../components/DemoCourses/DemoCourseDetailsTabs';
import { getDemoCourseById } from '../../../services/demoCourse';

function Index() {
  const router = useRouter();
  const { id }: any = router.query;

  const { data, isLoading } = useQuery(
    ['get-demo-course-by-id', id],
    () => getDemoCourseById({ courseId: Number(id) }),
    {
      onError: (err: any) => {
        message.error({
          content: err?.response?.data?.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
      enabled: !!id,
      refetchOnWindowFocus: false,
    },
  );

  const courseWidgetData: any = {
    age: data?.demoCourse?.recAge ? data?.demoCourse?.recAge : 0,
    difficulty: data?.demoCourse?.difficulty,
    teacher: data?.demoCourse?._count?.Teacher,
    student: data?.demoCourse?._count?.Student,
  };

  const widgets = generateDemoCourseWidgets(courseWidgetData);

  return (
    <Layout>
      <Spin spinning={isLoading}>
        <div id="divWidth" className="w-full h-full overflow-hidden">
          <Breadcrumbs />
          <HeaderDetail id={id} title="Demo_Course" />

          <div className="p-[30px] mobile:p-[15px] bg-white rounded-b-[15px] h-[calc(100vh-190px)] overflow-auto">
            <ContentSection
              image={
                data?.demoCourse?.Illustration?.url
                  ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.demoCourse?.Illustration?.url}`
                  : '/assets/images/dummy.jpg'
              }
              title={data?.demoCourse?.title}
              description={data?.demoCourse?.description}
              createdBy={data?.demoCourse?.CreatedBy?.name}
              createdAt={data?.demoCourse?.createdAt}
              updatedAt={data?.demoCourse?.updatedAt}
            />

            <DemoCourseDetailsTabs
              widgets={widgets}
              data={data}
            />
          </div>
        </div>
      </Spin>
    </Layout>
  );
}

export default Index;
