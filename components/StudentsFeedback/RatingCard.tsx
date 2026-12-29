/* eslint-disable no-nested-ternary */
import React from 'react';
import {
 Button, message, Spin, Tag,
} from 'antd';
import { useMutation } from 'react-query';
import { CheckOutlined, CloseOutlined, StarFilled } from '@ant-design/icons';
import { studentRatingApprove } from '../../services/rating';

interface RatingCardProps {
  rating: any;
  refetch: () => void;
  onView: () => void;
}

function RatingCard({ rating, onView, refetch }: RatingCardProps) {
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const fromUser = rating?.fromUser || rating?.FromUser;
  const toUser = rating?.toUser || rating?.ToUser;
  const studentName = fromUser?.Student?.firstName || fromUser?.Student?.lastName
      ? `${fromUser?.Student?.firstName ?? ''} ${fromUser?.Student?.lastName ?? ''}`.trim()
      : fromUser?.username || 'Student';
  const toTeacherName = toUser?.Teacher?.firstName || toUser?.Teacher?.lastName
      ? `${toUser?.Teacher?.firstName ?? ''} ${toUser?.Teacher?.lastName ?? ''}`.trim()
      : toUser?.username || 'Teacher';
  const comment = rating?.comment || rating?.answer || rating?.feedback || '';
  const ratingValues: number[] = (rating?.RatingAnswers || rating?.ratingAnswers || []).map(
    (ra: any) => ra?.value,
  );
  const avgRating = ratingValues.length
    ? Number(
        (ratingValues.reduce((sum: number, v: number) => sum + v, 0) / ratingValues.length).toFixed(
          1,
        ),
      )
    : 0;

  const { mutate, isLoading } = useMutation((data: any) => studentRatingApprove(data), {
    onSuccess: (res) => {
      message.success({
        content: res?.message,
        style: {
          marginTop: '55px',
        },
      });
      refetch();
    },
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
  });

  const onApprove = () => {
    mutate({ ratingId: rating?.id, status: 'APPROVED' });
  };

  const onReject = () => {
    mutate({ ratingId: rating?.id, status: 'REJECTED' });
  };

  return (
    <Spin spinning={isLoading}>
      <div className="bg-[#F7F8FA] rounded-[10px] px-4 py-3">
        <div className="flex items-center justify-between gap-2 tablet:flex-col tablet:items-start">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-[36px] h-[36px] rounded-full bg-[#E8F5E9] flex items-center justify-center text-[#009688] font-bold text-[13px] shrink-0">
              {studentName?.charAt(0)?.toUpperCase() || 'S'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 leading-[20px] truncate">
                {studentName}
                {' '}
                <Tag className="ml-3" color={rating?.status === "PENDING" ? 'blue' : rating?.status === "APPROVED" ? 'green' : 'red'}>{rating?.status}</Tag>
                <span className="inline-flex items-center gap-[3px] font-normal text-[12px] text-[#202224]">
                  <StarFilled style={{ fontSize: 15, color: '#FBB540' }} />
                  {avgRating}
                </span>
              </p>
              <p className="text-xs text-[#83899F]">
                {'To: '}
                <span className="font-medium text-gray-700">{toTeacherName}</span>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER')
              && rating?.status === 'PENDING' && (
                <>
                  <Button
                    title="Approve"
                    onClick={onApprove}
                    className="w-8 h-8 rounded-full border !border-green-300 bg-white flex items-center justify-center hover:!bg-green-200 active:scale-95 transition-all"
                  >
                    <CheckOutlined style={{ fontSize: 13, color: '#0d9e75' }} />
                  </Button>
                  <Button
                    title="Reject"
                    onClick={onReject}
                    className="w-8 h-8 rounded-full border !border-red-300 bg-white flex items-center justify-center hover:!bg-red-200 active:scale-95 transition-all"
                  >
                    <CloseOutlined style={{ fontSize: 13, color: '#e24b4a' }} />
                  </Button>
                </>
              )}
            <Button
              className="!bg-primary_color hover:!bg-primary_color !text-white border-transparent rounded-[20px] h-[32px] px-4 font-bold text-[12px] leading-[20px] shrink-0"
              onClick={onView}
            >
              View Rating
            </Button>
          </div>
        </div>

        {/* Comment */}
        {comment ? <p className="text-sm text-gray-600 mt-2 ml-[52px] tablet:ml-0">{comment}</p> : null}

        {/* Date */}
        {rating?.createdAt && (
          <p className="text-[11px] text-[#83899F] text-right mt-1">
            {new Date(rating.createdAt).toLocaleDateString()}
          </p>
        )}
      </div>
    </Spin>
  );
}

export default RatingCard;
