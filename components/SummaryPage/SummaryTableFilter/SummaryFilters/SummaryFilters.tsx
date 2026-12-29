/* eslint-disable max-len */
/* eslint-disable react/react-in-jsx-scope */
import {
 Button, DatePicker, Dropdown, Image, Select, Space, Switch, Tooltip,
} from 'antd';
import { useInfiniteQuery, useQuery } from 'react-query';
import { useState } from 'react';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import CustomTimeFilterDropdown from '../CustomTimeFilterDropdown';
import { useStore } from '../../../../store/store';
import { summarySlotType as slotType, status } from '../../../../utils/calenderDropdownOptions.utils';
import { getTeacher } from '../../../../services/calender';
import useDebounce from '../../../../utils/debounce';
import { TeacherInterface } from '../../../Calender/CalenderHeader/CalenderHeader.Interface';
import { getUsers } from '../../../../services/auth';
import { getUserMe } from '../../../../services/viewProfile';

dayjs.extend(isoWeek);
const { RangePicker } = DatePicker;

function SummaryFilters({
  setSelectedTeachers,
  placement,
  selectedTeachers,
  width,
}: {
  setSelectedTeachers: (teacher: string[]) => void;
  placement: string;
  selectedTeachers: any;
  width: number;
}) {
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const [studentSearchString, setStudentSearchString] = useState<string>('');
  const debouncedSearchTermStudent = useDebounce(studentSearchString, 300);
  const slotTypes = useStore((state: any) => state.slotTypes);
  const statuses = useStore((state: any) => state.statuses);
  const setSlotTypes = useStore((state: any) => state.setSlotTypes);
  const setStatuses = useStore((state: any) => state.setStatuses);
  const [monthWeekBtn, setMonthWeekBtn] = useState<null | string>(null);
  const setNewSummaryDateRange = useStore((state: any) => state.setNewSummaryDateRange);

  const summaryDateRange = useStore((state: any) => state.summaryDateRange);
  const setSelectedStudent = useStore((state: any) => state.setSelectedStudent);
  const selectedStudent = useStore((state: any) => state.selectedStudent);
  const isWorkingHours = useStore((state: any) => state.isWorkingHours);
  const setIsWorkingHours = useStore((state: any) => state.setIsWorkingHours);
  const setIgnoreSummaryArcUsers = useStore((state: any) => state.setIgnoreSummaryArcUsers);
  const ignoreSummaryArcUsers = useStore((state: any) => state.ignoreSummaryArcUsers);
  const setMtrToServer = useStore((state: any) => state.setMtrToServer);
  const setMultipleTimeRows = useStore((state: any) => state.setMultipleTimeRows);
  const multipleTimeRows = useStore((state: any) => state.multipleTimeRows);

  const handleClick = () => {
    setIsWorkingHours(!isWorkingHours);
    if (multipleTimeRows?.length > 0) {
      setMtrToServer([]);
      setMultipleTimeRows([
        {
          day: undefined,
          time: [undefined],
        },
      ]);
    }
  };
  const handleMonthWeek = (button: any) => {
    if (monthWeekBtn === button) {
      setMonthWeekBtn(null);
    } else {
      setMonthWeekBtn(button);

      let startOfRange;
      let endOfRange;

      if (button === 'weekly') {
        startOfRange = dayjs().startOf('isoWeek');
        endOfRange = dayjs().endOf('isoWeek');
      } else if (button === 'monthly') {
        startOfRange = dayjs().startOf('month');
        endOfRange = dayjs().endOf('month');
      }

      const dateRange = [startOfRange, endOfRange];
      setNewSummaryDateRange(dateRange);
    }
  };

  const {
 data, isLoading, fetchNextPage, hasNextPage, isFetching, refetch,
} = useInfiniteQuery(
    ['getTeacherOnSummaryTable', debouncedSearchTerm],
    ({ pageParam = 0 }) => getTeacher({ skip: pageParam, take: 10, search: debouncedSearchTerm }),
    {
      // onSuccess: (response: any) => {
      //   const allTeachers = response.pages
      //     .map((page: any) => page.teachers)
      //     .flat();
      //   setResponseTeachers(allTeachers);
      // },
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  // converting subArrays into array for mapping
  const flattedData = data?.pages?.map((val) => val?.teachers).flat();

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const teachersOptions = [
    ...(flattedData?.map((item: TeacherInterface) => ({
      key: item.id,
      label: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName}` || `${item?.username}`,
      value: item.id,
    })) || []),
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  disabled={isLoading || isFetching}
                  onClick={(event) => handleLoadMoreOption(event)}
                  className="w-full"
                >
                  {isLoading || isFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const {
    data: studentData,
    isLoading: studentLoading,
    fetchNextPage: NextPageStudent,
    hasNextPage: hasNextPageStudent,
  } = useInfiniteQuery(
    ['get-all-users', debouncedSearchTermStudent],
    ({ pageParam = 0 }) => getUsers({
        skip: pageParam,
        take: 10,
        debouncedSearchTerm: debouncedSearchTermStudent,
        userRole: 'STUDENT',
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedStudentData = studentData?.pages?.map((val) => val?.users).flat();

  const handleLoadMoreOptionStudent = (event: any) => {
    event.stopPropagation();
    if (hasNextPageStudent) {
      NextPageStudent();
    }
  };

  const studentOptions = [
    ...(flattedStudentData?.map((item: TeacherInterface) => ({
      key: item?.id,
      label: `${item?.Student?.firstName} ${item?.Student?.lastName}` || `${item?.username}`,
      value: item?.id,
    })) || []),
    ...(hasNextPageStudent
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  onClick={(event) => handleLoadMoreOptionStudent(event)}
                  className="w-full"
                >
                  {studentLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const rangePickerHandle = (date: any) => {
    setNewSummaryDateRange(date);
  };

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const handleTeacher = (value: string[]) => {
    const filteredTeachers = teachersOptions?.filter((teacher: any) => value.includes(teacher.value));
    const uniqueFilteredTeachers = filteredTeachers?.filter(
      (teacher: any) => !selectedTeachers?.some(
          (selectedTeacher: any) => selectedTeacher.key === teacher.key || selectedTeacher.value === teacher.value,
        ),
    );
    const updatedSelectedTeachers = [
      ...(selectedTeachers || []),
      ...(uniqueFilteredTeachers || []),
    ];

    setSelectedTeachers(updatedSelectedTeachers);
    setSearchString('');

    if (value.length === 0) {
      refetch();
    }
  };

  const handleStudent = (value: any[]) => {
    const filteredStudent = studentOptions?.filter((teacher: any) => value.includes(teacher.value));
    const uniqueFilteredStudent = filteredStudent?.filter(
      (s: any) => !selectedStudent?.some((student: any) => student.key === s.key || student.value === s.value),
    );
    const updatedSelectedStudent = [...(selectedStudent || []), ...(uniqueFilteredStudent || [])];
    setSelectedStudent(updatedSelectedStudent);
    setStudentSearchString('');
  };

  const handleSlot = (value: string[]) => {
    const uniqueSlot = value?.filter((s: any) => !slotTypes?.some((stat: any) => stat === s));
    const updatedSelectedSlot = [...(slotTypes || []), ...(uniqueSlot || [])];
    setSlotTypes(updatedSelectedSlot);
  };
  const createClass = !!(
    getMe?.role === 'ADMIN'
    || getMe?.role === 'MAIN_SCHEDULER'
    || getMe?.role === 'AGENT'
    || getMe?.role === 'HR'
    || getMe?.role === 'SCHEDULER'
  );
  const handleStatus = (value: string[]) => {
    const uniqueStatus = value?.filter((s: any) => !statuses?.some((stat: any) => stat === s));

    const updatedSelectedstatus = [...(statuses || []), ...(uniqueStatus || [])];
    setStatuses(updatedSelectedstatus);
  };

  const dropdownContent = (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        boxShadow: 'rgba(0, 0, 0, 0.35) 0px 5px 15px',
      }}
    >
      <Space style={{ padding: 8 }}>
        <CustomTimeFilterDropdown />
      </Space>
    </div>
  );

  const ignoreArcUserHandler = (checked: boolean) => {
    setIgnoreSummaryArcUsers(checked);
  };
  return (
    <div
      className={
        placement === 'bottomLeft'
          ? `flex justify-start flex-col items-center w-full`
          : `flex items-center w-fit ${
              createClass ? 'justify-end' : 'justify-start '
            } overflow-x-scroll ${width <= 1650 && createClass ? 'px-[165px]' : 'px-3'}`
      }
    >
      {width >= 1100 && (
        <Button
          className="flex justify-center items-center h-[30px] !w-[30px] rounded-full mr-2 mb-[9px]"
          type="primary"
          icon={<Image width={30} alt="" preview={false} src="/assets/icons/refresh.svg" />}
          onClick={() => window.location.reload()}
        />
      )}
      <div
        className={`flex justify-start items-center overflow-x-scroll w-fit ${
          placement === 'bottomLeft' ? 'flex-col' : 'pb-[5px]'
        }`}
      >
        <div className="p-2">
          <Tooltip title="Ignore archived users">
            <Switch
              checked={ignoreSummaryArcUsers}
              defaultChecked
              onChange={ignoreArcUserHandler}
            />
          </Tooltip>
        </div>
        <Tooltip title="Working Hours">
          <Button
            className={
              placement === 'bottomLeft'
                ? 'flex w-full items-center h-[40px] rounded-0 pl-5 font-medium'
                : 'flex justify-center items-center h-[40px]  rounded-full mr-2 font-medium'
            }
            type={isWorkingHours ? 'primary' : 'default'}
            onClick={handleClick}
          >
            Daily Report
          </Button>
        </Tooltip>
        <Button
          className={
            placement === 'bottomLeft'
              ? 'flex w-full items-center h-[40px] rounded-0 pl-5 font-medium'
              : 'flex justify-center items-center h-[40px]  rounded-full mr-2 font-medium'
          }
          type={monthWeekBtn === 'weekly' ? 'primary' : 'default'}
          onClick={() => handleMonthWeek('weekly')}
          disabled={monthWeekBtn !== null && monthWeekBtn !== 'weekly'}
        >
          This Week
        </Button>
        <Button
          className={
            placement === 'bottomLeft'
              ? 'flex w-full items-center h-[40px] rounded-0 pl-5 font-medium'
              : 'flex justify-center items-center h-[40px]  rounded-full mr-2 font-medium'
          }
          type={monthWeekBtn === 'monthly' ? 'primary' : 'default'}
          onClick={() => handleMonthWeek('monthly')}
          disabled={monthWeekBtn !== null && monthWeekBtn !== 'monthly'}
        >
          This Month
        </Button>
        {summaryDateRange && (
          <div
            className={
              placement === 'bottomLeft' ? 'flex justify-start items-center w-full' : 'w-[100px] '
            }
          >
            <RangePicker
              style={{
                borderTopLeftRadius: placement === 'bottomLeft' ? 'none' : '10px',
                borderBottomLeftRadius: placement === 'bottomLeft' ? 'none' : '10px',
                width: placement === 'bottomLeft' ? '100%' : 100,
                border: placement === 'bottomLeft' ? 'none' : '',
                height: 40,
              }}
              suffixIcon={(
                <div
                  className={
                    placement === 'bottomLeft'
                      ? 'flex justify-start items-center w-full'
                      : 'flex items-center w-full'
                  }
                >
                  <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                    <Image
                      src="/assets/icons/date.svg"
                      alt="img"
                      preview={false}
                      width="100%"
                      height="100%"
                    />
                  </div>
                  &nbsp;
                  <div className="!font-bold !text-[14px] text-text_color mt-[2px]">Date</div>
                </div>
              )}
              // open
              // onOk={(e) => rangePickerHandle(e)}
              // onClick={(e) => rangePickerHandle(e)}
              onChange={rangePickerHandle}
              // defaultValue={[summaryDateRange[0], summaryDateRange[1]]}
              allowClear={false}
              className={
                placement === 'bottomLeft'
                  ? 'flex justify-start items-center text-[14px] font-[500] rounded-[0px] !text-text_color hover:!text-text_color date_filter   w-[180px]'
                  : 'flex justify-center items-center text-[14px] font-[500] rounded-[0px] !text-text_color hover:!text-text_color date_filter  w-[180px]'
              }
              disabled={monthWeekBtn !== null && ['weekly', 'monthly'].includes(monthWeekBtn)}
            />
          </div>
        )}
        {placement === 'bottomLeft' && (
          <div className="flex justify-center items-center w-full border-solid border-[#33446643] border-[1px] h-[1px] " />
        )}
        <div className={placement === 'bottomLeft' ? 'w-full relative' : 'w-[107px] relative'}>
          <Dropdown
            trigger={['click']}
            disabled={isWorkingHours}
            // eslint-disable-next-line react/no-unstable-nested-components
            dropdownRender={() => dropdownContent}
          >
            <Button
              className={
                placement === 'bottomLeft'
                  ? 'w-full h-[40px] text-[#c3cad9] hover:!text-[#c3cad9] border-none !rounded-[0px] '
                  : 'w-[107px] h-[40px] text-[#c3cad9] hover:!text-[#c3cad9] !rounded-[0px]'
              }
            >
              <div className="flex justify-start items-center w-full">
                <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                  <Image
                    src="/assets/icons/time.svg"
                    alt="img"
                    preview={false}
                    width="100%"
                    height="100%"
                  />
                </div>
                &nbsp;
                <div className="!font-bold !text-[14px] text-text_color mt-[2px]">Time</div>
              </div>
            </Button>
          </Dropdown>

          {/* Badge to show the multiple times array */}
          {/* {mtrToServer.length > 0
          && mtrToServer[0].time !== undefined
          && mtrToServer[0].day !== undefined && (
            <Badge
              count={mtrToServer?.length}
              size="small"
              className="z-40 absolute right-[2px] bottom-[24px]"
            />
          )} */}
        </div>
        {placement === 'bottomLeft' && (
          <div className="flex justify-center items-center w-full border-solid border-[#33446643]  border-[1px] h-[1px] " />
        )}
        {/* this is teacher drop down */}
        {getMe && getMe?.role !== 'TEACHER' && (
          <div className={placement === 'bottomLeft' ? 'w-full filterRadius ' : 'w-[160px]   '}>
            <Select
              style={{ width: 160, height: 40, border: 'none' }}
              onChange={handleTeacher}
              options={teachersOptions}
              loading={isLoading}
              showSearch
              onSearch={(value: any) => {
                setSearchString(value);
              }}
              notFoundContent="No Teachers"
              mode="multiple"
              maxTagCount={1}
              filterOption={false}
              value={[]}
              // value={teachersOptions
              //   ?.map((teacher: any) => {
              //     const st = selectedTeachers?.filter(
              //       (s: any) => s === teacher.value,
              //     );
              //     if (st && st.length !== 0) {
              //       return teacher.value;
              //     }
              //     return null;
              //   })
              //   .filter((s: any) => s !== null)}
              placeholder={(
                <div className="flex">
                  <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                    <Image
                      src="/assets/icons/user.svg"
                      alt="img"
                      width={30}
                      height={30}
                      preview={false}
                    />
                  </div>
                  &nbsp;
                  <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">Teacher</div>
                </div>
              )}
              suffixIcon=""
              className={
                placement === 'bottomLeft'
                  ? 'flex justify-center items-center  text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color  hover:!border-[#6B7A99] day_select teachers_multiple_select'
                  : 'flex justify-center items-center  text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color  hover:!border-[#6B7A99] day_select teachers_multiple_select'
              }
            />
          </div>
        )}
        {placement === 'bottomLeft' && (
          <div className="flex justify-center items-center w-full border-solid border-[#33446643]  border-[1px] h-[1px] " />
        )}
        <div className={placement === 'bottomLeft' ? 'w-full filterRadius' : 'w-[160px]'}>
          <Select
            style={{ width: 160, height: 40, border: 'none' }}
            onChange={handleStudent}
            options={studentOptions}
            loading={isLoading}
            showSearch
            onSearch={(value: any) => {
              setStudentSearchString(value);
            }}
            notFoundContent="No Students"
            mode="multiple"
            maxTagCount={1}
            filterOption={false}
            suffixIcon=""
            value={[]}
            // value={studentOptions
            //   ?.map((student: any) => {
            //     const st = selectedStudent?.filter(
            //       (s: any) => s === student.value,
            //     );
            //     if (st && st.length !== 0) {
            //       return student.value;
            //     }
            //     return null;
            //   })
            //   .filter((s: any) => s !== null)}
            placeholder={(
              <div className="flex">
                <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                  <Image
                    src="/assets/icons/user.svg"
                    alt="img"
                    width={30}
                    height={30}
                    preview={false}
                  />
                </div>
                &nbsp;
                <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">Student</div>
              </div>
            )}
            className={
              placement === 'bottomLeft'
                ? 'flex justify-center items-center  text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color  hover:!border-[#6B7A99] day_select teachers_multiple_select'
                : 'flex justify-center items-center  text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color  hover:!border-[#6B7A99] day_select teachers_multiple_select'
            }
          />
        </div>
        {placement === 'bottomLeft' && (
          <div className="flex justify-center items-center w-full border-solid border-[#33446643]  border-[1px] h-[1px] " />
        )}
        <div className={placement === 'bottomLeft' ? 'w-full  filterRadius ' : 'w-[95px]'}>
          <Select
            style={{
              width: placement === 'bottomLeft' ? '100%' : 95,
              height: 40,
            }}
            onChange={handleSlot}
            mode="multiple"
            maxTagCount={1}
            placeholder={(
              <div className="flex justify-start items-center w-full">
                <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                  <Image
                    src="/assets/icons/slot.svg"
                    alt="img"
                    width={30}
                    height={30}
                    preview={false}
                  />
                </div>
                &nbsp;
                <div className="!font-bold !text-[14px] text-text_color mt-[2px]">Slot</div>
              </div>
            )}
            suffixIcon=""
            className={
              placement === 'bottomLeft'
                ? 'flex justify-start items-center  text-[14px] font-[500] day_select teachers_multiple_select !text-text_color  hover:!text-text_color  hover:!border-[#6B7A99  w-full'
                : 'flex justify-center items-center  text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color hover:!border-[#6B7A99] day_select teachers_multiple_select'
            }
            options={slotType}
            value={[]}
          />
        </div>
        {placement === 'bottomLeft' && (
          <div className="flex justify-center items-center w-full border-solid border-[#33446643]  border-[1px] h-[1px] " />
        )}
        <div className={placement === 'bottomLeft' ? 'w-full filterRadius' : ' w-[110px]'}>
          <Select
            style={{
              width: placement === 'bottomLeft' ? '100%' : 110,
              height: 40,
              borderRadius: 0,
            }}
            maxTagCount={1}
            onChange={handleStatus}
            placeholder={(
              <div className="flex">
                <div className="flex justify-center items-center w-[30px] h-[30px]">
                  <Image
                    src="/assets/icons/status.svg"
                    alt="img"
                    width={30}
                    height={30}
                    preview={false}
                  />
                </div>
                &nbsp;
                <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">Status</div>
              </div>
            )}
            mode="multiple"
            suffixIcon=""
            className={
              placement === 'bottomLeft'
                ? 'flex justify-center items-center  text-[14px] font-[500]  !text-text_color day_select teachers_multiple_select hover:!text-text_color hover:!border-[#6B7A99]  '
                : 'flex justify-center items-center text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color hover:!border-[#6B7A99] day_select_status teachers_multiple_select '
            }
            options={status}
            value={[]}
          />
        </div>
      </div>
    </div>
  );
}

export default SummaryFilters;
