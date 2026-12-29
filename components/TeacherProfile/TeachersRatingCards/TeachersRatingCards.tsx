/* eslint-disable max-len */
import React from 'react';
import {
 message, Spin, Rate, Avatar, Image,
} from 'antd';
import { useQuery } from 'react-query';
import { getTeacherRatingReview } from '../../../services/ratings';

interface RatingUser {
  id: number;
  File: {
    id: number;
    url: string;
    mimeType: string;
  };
  Student: {
    firstName: string;
    lastName: string;
  };
  email: string;
}

interface RatingItem {
  ratingId: number;
  comment: string;
  user: RatingUser;
  values: number[];
  average: number;
  createdAt: string;
}

function TeachersRatingCards({ selectedTeacher }: { selectedTeacher: number | undefined | null }) {
  const { data, isLoading } = useQuery(
    ['get-all-teacher-rating-review', selectedTeacher],
    () => getTeacherRatingReview({ teacherId: selectedTeacher }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!selectedTeacher,
    },
  );

  const ratings: RatingItem[] = data?.ratings ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spin size="small" />
      </div>
    );
  }

  if (ratings?.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3" style={{ minHeight: 280 }}>
        <Image
          src="/assets/icons/no-review.svg"
          alt="No Reviews"
          width={80}
          height={80}
          preview={false}
        />
        <div className="text-center">
          <p className="text-sm font-medium text-gray-500 mb-1">No Reviews</p>
          <p className="text-xs text-gray-400 leading-relaxed" style={{ maxWidth: 170 }}>
            Student reviews will appear here once sessions are completed
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-2">
      {ratings.map((item) => {
        const imgUrl = item?.user?.File?.url;
        const img = `${process.env.NEXT_PUBLIC_BACKEND_URL}/${imgUrl}`;
        const fullName = `${item?.user?.Student?.firstName} ${item?.user?.Student?.lastName}`;
        const initials = `${item?.user?.Student?.firstName?.charAt(0) ?? ''}`;
        const formattedDate = new Date(item?.createdAt)?.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        return (
          <div
            key={item.ratingId}
            className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-teal-200 hover:bg-teal-50/30 transition-all duration-200"
          >
            {/* Avatar */}
            {imgUrl ? (
              <Avatar
                size={38}
                src={img}
                className="shrink-0 self-start tabletminSm:self-auto"
                style={{
                  backgroundColor: '#0d9488',
                  flexShrink: 0,
                  fontWeight: 600,
                  fontSize: 13,
                }}
              />
            ) : (
              <Avatar
                size={38}
                style={{
                  backgroundColor: '#0d9488',
                  flexShrink: 0,
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                {initials?.toUpperCase()}
              </Avatar>
            )}

            {/* Info */}
            <div className="flex-1 min-w-0">
              {/* Name + Date */}
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm font-semibold text-gray-800 truncate">{fullName}</span>
                <span className="text-[11px] text-gray-400 shrink-0">{formattedDate}</span>
              </div>

              {/* Stars + Average badge */}
              <div className="flex items-center gap-2 mt-0.5">
                <Rate
                  disabled
                  allowHalf
                  value={item.average}
                  style={{ fontSize: 12, color: '#FAAD14' }}
                />
                <span className="text-[11px] font-semibold text-teal-700 bg-teal-100 px-1.5 py-0.5 rounded-md leading-none">
                  {item?.average?.toFixed(1)}
                </span>
              </div>

              {/* Description */}
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-sm text-gray-800 line-clamp-3">{item?.comment}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TeachersRatingCards;
