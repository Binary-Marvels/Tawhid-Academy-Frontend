/* eslint-disable max-len */
import React, { useEffect, useState } from 'react';
import moment from 'moment-timezone';
import {
 Alert, Avatar, Button, Image, Input, Rate, Skeleton, Spin, Tag, Tooltip, message,
} from 'antd';
import {
  AimOutlined,
  ClockCircleOutlined,
  ReadOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { getRatingQuestions } from '../../services/ratingQuestions';
import { submitTeacherRating } from '../../services/rating';
import { getUserByID } from '../../services/viewProfile';

type Teacher = {
  name: string;
  role: string;
  /** Short label for the card, e.g. "Tajweed ul Quran & English +5" */
  subjects: string;
  /** Full comma-separated course list, shown in a tooltip */
  allSubjects: string;
  hasMoreSubjects: boolean;
  rating: number;
  reviewCount: number;
  studentCount: number;
  avatarUrl?: string;
};

type QuestionIcon = {
  icon: React.ReactNode;
  iconClass: string; // Tailwind text + bg classes for the icon circle
};

type Question = QuestionIcon & {
  id: number;
  question: string;
};

interface Answer {
  questionId: number;
  value: number;
}

interface SubmitTeacherRatingPayload {
  toUserId?: string;
  answers: Answer[];
  comment: string;
}

type Props = {
  /** Selected teacher (from TeacherSelect in RateTeacher) */
  teacherId: number | null;
  /** User id of the selected teacher, sent as `toUserId` */
  userId: string;
  /** True when the current user has already rated the selected teacher */
  isRating: boolean;
  /** When the current user reviewed the selected teacher this month, if they did */
  lastRatedAt: string | null;
};

// a teacher can be reviewed once a month: the next review opens on the 1st of next month
const nextReviewDate = (lastRatedAt: string | Date) => moment(lastRatedAt).add(1, 'month').startOf('month');

const QUESTION_ICONS: QuestionIcon[] = [
  {
    icon: <ReadOutlined />,
    iconClass: 'bg-[#1589721A] text-[#029385]',
  },
  {
    icon: <UserOutlined />,
    iconClass: 'bg-[#0175E01A] text-[#0175E0]',
  },
  {
    icon: <VideoCameraOutlined />,
    iconClass: 'bg-[#A55FEF1A] text-[#A55FEF]',
  },
  {
    icon: <AimOutlined />,
    iconClass: 'bg-[#FF66331A] text-[#FF6633]',
  },
  {
    icon: <ClockCircleOutlined />,
    iconClass: 'bg-[#F790291A] text-[#F79029]',
  },
];

const MAX_VISIBLE_SUBJECTS = 2;

/** Average of each review's average score, so reviews with different question counts weigh equally */
const getAverageRating = (receivedRatings: any[]): number => {
  const scores: number[] = receivedRatings
    .map((review: any) => {
      const values: number[] = (review?.RatingAnswers ?? [])
        .map((answer: any) => Number(answer?.value))
        .filter((value: number) => !Number.isNaN(value));

      return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
    })
    .filter((score: number | null): score is number => score !== null);

  return scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
};

/** Maps the getUserByID response (`{ user }`) to what the teacher card needs */
const mapTeacher = (user: any): Teacher | null => {
  if (!user) return null;

  const teacher = user.Teacher;
  const receivedRatings: any[] = user.ReceivedRatings ?? [];

  const courses: string[] = (teacher?.Course ?? []).map((c: any) => c?.title).filter(Boolean);
  const extraCourses = courses.length - MAX_VISIBLE_SUBJECTS;

  // Same student can appear in both lists, so count unique ids
  const studentIds = new Set(
    [
      ...(teacher?.CourseEnrollment ?? []).map((e: any) => e?.Student?.id),
      ...(teacher?.StudentBySlots ?? []).map((s: any) => s?.id),
    ].filter((id) => id !== undefined && id !== null),
  );

  const role = String(user.role ?? '');

  return {
    name:
      [teacher?.firstName, teacher?.lastName].filter(Boolean).join(' ')
      || user.username
      || 'Teacher',
    role: role ? `${role.charAt(0)}${role.slice(1).toLowerCase()}` : 'Teacher',
    subjects: courses.length
      ? `${courses.slice(0, MAX_VISIBLE_SUBJECTS).join(' & ')}${extraCourses > 0 ? ` +${extraCourses}` : ''}`
      : 'No courses assigned',
    allSubjects: courses.join(', '),
    hasMoreSubjects: extraCourses > 0,
    rating: getAverageRating(receivedRatings),
    reviewCount: receivedRatings.length,
    studentCount: studentIds.size,
    // TODO: map the profile photo from user.File once its shape is known
    avatarUrl: user?.File?.url ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${user?.File?.url}` : '',
  };
};

function TeacherRatingForm({
  teacherId, userId, isRating, lastRatedAt,
}: Props) {
  const queryClient = useQueryClient();
  const [ratings, setRatings] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState('');
  // a review just sent (or refused as already sent): locks the form at once, before the
  // teacher list reloads
  const [sentAt, setSentAt] = useState<string | null>(null);
  useEffect(() => {
    setSentAt(null);
  }, [teacherId]);
  const lastReviewAt = sentAt ?? lastRatedAt;
  const isAlreadyReviewed = isRating || !!sentAt;

  const { data, isLoading: isQuestionsLoading } = useQuery(
    ['get-all-rating-questions'],
    () => getRatingQuestions(),
    {
      retry: 2,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to fetch questions');
      },
    },
  );

  const { data: teacherData, isLoading: isTeacherLoading } = useQuery(
    ['get-teacher-data', userId],
    () => getUserByID({ userId }),
    {
      enabled: !!userId,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to fetch teacher');
      },
    },
  );

  const teacher = mapTeacher(teacherData?.user);

  const mappedQuestions: Question[] = (data?.data || []).map((q: any, index: number) => {
    const { icon, iconClass } = QUESTION_ICONS[index % QUESTION_ICONS.length];

    return {
      id: q?.id,
      question: q?.question,
      icon,
      iconClass,
    };
  });

  const handleReset = () => {
    setRatings({});
    setFeedback('');
  };

  const { mutate, isLoading: isSubmitting } = useMutation(
    (payload: SubmitTeacherRatingPayload) => submitTeacherRating(payload),
    {
      onSuccess: (response: any) => {
        message.success(response?.message || 'Rating submitted successfully');
        setSentAt(new Date().toISOString());
        handleReset();
        queryClient.invalidateQueries(['get-all-teachers']);
        queryClient.invalidateQueries(['get-teacher-reviews', userId]);
        queryClient.invalidateQueries(['get-teacher-data', userId]);
      },
      onError: (err: any) => {
        // already reviewed this month (e.g. from another tab): show the dates instead
        const lastRatingDate = err?.response?.data?.lastRatingDate;
        if (lastRatingDate) {
          setSentAt(lastRatingDate);
          handleReset();
          return;
        }
        message.error(err?.response?.data?.message || 'Failed to submit rating');
      },
    },
  );

  const isFormDisabled = !teacherId || isAlreadyReviewed || isSubmitting;
  const canSubmit = !isFormDisabled && !isQuestionsLoading && mappedQuestions.length > 0;

  const handleSubmit = () => {
    if (!teacherId) return;

    const hasUnrated = mappedQuestions.some((q) => !ratings[q.id]);
    if (hasUnrated) {
      message.warning('Please rate every question before submitting.');
      return;
    }

    mutate({
      toUserId: userId,
      answers: mappedQuestions.map((q) => ({
        questionId: q.id,
        value: ratings[q.id],
      })),
      comment: feedback.trim(),
    });
  };

  const renderTeacherCard = () => {
    if (isTeacherLoading) {
      return (
        <Skeleton avatar={{ size: 80 }} active title={{ width: 160 }} paragraph={{ rows: 1 }} />
      );
    }

    if (!teacher) {
      return (
        <>
          <Avatar size={80} icon={<UserOutlined />} />
          <span className="text-[14px] leading-[20px] text-[#6B6B6B]">
            Select a teacher to see their details and share your rating.
          </span>
        </>
      );
    }

    return (
      <>
        <Avatar size={80} src={teacher.avatarUrl} icon={<UserOutlined />} />
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[14px] leading-[16px] font-medium text-black">
              {teacher.name}
            </span>
            <Tag
              bordered
              className="m-0 text-[10px] leading-[12px] font-normal px-2 !text-[#13B23B] !bg-[#13B23B1A] !border-[#13B23B]"
            >
              {teacher.role}
            </Tag>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#4B4B4B]">
            <Tooltip title={teacher.hasMoreSubjects ? teacher.allSubjects : undefined}>
              <span className="flex items-center gap-1 text-[13px] leading-[100%] font-normal">
                <Image
                  alt=""
                  preview={false}
                  height={18}
                  width={18}
                  src="/assets/icons/lmsOutline.svg"
                />
                {teacher.subjects}
              </span>
            </Tooltip>
            <span className="h-3 w-px bg-[#D0D0D5]" />
            <span className="flex items-center gap-1 text-[13px] leading-[100%] font-normal">
              <Image
                alt=""
                preview={false}
                height={15}
                width={15}
                src="/assets/icons/starOutline.svg"
              />
              {teacher.reviewCount > 0
                ? `${teacher.rating.toFixed(1)} (${teacher.reviewCount} ${
                    teacher.reviewCount === 1 ? 'review' : 'reviews'
                  })`
                : 'No reviews yet'}
            </span>
            <span className="h-3 w-px bg-[#D0D0D5]" />
            <span className="flex items-center gap-1 text-[13px] leading-[100%] font-normal">
              <Image
                alt=""
                preview={false}
                height={13}
                width={13}
                src="/assets/icons/userOutline.svg"
              />
              {`${teacher.studentCount} ${teacher.studentCount === 1 ? 'Student' : 'Students'}`}
            </span>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* already reviewed this month: when, and when the next review opens */}
      {teacherId && isAlreadyReviewed && (
        <Alert
          type="success"
          showIcon
          className="!rounded-[10px]"
          message="You have already reviewed this teacher"
          description={lastReviewAt
            ? `Your last review was sent on ${moment(lastReviewAt).format('D MMM YYYY')}. You can review this teacher again from ${nextReviewDate(lastReviewAt).format('D MMM YYYY')}.`
            : `You can review this teacher again from ${nextReviewDate(new Date()).format('D MMM YYYY')}.`}
        />
      )}

      {/* Teacher card */}
      <div className="w-full flex items-center gap-4 py-[10px] px-[17px] rounded-[10px] shadow-lg border border-solid border-[#8E8E9333] bg-white">
        {renderTeacherCard()}
      </div>

      {/* Rating form */}
      <div className="w-full flex flex-col gap-3 p-3 rounded-[10px] border border-solid border-[#8E8E9333] bg-white">
        {!isQuestionsLoading ? (
          mappedQuestions.map((q) => (
            <div
              key={q.id}
              className="flex items-center justify-between gap-4 px-3 py-3 rounded-[10px] border border-solid border-[#8E8E9333]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[20px] ${q.iconClass}`}
                >
                  {q.icon}
                </span>
                <span className="max-w-full text-[16px] leading-[22px] font-normal text-[#202224]">
                  {q.question}
                </span>
              </div>
              <Rate
                allowClear={false}
                disabled={isFormDisabled}
                value={ratings[q.id] ?? 0}
                onChange={(value) => setRatings((prev) => ({ ...prev, [q.id]: value }))}
                className="shrink-0 text-[22px]"
              />
            </div>
          ))
        ) : (
          <Spin />
        )}

        <Input.TextArea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Share your feedback (Optional)"
          rows={4}
          disabled={isFormDisabled}
          className="!resize-none text-[13px]"
        />

        <div className="flex items-center justify-between">
          <Button
            onClick={handleReset}
            disabled={isSubmitting}
            className="min-w-[100px] !bg-[#F3F4F8] !border-[#E3E4EA]"
          >
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleSubmit}
            loading={isSubmitting}
            disabled={!canSubmit}
            className="min-w-[120px] !bg-[#137451] !text-white"
          >
            Submit Rating
          </Button>
        </div>
      </div>
    </div>
  );
}

export default TeacherRatingForm;
