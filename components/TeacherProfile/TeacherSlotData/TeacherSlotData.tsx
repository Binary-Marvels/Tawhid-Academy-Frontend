/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-nested-ternary */
import {
  Button, Col, Empty, Row, Table, TableColumnsType,
} from 'antd';
import React from 'react';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { useStore } from '../../../store/store';
import { getUpcomingSlotsTeacher } from '../../../services/teacherProfile';

interface DataType {
  key: React.Key;
  name: string;
  course: string;
  time: string;
  english: number;
}

function TeacherSlotData({
  stats,
  selectedTeacher,
}: {
  stats: any;
  selectedTeacher: any;
}) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);

  const { data: teacherSlotUpComing } = useQuery(
    ['getTeacherProfile', selectedTeacher, selectedTimezone],
    () => getUpcomingSlotsTeacher({
      teacherId: selectedTeacher,
      timezone: selectedTimezone,
    }),
    {
      enabled: !!selectedTeacher && !!selectedTimezone,
    },
  );

  const columns: TableColumnsType<DataType> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Course',
      dataIndex: 'course',
      key: 'course',
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      align: 'end',
      render: () => (
        <Button
          disabled
          type="primary"
          style={{
            backgroundColor: '#808080',
            borderColor: '#808080',
            borderRadius: '6px',
            color: '#fff',
          }}
        >
          Join Now
        </Button>
      ),
    },
  ];

  return (
    <div className="flex justify-center items-center w-full">
      <div className="flex justify-center h-full  gap-[20px] tabletlg:flex-col w-full">
        <div className="flex justify-center flex-col items-center w-full bg-white p-[20px]  rounded-[21px] h-full">
          <div className="flex justify-start items-center w-full text-[18px] mb-[10px] text-text_color  font-medium  ">
            Today's upcomming sessions:
          </div>
          <div className="flex justify-center items-center w-full  h-[325px]  ReportTable overflow-auto  ">
            {teacherSlotUpComing?.upcomingSlots
              && teacherSlotUpComing?.upcomingSlots?.length > 0 ? (
              // eslint-disable-next-line react/jsx-indent
              <Table
                showHeader={false}
                style={{ width: '100%', height: '100%' }}
                columns={columns}
                dataSource={teacherSlotUpComing?.upcomingSlots?.map(
                  (item: any) => {
                    const studentName = item?.User?.find(
                      (st: any) => st?.role === 'STUDENT',
                    );
                    return {
                      id: item?.id,
                      key: item?.id,
                      name: studentName
                        ? `${studentName.Student.firstName} ${studentName.Student.lastName}`
                        : '',
                      time: `${item?.addTimeStart
                        && dayjs(item?.addTimeStart)
                          .tz(selectedTimezone)
                          .format('hh:mm ')
                        } - ${item?.addTimeEnd
                        && dayjs(item?.addTimeEnd)
                          .tz(selectedTimezone)
                          .format('hh:mm')
                        }`,
                      course: item?.Course?.title,
                    };
                  },
                )}
                scroll={{ x: 'calc(400px + 20%)', y: 300 }}
                pagination={false}
                rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
              />
            ) : (
              <div className="flex justify-center items-center w-full h-full">
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No Sessions"
                />
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-center items-end w-full h-full bg-white rounded-[21px]    p-[20px]">
          <Row
            gutter={[16, 16]}
            className="flex justify-start items-center h-full w-full py-[10px]   "
          >
            {stats?.map((item: any) => (
              <Col
                key={item?.key}
                xs={12}
                sm={12}
                md={12}
                lg={12}
                xl={12}
                className="flex justify-center items-center h-full  w-full "
              >
                <div
                  style={{
                    backgroundColor:
                      item?.sessionType === 'REGULAR'
                        ? '#cc7429'
                        : item?.sessionType === 'COVER_UP'
                          ? '#005C53'
                          : item?.sessionType === 'DEMO'
                            ? '#29cc39'
                            : item?.sessionType === 'FREE'
                              ? '#506266'
                              : item?.sessionType === 'TEACHER_NO_SHOW'
                                ? '#A60303'
                                : item?.sessionType === 'Quits'
                                  ? '#FBBC04'
                                  : item?.sessionType === 'UNPAID'
                                    ? '#F28705'
                                    : item?.sessionType === 'WARNING'
                                      ? '#ff9966'
                                      : '',
                  }}
                  className="flex justify-start items-center flex-col  h-[140px]  w-full  p-[20px]  rounded-[21px]"
                >
                  <div className="flex justify-center text-center w-full h-full text-[white] text-[16px] font-[700]">
                    {item?.sessionType === 'TEACHER_NO_SHOW'
                      ? 'TEACHER NS'
                      : item?.sessionType.replaceAll('_', ' ')}
                  </div>
                  <div className="flex justify-center items-start text-[white] font-[700] text-[18px]  w-full h-full">
                    {`${item?.total} ${item?.complete ? `| ${item?.complete}` : ''
                      }`}
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      </div>
    </div>
  );
}

export default TeacherSlotData;
