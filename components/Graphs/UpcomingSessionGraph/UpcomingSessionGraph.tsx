/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable no-nested-ternary */
import { Col, Row } from 'antd';
import React from 'react';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { getUpcomingSlotsTeacher } from '../../../services/teacherProfile';
import { useStore } from '../../../store/store';

function UpcomingSessionGraph() {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const userData = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(userData);
  const userId = parsedDataUser?.User?.id;

  const { data: teacherSlotUpComing } = useQuery(
    ['get-upcoming-slots', userId, selectedTimezone],
    () => getUpcomingSlotsTeacher({
      teacherId: userId,
      timezone: selectedTimezone,
    }),
    {
      select: (data: any) => data?.upcomingSlots?.map((session: any) => {
        const otherUser = session?.User?.find((user: any) => user?.id !== userId);

        const getFullNameFromRole = (user: any) => {
          const roles = ['Admin', 'Teacher', 'Student', 'Scheduler', 'MainScheduler', 'Hr'];
          const role: any = roles.find((userRole: any) => user?.[userRole]);
          return {
            firstName: user?.[role]?.firstName || '',
            lastName: user?.[role]?.lastName || '',
          };
        };

        const { firstName, lastName } = otherUser
          ? getFullNameFromRole(otherUser)
          : getFullNameFromRole(session?.User?.[0]);

        return {
          id: session.id,
          slotType: session.slotType,
          addTimeStart: session.addTimeStart,
          addTimeEnd: session.addTimeEnd,
          User: session.User,
          firstName,
          lastName,
        };
      }),
      enabled: !!userId && !!selectedTimezone,
    },
  );

  return (
    <div className="flex justify-center items-center h-[300px] w-full bg-white p-[20px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93] box-border">
      <div className="flex flex-col justify-start items-start w-full h-full">
        <div className="w-full pb-2">
          <span className="text-[12px] leading-[12px] text-[#9291A5] font-normal">
            Today
          </span>
        </div>
        <div className="w-full pb-2">
          <h2 className="text-[18px] leading-[22px] font-bold text-text_black_70">
            Upcoming Session
          </h2>
        </div>

        <div className="w-full flex flex-col overflow-hidden overflow-y-auto">
          {teacherSlotUpComing?.map((session: any) => (
            <Row
              key={session?.id}
              style={{ borderBottom: '2px solid #E5E5EA' }}
              className="flex justify-between items-center w-full py-2 px-1"
            >
              <Col
                xxl={8}
                xl={8}
                lg={8}
                md={8}
                sm={8}
                xs={8}
                className="flex justify-start items-center"
              >
                <div className="flex flex-col">
                  <span className="text-[13px] leading-[100%] font-medium text-text_black_70">
                    {/* {session?.User[0]?.username} */}
                    {session?.User?.length > 1
                      ? session?.slotType?.charAt(0).toUpperCase()
                      + session?.slotType?.slice(1).toLowerCase()
                      : `${session?.firstName || ''} ${session?.lastName || ''}`.trim()}
                  </span>
                </div>
              </Col>
              <Col
                xxl={8}
                xl={8}
                lg={8}
                md={8}
                sm={8}
                xs={8}
                className="flex justify-center items-center"
              >
                <div className="flex flex-col">
                  <span className="text-[14px] leading-[100%] font-400 font-normal text-text_black_70">
                    {dayjs(session?.addTimeStart).format('hh:mm')}
                    &nbsp;
                    -
                    &nbsp;
                    {dayjs(session?.addTimeEnd).format('hh:mm')}
                  </span>
                </div>
              </Col>
              <Col
                xxl={8}
                xl={8}
                lg={8}
                md={8}
                sm={8}
                xs={8}
                className="flex justify-end items-center"
              >
                <div className="flex gap-4 items-center">
                  <span className="flex justify-center items-center px-1 text-[#8E8E93] text-[12px] leading-[100%] font-medium rounded-[4.5px] bg-[#E5E5EF] h-[27px] min-w-[93px] border-[1px] border-solid border-[#8E8E93]">
                    Start Session
                  </span>
                </div>
              </Col>
            </Row>
          ))}
        </div>
      </div>
    </div>
  );
}

export default UpcomingSessionGraph;
