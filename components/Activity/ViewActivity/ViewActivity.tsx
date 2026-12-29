/* eslint-disable react/no-danger */
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { DeleteFilled, LeftOutlined } from '@ant-design/icons';
import {
 Image, message, Popconfirm, Spin,
} from 'antd';
import { useMutation, useQuery } from 'react-query';
import { deleteActivity, getActivityById } from '../../../services/activity';
import { getLoginUser } from '../../../utils/loginUser';

function ViewActivity() {
  const router = useRouter();
  const { loginUserRole } = getLoginUser();
  const [showFullDescription, setShowFullDescription] = useState<boolean>(false);

  // Page mode query
  const routerId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;
  const { data: pageActivity, isLoading: pageLoading } = useQuery(
    ['activity', routerId],
    () => getActivityById(routerId!),
    { enabled: !!routerId },
  );

  const { mutate: handleDelete, isLoading: deleteLoading } = useMutation(
    () => deleteActivity(routerId!),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        message.success({ content: responseMessage });
        router.push('/activities');
      },
      onError: (err: any) => {
        message.error({ content: err?.response?.data?.message || 'An error occurred' });
      },
    },
  );

  let iframeHtml = '';
  if (pageActivity?.embeddedIframeHtml) {
    iframeHtml = pageActivity?.embeddedIframeHtml
      ?.replace(/width="[^"]*"/, 'width="100%"')
      ?.replace('max-width:100%', 'width:100%;max-width:100%');
  }

  // ── Page mode
  if (pageLoading || !pageActivity) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <Spin />
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto px-6 py-5">
      <div className="flex items-center justify-between mb-[15px]">
        <div className="flex items-center justify-start gap-2 min-w-0 flex-1 mr-[10px]">
          <LeftOutlined
            onClick={() => router.back()}
            className="text-black text-[18px] cursor-pointer hover:opacity-70 shrink-0"
          />
          <Image
            src="/assets/icons/activitiesCompleted.svg"
            alt="activityIcon"
            preview={false}
            height={34}
            width={34}
          />
        </div>
        {(loginUserRole === 'ADMIN' || loginUserRole === 'LMS_MANAGER') && (
          <div className="flex items-center gap-x-2">
            <Popconfirm
              title="Are you sure you want to delete this activity?"
              onConfirm={() => handleDelete()}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ style: { boxShadow: 'none' } }}
            >
              <button
                type="button"
                disabled={deleteLoading}
                className="flex justify-center items-center w-[30px] h-[30px] shrink-0 !border-none bg-[#C7C7CC] hover:!bg-red-600 rounded-md cursor-pointer transition-colors duration-300 ease-in-out"
                aria-label="Delete activity"
              >
                <DeleteFilled className="!text-[20px] !text-[#ffffff]" />
              </button>
            </Popconfirm>

            <button
              type="button"
              disabled={deleteLoading}
              className="flex justify-center items-center w-[30px] h-[30px] shrink-0 !border-none bg-[#C7C7CC] hover:bg-primary_color rounded-md cursor-pointer transition-colors duration-300 ease-in-out"
              aria-label="Edit activity"
              onClick={() => router.push(`/activities/edit-activity?id=${pageActivity.id}`)}
            >
              <Image
                alt="edit"
                preview={false}
                src="/assets/icons/header_edit.svg"
                className="cursor-pointer"
              />
            </button>
          </div>
        )}
      </div>

      <hr
        className="w-full mb-[10px]"
        style={{ border: 'none', borderTop: '1px solid #959595', opacity: 0.3 }}
      />
      <h2
        className="tablet:block hidden mb-4 font-semibold text-[22px] leading-[32px] text-black"
        style={{ fontFamily: 'Montserrat, sans-serif' }}
      >
        {pageActivity?.title}
      </h2>
      <div className="activity-content w-full overflow-hidden mb-4">
        <div className="activity-image">
          <Image
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${pageActivity?.Image?.url}`}
            alt="activity"
            preview={false}
            wrapperStyle={{
              display: 'block',
              width: '100%',
              lineHeight: 0,
            }}
            style={{
              width: '100%',
              height: '152px',
              objectFit: 'cover',
              borderRadius: '10px',
              display: 'block',
            }}
          />
        </div>
        <div>
          {/* Title */}
          <h2
            className="tablet:hidden block mb-4 font-semibold text-[22px] leading-[24px] text-black"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            {pageActivity?.title}
          </h2>
          <p
            className="m-0 font-normal leading-[26px] text-[15px] text-[#625B71]"
            style={
              !showFullDescription
                ? {
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }
                : {}
            }
          >
            {pageActivity?.description}
          </p>
          {pageActivity?.description && (
            <button
              type="button"
              onClick={() => setShowFullDescription(!showFullDescription)}
              className="mt-2 text-primary_color font-medium bg-transparent border-none cursor-pointer p-0"
            >
              {showFullDescription ? 'Read Less' : 'Read More'}
            </button>
          )}
        </div>
      </div>

      <div
        className="w-full rounded-[10px] overflow-hidden"
        dangerouslySetInnerHTML={{ __html: iframeHtml ?? '' }}
      />
    </div>
  );
}

export default ViewActivity;
