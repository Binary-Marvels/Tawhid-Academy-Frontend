'use client';

import React from 'react';
import {
 Col, Row, Spin, message,
} from 'antd';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import TeacherProfileLeft from './TeacherProfileLeft';
import { getViewTeacherProfile } from '../../../services/teacherProfile';

function ViewTeacherProfile() {
  const router = useRouter();
  const { userId } = router.query;

  const { data, isLoading } = useQuery(
    ['viewTeacherProfile', userId],
    () => getViewTeacherProfile(userId as string),
    {
      enabled: !!userId,
      refetchOnWindowFocus: false,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to load teacher profile');
      },
    },
  );

  const teacher = data?.data?.teacher;
  const profile = teacher
    ? {
        id: teacher.id,
        imageUrl: teacher.File ?? null,
        name: `${teacher.Teacher?.firstName ?? ''} ${teacher.Teacher?.lastName ?? ''}`.trim(),
        tagline: teacher.Teacher?.bio ?? null,
        qualification: null,
        aboutMe: teacher.Teacher?.aboutMe ?? null,
        languages: (teacher.Teacher?.languages ?? []).map((lang: string) => ({ label: lang })),
        subjects: (teacher.Teacher?.subjects ?? []).map((sub: any) => ({
          id: sub.id,
          title: sub.title ?? sub,
        })),
        Courses: (teacher.Teacher?.Course ?? []).map((c: any) => ({
          id: c.id,
          title: c.title,
        })),
        country: teacher.Teacher?.country ?? null,
        dateofbirth: teacher.Teacher?.dateOfBirth ? dayjs(teacher.Teacher?.dateOfBirth).format('YYYY-MM-DD') : null,
        stats: {
          students: teacher.Teacher?.totalStudents ?? 0,
          classes: teacher.slotsCount?.totalCompleted ?? 0,
          experienceYears: Number(teacher.Teacher?.experience) || 0,
        },
      }
    : null;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[300px]">
        <Spin size="large" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="w-full px-[16px] py-[20px]">
      <Row gutter={[20, 20]} align="top">
        <Col xs={24} sm={24} md={24} lg={24} xl={24}>
          <div
            className="bg-white rounded-[16px] p-[24px]"
            style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}
          >
            <TeacherProfileLeft profile={profile} />
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default ViewTeacherProfile;
