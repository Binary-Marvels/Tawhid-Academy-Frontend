import React from 'react';
import { TeacherPublicProfile } from '../../../types/TeacherProfile.types';
import TeacherProfileHeader from './TeacherProfileHeader';

const SUBJECT_COLORS = ['#FFA727', '#00D200', '#007AFF', '#02b890'];

interface Props {
  profile: TeacherPublicProfile;
}

function TeacherProfileLeft({ profile }: Props) {
  const { aboutMe, languages, subjects } = profile;

  return (
    <div className="flex flex-col gap-[22px]">
      <TeacherProfileHeader
        data={profile}
      />
      {aboutMe && (
        <div>
          <h2 className="tp-section-heading m-0 mb-[10px]">About Me</h2>
          {aboutMe.split('\n\n').map((paragraph, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <p key={i} className="tp-tagline m-0 mb-[10px] break-words" style={{ lineHeight: 1.75 }}>
              {paragraph}
            </p>
          ))}
        </div>
      )}
      {languages?.length > 0 && (
        <div>
          <h2 className="tp-section-heading m-0 mb-[10px]">I Speak</h2>
          <div className="flex flex-wrap tablet:flex-col gap-[8px]">
            {languages?.map((lang) => (
              <span key={lang.label} className="tp-badge">
                {lang.label}
              </span>
            ))}
          </div>
        </div>
      )}
      {subjects?.length > 0 && (
        <div>
          <h2 className="tp-section-heading m-0 mb-[12px]">Subjects &amp; Speciality</h2>
          <div className="flex flex-wrap gap-[10px]">
            {subjects?.map((subject, i) => (
              <div
                key={subject.title}
                className="tp-font"
                style={{
                  backgroundColor: SUBJECT_COLORS[i % SUBJECT_COLORS.length],
                  borderRadius: 4.5,
                  padding: '0 15px',
                  height: 25,
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: 14,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                {subject.title}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherProfileLeft;
