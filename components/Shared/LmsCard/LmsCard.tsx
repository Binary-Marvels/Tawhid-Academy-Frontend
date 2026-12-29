/* eslint-disable react/require-default-props */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-nested-ternary */
import React, { useEffect, useState } from 'react';
import Link from 'next/link'; // Import Link for routing
import { Image } from 'antd';
import dayjs from 'dayjs';
import DOMPurify from 'dompurify';
import relativeTime from 'dayjs/plugin/relativeTime';
import ActionButton from '../../Lesson/ActionButton/ActionButton';

dayjs.extend(relativeTime);

interface ImageInterface {
  id: number;
  url: string;
}
interface CardProps {
  id: number;
  Illustration: any;
  title: string;
  descriptions: string;
  counts: { courses?: number; units?: number; lessons?: number };
  _count?: {
    Enrollment?: number;
    Lesson?: number;
    Quiz?: number;
    Question?: number;
    Student?: number;
    Unit?: number;
    QuizAttempt?: number;
    LessonAttempt?: number;
  };
  CourseSequence?: {
    sequence?: number;
  };
  UnitSequence?: {
    sequence?: number;
  }[];
  LessonQuizSequence?: any;
  LessonSequence?: any;
  updatedAt?: string;
  difficulty?: string;
  duration?: string;
  recAge?: string;
  description?: string;
  timeDuration?: string;
  type?: string;
  Image?: ImageInterface;
}

type LessonTypes = 'subject' | 'courses' | 'units' | 'lesson' | 'quiz' | 'demoCourses';

function SafeContent({ content }: { content: any }) {
  // const isHtml = (str: any) => typeof str === 'string' && /<[a-z][\s\S]*>/i.test(str);

  if (!content) return null;

  const sanitizedText = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });

  // eslint-disable-next-line react/no-danger
  return <span dangerouslySetInnerHTML={{ __html: sanitizedText }} />;
}

