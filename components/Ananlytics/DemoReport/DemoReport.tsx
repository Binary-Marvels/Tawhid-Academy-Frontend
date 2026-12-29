/* eslint-disable max-len */
import {
  Table,
  Empty,
  Image,
  DatePicker,
  Select,
  Button,
  Tooltip,
  Switch,
  message,
  Tag,
} from 'antd';

import React, { useState } from 'react';
import dayjs from 'dayjs';
import { useInfiniteQuery, useQuery, useQueryClient } from 'react-query';
import moment from 'moment-timezone';
import { CloudDownloadOutlined } from '@ant-design/icons';
import useWindowSize from '../../../hooks/windowDimensions';
import { downloadDemo, getDemoReport } from '../../../services/reports';
import { useStore } from '../../../store/store';
import useDebounce from '../../../utils/debounce';
import { getTeacher } from '../../../services/calender';
import { getUsers } from '../../../services/auth';
import { TeacherInterface } from '../../Calender/CalenderHeader/CalenderHeader.Interface';
import { normalEndDateToUtc, normalStartDateToUtc } from '../../../utils/calender.utils';
import SelectCreator from './SelectCreator';
import { getColor } from '../../../utils/summary.worker.utils';
import { getUserMe } from '../../../services/viewProfile';

const { RangePicker } = DatePicker;
type ColumnType = {
  title: string;
  dataIndex: string;
  key: string;
  align?: AlignType;
  width?: number;
  sorter?: any;
  sortDirections?: any;
  fixed?: any;
  className?: string;
  render?: any;
};

type AlignType = 'left' | 'center' | 'right';

