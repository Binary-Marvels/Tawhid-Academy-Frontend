import React from 'react';
import { Spin } from 'antd';
import { useQuery } from 'react-query';
import { getRatingDetail } from '../../services/ratings';
import RateTeacherModal from '../StudentDashboard/RateTeacherModal';

interface RatingDetailModalProps {
  ratingId: number | string | null;
  onClose: () => void;
}

function RatingDetailModal({ ratingId, onClose }: RatingDetailModalProps) {
  const { data, isLoading } = useQuery(
    ['rating-detail', ratingId],
    () => getRatingDetail(ratingId!),
    { enabled: !!ratingId, refetchOnWindowFocus: false },
  );

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <Spin />
      </div>
    );
  }

  const rating = data?.data || data;
  const fromUser = rating?.FromUser || rating?.fromUser;
  const toUser = rating?.ToUser || rating?.toUser;
  const ratingAnswers: any[] = rating?.RatingAnswers || rating?.ratingAnswers || [];

  const studentName = fromUser?.Student?.firstName || fromUser?.Student?.lastName
    ? `${fromUser?.Student?.firstName ?? ''} ${fromUser?.Student?.lastName ?? ''}`.trim()
    : fromUser?.username || 'Student';
  const toTeacherName = toUser?.Teacher?.firstName || toUser?.Teacher?.lastName
    ? `${toUser?.Teacher?.firstName ?? ''} ${toUser?.Teacher?.lastName ?? ''}`.trim()
    : toUser?.username || 'Teacher';

  const readOnlyAnswers = ratingAnswers.map((ans: any) => ({
    id: ans?.id,
    question: ans?.Question?.question || `Q${ans?.questionId}`,
    value: ans?.value ?? 0,
  }));

  return (
    <RateTeacherModal
      open={!!ratingId}
      onClose={onClose}
      readOnly
      readOnlyAnswers={readOnlyAnswers}
      readOnlyComment={rating?.comment || ''}
      title="Rating Detail"
      subtitle={`${studentName} rated ${toTeacherName}`}
    />
  );
}

export default RatingDetailModal;
