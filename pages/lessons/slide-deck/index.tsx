import React, { useRef } from 'react';
// import { useRouter } from 'next/router';
// import { useQuery } from 'react-query';
import {
  Breadcrumb, Button, Dropdown, Empty, Spin,
} from 'antd';
import Link from 'next/link';
import { InfoCircleOutlined, MoreOutlined } from "@ant-design/icons";
import LessonLayout from '../../../components/Shared/Layout/LessonLayout/LessonLayout';
// import { getLesson } from '../../../services/lesson';
import LessonPagesHeader from "../../../components/Lesson/LessonPagesHeader/LessonPagesHeader";
import useLessonStore from '../../../store/lesson.store';

function Index() {
  // const router = useRouter();
  // const { id } = router.query;
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // const { data: lessonData, isLoading } = useQuery(
  //   ['get-lesson-by-id', id],
  //   () => getLesson(Number(id)),
  //   {
  //     onError: (err: any) => {
  //       message.error(err?.response?.data?.message);
  //     },
  //     enabled: !!id,
  //     refetchOnWindowFocus: false,
  //   },
  // );

  const lessonData = useLessonStore((s: any) => s.lessonData);
  const isLoading = useLessonStore((s: any) => s.isLoading);
  const handleFullScreen = () => {
    const iframe = iframeRef.current;
    if (iframe?.requestFullscreen) {
      iframe.requestFullscreen();
    } else if ((iframe as any)?.webkitRequestFullscreen) {
      (iframe as any).webkitRequestFullscreen();
    } else if ((iframe as any)?.mozRequestFullScreen) {
      (iframe as any).mozRequestFullScreen();
    } else if ((iframe as any)?.msRequestFullscreen) {
      (iframe as any).msRequestFullscreen();
    }
  };
  const menu: any = {
    items: [
      {
        key: 'fullscreen',
        label: 'Enter Full Screen',
        onClick: handleFullScreen,
      },
    ],
  };

  return (
    <LessonLayout>
      <div className="w-full h-full">
        {/* Breadcrumb */}
        <div className="px-4 py-2">
          <Breadcrumb>
            <Breadcrumb.Item>
              <Link href="/lessons">Lessons</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>Slide Deck</Breadcrumb.Item>
          </Breadcrumb>
        </div>
        <div className="w-full h-[calc(100vh-265px)]">
          <LessonPagesHeader pageTitle="Slide Deck" />
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-primary_color rounded-md border border-blue-200 w-full">
            <InfoCircleOutlined />
            <span>
              To view full screen, click on the three dots and
              choose &quot;Enter Full Screen&quot;
            </span>
            <Dropdown menu={menu} trigger={['click']}>
              <Button icon={<MoreOutlined />} className="!p-0 ml-2 !bg-transparent" />
            </Dropdown>
          </div>

          {isLoading ? (
            <Spin />
          ) : (
            <div className="w-full h-full p-4 bg-white rounded-b-[10px] flex justify-center items-center">
              {lessonData?.data?.slideDeck ? (
                <iframe
                  ref={iframeRef}
                  src={lessonData?.data?.slideDeck}
                  allowFullScreen
                  className="max-w-[1055px] w-full !h-full border-0 rounded-[15px] overflow-auto"
                  title="PowerPoint Preview"
                />
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No Slide Deck Found"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </LessonLayout>
  );
}

export default Index;
