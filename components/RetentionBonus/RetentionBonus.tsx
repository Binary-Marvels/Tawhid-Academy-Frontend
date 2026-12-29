/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import React, { useState } from 'react';
import { Select, Tabs } from 'antd';
import { useQuery } from 'react-query';
import { getLoginUser } from '../../utils/loginUser';
import { getRetentionTeachers } from '../../services/retentionBonus';
import { BONUS_STAFF_ROLES } from './retentionUtils';
import formatCountryName from '../../utils/formatCountryName';
import TeacherRetention from './TeacherRetention';
import StaffBonuses from './StaffBonuses';
import BonusSettings from './BonusSettings';

function TeacherPicker({ value, onChange }: { value: number | null; onChange: (id: number) => void }) {
  const [search, setSearch] = useState('');
  const { data, isFetching } = useQuery(
    ['retentionTeachers', search],
    () => getRetentionTeachers({ search, take: 20 }),
    { keepPreviousData: true, refetchOnWindowFocus: false },
  );
  return (
    <Select
      showSearch
      value={value || undefined}
      placeholder="Search a teacher..."
      filterOption={false}
      onSearch={setSearch}
      onChange={onChange}
      loading={isFetching}
      className="w-[320px] max-w-full h-[42px]"
      options={(data?.teachers || []).map((t) => ({
        value: t.id,
        label: `${t.firstName} ${t.lastName}${t.country ? ` · ${formatCountryName(t.country)}` : ''}`,
      }))}
    />
  );
}

/** Teachers see their own bonus page; admin/HR approve, pay and set the rules. */
function RetentionBonus() {
  const { loginUserRole } = getLoginUser();
  const isStaff = BONUS_STAFF_ROLES.includes(loginUserRole || '');
  const [tab, setTab] = useState('approvals');
  const [teacherId, setTeacherId] = useState<number | null>(null);

  if (!isStaff) {
    return (
      <div className="bg-[#F4F7F6] px-[40px] tablet:px-[16px] py-[30px] min-h-full">
        <TeacherRetention />
      </div>
    );
  }

  const viewTeacher = (id: number) => {
    setTeacherId(id);
    setTab('teacher');
  };

  return (
    <div className="bg-[#F4F7F6] px-[40px] tablet:px-[16px] py-[24px] min-h-full">
      <h1 className="text-[24px] font-bold text-[#0F2A27] mb-[4px]">Retention bonus</h1>
      <p className="text-[14px] text-[#5D6E6A] mb-[10px]">Approve milestones, add them to payroll and see any teacher&apos;s page.</p>
      <Tabs
        activeKey={tab}
        onChange={setTab}
        items={[
          { key: 'approvals', label: 'Approvals & payroll', children: <StaffBonuses onViewTeacher={viewTeacher} /> },
          {
            key: 'teacher',
            label: 'Teacher view',
            children: (
              <div>
                <div className="mb-[24px]"><TeacherPicker value={teacherId} onChange={setTeacherId} /></div>
                {teacherId
                  ? <TeacherRetention teacherId={teacherId} />
                  : <p className="text-[14px] text-[#5D6E6A] py-[40px]">Pick a teacher to see their retention page.</p>}
              </div>
            ),
          },
          { key: 'settings', label: 'Rules', children: <BonusSettings canEdit={loginUserRole === 'ADMIN'} /> },
        ]}
      />
    </div>
  );
}

export default RetentionBonus;
