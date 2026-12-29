import React from 'react';
import {
  Avatar,
  Tooltip,
  Image,
} from 'antd';
import { UserOutlined } from '@ant-design/icons';

import { TeacherPublicProfile } from '../../../types/TeacherProfile.types';
import formatStatCount from '../../../utils/teacherProfile.utils';

interface Props {
  data: TeacherPublicProfile;
}

function TeacherProfileHeader({ data }: Props) {
  const {
    imageUrl,
    name,
    tagline,
    stats,
    languages,
    Courses,
    country,
  } = data;

  return (
    <div className="flex tablet:flex-col gap-[18px] items-start">
      <div className="flex-shrink-0">
        {imageUrl?.url ? (
          <div
            className="rounded-full overflow-hidden"
            style={{
              width: 120,
              height: 120,
              border: '1px solid #029385',
              boxShadow: '2px 2px 5px 2px rgba(0, 0, 0, 0.5)',
            }}
          >
            <Image
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${imageUrl.url}`}
              alt={name}
              width={120}
              height={120}
              preview={false}
              style={{
                objectFit: 'cover',
                borderRadius: '50%',
              }}
              fallback="/assets/images/user-placeholder.png"
            />
          </div>
        ) : (
          <Avatar
            size={120}
            icon={<UserOutlined />}
            style={{
              backgroundColor: '#029385',
              border: '1px solid #029385',
              boxShadow: '2px 2px 5px 2px rgba(0, 0, 0, 0.5)',
            }}
          />
        )}
      </div>

      <div className="flex flex-col gap-[5px]">
        <h1 className="tp-name m-0">{name}</h1>

        {tagline && <p className="tp-tagline m-0">{tagline}</p>}

        <div className="flex flex-col gap-[5px] mt-[4px]">
          {Courses?.length > 0 && (
            <div className="flex items-start gap-[6px]">
              <Image
                src="/assets/icons/orange-classes.svg"
                alt=""
                width={22}
                height={22}
                preview={false}
                style={{ marginTop: 2, flexShrink: 0 }}
              />

              <span className="tp-tagline">
                {Courses.slice(0, 2)
                  .map((c) => c.title)
                  .join(' - ')}

                {Courses.length > 2 && (
                  <Tooltip
                    title={Courses.slice(2)
                      .map((c) => c.title)
                      .join(', ')}
                  >
                    <span className="text-[#029385] font-medium ml-[4px] cursor-pointer">
                      +
                      {Courses.length - 2}
                      {' '}
                      more
                    </span>
                  </Tooltip>
                )}
              </span>
            </div>
          )}

          <div className="flex items-center gap-[6px]">
            <Image
              src="/assets/icons/orange-stud.svg"
              alt=""
              width={26}
              height={24}
              preview={false}
            />

            <span className="tp-tagline">
              {formatStatCount(stats?.students)}
              {' '}
              Students -
              {' '}
              {formatStatCount(stats?.classes)}
              {' '}
              Classes
            </span>
          </div>

          {languages?.length > 0 && (
            <div className="flex items-center gap-[6px]">
              <Image
                src="/assets/icons/orange-course.svg"
                alt=""
                width={26}
                height={24}
                preview={false}
              />

              <span className="tp-tagline">
                {languages
                  .slice(0, 3)
                  .map((l) => l?.label)
                  .join(' - ')}

                {languages.length > 3 && (
                  <Tooltip
                    title={languages
                      .slice(3)
                      .map((l) => l?.label)
                      .join(', ')}
                  >
                    <span className="text-[#029385] font-medium ml-[4px] cursor-pointer">
                      +
                      {languages.length - 3}
                      {' '}
                      more
                    </span>
                  </Tooltip>
                )}
              </span>
            </div>
          )}

          {country && (
            <div className="flex items-center gap-[6px]">
              <Image
                src="/assets/icons/country.svg"
                alt=""
                width={26}
                height={24}
                preview={false}
              />

              <span className="tp-tagline">{country}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TeacherProfileHeader;