function DemoReport() {
  const [startDate, setStartDate] = useState<any>(dayjs()?.startOf('day'));
  const [endDate, setEndDate] = useState<any>(dayjs()?.endOf('day'));
  const [pageSize, setPageSize] = useState<number>(20);
  const [teacherId, setTeacherId] = useState<number | null>(null);
  const [studentId, setStudentId] = useState<any | null>(null);
  const [creatorId, setCreatorId] = useState<any | null>(null);
  const [take, setTake] = useState<number>(20);
  const [skip, setSkip] = useState<number>(0);
  const { width } = useWindowSize();
  const [search, setSearch] = useState<string>('');
  const debounceSearchTerm = useDebounce(search, 300);
  const isWorkingHours = useStore((state: any) => state.isWorkingHours);
  const setIsWorkingHours = useStore((state: any) => state.setIsWorkingHours);
  const [studentSearchString, setStudentSearchString] = useState<string>('');
  const debouncedSearchTermStudent = useDebounce(studentSearchString, 300);
  const [selectedStudent, setSelectedStudent] = useState<any>();
  const [ignoreArchivedUsers, setIgnoreArchivedUsers] = useState<boolean>(true);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [isDownloadLoading, setIsDownloadLoading] = useState<boolean>(false);
  // Construct the query key
  const queryKey = [
    'get-demo-report',
    startDate,
    endDate,
    teacherId,
    studentId,
    isWorkingHours,
    selectedTimezone,
    ignoreArchivedUsers,
    skip,
    take,
    creatorId,
  ];

  const columns: ColumnType[] = [
    {
      title: 'Teacher Name',
      dataIndex: 'teacherName',
      key: 'teacherName',
      align: 'left',
      width: 150,
      fixed: 'left',
      // sorter: () => ('teacherName'),
    },
    {
      title: 'Student Name',
      dataIndex: 'studentName',
      key: 'studentName',
      align: 'left',
      width: 150,
      // sorter: () => ('studentName'),
    },
    {
      title: 'Guardian',
      dataIndex: 'quardian',
      key: 'quardian',
      align: 'left',
      width: 150,
      // sorter: () => ('studentName'),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      align: 'center',
      width: 100,
      // sorter: () => ('date'),
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      align: 'center',
      width: 200,
      // sorter: () => ('date'),
    },
    {
      title: 'Status',
      dataIndex: 'slotStatus',
      key: 'slotStatus',
      align: 'center',
      width: 150,
      render: (_: any, record: { slotStatus: string }) => {
        const color = getColor({ tag: record.slotStatus });

        return (
          <Tag className="text-[12px] font-[600]" color={color} key={record.slotStatus}>
            {record.slotStatus?.replaceAll('_', ' ')}
          </Tag>
        );
      },
    },
    {
      //
      title: 'Converted',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      width: 120,
      // sorter: () => ('status'),
    },
    {
      title: 'Creator',
      dataIndex: 'creator',
      key: 'creator',
      align: 'center',
      width: 160,
      // sorter: () => ('creator'),
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      className: 'rounded-tr-xl truncate',
      key: 'notes',
      align: 'center',
      width: 250,
      // sorter: () => ('notes'),
    },
  ];

  // Check if the data is cached
  const isCached = queryClient.getQueryData(queryKey);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    queryKey,
    () =>
      // eslint-disable-next-line implicit-arrow-linebreak
      getDemoReport({
        // startDate: startDate && dayjs(startDate)?.startOf('day')?.toISOString(),
        // endDate: endDate && dayjs(endDate)?.endOf('day')?.toISOString(),
        startDate: normalStartDateToUtc({
          date: moment(startDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        endDate: normalEndDateToUtc({
          date: moment(endDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        teacherId,
        studentId,
        isWorkingHours,
        selectedTimezone,
        isIgnoreArchiveUser: ignoreArchivedUsers,
        skip,
        take,
        creatorId,
      }),
    {
      select: (res) => ({
        pages: res.pages
          .map((page) => page.demo)
          .flat()
          ?.map((item: any, index: number) => ({
            key: `${item?.id}-${index}`,
            teacherName: `${item?.Teacher?.Teacher?.firstName} ${item?.Teacher?.Teacher?.lastName}`,
            studentName: `${item?.Student?.Student?.firstName} ${item?.Student?.Student?.lastName}`,
            date: moment(item?.addTimeStart).format('YYYY-MM-DD'),
            creator: `${item?.Creator?.firstName} ${item?.Creator?.lastName}`,
            notes: item?.notes,
            status: item?.status === true ? 'Yes' : 'No',
            slotStatus: item?.slotStatus,
            quardian: item?.Student?.Student?.guardianName,
            time: `${moment(item?.addTimeStart).format('hh:mm A')} - ${moment(
              item?.addTimeEnd,
            ).format('hh:mm A')}`,
          })),
        pageParams: res.pages[0].count,
      }),
      enabled: !isCached && !!selectedTimezone,
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      refetchOnWindowFocus: false,
    },
  );

  const { data: me } = useQuery(['getMe'], () => getUserMe(), {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    keepPreviousData: true,
  });

  const handlePageination = (pageNumber: number, sizePage: number) => {
    setSkip(take * (pageNumber - 1));
    if (sizePage) {
      setTake(sizePage || 10);
      setPageSize(sizePage);
    } else {
      setTake(sizePage * pageNumber || 10);
    }
  };
  const reports = data?.pages || [];
  const count: any = data?.pageParams;

  const handleClick = () => {
    setIsWorkingHours(!isWorkingHours);
  };

  // TEACHERS

  const {
    data: teacherData,
    isLoading: isTeachersLoading,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery(
    ['getTeacher', debounceSearchTerm, ignoreArchivedUsers],
    ({ pageParam = 0 }) => getTeacher({
        skip: pageParam,
        take: 10,
        search: debounceSearchTerm,
        isIgnoreArchiveUser: ignoreArchivedUsers,
      }),
    {
      select: (res: any) => {
        const flattedDataUser = res.pages.map((user: any) => user.teachers).flat();
        return (
          flattedDataUser?.map((item: any) => ({
            label: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName} (${item?.username})`,
            value: item?.id,
          })) || []
        );
      },
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );
  const flattedDataUser: any = teacherData && teacherData;

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const teacherOptions = [
    ...(flattedDataUser || []),
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  onClick={(event) => handleLoadMoreOption(event)}
                  className="w-full"
                >
                  {isTeachersLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];
  const allTeacherOptions = teacherOptions
    && [...new Set(teacherOptions?.map((child: any) => child?.value))].map((value) => ({
      label: teacherOptions && teacherOptions.find((child: any) => child?.value === value)?.label,
      value,
    }));

  const handleSearch = (value: any) => {
    setSearch(value);
  };

  // STUDENTS
  const {
    data: studentData,
    isLoading: studentLoading,
    fetchNextPage: NextPageStudent,
    hasNextPage: hasNextPageStudent,
  } = useInfiniteQuery(
    ['get-all-users', debouncedSearchTermStudent, ignoreArchivedUsers],
    ({ pageParam = 0 }) => getUsers({
        skip: pageParam,
        take: 10,
        debouncedSearchTerm: debouncedSearchTermStudent,
        userRole: 'STUDENT',
        isIgnoreArchiveUser: ignoreArchivedUsers,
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

  const handleStudent = (value: any[]) => {
    const filteredStudent = studentOptions?.filter((teacher: any) => value.includes(teacher.value));
    const uniqueFilteredStudent = filteredStudent?.filter(
      (s: any) => !selectedStudent?.some((student: any) => student.key === s.key || student.value === s.value),
    );
    const updatedSelectedStudent = [...(selectedStudent || []), ...(uniqueFilteredStudent || [])];
    setSelectedStudent(updatedSelectedStudent);
    setStudentSearchString('');
  };
  const handleExport = async () => {
    setIsDownloadLoading(true);
    try {
      const response = await downloadDemo({
        teacherId,
        studentId,
        isWorkingHours,
        startDate: startDate && dayjs(startDate)?.startOf('day')?.toISOString(),
        endDate: endDate && dayjs(endDate)?.endOf('day')?.toISOString(),
        selectedTimezone,
        isIgnoreArchiveUser: ignoreArchivedUsers,
      });

      // // Create a link element
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'teachers-stats.csv');

      document.body.appendChild(link);
      link.click();

      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error: any) {
      message?.error('Error downloading CSV:', error);
    } finally {
      setIsDownloadLoading(false);
    }
  };
  const ignoreArcUserHandler = (checked: boolean) => {
    setIgnoreArchivedUsers(checked);
  };

  return (
    <div className="flex justify-center items-center flex-col w-full ReportTable">
      <div
        style={{ borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
        className="flex justify-center items-center w-full pt-[20px] px-[30px] bg-white "
      >
        <div className="flex justify-start items-center w-full text-[16px] !text-text_color font-[700] mb-[20px] ">
          Demo Report
        </div>
        <div
          className={
            width >= 900
              ? 'flex justify-center items-center w-full  text-[36px] mb-[20px] pl-[20px] font-[700]'
              : 'flex justify-center flex-col items-center w-full  text-[36px] mb-[20px] pl-[20px] gap-y-[10px] font-[700]'
          }
        >
          <div className="flex justify-center items-center mx-1">
            <Tooltip title="Ignore archived users">
              <Switch
                checked={ignoreArchivedUsers}
                defaultChecked
                onChange={ignoreArcUserHandler}
              />
            </Tooltip>
          </div>
          <Tooltip title="Working Hours">
            <Button
              className="flex max-w-[150px] items-center h-[40px] rounded-0 px-5 mx-3 rounded-full font-medium "
              type={isWorkingHours ? 'primary' : 'default'}
              onClick={handleClick}
            >
              Daily Report
            </Button>
          </Tooltip>
          <div
            style={{ border: '1px solid #d9d9d9' }}
            className={
              width >= 900
                ? 'flex justify-center items-center rounded-l-[8px] placeholder logSelector w-[250px] !bg-white logtable'
                : 'flex justify-center items-center logfilterResponsive placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px]'
            }
          >
            <div>
              <div className="flex justify-start items-center w-full pb-[2px] ">
                <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                  <Image
                    src="/assets/icons/date.svg"
                    alt="img"
                    preview={false}
                    width="100%"
                    height="100%"
                  />
                </div>
              </div>
            </div>
            <RangePicker
              defaultValue={[startDate, endDate]}
              allowClear={false}
              format="DD-MM-YYYY"
              style={{
                width: '100%',
                height: 38,
                border: 'none',
                background: 'transparent',
                borderRadius: width >= 900 ? '0px' : '10px',
              }}
              onChange={(e) => {
                setStartDate(e && e[0]);
                setEndDate(e && e[1]);
              }}
              suffixIcon={false}
            />
          </div>
          <div
            className={
              width >= 900
                ? 'flex justify-center items-center  placeholder logUserSelector w-[170px] !bg-white logtable'
                : 'flex justify-end items-center logSelectorResponsive placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px]'
            }
          >
            <Select
              placeholder={(
                <div className="flex">
                  <div className="flex justify-center items-center w-[30px] h-[30px] ">
                    <Image
                      src="/assets/icons/user.svg"
                      alt="img"
                      width={30}
                      height={30}
                      preview={false}
                    />
                  </div>
                  &nbsp;
                  <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">Teachers</div>
                </div>
              )}
              style={{ width: '100%', height: 40 }}
              allowClear
              showSearch
              onSearch={(e: string) => handleSearch(e)}
              mode="multiple"
              filterOption={false}
              maxTagCount={1}
              onChange={(e: number | null) => {
                setSkip(0);
                setTake(10);
                setCurrentPage(1);
                setTeacherId(e);
                setSearch('');
              }}
              options={allTeacherOptions}
            />
          </div>
          <div
            className={
              width >= 900
                ? 'flex justify-center items-center logUserSelector logtable placeholder  w-[170px] !bg-white logtable'
                : 'flex justify-end items-center logSelectorResponsive placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px]'
            }
          >
            <Select
              placeholder={(
                <div className="flex">
                  <div className="flex justify-center items-center w-[30px] h-[30px] ">
                    <Image
                      src="/assets/icons/user.svg"
                      alt="img"
                      width={30}
                      height={30}
                      preview={false}
                    />
                  </div>
                  &nbsp;
                  <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">Students</div>
                </div>
              )}
              style={{ width: '100%', height: 40 }}
              allowClear
              showSearch
              onSearch={(value: any) => {
                setStudentSearchString(value);
              }}
              mode="multiple"
              filterOption={false}
              maxTagCount={1}
              onChange={(e: any) => {
                setSkip(0);
                setTake(10);
                setCurrentPage(1);
                setStudentId(e);
                handleStudent(e);
              }}
              options={studentOptions}
            />
          </div>
          <div
            className={
              width >= 900
                ? 'flex justify-center items-center logUserSelector logtable placeholder  w-[170px] !bg-white logtable'
                : 'flex justify-end items-center logSelectorResponsive placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px]'
            }
          >
            <SelectCreator
              setCurrentPage={setCurrentPage}
              setTake={setTake}
              setSkip={setSkip}
              ignoreArchivedUsers={ignoreArchivedUsers}
              setCreatorId={setCreatorId}
            />
          </div>
          {me?.role !== 'LMS_MANAGER' && (
            <div
              className={
                width >= 900
                  ? 'flex justify-center items-center  placeholder  before: w-fit !bg-white logtable h-[40px]'
                  : 'flex justify-end items-center logSelector placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px] h-[40px]'
              }
            >
              <Button
                className={
                  width >= 900
                    ? 'flex justify-center items-center  placeholder font-bold CsvBtn !rounded-l-0  w-fit !bg-white  logtable h-[40px] !text-[#717d98]'
                    : 'flex justify-center font-bold items-center  ResponsiveCsvBtn placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px] h-[40px] !text-[#717d98]'
                }
                onClick={handleExport}
                loading={isDownloadLoading}
              >
                <CloudDownloadOutlined className=" !bg-white  font-bold text-[24px] !text-[#717d98]" />
              </Button>
            </div>
          )}
        </div>
      </div>
      <Table
        sticky
        // onChange={handleTableChange}
        dataSource={reports}
        className="ReportsTable"
        columns={columns}
        pagination={{
          pageSize,
          current: currentPage,
          total: count,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          showTitle: true,
          showSizeChanger: true,
          onChange: (pageNumber: any, sizePage: any) => {
            setCurrentPage(pageNumber);
            handlePageination(pageNumber, sizePage);
          },
        }}
        scroll={{
          x: 'calc(1000px + 20%)',
          y: 'calc(100vh - 355px)',
        }}
        style={{ width: '100%' }}
        loading={isLoading || isRefetching}
        locale={{
          emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Reports Found" />,
        }}
        rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
      />
    </div>
  );
}

export default DemoReport;
