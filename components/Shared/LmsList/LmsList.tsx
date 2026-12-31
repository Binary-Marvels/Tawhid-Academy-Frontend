/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/require-default-props */
/* eslint-disable no-underscore-dangle */
import React from 'react';
import {
 Avatar, Col, Image, Row,
} from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useRouter } from 'next/router';
import ActionButton from '../../Lesson/ActionButton/ActionButton';

dayjs.extend(relativeTime);

interface ImageInterface {
  id: number;
  url: string;
}
interface ListProps {
  id: number;
  difficultyRate?: number;
  noOfSlides: number;
  Illustration: any;
  Enrollment?: any;
  title: string;
  durationType: string;
  UnitSequence?: { sequence: number }[];
  CourseSequence?: { sequence: number };
  counts: {
    courses?: number;
    units?: number;
    lessons?: number;
  };
  _count?: {
    Enrollment?: number;
    Lesson?: number;
    Unit?: number;
    Student?: number;
    Illustrations?: number;
    Documents?: number;
    SlideDeck?: number;
    LessonAttempt?: number;
    Quiz?: number;
  };
  updatedAt?: string;
  duration?: string;
  difficulty?: string;
  description?: string;
  rating?: number;
  Image?: ImageInterface;
  LessonQuizSequence?: any;
  LessonSequence?: any;
}

type LessonTypes = 'courses' | 'units' | 'lesson' | 'quiz';

