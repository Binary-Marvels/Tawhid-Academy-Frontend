import React from 'react';
import {
 Avatar, Image, message, Rate, Spin, Typography,
} from 'antd';
import { StarFilled, UserOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { getApprovedRatings } from '../../services/ratings';

type RatingAnswer = {
  id?: number;
  value: number;
};

type ReviewUser = {
  id: number;
  username: string;
  File?: {
    id?: number;
    url?: number;
    mimeType?: number;
  };
  Student?: {
    id: number;
    firstName?: string;
    lastName?: string;
  };
};

type Review = {
  id: number;
  comment: string | null;
  createdAt: string;
  status: string;
  FromUser?: ReviewUser;
  /** Not returned by the list endpoint yet; stars are hidden until it is */
  RatingAnswers?: RatingAnswer[];
};

type Props = {
  userId?: string;
};

const REASONS = [
  {
    key: 'improve',
    icon: (
      <Image
        alt=""
        src="/assets/icons/teacherImproveIcon.svg"
        preview={false}
        height={50}
        width={50}
      />
    ),
    title: 'Helps Teacher Improve',
    description: 'Your feedback helps teachers identify strengths and areas for growth.',
  },
  {
    key: 'experience',
    icon: (
      <Image
        alt=""
        src="/assets/icons/learningExperienceIcon.svg"
        preview={false}
        height={50}
        width={50}
      />
    ),
    title: 'Better Learning Experience',
    description:
      "It's helps us ensure you continue to receive the best possible learning experience.",
  },
];

const getReviewerName = (user?: ReviewUser): string => {
  const fullName = [user?.Student?.firstName, user?.Student?.lastName].filter(Boolean).join(' ');
  return fullName || user?.username || 'Anonymous';
};

/** Average of the review's answers, rounded to the nearest half star. Null when there are none. */
const getReviewScore = (answers?: RatingAnswer[]): number | null => {
  const values = (answers ?? [])
    .map((answer) => Number(answer?.value))
    .filter((value) => !Number.isNaN(value));

  if (!values.length) return null;

  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.round(average * 2) / 2;
};

/** Teal star badge with a few sparkles around it */
function FeedbackIllustration() {
  return (
    <div className="relative mx-auto my-4 h-[110px] w-[180px]">
      <span className="absolute left-1/2 top-1/2 flex h-[76px] w-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#F1AB16] text-[32px] text-white">
        <StarFilled />
      </span>
      <span className="absolute left-[8px] top-[22px] text-[16px] text-[#E5533D]">✦</span>
      <span className="absolute right-[6px] top-[8px] text-[12px] text-[#F1AB16]">✦</span>
      <span className="absolute right-[22px] top-[48px] text-[10px] text-[#F5A623]">✦</span>
      <span className="absolute bottom-[10px] left-[22px] text-[12px] text-[#F1AB16]">✦</span>
      <span className="absolute bottom-[18px] right-[36px] text-[14px] text-[#E5533D]">✦</span>
    </div>
  );
}

function TeacherReviews({ userId }: Props) {
  const { data, isLoading } = useQuery(
    ['get-teacher-reviews', userId],
    () => getApprovedRatings({
        toUserId: Number(userId),
        skip: 0,
        take: 5,
      }),
    {
      enabled: !!userId,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to fetch Reviews');
      },
    },
  );

  const reviews: Review[] = data?.data ?? [];

  const renderReviews = () => {
    if (!userId) {
      return (
        <p className="m-0 py-6 text-center text-[14px] leading-[20px] text-[#6B6B6B]">
          Select a teacher to see their reviews.
        </p>
      );
    }

    if (isLoading) {
      return (
        <div className="flex justify-center py-6">
          <Spin />
        </div>
      );
    }

    if (reviews.length === 0) {
      return (
        <p className="m-0 py-6 text-center text-[14px] leading-[20px] text-[#6B6B6B]">
          No reviews yet.
        </p>
      );
    }

    return (
      <ul className="m-0 list-none p-0">
        {reviews.map((review, index) => {
          const score = getReviewScore(review.RatingAnswers);

          return (
            <li
              key={review.id}
              className={`flex flex-col gap-2 py-3 ${
                index !== reviews.length - 1
                  ? 'border-0 border-b border-solid border-[#EDEDF0]'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Avatar
                    size={45}
                    icon={<UserOutlined />}
                    src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${review?.FromUser?.File?.url}`}
                    className="shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] leading-[100%] font-semibold text-black">
                      {getReviewerName(review.FromUser)}
                    </div>
                    <div className="text-[14px] leading-[16px] font-normal text-black">
                      Reviewed on
                      {' '}
                      {dayjs(review.createdAt).format('MMM D, YYYY')}
                    </div>
                  </div>
                </div>
                {score !== null && (
                  <Rate disabled allowHalf value={score} className="shrink-0 text-[18px]" />
                )}
              </div>
              {review.comment && (
                <Typography.Paragraph
                  className="!m-0 w-full text-[14px] leading-[18px] font-normal !text-black break-words"
                  ellipsis={{
                    rows: 2,
                    expandable: 'collapsible',
                    symbol: (expanded: boolean) => (expanded ? 'Show less' : 'Read more'),
                  }}
                >
                  {review.comment}
                </Typography.Paragraph>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Why feedback matters */}
      <section className="rounded-[10px] border border-solid border-[#8E8E9333] bg-white px-4 py-4">
        <h3 className="m-0 text-[18px] leading-[16px] font-bold text-black">
          Why Your Feedback Matters
        </h3>
        <FeedbackIllustration />
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {REASONS.map((item) => (
            <li key={item.key} className="flex items-start gap-3">
              <span className="flex items-center justify-center">{item.icon}</span>
              <div className="min-w-0">
                <div className="text-[14px] leading-[16px] font-semibold text-black">
                  {item.title}
                </div>
                <p className="m-0 mt-0.5 text-[12px] leading-[18px] font-normal text-black">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Recent reviews */}
      <section className="rounded-[10px] border border-solid border-[#8E8E9333] bg-white px-4 py-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="m-0 text-[22px] leading-[18px] font-bold text-black">
            Parents Recent Reviews
          </h3>
        </div>

        {renderReviews()}
      </section>
    </div>
  );
}

export default TeacherReviews;

TeacherReviews.defaultProps = {
  userId: undefined,
};
