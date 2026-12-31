/* eslint-disable no-nested-ternary */
import React from 'react';
import { message, Progress, Spin } from 'antd';
import { useQuery } from 'react-query';
import { getTeacherRating } from '../../../services/ratings';

function StarRating({ value }: { value: number }) {
  return (
    <div className="flex gap-0">
      {[1, 2, 3, 4, 5].map((star, index) => {
        const full = star <= Math.floor(value);
        const partial = star === Math.ceil(value) && !full;
        const fillPercent = partial ? (value - Math.floor(value)) * 100 : 0;

        return (
          <div
            key={star}
            className={`w-6 h-6 flex items-center justify-center relative overflow-hidden ${
              index === 0 ? 'rounded-l-lg' : index === 4 ? 'rounded-r-lg' : ''
            }`}
            style={{
              backgroundColor: full || partial ? '#F1AB16' : '#f5f5f5',
              border: '1px solid #d1d5db',
            }}
          >
            {/* Base star (always white, acts as outline) */}
            <svg className="w-4 h-4 fill-current text-white" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>

            {/* Partial star fill */}
            {partial && (
              <div
                className="absolute top-[3.1px] left-[3.2px] h-full overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <svg className="w-4 h-4 fill-current text-white" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TeachersRating({ selectedTeacher }: { selectedTeacher: number | null | undefined }) {
  const { data, isLoading } = useQuery(
    ['get-all-teacher-rating', selectedTeacher],
    () => getTeacherRating({ teacherId: selectedTeacher }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!selectedTeacher,
    },
  );

  const totalRatings = data?.data?.totalRatings || 0;

  const ratings = [5, 4, 3, 2, 1].map((star) => ({
    stars: star,
    count: data?.data?.stars?.[star] || 0,
  }));

  const getRatingLabel = (rating: number) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 3.5) return 'Good';
    if (rating >= 2.5) return 'Average';
    if (rating >= 1.5) return 'Poor';
    if (rating > 0 && rating < 1.5) return 'Very Poor';
    return '--';
  };

  return (
    <Spin className="flex justify-center items-center w-full h-full" spinning={isLoading}>
      <div className="border-[1px] border-solid border-[#8E8E93] p-4 rounded-[20px] shadow-md w-full min-h-[200px] tablet:min-h-fit">
        <div className="flex flex-row justify-center gap-3">
          <h1 className="text-[48px] text-black/70 font-bold leading-[42px] tablet:text-[40px] tablet:leading-[40px] mobile:text-[32px] mobile:leading-[40px]">
            {data?.data?.averageRating?.toFixed(1) || '0.0'}
          </h1>

          <div className="flex flex-col items-start">
            <p className="text-[14px] font-bold !leading-[22px] mobile:text-[12px] mobile:!leading-[16px]">
              {getRatingLabel(data?.data?.averageRating)}
            </p>
            <StarRating value={data?.data?.averageRating || 0} />
          </div>
        </div>
        <div className="flex flex-col teacher-rating">
          {ratings?.map((rating) => (
            <div key={rating?.stars} className="flex items-center gap-1 mobile:gap-[0px] text-sm text-gray-700">
              <span className="text-[#575759] text-[12px] font-normal !leading-3 mobile:text-[11px] mobile:!leading-[11px] w-11">
                {rating?.stars}
                {' '}
                Star
              </span>
              <Progress
                percent={totalRatings > 0 ? (rating.count / totalRatings) * 100 : 0}
                showInfo={false}
                strokeColor="#F1AB16"
                strokeLinecap="butt"
              />
            </div>
          ))}
        </div>
      </div>
    </Spin>
  );
}

export default TeachersRating;
