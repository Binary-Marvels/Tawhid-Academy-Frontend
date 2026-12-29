/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
import { PlusOutlined } from '@ant-design/icons';
import {
 Button, Image, Modal, Tag,
} from 'antd';
import React, { useState } from 'react';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { getUserMe } from '../../../services/viewProfile';
import useWindowSize from '../../../hooks/windowDimensions';
import EventModal from '../../EventModal/EventModal';
import SummaryFiltersModal from '../SummaryFiltersModal/SummaryFiltersModal';
import { useStore } from '../../../store/store';

export interface TimeRow {
  day: any[] | undefined;
  time: any[][] | undefined;
}

function SummaryTableFilters({
  setSelectedTeachers,
  selectedTeachers,
}: {
  selectedTeachers: any;
  setSelectedTeachers: (teacher: string[]) => void;
}) {
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isModalOpenFilter, setIsModalOpenFilter] = useState<boolean>(false);
  const summaryDateRange = useStore((state: any) => state.summaryDateRange);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const setTimezone = useStore((state: any) => state.setTimezone);
  const setRows = useStore((state: any) => state.setRows);
  const allFilterSummary = useStore((state: any) => state.allFilterSummary);

  const { width } = useWindowSize();
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  // This is for the open-modal
  const openModal = () => {
    if (
      getMe?.role === 'MAIN_SCHEDULER'
      || getMe?.role === 'ADMIN'
      || getMe?.role === 'AGENT'
      || getMe?.role === 'HR'
      || getMe?.role === 'SCHEDULER'
    ) {
      setIsModalVisible(true);
    } else {
      setIsModalVisible(false);
    }
  };

  const startDateRange = summaryDateRange
    && dayjs(
      allFilterSummary?.summaryDateRange
        ? allFilterSummary?.summaryDateRange[0]
        : summaryDateRange[0],
    ).format('MMM DD, YYYY');
  const endDateRange = summaryDateRange
    && dayjs(
      allFilterSummary?.summaryDateRange
        ? allFilterSummary?.summaryDateRange[1]
        : summaryDateRange[1],
    ).format('MMM DD, YYYY');

  // This is for the close-modal
  const closeModal = () => {
    Modal.confirm({
      centered: true,
      title: 'Are you sure you want to close?',
      content: 'If you close the modal, your changes will be lost.',
      onOk: () => {
        setIsModalVisible(false);
        setTimezone('');
        setRows([
          {
            time: '',
            date: '',
            users: '',
          },
        ]);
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
  const createClass = !!(
    getMe?.role === 'ADMIN'
    || getMe?.role === 'MAIN_SCHEDULER'
    || getMe?.role === 'AGENT'
    || getMe?.role === 'HR'
    || getMe?.role === 'SCHEDULER'
  );

  // const items: MenuProps['items'] = [
  //   {
  //     label: (
  //       <SummaryFilters
  //         placement="bottomLeft"
  //         selectedTeachers={selectedTeachers}
  //         setSelectedTeachers={setSelectedTeachers}
  //         width={width}
  //       />
  //     ),
  //     key: '0',
  //   },
  // ];

  // const handleClick = () => {
  //   setIsWorkingHours(!isWorkingHours);
  // };

  // const onColseTag = (value: any) => {
  //   if (statuses?.includes(value)) {
  //     const status = statuses.filter((element: any) => element !== value);
  //     setStatuses(status);
  //   } else if (slotTypes?.includes(value)) {
  //     const slot = slotTypes.filter((element: any) => element !== value);
  //     setSlotTypes(slot);
  //   }
  // };

  // const studentRemoveTag = (value: any) => {
  //   const updatedStudent = selectedStudent.filter(
  //     (student: any) => student.value !== value,
  //   );
  //   setSelectedStudent(updatedStudent);
  // };

  // const onColseTeacher = (value: any) => {
  //   const updatedTeachers = selectedTeachers.filter(
  //     (teacher: any) => teacher.value !== value,
  //   );
  //   setSelectedTeachers(updatedTeachers);
  // };

  // const removeTime = (value: any) => {
  //   const { row, rowIndex, timeIndex } = value;

  //   const updatedmultipleTimeRows = [...multipleTimeRows];
  //   if (row?.time.length === 1) {
  //     if (mtrToServer.length === 1) {
  //       if (updatedmultipleTimeRows[rowIndex]?.time) {
  //         updatedmultipleTimeRows[rowIndex].time = [null];
  //         // updatedmultipleTimeRows[rowIndex].day = undefined;
  //         setMtrToServer(
  //           updatedmultipleTimeRows.map((t: any) => ({
  //             day: t?.day,
  //             time: t?.time?.map((item: any) => (Array.isArray(item)
  //               ? item.map((i: any) => {
  //                 const result = createUtcStringFromDateAndTime({
  //                   timeStr: dayjs(i).toISOString(),
  //                   timezone: selectedTimezone,
  //                 });
  //                 return result;
  //               })
  //               : null)),
  //           })),
  //         );
  //       }
  //     } else {
  //       const updatedRows = updatedmultipleTimeRows.filter(
  //         (_: any, index: any) => index !== rowIndex,
  //       );
  //       setMultipleTimeRows(updatedRows);
  //       setMtrToServer(
  //         updatedRows.map((t: any) => ({
  //           day: t?.day,
  //           time: t?.time?.map((item: any) => (Array.isArray(item)
  //             ? item.map((i: any) => {
  //               const result = createUtcStringFromDateAndTime({
  //                 timeStr: dayjs(i).toISOString(),
  //                 timezone: selectedTimezone,
  //               });
  //               return result;
  //             })
  //             : null)),
  //         })),
  //       );
  //     }
  //   } else {
  //     if (updatedmultipleTimeRows[rowIndex]?.time) {
  //       updatedmultipleTimeRows[rowIndex].time.splice(timeIndex, 1);
  //     }

  //     setMtrToServer(
  //       updatedmultipleTimeRows.map((t: any) => ({
  //         day: t?.day,
  //         time: t?.time?.map((item: any) => (Array.isArray(item)
  //           ? item.map((i: any) => {
  //             const result = createUtcStringFromDateAndTime({
  //               timeStr: dayjs(i).toISOString(),
  //               timezone: selectedTimezone,
  //             });
  //             return result;
  //           })
  //           : null)),
  //       })),
  //     );
  //   }
  // };

  // const dayRemove = (value: any) => {
  //   const { row, rowIndex, dayIndex } = value;
  //   const updatedmultipleTimeRows = [...multipleTimeRows];

  //   if (row?.day.length === 1) {
  //     if (mtrToServer?.length === 1) {
  //       if (updatedmultipleTimeRows[rowIndex]?.day) {
  //         // updatedmultipleTimeRows[rowIndex].time = [null];
  //         updatedmultipleTimeRows[rowIndex].day = undefined;
  //         setMultipleTimeRows(updatedmultipleTimeRows);
  //         setMtrToServer(
  //           updatedmultipleTimeRows.map((t: any) => ({
  //             day: t?.day,
  //             time: t?.time?.map((item: any) => (Array.isArray(item)
  //               ? item.map((i: any) => {
  //                 const result = createUtcStringFromDateAndTime({
  //                   timeStr: dayjs(i).toISOString(),
  //                   timezone: selectedTimezone,
  //                 });
  //                 return result;
  //               })
  //               : null)),
  //           })),
  //         );
  //       }
  //     } else {
  //       const updatedRows = updatedmultipleTimeRows.filter(
  //         (_: any, index: any) => index !== rowIndex,
  //       );
  //       setMultipleTimeRows(updatedRows);
  //       setMtrToServer(
  //         updatedRows.map((t: any) => ({
  //           day: t?.day,
  //           time: t?.time?.map((item: any) => (Array.isArray(item)
  //             ? item.map((i: any) => {
  //               const result = createUtcStringFromDateAndTime({
  //                 timeStr: dayjs(i).toISOString(),
  //                 timezone: selectedTimezone,
  //               });
  //               return result;
  //             })
  //             : null)),
  //         })),
  //       );
  //     }
  //   } else {
  //     if (updatedmultipleTimeRows[rowIndex]?.day) {
  //       updatedmultipleTimeRows[rowIndex].day.splice(dayIndex, 1);
  //     }
  //     setMtrToServer(
  //       updatedmultipleTimeRows.map((t: any) => ({
  //         day: t?.day,
  //         time: t?.time?.map((item: any) => (Array.isArray(item)
  //           ? item.map((i: any) => {
  //             const result = createUtcStringFromDateAndTime({
  //               timeStr: dayjs(i).toISOString(),
  //               timezone: selectedTimezone,
  //             });
  //             return result;
  //           })
  //           : null)),
  //       })),
  //     );
  //   }
  // };

  // const handleApplyFilter = () => {
  //   let teachersSelected;
  //   if (getMe?.role === 'TEACHER') {
  //     teachersSelected = [getMe?.id];
  //   } else {
  //     teachersSelected = selectedTeachers;
  //   }
  //   setAllFilterSummary({
  //     teacher: teachersSelected,
  //     multipleTime: mtrToServer,
  //     students: selectedStudent,
  //     isWorkingHours,
  //     slotTypes,
  //     statuses,
  //     summaryDateRange: newSummaryDateRange,
  //     ignoreArchivedUsers: ignoreSummaryArcUsers,
  //   });

  //   setTakeTeachersSummary(5);
  //   setSkipTeachers(0);
  //   setCurrentSummaryPage(1);
  // };

  const handleCancel = () => {
    setIsModalOpenFilter(false);
  };

  return (
    <div className="flex  flex-col justify-between    mobilelg:justify-center mobilelg:flex-col  items-center w-full px-[10px]">
      <div className="w-full">
        <div
          className={`w-full flex items-start  ${
            !createClass ? 'justify-center' : 'justify-between'
          }`}
        >
          {(getMe?.role === 'ADMIN'
            || getMe?.role === 'MAIN_SCHEDULER'
            || getMe?.role === 'AGENT'
            || getMe?.role === 'HR'
            || getMe?.role === 'SCHEDULER') && (
            // eslint-disable-next-line react/jsx-indent
            <div
              className={`flex justify-start ${
                width >= 1100 ? 'pb-[15px]' : ''
              } pl-2 items-center w-full max-w-[200px]  `}
            >
              {/* <Tooltip title="This is under development"> */}
              <Button
                className="flex justify-center items-center text-[14px] font-[500] !text-white border-hidden gap-x-[10px] hover:!text-white hover:!bg-primary_color bg-primary_color py-[20px] rounded-[21px] px-[20px]"
                onClick={() => openModal()}
              >
                <PlusOutlined className="font-[700]" />
                <div>Create Class</div>
              </Button>
              {/* </Tooltip> */}
            </div>
          )}
          <div className="flex justify-end items-start w-full  ">
            <Button
              style={{ boxShadow: ' 0 4px 6px rgba(0, 0, 0, 0.1)' }}
              className="flex justify-center items-center text-[14px] font-[500] !text-text_color border-hidden gap-x-[10px] hover:!text-text_color hover:!bg-white bg-white py-[20px] rounded-[21px] px-[20px]"
              onClick={() => setIsModalOpenFilter(true)}
            >
              <div>
                <Image
                  src="/assets/icons/sumFil.svg"
                  alt="icon"
                  preview={false}
                />
              </div>
              <div>FILTER</div>
            </Button>
          </div>
        </div>
      </div>
      <div className="flex justify-between gap-y-[10px] w-full">
        <div className="ml-1 max-h-[100px] overflow-auto">
          <div className="flex justify-start items-start mb-[10px] p-[5px] gap-y-[10px] w-full flex-wrap">
            {summaryDateRange && (
              <div className="flex justify-start items-center ">
                <Tag
                  className="flex justify-center items-center h-[30px] text-[12px] px-[8px] font-semibold"
                  color="#029385"
                >
                  {`${startDateRange} - ${endDateRange}`}
                </Tag>
              </div>
            )}
            {allFilterSummary?.multipleTime?.map(
              (item: any, outerIndex: any) => (
                <div
                  key={item + outerIndex}
                  className="flex justify-center items-center flex-wrap gap-[5px]"
                >
                  <div className="flex flex-wrap gap-y-[5px] w-full ">
                    {item?.time?.map((time: any, innerIndex: any) => {
                      const starttime = time !== null
                        && dayjs(time[0]).tz(selectedTimezone).format('h:mm a');
                      const endtime = time !== null
                        && dayjs(time[1]).tz(selectedTimezone).format('h:mm a');
                      return (
                        <div
                          key={time + innerIndex}
                          className="flex gap-x-[5px] flex-wrap"
                        >
                          {!starttime && !endtime && (
                            <div className="flex  ">
                              {item?.day?.map(
                                (day: any, innerDayIndex: any) => (
                                  <Tag
                                    key={day + innerDayIndex}
                                    className="flex justify-center items-center h-[30px] w-full font-semibold text-[12px] px-[8px]"
                                    color="#E25E3E"
                                    closable={false}
                                    // onClose={() => dayRemove({
                                    //   rowIndex: outerIndex,
                                    //   dayIndex: innerDayIndex,
                                    //   row: item,
                                    // })}
                                  >
                                    {day}
                                  </Tag>
                                ),
                              )}
                            </div>
                          )}
                          {starttime && endtime && (
                            <Tag
                              key={time}
                              closable={false}
                              // onClose={() => removeTime({
                              //   rowIndex: outerIndex,
                              //   timeIndex: innerIndex,
                              //   row: item,
                              // })}
                              color="#E25E3E"
                              className="flex justify-center items-center h-[30px] w-full text-[12px] px-[8px] font-semibold"
                            >
                              <div className="flex gap-[5px] ">
                                <div className="flex ">
                                  {item?.day?.map((day: any, dayIndex: any) => (
                                    <div
                                      key={day + dayIndex}
                                      className="flex justify-center items-center  w-full px-[2px]"
                                    >
                                      {`${day} ,`}
                                    </div>
                                  ))}
                                </div>
                                {starttime
                                  && endtime
                                  && `${starttime} - ${endtime}`}
                              </div>
                            </Tag>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ),
            )}

            {allFilterSummary?.teacher?.map(
              (teach: any) => teach && (
                  // const user = flattedData?.find((item: any) => item?.id === teacher);
              <Tag
                key={teach?.key}
                className="flex justify-center items-center h-[30px] font-semibold text-[12px] px-[8px]"
                closable={false}
                    // onClose={() => onColseTeacher(teach?.value)}
                color="#445D48"
              >
                {`${teach?.label}`}
              </Tag>
                ),
            )}

            {allFilterSummary?.students?.map(
              (student: any) => student && (
              <Tag
                key={student?.value}
                className="flex justify-center items-center h-[30px] font-semibold text-[12px] px-[8px]"
                closable={false}
                    // onClose={() => studentRemoveTag(student?.value)}
                color="#445D48"
              >
                {`${student?.label}`}
              </Tag>
                ),
            )}

            {allFilterSummary?.agents?.map(
              (agent: any) => agent && (
              <Tag
                key={agent?.value}
                className="flex justify-center items-center h-[30px] font-semibold text-[12px] px-[8px]"
                closable={false}
                color="#445D48"
              >
                {`${agent?.label}`}
              </Tag>
                ),
            )}

            {allFilterSummary?.slotTypes?.map((item: any) => (
              <Tag
                key={item}
                className="flex justify-center items-center h-[30px] font-semibold text-[12px] px-[8px]"
                closable={false}
                // onClose={() => onColseTag(item)}
                color={
                  item === 'REGULAR'
                    ? '#cc7429'
                    : item === 'DEMO'
                    ? '#29cc39'
                    : item === 'COVER_UP'
                    ? '#0755ba'
                    : item === 'TRAINING'
                    ? '#D6D58E'
                    : item === 'INTERVIEW'
                    ? '#0FC2C0 '
                    : item === 'MEETING'
                    ? '#A6BC09'
                    : item === 'BREAK'
                    ? '#590202'
                    : item === 'LEAVE'
                    ? '#260101'
                    : '#000'
                }
              >
                {item?.replaceAll('_', ' ')}
              </Tag>
            ))}
            {allFilterSummary?.statuses?.map((item: any) => (
              <Tag
                key={item}
                className="flex justify-center items-center h-[30px] font-semibold text-[12px] px-[8px]"
                closable={false}
                // onClose={() => onColseTag(item)}
                color={
                  item === 'SCHEDULED'
                    ? '#0755ba'
                    : item === 'COMPLETE'
                    ? '#D363FF'
                    : item === 'STUDENT_NO_SHOW'
                    ? '#506266'
                    : item === 'TEACHER_NO_SHOW'
                    ? '#A60303'
                    : item === 'INCOMPLETE'
                    ? '#F28705'
                    : item === 'UNAVAILABLE'
                    ? '#45214A'
                    : ''
                }
              >
                {item?.replaceAll('_', ' ')}
              </Tag>
            ))}
          </div>
        </div>
        {/* <div className="mr-1">
          {createClass
            ? width <= 1650 && (
              <div className="flex justify-start items-start h-full mb-[10px] p-[5px]">
                <Button onClick={handleApplyFilter} disabled={isRefetchingSummary} type="primary">
                  Apply
                </Button>
              </div>
            )
            : width <= 1100 && (
              <div className="flex justify-start items-start h-full mb-[10px] p-[5px]">
                <Button onClick={handleApplyFilter} disabled={isRefetchingSummary} type="primary">
                  Apply
                </Button>
              </div>
            )}
        </div> */}
      </div>
      {isModalVisible && (
        <EventModal
          isModalVisible={isModalVisible}
          closeModal={closeModal}
          setIsModalVisible={setIsModalVisible}
        />
      )}
      {isModalOpenFilter && (
        <SummaryFiltersModal
          selectedTeachers={selectedTeachers}
          setSelectedTeachers={setSelectedTeachers}
          handleCancel={handleCancel}
          isModalOpenFilter={isModalOpenFilter}
        />
      )}
    </div>
  );
}

export default SummaryTableFilters;
