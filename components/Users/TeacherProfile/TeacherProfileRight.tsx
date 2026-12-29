import React, { useMemo } from 'react';
import { Button, Image } from 'antd';
import { TeacherPublicProfile } from '../../../types/TeacherProfile.types';
import formatStatCount from '../../../utils/teacherProfile.utils';

interface Props {
  profile: TeacherPublicProfile;
}

interface StatItem {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function TeacherProfileRight({ profile }: Props) {
  const { stats } = profile;

  const statItems: StatItem[] = useMemo(
    () => [
      {
        icon: (
          <Image
            src="/assets/icons/students.svg"
            alt="Students"
            width={30}
            height={30}
            preview={false}
          />
        ),
        label: 'Students',
        value: formatStatCount(stats?.students),
      },
      {
        icon: (
          <Image
            src="/assets/icons/classes.svg"
            alt="Classes"
            width={30}
            height={30}
            preview={false}
          />
        ),
        label: 'Classes',
        value: formatStatCount(stats?.classes),
      },
      {
        icon: (
          <Image
            src="/assets/icons/experience.svg"
            alt="Experience"
            width={30}
            height={30}
            preview={false}
          />
        ),
        label: 'Experience',
        value: stats?.experienceYears > 0 ? `${stats?.experienceYears}+` : '—',
      },
    ],
    [stats?.students, stats?.classes, stats?.experienceYears],
  );

  return (
    <div
      className="rounded-[16px] p-[24px] flex flex-col gap-[24px] bg-white"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}
    >
      <div className="grid grid-cols-3 gap-[12px]">
        {statItems.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-[6px]">
            {stat.icon}
            <span className="tp-stat-label text-center">{stat.label}</span>
            <span className="tp-stat-value">{stat.value}</span>
          </div>
        ))}
      </div>
      <Button disabled block className="tp-btn-primary">
        Book Free Trial Session
      </Button>

      <Button disabled block className="tp-btn-secondary">
        Contact Us
      </Button>
    </div>
  );
}

export default TeacherProfileRight;
