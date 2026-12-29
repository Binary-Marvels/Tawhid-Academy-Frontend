/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-nested-ternary */
/* eslint-disable max-len */
import React, {
 useCallback, useEffect, useMemo, useState,
} from 'react';
import {
 Table, Tag, Empty, Modal, Button, Image as AntImage,
} from 'antd';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import moment from 'moment-timezone';
import { useStore } from '../../../store/store';
import CalenderEditEventModal from '../../Calender/CalenderEditEventModal/CalenderEditEventModal';
import { getTotalTeachers, getUserMe } from '../../../services/viewProfile';
import { getColor } from '../../../utils/summary.utils';
import { getSummary } from '../../../services/summary';
import { normalEndDateToUtc, normalStartDateToUtc } from '../../../utils/calender.utils';
import CalenderEventModal from '../../Calender/CalenderEventModal/CalenderEventModal';
import useWindowSize from '../../../hooks/windowDimensions';

const CustomRow = React.memo(({ children, className, ...props }: any) => {
  if (className?.includes('loading-row')) {
    return (
      <tr {...props}>
        <td colSpan={11} style={{ textAlign: 'center' }}>
          <span className="text-primary_color">Getting slots ...</span>
        </td>
      </tr>
    );
  }
  return <tr {...props}>{children}</tr>;
});

const useComponents = () => React.useMemo(
    () => ({
      body: {
        row: (props: any) => <CustomRow {...props} />,
      },
    }),
    [],
  );
