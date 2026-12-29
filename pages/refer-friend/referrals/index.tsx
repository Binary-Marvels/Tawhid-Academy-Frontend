/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable max-len */
import React, { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Button, DatePicker, message } from 'antd';
import { UserAddOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import dayjs from 'dayjs';
import Layout from '../../../components/Shared/Layout/Layout';
import SearchBox from '../../../components/StudentDashboard/ReferFriend/SearchBox';
import ReferralListPage from '../../../components/StudentDashboard/ReferFriend/ReferralListPage';
import StudentSelect from '../../../components/StudentDashboard/StudentSelect';
import { getUserByID } from '../../../services/viewProfile';
import { getLoginUser } from '../../../utils/loginUser';
import { encryptReferData } from '../../../utils/referFriendData';
import { markReferralsViewed } from '../../../services/referFriend';

const { RangePicker } = DatePicker;

type DayjsType = ReturnType<typeof dayjs>;

function Index() {
  const router = useRouter();
  const [parentSearch, setParentSearch] = useState<string>('');
  // const [studentSearch, setStudentSearch] = useState<string>('');
  const [dateRange, setDateRange] = useState<[DayjsType, DayjsType] | null>(null);

  // kept it local so the dashboard's selected student is not carried on this page
  const [selectedStudent, setSelectedStudent] = useState<{ id: number | null; name: string }>({
    id: null,
    name: '',
  });
  const selectedStudentId = selectedStudent.id;
  const { loginUserRole, loginUserData } = getLoginUser();
  const isStudent = loginUserRole === 'STUDENT';
  const studentId = isStudent ? loginUserData?.id : selectedStudentId;

  const startDate = useMemo(
    () => (dateRange?.[0] ? dateRange[0].startOf('day').toISOString() : undefined),
    [dateRange],
  );
  const endDate = useMemo(
    () => (dateRange?.[1] ? dateRange[1].endOf('day').toISOString() : undefined),
    [dateRange],
  );

  const { data: studentUser } = useQuery(
    ['get-user-by-id', studentId],
    () => getUserByID({ userId: studentId }),
    { enabled: !!studentId },
  );
  const referrerName = studentUser?.user?.Student?.guardianName ?? '';

  const queryClient = useQueryClient();
  const { mutate: markViewed } = useMutation(markReferralsViewed, {
    onSuccess: () => queryClient.invalidateQueries(['referFriendCount']),
  });

  useEffect(() => {
    markViewed();
  }, []);

  const handleReferClick = () => {
    if (!studentId) {
      message.error('Please select a student');
      return;
    }

    const encryptedData = encryptReferData({
      userId: studentId,
      referrerName,
    });

    router.push({
      pathname: '/refer-friend',
      query: {
        data: encryptedData,
      },
    });
  };

  return (
    <Layout>
      <Head>
        <title>{`Refer a Friend - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>

      <div className="flex flex-col gap-[12px] px-[10px] py-[10px] tabletminSm:flex-row tabletminSm:items-center tabletminSm:justify-between">
        <span
          className="font-roboto font-medium text-[24px] leading-[18px] whitespace-nowrap"
          style={{ color: '#2F2F2F' }}
        >
          Refer a Friend
        </span>

        <div className="flex flex-wrap items-center gap-[10px] w-full tabletminSm:w-auto tabletminSm:justify-end">
          <SearchBox
            placeholder="Search Parents"
            value={parentSearch}
            onChange={setParentSearch}
            className="flex-1 min-w-[160px] max-w-[210px] h-[30px] rounded-[4.5px] border-solid border-[1px] border-[#8E8E93]"
          />
          {/* <SearchBox
            placeholder="Search Student"
            value={studentSearch}
            onChange={setStudentSearch}
            className="flex-1 min-w-[160px] max-w-[210px] h-[30px] rounded-[4.5px] border-solid border-[1px] border-[#8E8E93]"
          /> */}
          {!isStudent && (
            <StudentSelect
              isActive
              isCloseable
              value={selectedStudent}
              onChange={(id, name) => setSelectedStudent({ id, name })}
              className="flex-1 min-w-[180px] max-w-[210px] h-[30px] rounded-[4.5px] border-solid border-[1px] border-[#8E8E93] !bg-white"
            />
          )}
          <RangePicker
            value={dateRange}
            allowClear
            format="DD-MMM-YYYY"
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                setDateRange([dates[0], dates[1]]);
              } else {
                setDateRange(null);
              }
            }}
            className="flex-1 min-w-[220px] max-w-[260px]"
            style={{ height: 30, borderRadius: 4.5, border: '1px solid #8E8E93' }}
          />
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            onClick={handleReferClick}
            style={{
              height: 30,
              borderRadius: 4.5,
              boxShadow: 'none',
              flex: 'none',
            }}
          >
            Refer a Friend
          </Button>
        </div>
      </div>

      <ReferralListPage
        parentSearch={parentSearch}
        // studentSearch={studentSearch}
        studentId={!isStudent ? studentId : undefined}
        startDate={startDate}
        endDate={endDate}
      />
    </Layout>
  );
}

export default Index;
