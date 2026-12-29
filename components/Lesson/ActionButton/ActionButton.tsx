/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import { EditFilled } from '@ant-design/icons';
import { Button, Image, Popover } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';

type CardTypes = 'subject' | 'courses' | 'units' | 'lesson' | 'quiz' | 'demoCourses';

function ActionButton({
  id,
  type,
  returnUrl,
  vertical,
}: {
  id: string | number;
  type: CardTypes;
  returnUrl?: boolean;
  vertical?: boolean;
}) {
  const router = useRouter();

  const route = type === 'subject'
      ? `/subjects/edit-subject?id=${id}`
      : type === 'courses'
      ? returnUrl
        ? {
            pathname: '/courses/edit-course',
            query: {
              id,
              returnUrl: router.asPath,
            },
          }
        : `/courses/edit-course?id=${id}`
      : type === 'units'
      ? returnUrl
        ? {
            pathname: '/units/edit-unit',
            query: {
              id,
              returnUrl: router.asPath,
            },
          }
        : `/units/edit-unit?id=${id}`
      : type === 'lesson'
      ? returnUrl
        ? {
            pathname: '/lessons/edit-lesson',
            query: {
              id,
              returnUrl: router.asPath,
            },
          }
        : `/lessons/edit-lesson?id=${id}`
      : type === 'quiz'
      ? returnUrl
        ? {
            pathname: '/quizzes/edit-quiz',
            query: {
              id,
              returnUrl: router.asPath,
            },
          }
        : `/quizzes/edit-quiz?id=${id}`
      : returnUrl
      ? {
          pathname: '/demo-courses/edit-course',
          query: {
            id,
            returnUrl: router.asPath,
          },
        }
      : `/demo-courses/edit-demo-course?id=${id}`;

  const content = (
    <>
      <Button
        className="flex justify-start items-center cursor-pointer w-full gap-x-[10px] !border-none"
        icon={<EditFilled className="!text-[#C3CAD9]" />}
        onClick={(e) => {
          e?.preventDefault();
          e?.stopPropagation();
          router.push(route);
        }}
      >
        <div className="flex justify-start items-center w-full text-text_color font-[600] text-[12px]">
          Edit
        </div>
      </Button>
      {/* {type === 'quiz' && (
        <Button
          className="flex justify-start items-center
cursor-pointer w-full gap-x-[10px] !border-none"
          onClick={(e) => {
            e?.preventDefault();
            e?.stopPropagation();
            router.push(`/quizzes/attempt-quiz?id=${id}`);
          }}
          tabIndex={0}
          role="button"
          icon={(
            <Image
              src="/assets/icons/quizAttempt.png"
              preview={false}
              height={15}
              width={13}
            />
          )}
        >
          <div className="flex justify-start items-center
w-full text-gray-700 font-[600] text-[12px]">
            Attempt
          </div>
        </Button>
      )} */}
    </>
  );

  return (
    <Popover content={content}>
      <Button
        className={`!border-0 !p-0 !w-fit !h-fit ${vertical ? 'rotate-90' : ''}`}
        onClick={(e) => {
          e?.preventDefault();
          e?.stopPropagation();
        }}
        icon={(
          <Image
            preview={false}
            src="/assets/icons/threeDots.svg"
            alt="lesson-image"
            height="100%"
            width="100%"
          />
        )}
      />
    </Popover>
  );
}

export default ActionButton;
