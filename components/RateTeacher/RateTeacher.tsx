import React, { useState } from 'react';
import { Col, Row } from 'antd';
import TeacherSelect from '../Shared/TeacherSelect/TeacherSelect';
import TeacherRatingForm from './TeacherRatingForm';
import TeacherReviews from './TeacherReviews';

function RateTeacher() {
  const [teacherId, setTeacherId] = useState<any>(null);
  const [teacherName, setTeacherName] = useState<any>(null);
  const [userId, setUserId] = useState<string>('');
  const [isRating, setIsRating] = useState<boolean>(false);
  const [lastRatedAt, setLastRatedAt] = useState<string | null>(null);

  return (
    <div className="w-full min-h-screen p-4 bg-white">
      <div className="flex justify-between items-center gap-3 px-2 mb-4">
        <div>
          <h2 className="text-[24px] leading-[18px] font-medium text-[#2F2F2F]">
            Rate your Teacher
          </h2>
        </div>
        <div>
          <TeacherSelect
            teacherId={teacherId}
            setTeacherId={setTeacherId}
            teacherName={teacherName}
            setTeacherName={setTeacherName}
            setUserId={setUserId}
            setIsRating={setIsRating}
            setLastRatedAt={setLastRatedAt}
          />
        </div>
      </div>
      <Row gutter={[12, 12]}>
        <Col xxl={14} xl={14} lg={24} md={24} sm={24} xs={24}>
          <TeacherRatingForm
            teacherId={teacherId}
            userId={userId}
            isRating={isRating}
            lastRatedAt={lastRatedAt}
          />
        </Col>
        <Col xxl={10} xl={10} lg={24} md={24} sm={24} xs={24}>
          <TeacherReviews userId={userId} />
        </Col>
      </Row>
    </div>
  );
}

export default RateTeacher;