function SummaryTable(calheight: any) {
  const getComponents = useComponents();
  const [pageSize, setPageSize] = useState(10);
  const [isEditModalVisible, setIsEditModalVisible] = useState<boolean>(false);
  const [selectedEndDate, setSelectedEndDate] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState<number | null>();
  const [selectedEventDate, setSelectedEventDate] = useState<any>('');
  const [finnalSlots, setFinnalSlots] = useState<any>([]);
  const [event, setEvent] = useState<any>(null);
  const setIsRefetching = useStore((state: any) => state.setIsRefetching);
  const { width } = useWindowSize();

  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const ignoreSummaryArcUsers = useStore((state: any) => state.ignoreSummaryArcUsers);
  const setAllFilterSummary = useStore((state: any) => state.setAllFilterSummary);

  const { data: getMe } = useQuery(['getMe'], () => getUserMe(), {
    onSuccess: (res: any) => {
      if (res.role === 'TEACHER') {
        setAllFilterSummary({
          teacher: [
            {
              key: res.id,
              label: `${res.Teacher.firstName} ${res.Teacher.lastName}`,
              value: res.id,
            },
          ],
        });
      }
    },
  });

  const { data: totalTeachers } = useQuery(
    ['total-teachers', ignoreSummaryArcUsers],
    () => getTotalTeachers({ ignoreArchivedUsers: ignoreSummaryArcUsers }),
    { select: (res: any) => res.totalTeachers, staleTime: Infinity },
  );

  const {
    stats,
    setStats,
    setFilterTotalStats,
    filterTotalStats,
    // mtrToServer,
    slotTypes,
    statuses,
    slots,
    setSlots,
    summaryDateRange,
    setSummaryDateRange,
    selectedTimezone,
    setTimezone,
    allFilterSummary,
  }: any = useStore();

  const skipTeachers = useStore((state) => state.skipTeachers);
  const setSkipTeachers = useStore((state) => state.setSkipTeachers);
  const skipSlotOperation = useStore((state) => state.skipSlotOperation);
  const takeTeachersSummary = useStore((state) => state.takeTeachersSummary);
  const currentSummaryPage = useStore((state) => state.currentSummaryPage);

  const setSkipSlotOperation = useStore((state: any) => state.setSkipSlotOperation);
  const setCurrentSummaryPage = useStore((state) => state.setCurrentSummaryPage);

  const selectedTeachers: any = [];
  if (getMe?.role === 'TEACHER') {
    const value = getMe?.id;
    selectedTeachers.push({ value });
  }

  const columns: any = useMemo(
    () => [
      {
        title: 'Teacher',
        dataIndex: 'teacher',
        key: 'Teacher',
        align: 'center',
        sorter: (a: any, b: any) => a?.teacher?.localeCompare(b?.teacher),
        defaultSortOrder: 'ascend',
        width: 50,
        ...(width > 756 ? { fixed: 'left' } : {}),
      },
      {
        title: 'Date',
        dataIndex: 'date',
        key: 'Date',
        align: 'center',
        sorter: (a: any, b: any) => moment(a?.date, 'DD-MMM-YYYY').diff(moment(b?.date, 'DD-MMM-YYYY')),
        defaultSortOrder: 'ascend',
        width: 40,
      },
      {
        title: 'Day',
        dataIndex: 'day',
        key: 'Day',
        align: 'center',
        width: 35,
      },
      {
        title: 'Time',
        dataIndex: 'time',
        key: 'Time',
        align: 'center',
        sorter: (a: any, b: any) => moment(a?.time, 'HH:mm a').diff(moment(b?.time, 'HH:mm a')),
        defaultSortOrder: 'ascend',
        width: 60,
      },
      {
        title: 'Student',
        dataIndex: 'student',
        key: 'Student',
        align: 'center',
        width: 50,
      },
      {
        title: 'Slot',
        dataIndex: 'slot',
        key: 'Slot',
        align: 'center',
        render: (_: any, record: any) => {
          const color = record.slotColor || getColor({ tag: record.slot });
          return (
            <Tag className="text-[12px] font-[600] " color={color} key={record.slot}>
              {record?.slot?.replaceAll('_', ' ')}
            </Tag>
          );
        },
        width: 60,
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'Status',
        align: 'center',
        render: (_: any, { status }: { status: string }) => {
          const color = getColor({ tag: status });
          return (
            <Tag className="text-[12px]  font-[600] " color={color} key={status}>
              {status?.replaceAll('_', ' ')}
            </Tag>
          );
        },
        width: 60,
      },
      {
        title: 'Guardian',
        dataIndex: 'guardian',
        key: 'Guardian',
        align: 'center',
        width: 50,
      },
      {
        title: 'Creator',
        dataIndex: 'creator',
        key: 'Creator',
        align: 'center',
        width: 50,
      },
      {
        title: 'Comments',
        dataIndex: 'comments',
        key: 'Comments',
        align: 'center',
        width: 80,
        className: 'truncate',
      },
      {
        title: 'Edit',
        dataIndex: 'edit',
        key: 'Edit',
        align: 'center',
        width: 30,
        render: (
          _: any,
          {
            SkipKey,
            start,
            slot,
            status,
            users,
            timezone,
            slotStartTime,
            slotEndTime,
            courses,
            demoCourse,
            mushafCourse,
            notes,
            parentSlotId,
            addDate,
            id,
            firstName,
            lastName,
            username,
          }: any,
        ) => {
          const yesterday = moment().tz(selectedTimezone).subtract(1, 'day').endOf('day')
.format();
          const eventDate = moment(slotStartTime).tz(selectedTimezone).startOf('day');
          const beforeDate = eventDate.isBefore(yesterday);
          let isButtonDisabled = true;
          if (
            getMe?.role === 'ADMIN'
            || getMe?.role === 'MAIN_SCHEDULER'
            || getMe?.role === 'SCHEDULER'
            || getMe?.role === 'AGENT'
            || getMe?.role === 'HR'
          ) {
            isButtonDisabled = false;
          }

          if (status === 'FREE' && beforeDate) {
            isButtonDisabled = true;
          }
          return (
            <div className="fixed-column flex justify-center items-center gap-x-[20px] ">
              <div className="flex justify-center items-center cursor-pointer w-[36px] h-[36px]">
                <Button
                  className="w-full h-full border-none"
                  onMouseEnter={() => setIsHovered(slotStartTime)}
                  onMouseLeave={() => setIsHovered(null)}
                  disabled={
                    getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER'
                      ? false
                      : isButtonDisabled
                  }
                  onClick={() => {
                    setEvent({
                      start,
                      extendedProps: {
                        SkipKey,
                        slotType: slot,
                        status,
                        users,
                        timezone,
                        slotStartTime,
                        slotEndTime,
                        courses,
                        demoCourse,
                        mushafCourse,
                        notes,
                        id: parentSlotId,
                        addDate,
                        teacherId: id,
                        firstName,
                        lastName,
                        username,
                      },
                    });
                    setIsEditModalVisible(true);
                  }}
                  icon={(
                    <AntImage
                      src={
                        isHovered === slotStartTime
                          ? '/assets/icons/editA.svg'
                          : '/assets/icons/edit.svg'
                      }
                      alt="img"
                      preview={false}
                      width="100%"
                      height="100%"
                    />
                  )}
                />
              </div>
            </div>
          );
        },
        fixed: 'right',
      },
    ],
    [selectedTimezone, getMe, width],
  );
  const isValidRange = useMemo(
    () => Array.isArray(summaryDateRange)
      && summaryDateRange.length === 2
      && dayjs(summaryDateRange[0]).isValid()
      && dayjs(summaryDateRange[1]).isValid(),
    [summaryDateRange],
  );
  const {
 data, isLoading, refetch, isRefetching,
} = useQuery(
    [
      'summary',
      summaryDateRange && summaryDateRange[0],
      summaryDateRange && summaryDateRange[1],
      skipTeachers,
      allFilterSummary,
      selectedTimezone,
      skipSlotOperation,
    ],
    () => getSummary({
        selectedTimezone,
        skipTeachers,
        skipSlotOperation,
        takeTeachers: takeTeachersSummary,
        ...(allFilterSummary?.ignoreArchivedUsers !== undefined
          ? { ignoreArchivedUsers: allFilterSummary?.ignoreArchivedUsers }
          : {}),
        startDate: normalStartDateToUtc({
          date:
            allFilterSummary?.summaryDateRange?.length > 0
              ? moment(allFilterSummary?.summaryDateRange[0]?.format()).format('YYYY-MM-DD')
              : summaryDateRange && moment(summaryDateRange[0]?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        isWorkingHours: allFilterSummary?.isWorkingHours ? allFilterSummary?.isWorkingHours : false,
        endDate: normalEndDateToUtc({
          date:
            allFilterSummary?.summaryDateRange?.length > 0
              ? moment(allFilterSummary?.summaryDateRange[1]?.format()).format('YYYY-MM-DD')
              : summaryDateRange && moment(summaryDateRange[1]?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        ...(allFilterSummary?.teacher?.length
          ? {
              teachers: allFilterSummary?.teacher?.map((teacher: any) => teacher?.value),
            }
          : {}),
        ...(allFilterSummary?.students?.length
          ? {
              students: allFilterSummary?.students?.map((student: any) => student?.value),
            }
          : {}),
        ...(allFilterSummary?.agents?.length
          ? {
              agents: allFilterSummary?.agents?.map((agent: any) => agent?.value),
            }
          : {}),
        ...(allFilterSummary?.slotTypes?.length
          ? {
              slotTypes,
            }
          : {}),
        ...(allFilterSummary?.statuses ? { statuses } : {}),
        ...(allFilterSummary?.multipleTime
          ? {
              multipleTimeRows: allFilterSummary?.multipleTime,
            }
          : {}),
      }),
    {
      onSuccess: (response: any) => {
        const { slotsFormatted: commingSlots, statsResult } = response;
        const slotsFormatted = commingSlots.reverse();
        const previousSlots = slots && Object.values(slots).flat();
        const prevSlotsLastPage = previousSlots && previousSlots?.length !== 0 ? previousSlots.length / pageSize : 0;
        const newSlotsLastPage = slotsFormatted && slotsFormatted?.length !== 0 ? slotsFormatted.length / pageSize : 0;
        const totalValue = prevSlotsLastPage + newSlotsLastPage;
        setStats(
          skipTeachers
            && (!allFilterSummary?.teacher || allFilterSummary?.teacher.length === 0)
            && (!allFilterSummary?.students || allFilterSummary?.students.length === 0)
            ? stats?.map((stat: any, statIndex: number) => ({
                ...stat,
                ...(statsResult?.resultStats[statIndex]?.scheduled && {
                  scheduled: stat.scheduled
                    ? stat.scheduled + statsResult.resultStats[statIndex].scheduled
                    : statsResult.resultStats[statIndex].scheduled,
                }),
                ...(statsResult?.resultStats[statIndex]?.complete && {
                  complete: stat.complete
                    ? stat.complete + statsResult.resultStats[statIndex].complete
                    : statsResult.resultStats[statIndex].complete,
                }),
                ...(statsResult?.resultStats[statIndex]?.teacher_no_show && {
                  teacher_no_show: stat.teacher_no_show
                    ? stat.teacher_no_show + statsResult.resultStats[statIndex].teacher_no_show
                    : statsResult.resultStats[statIndex].teacher_no_show,
                }),
                ...(statsResult?.resultStats[statIndex]?.student_no_show && {
                  student_no_show: stat.student_no_show
                    ? stat.student_no_show + statsResult.resultStats[statIndex].student_no_show
                    : statsResult.resultStats[statIndex].student_no_show,
                }),
                ...(statsResult?.resultStats[statIndex]?.incomplete && {
                  incomplete: stat.incomplete
                    ? stat.incomplete + statsResult.resultStats[statIndex].incomplete
                    : statsResult.resultStats[statIndex].incomplete,
                }),
                ...(statsResult?.resultStats[statIndex]?.free && {
                  free: stat.free
                    ? stat.free + statsResult.resultStats[statIndex].free
                    : statsResult.resultStats[statIndex].free,
                }),
                ...(statsResult?.resultStats[statIndex]?.unavailable && {
                  unavailable: stat.unavailable
                    ? stat.unavailable + statsResult.resultStats[statIndex].unavailable
                    : statsResult.resultStats[statIndex].unavailable,
                }),
                total: stat.total + statsResult.resultStats[statIndex].total,
              }))
            : statsResult.resultStats,
        );
        setFilterTotalStats(
          skipTeachers
            && (!allFilterSummary?.teacher || allFilterSummary?.teacher.length === 0)
            && (!allFilterSummary?.students || allFilterSummary?.students.length === 0)
            ? filterTotalStats?.map((stat: any, index: number) => ({
                ...stat,
                number: stat.number + statsResult.resultFilterStats[index].number,
              }))
            : statsResult.resultFilterStats,
        );
        const skip = skipSlotOperation !== undefined ? skipSlotOperation : skipTeachers;
        const key = `skip:${skip}-take:${takeTeachersSummary}`;
        setSlots(key, commingSlots);
        setSkipSlotOperation(undefined);
        // setSlots(
        //   skipTeachers
        //     && (!allFilterSummary?.teacher
        //       || allFilterSummary?.teacher.length === 0)
        //     && (!allFilterSummary?.students
        //       || allFilterSummary?.students.length === 0)
        //     ? [...slots, ...slotsFormatted]
        //     : slotsFormatted,
        // );

        const currentSlots = skipTeachers ? [...previousSlots, ...slotsFormatted] : slotsFormatted;
        const slotsLength = currentSlots?.length;
        const totalPages = slotsLength / pageSize;

        if (
          (!allFilterSummary?.slotTypes
            || !(
              allFilterSummary?.slotTypes?.includes('FREE')
              && allFilterSummary?.slotTypes?.length === 1
              && allFilterSummary?.statuses
              && allFilterSummary?.statuses?.length !== 0
            ))
          && (!allFilterSummary?.teacher || allFilterSummary?.teacher.length === 0)
          && (!allFilterSummary?.students || allFilterSummary?.students.length === 0)
          && (totalPages < 1 || totalValue <= currentSummaryPage)
          && skipTeachers + takeTeachersSummary < totalTeachers
        ) {
          setSkipTeachers(skipTeachers + takeTeachersSummary);
        }
      },
      // enabled:
      //   // !!summaryDateRange
      //   // && !!summaryDateRange[0]
      //   // && !!summaryDateRange[1]
      //   // &&
      //    isValidRange
      //   && !!selectedTimezone && getMe && getMe?.role === 'Teacher'
      //     ? allFilterSummary?.teacher?.length !== 0
      //     : true,
      // refetchOnWindowFocus: false,
      // refetchOnMount: false,
      // refetchOnReconnect: false,
      // keepPreviousData: true,
      // staleTime: 3000,
      enabled:
        isValidRange
        && !!selectedTimezone
        && (getMe?.role === 'Teacher'
          ? Array.isArray(allFilterSummary?.teacher) && allFilterSummary.teacher.length > 0
          : true),
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      keepPreviousData: true,
      staleTime: 3000,
    },
  );

  // eslint-disable-next-line consistent-return
  useEffect(() => {
    if (allFilterSummary || isLoading) {
      setIsLoadingSlots(true);

      const timer = setTimeout(() => {
        setIsLoadingSlots(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFilterSummary, isLoading]);

  useEffect(() => {
    setIsRefetching(isRefetching);
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRefetching]);

  useEffect(() => {
    if (!summaryDateRange || summaryDateRange?.length === 0) {
      const currentDate = dayjs();
      const startDate = currentDate.startOf('day');
      const endDate = currentDate.endOf('day');
      setSummaryDateRange([startDate, endDate]);
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeEditModal = () => {
    Modal.confirm({
      centered: true,
      title: 'Are you sure you want to close?',
      content: 'If you close the modal, your changes will be lost.',
      onOk: () => {
        setIsEditModalVisible(false);
        setTimezone('');
      },
      onCancel: () => {
        // User canceled, do nothing
      },

      okButtonProps: {
        type: 'primary',
        style: {
          backgroundColor: '#0755ba',
          color: '#ffffff',
        },
      },

      cancelButtonProps: {
        type: 'default',
        style: {
          borderColor: '#0755ba',
          color: '#0755ba',
        },
      },
    });
  };

  const allSlots = useMemo(
    () => slots && Object.values(slots).flat(),
    [currentSummaryPage, pageSize, slots],
  );

  useEffect(() => {
    setFinnalSlots(allSlots);
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageSize, currentSummaryPage, slots, data]);

  // Add a special row for the loading spinner if isRefetching is true

  const dataSource: any = useMemo(
    // Ensure allSlots is an array before mapping
    () => finnalSlots?.map((slot: any, index: number) => {
        const dateObject = dayjs(slot?.addDate);
        const formattedDate = dateObject.format('DD-MMM-YYYY');
        return {
          SkipKey: slot?.SkipKey,
          start: slot?.addDate,
          slotColor: slot?.SlotColor,
          key: index,
          id: slot?.teacherId,
          firstName: slot?.firstName,
          lastName: slot?.lastName,
          username: slot?.username,
          teacher: slot?.teacher,
          date: formattedDate,
          day: slot?.day,
          time: slot?.time,
          student: slot?.student,
          guardian: slot?.guardian,
          slot: slot?.slot,
          status: slot?.status,
          avatar: slot?.avatar,
          parentSlotId: slot?.parentSlotId,
          users: slot?.users,
          timezone: slot?.timezone,
          slotStartTime: slot?.slotStartTime,
          slotEndTime: slot?.slotEndTime,
          comments: slot?.notes,
          courses: slot?.courses,
          demoCourse: slot?.demoCourse,
          mushafCourse: slot?.mushafCourse,
          notes: slot?.notes,
          addDate: slot?.orgDate,
          ...(slot?.creator
            ? {
                creator: `${slot?.creator?.firstName} ${slot?.creator?.lastName} (${slot?.creator?.role})`,
              }
            : {}),
        };
      }) ?? [], // Return an empty array if allSlots is null or undefined
    [finnalSlots],
  );

  // Add a loading row if needed
  if (isRefetching && !isLoadingSlots) {
    dataSource.push({
      key: 'loading',
      loading: true, // Indicate this is a loading row
    });
  }

  const filterHeight = calheight?.calheight;
  const handlePaginationChange = useCallback(
    (page: number, size: number) => {
      if (allSlots) {
        const totalSlots = allSlots.length;
        const lastPageCalc = totalSlots / size;
        let lastPage = page;
        if (lastPageCalc.toString().includes('.')) {
          lastPage = Math.floor(totalSlots / size) + 1;
        } else {
          lastPage = lastPageCalc;
        }

        if (
          lastPage === page
          && (!allFilterSummary?.teacher || allFilterSummary?.teacher?.length === 0)
          && (!allFilterSummary?.students || allFilterSummary?.students?.length === 0)
          && skipTeachers + takeTeachersSummary < totalTeachers
        ) {
          setSkipTeachers(skipTeachers + takeTeachersSummary);
        }
      }
      setCurrentSummaryPage(page);
      setPageSize(size);
    },
    [allSlots, skipTeachers, takeTeachersSummary, totalTeachers, allFilterSummary?.slotTypes],
  );

  return (
    <div className="flex justify-center flex-col items-center w-full mt-[20px] rounded-[21px] ">
      <div className="flex justify-center items-center w-full summaryTable ">
        <Table
          dataSource={dataSource}
          columns={columns}
          pagination={{
            pageSize,
            current: currentSummaryPage,
            total: allSlots && allSlots?.length,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
            showSizeChanger: true,
            disabled: isRefetching || isLoading,
            onChange: handlePaginationChange,
          }}
          scroll={{
            x: 'calc(1000px + 50%)',
            y:
              width >= 470
                ? `calc(100vh - ${filterHeight + 305}px)`
                : `calc(100vh - ${filterHeight + 310}px)`,
          }}
          style={{ width: '100%' }}
          sticky
          loading={isLoadingSlots || isLoading}
          locale={{
            emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Slots" />,
          }}
          // rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
          rowKey="key"
          rowClassName={(record: any) => (record?.loading ? 'loading-row' : '')}
          components={getComponents}
        />
      </div>

      {event && event?.extendedProps?.slotType === 'FREE'
        ? (getMe?.role === 'MAIN_SCHEDULER'
            || getMe?.role === 'ADMIN'
            || getMe?.role === 'SCHEDULER'
            || getMe?.role === 'AGENT'
            || getMe?.role === 'HR') && (
            <CalenderEventModal
              setSelectedEventDate={setSelectedEventDate}
              isModalVisible={isEditModalVisible}
              selectedEventDate={selectedEventDate}
              closeModal={closeEditModal}
              setIsModalVisible={setIsEditModalVisible}
              selectedEndDate={selectedEndDate}
              setSelectedEndDate={setSelectedEndDate}
              editableEvent={event}
              isSummary
              refetch={refetch}
            />
          )
        : (getMe?.role === 'MAIN_SCHEDULER'
            || getMe?.role === 'ADMIN'
            || getMe?.role === 'SCHEDULER'
            || getMe?.role === 'AGENT'
            || getMe?.role === 'HR') && (
            <CalenderEditEventModal
              isEditModalVisible={isEditModalVisible}
              setSelectedEventDate={setSelectedEventDate}
              closeEditModal={closeEditModal}
              editableEvent={event}
              setIsEditModalVisible={setIsEditModalVisible}
              refetch={refetch}
              getMe={getMe}
              isSummary
            />
          )}
    </div>
  );
}

export default React.memo(SummaryTable);