function LmsCard({
  card,
  type,
  returnUrl,
}: {
  card: CardProps;
  type: LessonTypes;
  returnUrl?: boolean;
}) {
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const [route, setRoute] = useState<string>(`/subjects/subject?id=${card?.id}`);

  useEffect(() => {
    if (type === 'subject') {
      setRoute(`/subjects/subject?id=${card?.id}&&name=${card?.title}`);
    } else if (type === 'courses') {
      setRoute(`/courses/course?id=${card?.id}&&name=${card?.title}`);
    } else if (type === 'units') {
      setRoute(`/units/unit?id=${card?.id}&&name=${card?.title}`);
    } else if (type === 'lesson') {
      setRoute(`/lessons/general-info?id=${card?.id}&&name=${card?.title}`);
    } else if (type === 'quiz') {
      setRoute(`/quizzes/quiz-detail?id=${card?.id}&&name=${card?.title}&&title=${card?.title}`);
    } else if (type === 'demoCourses') {
      setRoute(`/demo-courses/course?id=${card?.id}&&name=${card?.title}&&title=${card?.title}`);
    }
  }, [type, card]);

  const lmsImageSrc = card?.Illustration?.url
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${card?.Illustration?.url}`
    : '/assets/images/dummy.jpg';

  const quizImageSrc = card?.Image?.url
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${card?.Image?.url}`
    : '/assets/images/dummy.jpg';

  const imageSrc = type === 'quiz' ? quizImageSrc : lmsImageSrc;

  const isBlocked = type === 'lesson' && userRole === 'STUDENT' && (card?._count?.LessonAttempt ?? 0) === 0;

  const cardContent = (
    <div
      className={`!h-[342px] mobile:max-w-full max-w-[265px] w-full rounded-[10px] border-[1px] border-solid border-[#8E8E93] p-[4px] relative ${!isBlocked && 'cursor-pointer'}`}
    >
      {/* Top Image Section */}
      <div className="relative h-[150px] w-full">
        <Image
          preview={false}
          src={imageSrc}
          alt={card?.title}
          height="100%"
          width="100%"
          className="object-cover w-full h-full rounded-[10px]"
        />
        {!((type === 'courses' && userRole === 'STUDENT') || type === 'demoCourses') && (
          <div className="absolute top-[8px] left-[8px] bg-black text-white text-[13px] px-2 py-[2px] rounded-md flex items-center opacity-80">
            {type === 'subject' && `${card?.counts?.courses || 0} Course`}
            {type === 'courses' && `${card?._count?.Enrollment || 0} Enrolled`}
            {type === 'units' && `${card?._count?.Lesson || 0} Lesson`}
            {type === 'lesson' && `${card?._count?.Quiz || 0} Quizzes`}
            {type === 'quiz' && `${card?._count?.Question} Question`}
            <Image
              preview={false}
              src="/assets/icons/list.svg"
              alt="list icon"
              className="ml-2 !w-[10px] !h-[10px] mb-[2px]"
            />
          </div>
        )}
      </div>

      {/* Text Content */}
      <div className="px-[10px] mt-1 flex flex-col gap-2 ">
        {type === 'subject' ? (
          <div className="flex items-center font-[500] gap-1 text-[12px] text-text_black_70">
            <Image
              preview={false}
              src="/assets/icons/file.svg"
              alt="file icon"
              className="w-4 h-4 mb-[3px]"
            />
            <span>Subject</span>
          </div>
        ) : type === 'courses' ? (
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-text_black_70">
            <div className="flex items-center gap-1 whitespace-nowrap">
              <Image
                preview={false}
                src="/assets/icons/closed-book.svg"
                alt="closed book"
                className="w-4 h-4 mb-[3px] "
              />
              <span>
                {card?._count?.Unit}
                {' '}
                Units
              </span>
            </div>

            {card?.difficulty && (
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span>•</span>

                <div className="flex items-center gap-1">
                  <Image
                    preview={false}
                    src="/assets/icons/dificulty-meeter.svg"
                    alt="difficulty"
                    className="w-4 h-4 mb-[3px] "
                  />
                  <span className="capitalize">{card.difficulty.toLowerCase()}</span>
                </div>
              </div>
            )}

            {card?.recAge && (
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span>•</span>

                <div className="flex items-center gap-1">
                  <Image
                    preview={false}
                    src="/assets/icons/person.svg"
                    alt="person"
                    className="w-4 h-4"
                  />
                  <span>{card.recAge}</span>
                </div>
              </div>
            )}

            {card?.CourseSequence?.sequence && (
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span>•</span>

                <div className="flex items-center gap-1">
                  <Image
                    preview={false}
                    src="/assets/icons/lmsLessonIcon.svg"
                    alt="sequence"
                    className="w-4 h-4  "
                  />
                  <span>{card.CourseSequence.sequence}</span>
                </div>
              </div>
            )}
          </div>
        ) : type === 'units' ? (
          <div className="flex gap-[5px]">
            <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70">
              <Image
                preview={false}
                src="/assets/icons/book-open.svg"
                alt="closed book"
                className="w-4 h-4 mb-[3px]"
              />
              <span>
                {card?._count?.Lesson}
                {' '}
                Lesson
              </span>
            </div>
            <span className="text-text_black_70">•</span>
            <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70">
              <Image
                preview={false}
                src="/assets/icons/Quiz-icon.svg"
                alt="dificulty meeter"
                className="w-4 h-4 mb-[3px]"
              />
              <span>
                {card?._count?.Quiz}
                {' '}
                Quiz
              </span>
            </div>
            {card?.UnitSequence?.[0]?.sequence && <span className="text-text_black_70">•</span>}
            {card?.UnitSequence?.[0]?.sequence && (
              <div
                className="flex
              items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70"
              >
                <Image
                  preview={false}
                  src="/assets/icons/unit.svg"
                  alt="sequence icon"
                  className="!w-6 !h-6 mb-[2px]"
                />
                <span>{card?.UnitSequence?.[0]?.sequence}</span>
              </div>
            )}
          </div>
        ) : type === 'lesson' ? (
          <div className="flex gap-[5px]">
            <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70">
              <Image
                preview={false}
                src="/assets/icons/slide-deck.svg"
                alt="closed book"
                className="w-4 h-4"
              />
              <span>Slide Deck</span>
            </div>
            <span className="text-text_black_70">•</span>

            <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70">
              <Image
                preview={false}
                src="/assets/icons/red-clock.svg"
                alt="dificulty meeter"
                className="w-4 h-4"
              />
              <span>{card?.timeDuration}</span>
            </div>

            {card?.LessonSequence[0]?.sequence && <span className="text-text_black_70">•</span>}

            {card?.LessonSequence[0]?.sequence && (
              <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70">
                <Image
                  preview={false}
                  src="/assets/icons/green-book.svg"
                  alt="sequence icon"
                  className="w-4 h-4 mb-[2px]"
                />
                <span>{card?.LessonSequence[0]?.sequence || 0}</span>
              </div>
            )}
          </div>
        ) : type === 'quiz' ? (
          <div className="flex gap-[5px]">
            <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70 !capitalize">
              <Image
                preview={false}
                src="/assets/icons/Quiz-icon.svg"
                alt="closed book"
                className="w-4 h-4 mb-[2px]"
              />
              <span className="truncate" title={card?.type?.toLowerCase()?.replaceAll('_', ' ')}>
                {card?.type?.toLowerCase()?.replaceAll('_', ' ')}
              </span>
            </div>
            {card?.duration && <span className="text-text_black_70">•</span>}

            {card?.duration && (
              <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70">
                <Image
                  preview={false}
                  src="/assets/icons/red-clock.svg"
                  alt="dificulty meeter"
                  className="w-4 h-4"
                />
                <span className="truncate" title={card?.duration}>
                  {card?.duration}
                </span>
              </div>
            )}

            <span className="text-text_black_70">•</span>

            <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70">
              <Image
                preview={false}
                src="/assets/icons/QuizIconWithBg.svg"
                alt="sequence icon"
                className="w-4 h-4 mb-[2px]"
              />
              <span>{card?.LessonQuizSequence[0]?.sequence || 0}</span>
            </div>
          </div>
        ) : (
          type === 'demoCourses' && (
            <div className="flex gap-[5px]">
              {card?.difficulty && (
                <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70 !capitalize">
                  <Image
                    preview={false}
                    src="/assets/icons/dificulty-meeter.svg"
                    alt="dificulty meeter"
                    className="w-4 h-4 mb-[3px]"
                  />
                  <span>{card?.difficulty?.toLowerCase()}</span>
                </div>
              )}
              {card?.difficulty && card?.recAge && <span className="text-text_black_70">•</span>}

              {card?.recAge && (
                <div className="flex items-center font-[500] justify-center gap-1 text-[12px] text-text_black_70">
                  <Image
                    preview={false}
                    src="/assets/icons/person.svg"
                    alt="person"
                    className="w-4 h-4 mb-[2px]"
                  />
                  <span>{card?.recAge}</span>
                </div>
              )}
            </div>
          )
        )}

        {/* Title */}
        <h3 className="text-sm font-[600] text-black line-clamp-2 leading-[18px]">{card?.title}</h3>

        {/* Description */}
        <p
          className={`text-[10px] text-text_black_70 leading-[16px] ${
            type === 'subject' || type === 'units'
              ? 'line-clamp-5'
              : type === 'quiz'
                ? 'line-clamp-1'
                : 'line-clamp-3'
          } font-[400]`}
        >
          <SafeContent content={card?.descriptions || card?.description} />
        </p>

        {/* Lesson and Unit Badges */}

        {type === 'subject' ? (
          // <div className="flex items-center gap-3">
          //   <div className="flex flex-wrap gap-2 text-[12px]
          // leading-[13px] justify-center items-center text-[#575759] font-[400]">
          //     <Image
          //       preview={false}
          //       src="/assets/icons/open-book.svg"
          //       alt="lesson"
          //       className="w-3 h-3"
          //     />

          //     <div>
          //       <span className="font-[500]">{card?.counts?.lessons}</span>
          //       {' '}
          //       Lesson
          //     </div>
          //   </div>
          //   <div className="flex flex-wrap gap-2 text-[11px]
          // leading-[13px] justify-center items-center text-[#575759] font-[400]">
          //     <Image
          //       preview={false}
          //       src="/assets/icons/close-book.svg"
          //       alt="unit"
          //       className="w-3 h-3"
          //     />

          //     <div>
          //       <span className="font-[500]">{card?.counts?.units}</span>
          //       {' '}
          //       Unit
          //     </div>
          //   </div>
          // </div>
          ''
        ) : type === 'courses' ? (
          <div className="flex justify-between items-center">
            <div className="flex flex-wrap gap-2 text-[12px] leading-[13px] justify-center items-center text-[#575759] font-[400]">
              <Image
                preview={false}
                src="/assets/icons/green-book.svg"
                alt="unit"
                className="w-3 h-3"
              />
              <div>
                <span className="font-[500]">{`${card?._count?.Lesson}`}</span>
                {' '}
                Lesson
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] leading-[13px] justify-center items-center text-[#575759] font-[400]">
              <Image
                preview={false}
                src="/assets/icons/iconQuiz.svg"
                alt="quiz"
                className="w-3 h-3 "
              />
              {' '}
              <div>
                <span className="font-[500]">{`${card?._count?.Quiz}`}</span>
                {' '}
                Quizzes
              </div>
            </div>
            <div>
              <Image
                preview={false}
                src="/assets/icons/add-user-icon.svg"
                alt="unit"
                className="w-3 h-3"
              />
            </div>
          </div>
        ) : type === 'units' ? (
          <div className="flex gap-2" />
        ) : type === 'lesson' ? (
          <div className="flex justify-between items-center">
            {/* <div className="flex flex-wrap gap-2 text-[11px]
 leading-[13px] justify-center items-center text-[#575759] font-[400]">
                <Image
                  preview={false}
                  src="/assets/icons/close-book.svg"
                  alt="lesson"
                  className="w-3 h-3"
                />

                Unit
              </div> */}
            <div className="flex flex-wrap gap-2 text-[11px] leading-[13px] justify-center items-center text-[#575759] font-[400]">
              <Image
                preview={false}
                src="/assets/icons/iconQuiz.svg"
                alt="unit"
                className="w-3 h-3"
              />

              <div>
                <span className="font-[500]">
                  {' '}
                  {card?._count?.Quiz}
                </span>
                {' '}
                Quizzes
              </div>
            </div>
            <div>
              <Image
                preview={false}
                src="/assets/icons/add-user-icon.svg"
                alt="unit"
                className="w-3 h-3"
              />
            </div>
          </div>
        ) : (
          type === 'quiz' && (
            <div className="flex flex-col w-full gap-[15px]">
              <div className="w-full flex justify-between items-center gap-1">
                <div className="flex items-center gap-1 text-[11px] leading-[16px]">
                  <Image
                    preview={false}
                    src="/assets/icons/enrollStudentIcon.svg"
                    alt="lesson"
                    className="w-3 h-3 mb-[2px]"
                  />
                  {card?._count?.Student || 0}
                  {' '}
                  + Enrolled
                </div>
                <div className="flex items-center gap-1 text-[11px] leading-[16px]">
                  <Image
                    preview={false}
                    src="/assets/icons/quizCompleteIcon.svg"
                    alt="unit"
                    className="w-3 h-3 mb-[2px]"
                  />
                  {card?._count?.QuizAttempt}
                  {' '}
                  Quiz Completed
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex flex-wrap gap-2 text-[11px] leading-[13px] justify-center items-center text-[#575759] font-[400]">
                  <Image
                    preview={false}
                    src="/assets/icons/close-book.svg"
                    alt="lesson"
                    className="w-3 h-3"
                  />

                  <div>
                    <span className="font-[500]">
                      {' '}
                      {card?._count?.Unit}
                    </span>
                    {' '}
                    Unit
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-[12px] leading-[13px] justify-center items-center text-[#575759] font-[400]">
                  <Image
                    preview={false}
                    src="/assets/icons/lmsLessonIcon.svg"
                    alt="unit"
                    className="w-3 h-3"
                  />

                  <div>
                    <span className="font-[500]">
                      {' '}
                      {card?._count?.Lesson}
                      {' '}
                    </span>
                    {' '}
                    Lessons
                  </div>
                </div>
                {/* <div>
                    <Image
                      preview={false}
                      src="/assets/icons/add-user-icon.svg"
                      alt="unit"
                      className="w-3 h-3"
                    />
                  </div> */}
              </div>
            </div>
          )
        )}
        {/* Footer */}
        <div className="w-full text-[10px] text-text_black_70 flex items-center justify-between font-[400] leading-[16px]  absolute bottom-1 left-0 right-0 px-[14px] ">
          <div>
            {card?.updatedAt && (
              <span>
                Edited&nbsp;
                {dayjs(card?.updatedAt)?.fromNow()}
              </span>
            )}
            {(type === 'units' || type === 'lesson') && <span className="mx-2">•</span>}
            {type === 'units' || type === 'lesson' ? `${card?._count?.Quiz} Quizzes` : ''}
          </div>
          {type === 'subject' && card?._count?.Student ? <span>•</span> : ''}

          {type === 'subject' && card?._count?.Student
            ? `${card?._count?.Student || 0} Students Enrolled`
            : ''}
          {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
            <div>
              <ActionButton type={type} id={card?.id} returnUrl={returnUrl} />
            </div>
          )}

          {/* {type === 'quiz' && (
              <div>
                <QuizCardActions quizId={card?.id} />
              </div>
            )} */}
        </div>
      </div>
    </div>
  );

  return isBlocked ? (
    <div className="block">{cardContent}</div>
  ) : (
    <Link href={route} className="block">
      {cardContent}
    </Link>
  );
}
export default LmsCard;