function LmsList({
  card,
  type,
  returnUrl,
}: {
  card: ListProps;
  type: LessonTypes;
  returnUrl?: boolean;
}) {
  const router = useRouter();
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;

  const isBlocked = type === 'lesson' && userRole === 'STUDENT' && (card?._count?.LessonAttempt ?? 0) === 0;

  const cardRoute = () => {
    if (isBlocked) {
      return;
    }

    if (userRole !== 'TEACHER') {
      undefined;
    }
    if (type === 'courses') {
      router.push(`/courses/course?id=${card?.id}&&name=${card?.title}`);
    } else if (type === 'units') {
      router.push(`/units/unit?id=${card?.id}&&name=${card?.title}`);
    } else if (type === 'lesson') {
      router.push(`/lessons/general-info?id=${card?.id}&&name=${card?.title}`);
    } else if (type === 'quiz') {
      router.push(`/quizzes/quiz-detail?id=${card?.id}&&name=${card?.title}&&title=${card?.title}`);
    } else {
      undefined;
    }
  };

  const lmsImageSrc = card?.Illustration?.url
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${card?.Illustration?.url}`
    : '/assets/images/dummy.jpg';

  const quizImageSrc = card?.Image?.url
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${card?.Image?.url}`
    : '/assets/images/dummy.jpg';

  const imageSrc = type === 'quiz' ? quizImageSrc : lmsImageSrc;

  return (
    <Row
      className={`w-full rounded-[3px] py-[10px] px-[3px] border-solid border-[#8E8E93] border-[1px] ${userRole === 'TEACHER' && 'cursor-pointer'} ${
        !isBlocked && 'cursor-pointer'
      }`}
      onClick={() => cardRoute()}
      gutter={[0, 8]}
    >
      {type === 'courses' ? (
        <Col xs={6} sm={3} md={3} lg={3} xl={3}>
          <div className="flex items-center justify-start p-2 gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/lmsLessonIcon.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?.CourseSequence?.sequence}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Course</span>
          </div>
        </Col>
      ) : type === 'units' ? (
        <Col xs={6} sm={3} md={3} lg={3} xl={3}>
          <div className="flex items-center justify-start p-2 gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/unit.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?.UnitSequence?.[0]?.sequence}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Unit</span>
          </div>
        </Col>
      ) : type === 'quiz' ? (
        <Col xs={5} sm={5} md={5} lg={5} xl={5}>
          <div className="flex items-center justify-start p-2 gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/QuizIconWithBg.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Quiz </span>
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?.LessonQuizSequence[0]?.sequence || 0}
            </span>
          </div>
        </Col>
      ) : type === 'lesson' ? (
        <Col xs={8} sm={5} md={5} lg={5} xl={5}>
          <div className="flex items-center justify-start p-2 gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/green-book.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Lesson </span>
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?.LessonSequence[0]?.sequence || 0}
            </span>
          </div>
        </Col>
      ) : (
        <Col xs={6} sm={5} md={5} lg={5} xl={5}>
          <div className="flex items-center justify-start p-2 gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/green-book.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Lesson </span>
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {String(card?._count?.Lesson || 0)?.padStart(2, '0')}
            </span>
          </div>
        </Col>
      )}
      {/* Image */}
      <Col xs={24} sm={10} md={10} lg={10} xl={10}>
        <div className="flex items-center gap-4 flex-grow h-full w-full">
          <div className="flex justify-start items-start">
            {userRole === 'ADMIN' || userRole === 'LMS_MANAGER' ? (
              <ActionButton type={type} id={card?.id} returnUrl={returnUrl} vertical />
            ) : (
              <div className="pr-2" />
            )}
            <Image
              preview={false}
              src={imageSrc}
              alt={card?.title}
              width={85}
              height={53}
              className="object-cover rounded-md"
            />
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between flex-grow gap-[2px]">
            <h3 className="text-[12px] leading-[15px] font-[600] text-[#000000] line-clamp-1">
              {card?.title}
            </h3>
            {userRole !== 'STUDENT' && (
              <p className="text-[11px] leading-[15px] font-[400] text-[#000000] opacity-70">
                Edited
                {' '}
                {card?.updatedAt ? dayjs(card.updatedAt)?.fromNow() : 'N/A'}
                {' '}
                •
                {' '}
                {card?._count?.Student || 0}
                {' '}
                Student Enrolled
              </p>
            )}
          </div>
        </div>
      </Col>

      {/* Badges - 1 */}
      {type === 'courses' ? (
        <Col xs={6} sm={4} md={4} lg={4} xl={4} className="flex">
          <div className="flex items-center justify-start gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/unit.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?._count?.Unit || 0}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Units</span>
          </div>
          <div className="flex items-center justify-start gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/lesson.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?._count?.Lesson || 0}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Lessons</span>
          </div>
        </Col>
      ) : type === 'units' ? (
        <Col xs={6} sm={3} md={3} lg={3} xl={3}>
          <div className="flex items-center justify-start gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/green-book.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?._count?.Lesson || 0}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Lessons</span>
          </div>
        </Col>
      ) : type === 'quiz' ? (
        <Col xs={5} sm={5} md={5} lg={5} xl={5}>
          <div className="flex items-center justify-start gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/QuizIconWithBg.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Quiz </span>
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?.LessonQuizSequence[0]?.sequence || 0}
            </span>
          </div>
        </Col>
      ) : type === 'lesson' ? (
        <Col xs={0} sm={0} md={0} lg={0} xl={0}>
          {/* <div className="flex items-center justify-start gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/green-book.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Lesson </span>
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?.LessonSequence[0]?.sequence || 0}
            </span>
          </div> */}
        </Col>
      ) : (
        <Col xs={6} sm={5} md={5} lg={5} xl={5}>
          <div className="flex items-center justify-start gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/green-book.svg"
              alt="lesson"
              width={22}
              height={22}
            />
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Lesson </span>
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {String(card?._count?.Lesson || 0)?.padStart(2, '0')}
            </span>
          </div>
        </Col>
      )}

      {/* Badges - 2 */}
      {type === 'courses' && userRole !== 'STUDENT' ? (
        <Col xs={6} sm={4} md={4} lg={4} xl={4}>
          <div className="flex items-center justify-center gap-1 h-full w-full">
            <div className="flex -space-x-3">
              {card?.Enrollment?.slice(0, 3)?.map((item: any) => {
                const student = item.Student;
                const file = student.User?.File;
                const hasImage = file && file.url;

                return hasImage ? (
                  <Image
                    key={student.id}
                    preview={false}
                    src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${file.url}`}
                    alt={`${student.firstName} ${student.lastName}`}
                    width={30}
                    height={30}
                    className="rounded-full border border-white"
                  />
                ) : (
                  <Avatar
                    key={student.id}
                    style={{
                      backgroundColor: '#F1AB16',
                      border: '1px solid white',
                    }}
                    className="w-[30px] h-[30px] flex items-center justify-center text-white font-medium uppercase"
                  >
                    {student.firstName?.charAt(0)}
                  </Avatar>
                );
              })}
            </div>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">
              {card?._count?.Enrollment}
              {' '}
              Students
            </span>
          </div>
        </Col>
      ) : type === 'units' ? (
        <Col xs={6} sm={5} md={5} lg={5} xl={5}>
          <div className="flex items-center justify-center gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/QuizIconWithBg.svg"
              alt="Illustrations"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?._count?.Quiz || 0}
              {' '}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Quizzes</span>
          </div>
        </Col>
      ) : type === 'lesson' ? (
        <Col xs={8} sm={5} md={5} lg={5} xl={5}>
          <div className="flex items-center gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/QuizIconWithBg.svg"
              alt="Illustrations"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?._count?.Quiz || 0}
              {' '}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Quizzes</span>
          </div>
        </Col>
      ) : (
        <Col
          xs={userRole === 'STUDENT' ? 8 : 6}
          sm={userRole === 'STUDENT' ? 4 : 3}
          md={userRole === 'STUDENT' ? 4 : 3}
          lg={userRole === 'STUDENT' ? 4 : 3}
          xl={userRole === 'STUDENT' ? 4 : 3}
        >
          <div className="flex items-center justify-center gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/alarmIcon.svg"
              alt="alarmIcon"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?.duration || 0}
              {' '}
            </span>
          </div>
        </Col>
      )}

      {/* Badges - 3 */}
      {type === 'courses' ? (
        <Col xs={6} sm={3} md={3} lg={3} xl={3}>
          <div className="flex items-center gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/flowise.svg"
              alt="rating"
              width={22}
              height={22}
            />
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">
              {card?.durationType}
            </span>
          </div>
        </Col>
      ) : type === 'units' ? (
        <Col xs={6} sm={3} md={3} lg={3} xl={3}>
          <div className="flex items-center gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/docIcon.svg"
              alt="docIcon"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?._count?.Documents || 0}
              {' '}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Docs</span>
          </div>
        </Col>
      ) : type === 'lesson' ? (
        <Col xs={8} sm={4} md={4} lg={4} xl={4}>
          <div className="flex items-center gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/slideDeckIcon.svg"
              alt="docIcon"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {card?.noOfSlides ?? 0}
            </span>
            <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Slides</span>
          </div>
        </Col>
      ) : (
        <Col xs={6} sm={4} md={4} lg={4} xl={4}>
          <div className="flex items-center gap-1 h-full w-full">
            <Image
              preview={false}
              src="/assets/icons/difficultyIcon.svg"
              alt="difficultyIcon"
              width={22}
              height={22}
            />
            <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
              {(card?.difficulty || 'Medium')?.charAt(0)?.toUpperCase()
                + (card?.difficulty || 'Medium')?.slice(1)?.toLowerCase()}
            </span>
          </div>
        </Col>
      )}
    </Row>
  );
}

export default LmsList;
